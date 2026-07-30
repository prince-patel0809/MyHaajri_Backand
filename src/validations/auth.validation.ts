import { z } from "zod";

export const registerStudentSchema = z.object({

    name: z
        .string()
        .min(3, "Name must contain at least 3 characters"),

    email: z
        .email("Invalid email address"),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(
            /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])/,
            "Password must contain uppercase, lowercase, number and special character"
        ),

    enrollmentNumber: z
        .string()
        .min(3),

    departmentId: z
        .uuid("Invalid Department ID"),

    semester: z
        .number()
        .min(1)
        .max(8),

    section: z
        .string()
        .min(1),

    rollNumber: z
        .number()
        .positive(),

    deviceId: z
        .string()
        .uuid("Invalid Device ID"),
});

export const loginStudentSchema = z.object({

    enrollmentNumber: z.string().min(1, "Enrollment Number is required"),

    password: z.string().min(1, "Password is required"),

    deviceId: z.string().uuid("Invalid Device ID")

});

export const registerFacultySchema = z.object({

    name: z.string()
        .min(3, "Name must be at least 3 characters"),

    email: z.string()
        .email("Invalid email"),

    password: z.string()
        .min(6, "Password must be at least 6 characters"),

    employeeId: z.string()
        .min(3, "Employee ID is required"),

    departmentId: z.string()
        .uuid("Invalid Department ID"),

    designation: z.string()
        .min(2, "Designation is required")

});

export const loginFacultySchema = z.object({
    email: z.string().email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters")
});

export const addSubjectSchema = z.object({

    name: z.string().min(3),

    code: z.string().min(2),

    description: z.string(),

    departmentId: z.string().uuid(),

    semester: z.number().min(1).max(8),

    branch: z.string(),

    credits: z.number(),

    totalLectures: z.number(),

    subjectType: z.enum([
        "THEORY",
        "PRACTICAL",
        "LAB"
    ]),

    minimumAttendancePercentage: z.number()

});


export const createLectureSchema = z.object({

    subjectId: z.string().uuid(),

    latitude: z.number(),

    longitude: z.number(),

    radius: z.number().positive(),

    startTime: z.string(),

    endTime: z.string(),

    departmentId: z.string().uuid(),

    semester: z.number().min(1).max(8),

    section: z.string().min(1)

});

export type CreateLectureInput =
    z.infer<typeof createLectureSchema>;

export type LoginFacultyInput = z.infer<typeof loginFacultySchema>;

export type RegisterFacultyInput =
    z.infer<typeof registerFacultySchema>;

export type LoginStudentInput =
    z.infer<typeof loginStudentSchema>;

export type RegisterStudentInput =
    z.infer<typeof registerStudentSchema>;