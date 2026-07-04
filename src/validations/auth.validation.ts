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

export type LoginStudentInput =
    z.infer<typeof loginStudentSchema>;

export type RegisterStudentInput =
    z.infer<typeof registerStudentSchema>;