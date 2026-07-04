import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";

const router = Router();

router.get("/me", authenticate, (req, res) => {

    res.json({
        success: true,
        user: req.user
    });

});



router.get(
    "/student",
    authenticate,
    authorize(["student"]),
    (req, res) => {

        res.json({
            success: true,
            message: "Welcome Student",
            user: req.user
        });

    }
);

/**
 * Faculty Only
 */
router.get(
    "/faculty",
    authenticate,
    authorize(["faculty"]),
    (req, res) => {

        res.json({
            success: true,
            message: "Welcome Faculty"
        });

    }
);

/**
 * Admin Only
 */
router.get(
    "/admin",
    authenticate,
    authorize(["admin"]),
    (req, res) => {

        res.json({
            success: true,
            message: "Welcome Admin"
        });

    }
);

/**
 * Student + Faculty
 */
router.get(
    "/dashboard",
    authenticate,
    authorize(["student", "faculty"]),
    (req, res) => {

        res.json({
            success: true,
            message: "Dashboard Access Granted"
        });

    }
);

export default router;