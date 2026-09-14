import bcrypt from "bcrypt";
import { addSubjectSchema, createLectureSchema, loginFacultySchema, reactivateLectureSchema, RegisterFacultyInput, registerFacultySchema } from "../validations/auth.validation";
import { pool } from "../config/db";
import facultyRepository from "../repositories/faculty.repository";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt";
import ExcelJS from "exceljs";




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

        // 3. Check subject status
        if (!subject.is_active) {
            throw new Error(
                "Subject is inactive."
            );
        }

        console.log("========== CREATE LECTURE ==========");

        console.log(
            "Subject ID:",
            subject.id
        );

        console.log(
            "Department ID:",
            subject.department_id
        );

        console.log(
            "Semester:",
            subject.semester
        );

        console.log(
            "Section:",
            validated.section
        );

        // 4. Check active lecture
        const activeLecture =
            await facultyRepository.getActiveLectures(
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

async endLecture(
    facultyUserId: string,
    lectureId: string
) {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // Get faculty
        const faculty =
            await facultyRepository.getFacultyByUserId(
                client,
                facultyUserId
            );

        if (!faculty) {
            throw new Error("Faculty not found.");
        }

        // Check active lecture
        const lecture =
            await facultyRepository.getActiveLecture(
                client,
                faculty.id,
                lectureId
            );

        if (!lecture) {
            throw new Error(
                "Active lecture not found or you are not authorized to end this lecture."
            );
        }

        // End lecture
        const endedLecture =
            await facultyRepository.endLecture(
                client,
                lectureId,
                faculty.id
            );

        if (!endedLecture) {
            throw new Error(
                "Unable to end lecture."
            );
        }

        // Get attendance
        const attendance =
            await facultyRepository.getLectureAttendance(
                client,
                lectureId
            );

        await client.query("COMMIT");

        // Generate Excel AFTER successful commit
        const workbook = new ExcelJS.Workbook();

        const worksheet =
            workbook.addWorksheet("Attendance");

        // Title
        worksheet.mergeCells("A1:J1");

        worksheet.getCell("A1").value =
            lecture.subject_name;

        worksheet.getCell("A1").font = {
            bold: true,
            size: 16
        };

        // Lecture information
        worksheet.getCell("A3").value = "Subject";
        worksheet.getCell("B3").value =
            lecture.subject_name;

        worksheet.getCell("A4").value = "Subject Code";
        worksheet.getCell("B4").value =
            lecture.subject_code;

        worksheet.getCell("A5").value = "Department";
        worksheet.getCell("B5").value =
            lecture.department_name;

        worksheet.getCell("A6").value = "Semester";
        worksheet.getCell("B6").value =
            lecture.semester;

        worksheet.getCell("A7").value = "Section";
        worksheet.getCell("B7").value =
            lecture.section;

        worksheet.getCell("A8").value = "Start Time";
        worksheet.getCell("B8").value =
            lecture.start_time;

        worksheet.getCell("A9").value = "End Time";
        worksheet.getCell("B9").value =
            endedLecture.end_time;

        // Headers
        worksheet.addRow([]);
worksheet.addRow([
    "Enrollment Number",
    "Student Name",
    "Email",
    "Semester",
    "Section",
    "Status",
    "Marked At",
    "Distance (m)"
]);

        const headerRow =
            worksheet.getRow(11);

        headerRow.font = {
            bold: true
        };

        // Attendance rows
        for (const student of attendance) {

   worksheet.addRow([
        student.enrollment_number,
        student.student_name,
        student.email,
        student.semester,
        student.section,
        student.status,
        student.marked_at,
        student.distance
    ]);

}

        // Column widths
        worksheet.columns = [
    { width: 20 }, // Enrollment Number
    { width: 25 }, // Student Name
    { width: 30 }, // Email
    { width: 12 }, // Semester
    { width: 12 }, // Section
    { width: 15 }, // Status
    { width: 25 }, // Marked At
    { width: 18 }  // Distance
];

        const buffer =
            await workbook.xlsx.writeBuffer();

        return {
            lecture: endedLecture,
            attendance,
            file: Buffer.from(buffer)
        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

}


async reactivateLecture(
    facultyUserId: string,
    lectureId: string,
    data: any
) {

    const validated =
        reactivateLectureSchema
        .parse(data);

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // Get faculty
        const faculty =
            await facultyRepository.getFacultyByUserId(
                client,
                facultyUserId
            );

        if (!faculty) {
            throw new Error("Faculty not found.");
        }

        // Get lecture
        const lecture =
            await facultyRepository.getLectureByIdForFaculty(
                client,
                lectureId,
                faculty.id
            );

        if (!lecture) {
            throw new Error(
                "Lecture not found or you are not authorized."
            );
        }

        // Lecture must be inactive
        if (lecture.status === "ACTIVE") {
            throw new Error(
                "Lecture is already active."
            );
        }

        // Check another active lecture
        const activeLecture =
            await facultyRepository.getActiveLectures(
                client,
                faculty.id,
                lecture.department_id,
                lecture.semester,
                lecture.section
            );

        if (activeLecture) {
            throw new Error(
                "You already have an active lecture for this department, semester and section."
            );
        }

        // Reactivate
        const updatedLecture =
            await facultyRepository.createLectureFromExisting(
                client,
                lectureId,
                validated.durationMinutes
            );

        if (!updatedLecture) {
            throw new Error(
                "Unable to reactivate lecture."
            );
        }

        await client.query("COMMIT");

        return {

            success: true,

            message:
                "Lecture reactivated successfully.",

            lecture: {

                id: updatedLecture.id,

                subjectId:
                    updatedLecture.subject_id,

                departmentId:
                    updatedLecture.department_id,

                semester:
                    updatedLecture.semester,

                section:
                    updatedLecture.section,

                status:
                    updatedLecture.status,

                startTime:
                    updatedLecture.start_time,

                endTime:
                    updatedLecture.end_time,

                durationMinutes:
                    validated.durationMinutes

            }

        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

}


// get subjects by faculty
async getFacultySubjects(
    userId: string
) {

    const client = await pool.connect();

    try {

        // Get faculty using logged-in user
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

const subjects =
    await facultyRepository.getFacultySubjects(
        client,
        faculty.id
    );
        return {

            success: true,

            message:
                "Faculty subjects fetched successfully.",

            data: subjects

        };

    } finally {

        client.release();

    }

}

// lecture history by faculty

async getSubjectDetails(
    userId: string,
    subjectId: string
) {

    const client = await pool.connect();

    try {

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

        // 2. Get subject details
        const result =
            await facultyRepository.getSubjectDetails(
                client,
                faculty.id,
                subjectId
            );

        if (!result) {
            throw new Error(
                "Subject not found or you are not authorized to access this subject."
            );
        }

        return {
            success: true,

            message:
                "Subject details fetched successfully.",

            data: result
        };

    } finally {

        client.release();

    }
}

// excel history lectures
async generateLectureExcel(
    facultyUserId: string,
    lectureId: string
) {
    const client = await pool.connect();

    try {
        const faculty =
            await facultyRepository.getFacultyByUserId(
                client,
                facultyUserId
            );

        if (!faculty) {
            throw new Error("Faculty profile not found.");
        }

        const lecture =
            await facultyRepository.getLectureForExcel(
                client,
                faculty.id,
                lectureId
            );

        if (!lecture) {
            throw new Error(
                "Lecture not found or you are not authorized to access this lecture."
            );
        }

        const attendance =
            await facultyRepository.getLectureAttendance(
                client,
                lectureId
            );

        return {
            lecture,
            attendance
        };

    } finally {
        client.release();
    }
}





}

export default new FacultyService();