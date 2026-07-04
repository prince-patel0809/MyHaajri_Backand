import "express";

declare global {
    namespace Express {
        interface UserPayload {
            userId: string;
            studentId?: string;
            facultyId?: string;
            role: "student" | "faculty" | "admin";
        }

        interface Request {
            user?: UserPayload;
        }
    }
}

export { };