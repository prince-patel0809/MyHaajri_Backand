import { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service";

class AuthController {

    registerStudent = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        try {

            const result = await authService.registerStudent(req.body);

            return res.status(201).json(result);

        } catch (error) {

            next(error);

        }

    };

    loginStudent = async (

        req: Request,

        res: Response,

        next: NextFunction

    ) => {

        try {

            const result =
                await authService.loginStudent(req.body);

            return res.status(200).json(result);

        }

        catch (error) {

            next(error);

        }

    };

}

export const authController = new AuthController();