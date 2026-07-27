import { Router } from "express";
import facultyController from "../controllers/faculty.controller";


const FacultyRouter = Router();

FacultyRouter.post(
    "/register",
    facultyController.register
);

export default FacultyRouter;