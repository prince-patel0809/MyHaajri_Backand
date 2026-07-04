import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

interface AuthPayload extends JwtPayload {
    userId: string;
    studentId?: string;
    facultyId?: string;
    role: "student" | "faculty" | "admin";
}

export const authenticate = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader) {
            res.status(401).json({
                success: false,
                message: "Authorization header is missing."
            });
            return;
        }

        if (!authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                message: "Authorization header must start with 'Bearer '."
            });
            return;
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET!
        ) as AuthPayload;

        req.user = {
            userId: decoded.userId,
            studentId: decoded.studentId,
            facultyId: decoded.facultyId,
            role: decoded.role
        };

        next();

    } catch (error) {

        if (error instanceof jwt.TokenExpiredError) {
            res.status(401).json({
                success: false,
                message: "Access token has expired."
            });
            return;
        }

        if (error instanceof jwt.JsonWebTokenError) {
            res.status(401).json({
                success: false,
                message: "Invalid access token."
            });
            return;
        }

        res.status(500).json({
            success: false,
            message: "Authentication failed."
        });
    }
};