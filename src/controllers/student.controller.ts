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
                    req.user!.studentId!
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