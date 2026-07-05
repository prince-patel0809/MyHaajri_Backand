import { pool } from "../config/db";

import { LoginStudentDTO, RegisterStudentDTO } from "../types/auth.types";
import { comparePassword, hashPassword } from "../utils/password";
import {
    generateAccessToken,
    generatePasswordResetToken,
    generateRefreshToken,
    verifyPasswordResetToken,
} from "../utils/jwt";
import { authRepository } from "../repositories/auth.repositories";
import jwt from "jsonwebtoken";
import { generateOTP } from "../utils/otp";
import { compareHash, hashValue } from "../utils/hash";
import { sendOTPEmail } from "../utils/mail";
import bcrypt from "bcrypt";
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

    async forgotPassword(email: string) {

        const client = await pool.connect();

        try {

            await client.query("BEGIN");

            const user =
                await authRepository.findUserEmail(
                    client,
                    email
                );

            // Security: Don't reveal if the email exists
            if (!user) {

                await client.query("COMMIT");

                return {
                    success: true,
                    message:
                        "If an account with this email exists, an OTP has been sent."
                };

            }

            const otp = generateOTP();

            const otpHash = await hashValue(otp);

            await authRepository.deletePreviousOTP(
                client,
                user.id
            );

            await authRepository.saveOTP(
                client,
                user.id,
                otpHash
            );

            await sendOTPEmail(
                user.email,
                user.name,
                otp
            );

            await client.query("COMMIT");

            return {
                success: true,
                message:
                    "If an account with this email exists, an OTP has been sent."
            };

        } catch (error) {

            await client.query("ROLLBACK");
            throw error;

        } finally {

            client.release();

        }

    }

    async verifyOTP(
        email: string,
        otp: string
    ) {

        const client = await pool.connect();

        try {


            await client.query("BEGIN");

            const user =
                await authRepository.findUserByEmail(
                    client,
                    email
                );
            const resetToken = generatePasswordResetToken(user.id);

            if (!user) {
                throw new Error("INVALID_OTP");
            }

            const record =
                await authRepository.getLatestOTP(
                    client,
                    user.id
                );

            if (!record) {
                throw new Error("INVALID_OTP");
            }

            if (record.is_used) {
                throw new Error("OTP_ALREADY_USED");
            }

            if (new Date() > record.expires_at) {
                throw new Error("OTP_EXPIRED");
            }

            const matched =
                await compareHash(
                    otp,
                    record.otp_hash
                );

            if (!matched) {
                throw new Error("INVALID_OTP");
            }

            await authRepository.markOTPUsed(
                client,
                record.id
            );

            await client.query("COMMIT");

            return {

                success: true,

                message: "OTP verified successfully.",
                resetToken: resetToken

            };

        }

        catch (error) {

            await client.query("ROLLBACK");

            throw error;

        }

        finally {

            client.release();

        }

    }

    async resetPassword(
        resetToken: string,
        newPassword: string
    ) {

        const client = await pool.connect();

        try {

            await client.query("BEGIN");

            const payload =
                verifyPasswordResetToken(resetToken);

            const passwordHash =
                await bcrypt.hash(newPassword, 10);

            await authRepository.updatePassword(
                client,
                payload.userId,
                passwordHash
            );

            await authRepository.deleteAllRefreshTokens(
                client,
                payload.userId
            );

            await client.query("COMMIT");

            return {
                success: true,
                message: "Password reset successfully. Please login again."
            };

        } catch (error) {

            await client.query("ROLLBACK");
            throw error;

        } finally {

            client.release();

        }

    }

}

export const authService = new AuthService();