import { Router } from "express";
import facultyController from "../controllers/faculty.controller";


const FacultyRouter = Router();

FacultyRouter.post(
    "/register",
    facultyController.register
);

FacultyRouter.post("/login", facultyController.login);

export default FacultyRouter;