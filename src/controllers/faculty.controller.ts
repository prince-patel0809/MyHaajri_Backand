import { Request, Response } from "express";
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

}

export default new FacultyController();