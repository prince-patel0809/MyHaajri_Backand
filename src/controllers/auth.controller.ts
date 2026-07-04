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


    refreshToken = async (

        req: Request,

        res: Response,

        next: NextFunction

    ) => {

        try {

            const { refreshToken } = req.body;

            const result =
                await authService.refreshToken(
                    refreshToken
                );

            return res.status(200).json(result);

        }

        catch (error) {

            next(error);

        }

    };

    logout = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        try {

            const { refreshToken } = req.body;

            const result =
                await authService.logout(refreshToken);

            return res.status(200).json(result);

        } catch (error) {

            next(error);

        }

    };

}

export const authController = new AuthController();