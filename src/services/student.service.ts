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


}

export const studentService = new StudentService();