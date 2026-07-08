import { Router } from "express";
import { departmentController } from "../controllers/department.controller";

const DepartmentRouter = Router();

DepartmentRouter.get(
    "/GetAllDepartments",
    departmentController.getAllDepartments
);

export default DepartmentRouter;