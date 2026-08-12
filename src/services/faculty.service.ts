import bcrypt from "bcrypt";
import { addSubjectSchema, createLectureSchema, loginFacultySchema, RegisterFacultyInput, registerFacultySchema } from "../validations/auth.validation";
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
                userId: user.id,
                role: user.role
            });

            const refreshToken = generateRefreshToken({
                userId: user.id,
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


    async login(data: any) {

        const validatedData = loginFacultySchema.parse(data);

        const client = await pool.connect();

        try {

            const faculty =
                await facultyRepository.findFacultyByEmail(
                    client,
                    validatedData.email
                );

            if (!faculty) {
                throw new Error("Invalid email or password.");
            }

            const isMatch = await bcrypt.compare(
                validatedData.password,
                faculty.password_hash
            );

            if (!isMatch) {
                throw new Error("Invalid email or password.");
            }

            const accessToken = generateAccessToken({
                userId: faculty.id,
                role: faculty.role
            });

            const refreshToken = generateRefreshToken({
                userId: faculty.id,
                role: faculty.role
            });

            return {

                success: true,

                message: "Login successful.",

                accessToken,

                refreshToken,

                faculty: {

                    id: faculty.id,
                    name: faculty.name,
                    email: faculty.email,
                    employeeId: faculty.employee_id,
                    departmentId: faculty.department_id,
                    designation: faculty.designation,
                    role: faculty.role

                }

            };

        } finally {

            client.release();

        }

    }



    // Add subject to faculty
    async addSubject(
        userId: string,
        data: any
    ) {

        const validated =
            addSubjectSchema.parse(data);

        const client = await pool.connect();

        try {

            await client.query("BEGIN");

            console.log("Service User ID:", userId)

            const subject =
                await facultyRepository.addSubject(
                    client,
                    validated,
                    userId
                );

            await client.query("COMMIT");

            return {

                success: true,

                message: "Subject added successfully.",

                subject

            };

        } catch (error) {

            await client.query("ROLLBACK");

            throw error;

        } finally {

            client.release();

        }

    }

    // get subjects 
    async getSubjects() {

        const client = await pool.connect();

        try {

            const subjects =
                await facultyRepository.getSubjects(
                    client
                );

            return {

                success: true,

                subjects

            };

        } finally {

            client.release();

        }

    }


    // async createLecture(
    //     userId: string,
    //     data: any
    // ) {

    //     const validated = createLectureSchema.parse(data);

    //     const client = await pool.connect();

    //     try {

    //         await client.query("BEGIN");

    //         // Get faculty record using users.id
    //         const faculty =
    //             await facultyRepository.getFacultyByUserId(
    //                 client,
    //                 userId
    //             );

    //         if (!faculty) {
    //             throw new Error("Faculty not found.");
    //         }

    //         // Check active lecture using faculty.id
    //         const activeLecture =
    //             await facultyRepository.getActiveLecture(
    //                 client,
    //                 faculty.id,
    //                 validated.section
    //             );

    //         if (activeLecture) {
    //             throw new Error("You already have an active lecture.");
    //         }

    //         // Create lecture using faculty.id
    //         const lecture =
    //             await facultyRepository.createLecture(
    //                 client,
    //                 validated,
    //                 faculty.id
    //             );

    //         await client.query("COMMIT");

    //         return {
    //             success: true,
    //             message: "Lecture session created successfully.",
    //             lecture
    //         };

    //     } catch (error) {

    //         await client.query("ROLLBACK");
    //         throw error;

    //     } finally {

    //         client.release();

    //     }

    // }


    // get lecture 
    async getLectureSessions(userId: string) {

    const client = await pool.connect();

    try {

        // Get faculty record using logged-in user's ID
        const faculty =
            await facultyRepository.getFacultyByUserId(
                client,
                userId
            );

        if (!faculty) {
            throw new Error("Faculty not found.");
        }

        // Get lectures created by this faculty
        const lectures =
            await facultyRepository.getLectureSessionsByFaculty(
                client,
                faculty.id
            );

        return {

            success: true,

            message: "Lecture sessions fetched successfully.",

            data: lectures

        };

    } finally {

        client.release();

    }

}


async createLecture(
    userId: string,
    data: any
) {

    const validated =
        createLectureSchema.parse(data);

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // 1. Get faculty
        const faculty =
            await facultyRepository.getFacultyByUserId(
                client,
                userId
            );

        if (!faculty) {
            throw new Error(
                "Faculty profile not found."
            );
        }

        // 2. Get subject
        const subject =
            await facultyRepository.getSubjectForLecture(
                client,
                validated.subjectId
            );

        if (!subject) {
            throw new Error(
                "Subject not found."
            );
        }

        if (!subject.is_active) {
            throw new Error(
                "Subject is inactive."
            );
        }

    

        // 4. Check active lecture
        const activeLecture =
            await facultyRepository.getActiveLecture(
                client,
                faculty.id,
                subject.department_id,
                subject.semester,
                validated.section
            );

        if (activeLecture) {
            throw new Error(
                "An active lecture already exists for this class."
            );
        }

        // 5. Create lecture
        const lecture =
            await facultyRepository.createLecture(
                client,
                validated,
                faculty.id,
                subject.department_id,
                subject.semester
            );

        await client.query("COMMIT");

        return {

            success: true,

            message:
                "Lecture session started successfully.",

            lecture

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