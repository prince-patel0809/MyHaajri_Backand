import { pool } from "../config/db";
import { studentRepository } from "../repositories/student.repository";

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

            // Attendance Summary
            const attendance =
                await studentRepository.getAttendanceSummary(
                    client,
                    student.student_id
                );

            const totalLectures =
                Number(attendance.total) || 0;

            const present =
                Number(attendance.present) || 0;

            const absent =
                Number(attendance.absent) || 0;

            const percentage =
                totalLectures === 0
                    ? 0
                    : Number(
                        (
                            (present / totalLectures) * 100
                        ).toFixed(2)
                    );

            // Today's Lectures
            const todayLectures =
                await studentRepository.getTodayLectures(
                    client
                );

            // Notification Count
            const notification =
                await studentRepository.getNotificationCount(
                    client,
                    studentId
                );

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

                    attendance: {

                        present,

                        absent,

                        totalLectures,

                        percentage

                    },

                    todayLectures,

                    notifications:
                        Number(notification.count) || 0

                }

            };

        } finally {

            client.release();

        }

    }

    async getAttendance(userId: string) {

        const client = await pool.connect();

        try {

            const student = await studentRepository.getStudentProfile(
                client,
                userId
            );

            if (!student) {
                throw new Error("Student not found.");
            }

            const summary = await studentRepository.getAttendanceSummary(
                client,
                student.student_id
            );

            const records = await studentRepository.getAttendanceHistory(
                client,
                student.student_id
            );

            const totalLectures = Number(summary.total) || 0;
            const present = Number(summary.present) || 0;
            const absent = Number(summary.absent) || 0;

            const percentage =
                totalLectures === 0
                    ? 0
                    : Number(((present / totalLectures) * 100).toFixed(2));

            return {
                success: true,
                message: "Attendance fetched successfully.",
                data: {
                    overallPercentage: percentage,
                    present,
                    absent,
                    totalLectures,
                    records
                }
            };

        } finally {

            client.release();

        }

    }

    async getNotifications(userId: string) {

        const client = await pool.connect();

        try {

            const notifications =
                await studentRepository.getNotifications(
                    client,
                    userId
                );

            return {

                success: true,

                message: "Notifications fetched successfully.",

                data: notifications.map(notification => ({

                    id: notification.id,

                    title: notification.title,

                    message: notification.message,

                    isRead: notification.is_read,

                    createdAt: notification.created_at

                }))

            };

        } finally {

            client.release();

        }

    }


    async getTodayLectures(userId: string) {

        const client = await pool.connect();

        try {

            const lectures =
                await studentRepository.getTodayLecture(
                    client,
                    userId
                );

            return {

                success: true,

                message: "Today's lectures fetched successfully.",

                data: lectures.map(lecture => ({

                    lectureId: lecture.lecture_id,

                    subjectName: lecture.subject_name,

                    subjectCode: lecture.subject_code,

                    facultyName: lecture.faculty_name,

                    semester: lecture.semester,

                    section: lecture.section,

                    startTime: lecture.start_time,

                    endTime: lecture.end_time,

                    status: lecture.status

                }))

            };

        } finally {

            client.release();

        }

    }

    async getSubjects(userId: string) {

        const client = await pool.connect();

        try {

            const student =
                await studentRepository.getStudentProfile(
                    client,
                    userId
                );

            if (!student) {
                throw new Error("STUDENT_NOT_FOUND");
            }

            const subjects =
                await studentRepository.getSubjectAttendance(
                    client,
                    student.student_id
                );

            return {

                success: true,

                message: "Subject attendance fetched successfully.",

                data: subjects.map(subject => ({

                    subjectId: subject.subject_id,

                    subjectName: subject.subject_name,

                    subjectCode: subject.subject_code,

                    present: Number(subject.present),

                    absent: Number(subject.absent),

                    totalLectures: Number(subject.total_lectures),

                    percentage:
                        Number(subject.total_lectures) === 0
                            ? 0
                            : Number(
                                (
                                    Number(subject.present) /
                                    Number(subject.total_lectures)
                                ) * 100
                            ).toFixed(2)

                }))

            };

        }

        finally {

            client.release();

        }

    }


}

export const studentService = new StudentService();