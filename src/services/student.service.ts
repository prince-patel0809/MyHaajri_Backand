import { pool } from "../config/db";
import { studentRepository } from "../repositories/student.repository";
import { markAttendanceSchema } from "../validations/auth.validation";



function calculateDistance(
    studentLatitude: number,
    studentLongitude: number,
    lectureLatitude: number,
    lectureLongitude: number
): number {

    const earthRadius = 6371000; // meters

    const lat1 =
        studentLatitude * Math.PI / 180;

    const lat2 =
        lectureLatitude * Math.PI / 180;

    const deltaLat =
        (lectureLatitude - studentLatitude)
        * Math.PI / 180;

    const deltaLon =
        (lectureLongitude - studentLongitude)
        * Math.PI / 180;

    const a =
        Math.sin(deltaLat / 2) ** 2 +
        Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(deltaLon / 2) ** 2;

    const c =
        2 * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

    return earthRadius * c;
}

class StudentService {

    async getProfile(studentId: string) {

        const client = await pool.connect();

        try {

            const student =
                await studentRepository.getStudentProfile(
                    client,
                    studentId
                );

            if (!student) {
                throw new Error("STUDENT_NOT_FOUND");
            }

            return {

                success: true,

                student: {

                    id: student.id,

                    name: student.name,

                    email: student.email,

                    enrollmentNumber: student.enrollment_number,

                    semester: student.semester,

                    section: student.section,

                    rollNumber: student.roll_number,

                    department: {

                        name: student.department_name,

                        code: student.department_code

                    },

                    profileImage: student.profile_image,

                    isVerified: student.is_verified,

                    isActive: student.is_active,

                    createdAt: student.created_at

                }

            };

        }

        finally {

            client.release();

        }

    }


    async getDashboard(studentId: string) {

        const client = await pool.connect();

        try {

            // Student Profile
            const student =
                await studentRepository.getStudentProfile(
                    client,
                    studentId
                );

            if (!student) {
                throw new Error("Student not found.");
            }

            const query = `
SELECT
    s.id,
    u.name,
    s.enrollment_number,
    u.email,
    d.department_name AS department,
    s.semester,
    s.section
FROM students s
JOIN users u ON s.user_id = u.id
JOIN departments d ON s.department_id = d.id
WHERE u.id = $1;
`;

            await pool.query(query, [studentId]);





            return {

                success: true,

                message: "Dashboard fetched successfully.",

                data: {

                    student: {

                        id: student.student_id,

                        name: student.name,

                        email: student.email,

                        enrollmentNumber:
                            student.enrollment_number,

                        department:
                            student.department_name,

                        semester:
                            student.semester,

                        section:
                            student.section,

                        rollNumber:
                            student.roll_number

                    },





                }

            };

        } finally {

            client.release();

        }

    }


    // get lectures
    async getActiveLectures(userId: string) {

    const client = await pool.connect();

    try {

        const lectures =
            await studentRepository.getActiveLectures(
                client,
                userId
            );

        return {

            success: true,

            message: "Active lectures fetched successfully.",

            data: lectures

        };

    } finally {

        client.release();

    }

}



async markAttendance(
    studentUserId: string,
    lectureId: string,
    data: any
) {

    const validated =
        markAttendanceSchema.parse(data);

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // 1. Get lecture + student information
        const lecture =
            await studentRepository.getLectureForAttendance(
                client,
                lectureId,
                studentUserId
            );

        if (!lecture) {
            throw new Error(
                "Lecture or student not found."
            );
        }

        // 2. Check lecture status
        if (lecture.lecture_status !== "ACTIVE") {
            throw new Error(
                "This lecture is no longer active."
            );
        }

        // 3. Check current time
        const currentTime = new Date();

        const startTime =
            new Date(lecture.start_time);

        const endTime =
            new Date(lecture.end_time);

        if (
            currentTime < startTime ||
            currentTime > endTime
        ) {
            throw new Error(
                "Attendance time has expired."
            );
        }

        // 4. Check department
        if (
            lecture.student_department_id !==
            lecture.lecture_department_id
        ) {
            throw new Error(
                "You are not eligible for this lecture."
            );
        }

        // 5. Check semester
        if (
            lecture.student_semester !==
            lecture.lecture_semester
        ) {
            throw new Error(
                "You are not eligible for this lecture."
            );
        }

        // 6. Check section
        if (
            lecture.student_section !==
            lecture.lecture_section
        ) {
            throw new Error(
                "You are not eligible for this lecture."
            );
        }

        // 7. Check duplicate attendance
        const existingAttendance =
            await studentRepository.getAttendanceForLecture(
                client,
                lectureId,
                lecture.student_id
            );

        if (existingAttendance) {
            throw new Error(
                "Attendance has already been marked for this lecture."
            );
        }

        // 8. Calculate GPS distance
        const distance =
            calculateDistance(
                validated.latitude,
                validated.longitude,
                Number(lecture.lecture_latitude),
                Number(lecture.lecture_longitude)
            );

        console.log(
            "Student Distance:",
            distance,
            "meters"
        );

        console.log(
            "Allowed Radius:",
            lecture.lecture_radius,
            "meters"
        );

        // 9. Check location
        if (
            distance >
            Number(lecture.lecture_radius)
        ) {
            throw new Error(
                `You are outside the attendance area. Distance: ${Math.round(distance)} meters.`
            );
        }

        // 10. Mark attendance
        const attendance =
            await studentRepository.markAttendance(
                client,
                lectureId,
                lecture.student_id,
                validated.latitude,
                validated.longitude,
                validated.deviceId,
                distance
            );

        await client.query("COMMIT");

        return {

            success: true,

            message:
                "Attendance marked successfully.",

            attendance: {

                id: attendance.id,

                lectureId:
                    attendance.lecture_id,

                studentId:
                    attendance.student_id,

                status:
                    attendance.status,

                markedAt:
                    attendance.marked_at,

                latitude:
                    attendance.latitude,

                longitude:
                    attendance.longitude,

                distance:
                    Math.round(distance)

            }

        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

}


// Attendace History
async getAttendanceHistory(
    studentUserId: string
) {

    const client = await pool.connect();

    try {

        const history =
            await studentRepository.getAttendanceHistories(
                client,
                studentUserId
            );

        return {
            success: true,
            message:
                "Attendance history fetched successfully.",
            data: history
        };

    } finally {

        client.release();

    }
}










}

export const studentService = new StudentService();