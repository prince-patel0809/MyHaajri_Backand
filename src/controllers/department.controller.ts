import { Request, Response, NextFunction } from "express";
import { departmentService } from "../services/department.service";

class DepartmentController {

    getAllDepartments = async (

        req: Request,

        res: Response,

        next: NextFunction

    ) => {

        try {

            const result =
                await departmentService.getAllDepartments();

            return res.status(200).json(result);

        }

        catch (error) {

            next(error);

        }

    };

}

export const departmentController =
    new DepartmentController();