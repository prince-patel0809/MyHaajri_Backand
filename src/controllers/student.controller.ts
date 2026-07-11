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

    getAttendance = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        try {



            const result = await studentService.getAttendance(req.user!.userId);

            return res.status(200).json(result);

        } catch (error) {

            next(error);

        }

    };


    getNotifications = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        try {

            const result =
                await studentService.getNotifications(
                    req.user!.userId
                );

            return res.status(200).json(result);

        } catch (error) {

            next(error);

        }

    };

    getTodayLectures = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        try {

            const result =
                await studentService.getTodayLectures(
                    req.user!.userId
                );

            return res.status(200).json(result);

        }

        catch (error) {

            next(error);

        }

    };

    getSubjects = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        try {

            const result =
                await studentService.getSubjects(
                    req.user!.userId
                );

            return res.status(200).json(result);

        }

        catch (error) {

            next(error);

        }

    };


}

export const studentController =
    new StudentController();