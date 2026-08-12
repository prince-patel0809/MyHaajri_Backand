import { NextFunction, Request, Response } from "express";
import facultyService from "../services/faculty.service";


class FacultyController {

    async register(req: Request, res: Response) {

        try {

            const result = await facultyService.register(req.body);

            return res.status(201).json(result);

        } catch (error: any) {

            return res.status(400).json({

                success: false,

                message: error.message || "Registration failed."

            });

        }

    }


    async login(req: Request, res: Response) {

        try {

            const result = await facultyService.login(req.body);

            return res.status(200).json(result);

        } catch (error: any) {

            return res.status(400).json({

                success: false,
                message: error.message

            });

        }

    }

    async addSubject(
        req: Request,
        res: Response
    ) {

        try {

            console.log(req.user);

            const result =
                await facultyService.addSubject(
                    req.user!.userId,
                    req.body
                );

            return res.status(201).json(result);

        } catch (error: any) {

            return res.status(400).json({

                success: false,

                message: error.message

            });

        }

    }

    // get subjects
    async getSubjects(
        req: Request,
        res: Response
    ) {

        try {

            const result =
                await facultyService.getSubjects();

            return res.status(200).json(result);

        } catch (error: any) {

            return res.status(400).json({

                success: false,

                message: error.message

            });

        }

    }

    // create lecture 
    // async createLecture(
    //     req: Request,
    //     res: Response
    // ) {

    //     try {

    //         const result =
    //             await facultyService.createLecture(
    //                 req.user!.userId,
    //                 req.body
    //             );

    //         return res.status(201).json(result);

    //     } catch (error: any) {

    //         return res.status(400).json({

    //             success: false,

    //             message: error.message

    //         });

    //     }

    // }

    async getLectureSessions(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const result =
            await facultyService.getLectureSessions(
                req.user!.userId
            );

        return res.status(200).json(result);

    } catch (error) {

        next(error);

    }

}

async createLecture(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const result =
            await facultyService.createLecture(
                req.user!.userId,
                req.body
            );

        res.status(201).json(result);

    } catch (error) {

        next(error);

    }

}

}

export default new FacultyController();