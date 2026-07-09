import { NextFunction, Request, Response } from "express";

export function errorHandler(
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) {

    console.error(err);

    switch (err.message) {

        case "EMAIL_EXISTS":
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });

        case "ENROLLMENT_EXISTS":
            return res.status(409).json({
                success: false,
                message: "Enrollment number is already registered."
            });

        case "DEVICE_EXISTS":
            return res.status(409).json({
                success: false,
                message:
                    "This device is already linked with another student."
            });

        case "INVALID_DEPARTMENT":
            return res.status(404).json({
                success: false,
                message: "Department not found."
            });

        case "INVALID_CREDENTIALS":

            return res.status(401).json({

                success: false,

                message: "Invalid Enrollment Number or Password."

            });

        case "INVALID_DEVICE":

            return res.status(401).json({

                success: false,

                message: "This account is registered on another device."

            });

        case "ACCOUNT_DISABLED":

            return res.status(403).json({

                success: false,

                message: "Your account has been disabled."

            });

        case "INVALID_REFRESH_TOKEN":

            return res.status(401).json({

                success: false,

                message: "Invalid refresh token."

            });

        case "REFRESH_TOKEN_EXPIRED":

            return res.status(401).json({

                success: false,

                message: "Refresh token expired."

            });

        case "INVALID_REFRESH_TOKEN":

            return res.status(401).json({
                success: false,
                message: "Invalid refresh token."
            });

        case "REFRESH_TOKEN_EXPIRED":

            return res.status(401).json({
                success: false,
                message: "Refresh token expired."
            });

        case "STUDENT_NOT_FOUND":

            return res.status(404).json({

                success: false,

                message: "Student not found."

            });


        case "INVALID_OTP":

            return res.status(400).json({

                success: false,

                message: "Invalid OTP."

            });

        case "OTP_EXPIRED":

            return res.status(400).json({

                success: false,

                message: "OTP has expired."

            });

        case "OTP_ALREADY_USED":

            return res.status(400).json({

                success: false,

                message: "OTP has already been used."

            });

        default:
            console.error(err);
            return res.status(500).json({

                success: false,
                message: "Internal Server Error"
            });

    }

}
