import { Router } from "express";
import { authController } from "../controllers/auth.controller";

import { loginStudentSchema, registerStudentSchema } from "../validations/auth.validation";
import { validate } from "../middlewares/validate.middleware";

const authrouter = Router();

authrouter.post(
    "/student/register",
    validate(registerStudentSchema),
    authController.registerStudent
);

authrouter.post(

    "/student/login",

    validate(loginStudentSchema),

    authController.loginStudent

);

authrouter.post(
    "/refresh-token",
    authController.refreshToken
);

authrouter.post(
    "/logout",
    authController.logout
);

export default authrouter;