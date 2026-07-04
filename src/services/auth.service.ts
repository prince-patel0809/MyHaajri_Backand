import { pool } from "../config/db";

import { LoginStudentDTO, RegisterStudentDTO } from "../types/auth.types";
import { comparePassword, hashPassword } from "../utils/password";
import {
    generateAccessToken,
    generateRefreshToken,
} from "../utils/jwt";
import { authRepository } from "../repositories/auth.repositories";
import jwt from "jsonwebtoken";
class AuthService {

    async registerStudent(data: RegisterStudentDTO) {

        const client = await pool.connect();

        try {

            await client.query("BEGIN");

            // Email Exists

            const emailExists =
                await authRepository.findUserByEmail(
                    client,
                    data.email
                );

            if (emailExists) {
                throw new Error("EMAIL_EXISTS");
            }

            // Enrollment Exists

            const enrollmentExists =
                await authRepository.findStudentByEnrollment(
                    client,
                    data.enrollmentNumber
                );

            if (enrollmentExists) {
                throw new Error("ENROLLMENT_EXISTS");
            }

            // Device Exists

            const deviceExists =
                await authRepository.findStudentByDeviceId(
                    client,
                    data.deviceId
                );

            if (deviceExists) {
                throw new Error("DEVICE_EXISTS");
            }

            // Department Exists

            const department =
                await authRepository.findDepartment(
                    client,
                    data.departmentId
                );

            if (!department) {
                throw new Error("INVALID_DEPARTMENT");
            }

            const passwordHash =
                await hashPassword(data.password);

            const user =
                await authRepository.createUser(client, {
                    name: data.name,
                    email: data.email,
                    passwordHash,
                    role: "student",
                });

            const student =
                await authRepository.createStudent(client, {
                    userId: user.id,
                    enrollmentNumber: data.enrollmentNumber,
                    departmentId: data.departmentId,
                    semester: data.semester,
                    section: data.section,
                    rollNumber: data.rollNumber,
                    deviceId: data.deviceId,
                });

            const payload = {
                userId: user.id,
                studentId: student.id,
                role: "student",
            };

            const accessToken =
                generateAccessToken(payload);

            const refreshToken =
                generateRefreshToken(payload);

            await authRepository.saveRefreshToken(
                client,
                user.id,
                refreshToken
            );

            await client.query("COMMIT");

            return {

                success: true,

                message:
                    "Student registered successfully.",

                student: {

                    id: student.id,

                    name: user.name,

                    email: user.email,

                    enrollmentNumber:
                        data.enrollmentNumber,

                },

                tokens: {

                    accessToken,

                    refreshToken,

                },

            };

        } catch (error) {

            await client.query("ROLLBACK");

            throw error;

        } finally {

            client.release();

        }

    }

    async loginStudent(data: LoginStudentDTO) {

        const client = await pool.connect();

        try {

            const student =
                await authRepository.loginStudent(
                    client,
                    data.enrollmentNumber
                );

            if (!student) {

                throw new Error("INVALID_CREDENTIALS");

            }

            if (!student.is_active) {

                throw new Error("ACCOUNT_DISABLED");

            }

            const passwordMatched =
                await comparePassword(
                    data.password,
                    student.password_hash
                );

            if (!passwordMatched) {

                throw new Error("INVALID_CREDENTIALS");

            }

            if (student.device_id !== data.deviceId) {

                throw new Error("INVALID_DEVICE");

            }

            const payload = {

                userId: student.user_id,

                studentId: student.student_id,

                role: student.role

            };

            const accessToken =
                generateAccessToken(payload);

            const refreshToken =
                generateRefreshToken(payload);

            await authRepository.updateRefreshToken(

                client,

                student.user_id,

                refreshToken

            );

            return {

                success: true,

                message: "Login Successful",

                student: {

                    id: student.student_id,

                    name: student.name,

                    email: student.email

                },

                tokens: {

                    accessToken,

                    refreshToken

                }

            };

        }

        finally {

            client.release();

        }

    }

    async refreshToken(refreshToken: string) {

        const client = await pool.connect();

        try {

            await client.query("BEGIN");

            // Verify JWT

            const decoded = jwt.verify(
                refreshToken,
                process.env.REFRESH_SECRET!
            ) as any;

            // Check database

            const storedToken =
                await authRepository.findRefreshToken(
                    client,
                    refreshToken
                );

            if (!storedToken) {
                throw new Error("INVALID_REFRESH_TOKEN");
            }

            // Generate payload

            const payload = {

                userId: decoded.userId,

                studentId: decoded.studentId,

                role: decoded.role

            };

            // New Tokens

            const newAccessToken =
                generateAccessToken(payload);

            const newRefreshToken =
                generateRefreshToken(payload);

            // Rotation

            await authRepository.deleteRefreshToken(
                client,
                refreshToken
            );

            await authRepository.saveRefreshToken(
                client,
                decoded.userId,
                newRefreshToken
            );

            await client.query("COMMIT");

            return {

                success: true,

                message: "Token refreshed successfully.",

                tokens: {

                    accessToken: newAccessToken,

                    refreshToken: newRefreshToken

                }

            };

        }

        catch (error) {

            await client.query("ROLLBACK");

            if (
                error instanceof jwt.TokenExpiredError
            ) {

                throw new Error("REFRESH_TOKEN_EXPIRED");

            }

            throw error;

        }

        finally {

            client.release();

        }

    }

    async logout(refreshToken: string) {

        const client = await pool.connect();

        try {

            await client.query("BEGIN");

            // Verify refresh token
            jwt.verify(
                refreshToken,
                process.env.REFRESH_SECRET!
            );

            // Check if token exists
            const token =
                await authRepository.findRefreshToken(
                    client,
                    refreshToken
                );

            if (!token) {
                throw new Error("INVALID_REFRESH_TOKEN");
            }

            // Delete refresh token
            await authRepository.deleteRefreshToken(
                client,
                refreshToken
            );

            await client.query("COMMIT");

            return {
                success: true,
                message: "Logout successful."
            };

        } catch (error) {

            await client.query("ROLLBACK");

            if (error instanceof jwt.TokenExpiredError) {
                throw new Error("REFRESH_TOKEN_EXPIRED");
            }

            throw error;

        } finally {

            client.release();

        }

    }

}

export const authService = new AuthService();