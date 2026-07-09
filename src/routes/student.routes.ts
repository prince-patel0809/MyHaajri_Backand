import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";

import { studentController } from "../controllers/student.controller";

const studentRoutes = Router();

studentRoutes.get(

    "/profile",

    authenticate,

    authorize(["student"]),

    studentController.getProfile

);

studentRoutes.get(
    "/dashboard",
    authenticate,
    authorize(["student"]),
    studentController.getDashboard
);

studentRoutes.get(
    "/attendance",
    authenticate,
    authorize(["student"]),
    studentController.getAttendance
);

export default studentRoutes;