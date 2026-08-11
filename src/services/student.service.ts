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










}

export const studentService = new StudentService();