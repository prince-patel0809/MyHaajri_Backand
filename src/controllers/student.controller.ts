import { Request, Response, NextFunction } from "express";
import { studentService } from "../services/student.service";


class StudentController {

    getProfile = async (

        req: Request,

        res: Response,

        next: NextFunction

    ) => {

        try {

            const result =
                await studentService.getProfile(
                    req.user!.userId
                );

            return res.status(200).json(result);

        }

        catch (error) {

            next(error);

        }

    };



    /**
    * GET /api/student/dashboard
    */
    getDashboard = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {



            const result = await studentService.getDashboard(req.user!.userId);

            res.status(200).json(result);

        } catch (error) {

            next(error);

        }

    };



    // get lectures
    getActiveLectures = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {

    try {

        const result =
            await studentService.getActiveLectures(
                req.user!.userId
            );

        res.status(200).json(result);

    } catch (error) {

        next(error);

    }

};










}

export const studentController =
    new StudentController();