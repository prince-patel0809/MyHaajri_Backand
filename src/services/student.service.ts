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

}

export const studentService = new StudentService();