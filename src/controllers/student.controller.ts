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


async markAttendance(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const { lectureId } = req.params;

        if (!lectureId) {
            res.status(400).json({
                success: false,
                message: "Lecture ID is required."
            });
            return;
        }

        const result =
            await studentService.markAttendance(
                req.user!.userId,
                Array.isArray(lectureId) ? lectureId[0] : lectureId,
                req.body
            );

        res.status(200).json(result);

    } catch (error) {

        next(error);

    }
}


// student attendance history
async getAttendanceHistory(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const result =
            await studentService.getAttendanceHistory(
                req.user!.userId
            );

        res.status(200).json(result);

    } catch (error) {

        next(error);

    }
}










}

export const studentController =
    new StudentController();