import bcrypt from "bcrypt";
import { RegisterFacultyInput, registerFacultySchema } from "../validations/auth.validation";
import { pool } from "../config/db";
import facultyRepository from "../repositories/faculty.repository";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt";




class FacultyService {

    async register(data: RegisterFacultyInput) {

        // Validate Request
        const validatedData = registerFacultySchema.parse(data);

        const client = await pool.connect();

        try {

            await client.query("BEGIN");

            // Check Email
            const existingUser =
                await facultyRepository.findUserByEmail(
                    client,
                    validatedData.email
                );

            if (existingUser) {
                throw new Error("Email already registered.");
            }

            // Hash Password
            const hashedPassword =
                await bcrypt.hash(
                    validatedData.password,
                    10
                );

            // Create User
            const user =
                await facultyRepository.createUser(
                    client,
                    {
                        name: validatedData.name,
                        email: validatedData.email,
                        password: hashedPassword
                    }
                );

            // Create Faculty
            await facultyRepository.createFaculty(
                client,
                {
                    userId: user.id,
                    employeeId: validatedData.employeeId,
                    departmentId: validatedData.departmentId,
                    designation: validatedData.designation
                }
            );

            const accessToken = generateAccessToken({
                id: user.id,
                role: user.role
            });

            const refreshToken = generateRefreshToken({
                id: user.id,
                role: user.role
            });

            await client.query("COMMIT");

            return {

                success: true,

                message: "Faculty registered successfully.",

                accessToken,

                refreshToken,

                faculty: {

                    id: user.id,

                    name: validatedData.name,

                    email: validatedData.email,

                    employeeId: validatedData.employeeId,

                    designation: validatedData.designation,

                    departmentId: validatedData.departmentId,

                    role: user.role

                }

            };

        } catch (error) {

            await client.query("ROLLBACK");

            throw error;

        } finally {

            client.release();

        }

    }

}

export default new FacultyService();