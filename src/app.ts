import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import { pool } from "./config/db";
import { errorHandler } from "./middlewares/error.middleware";
import authrouter from "./routes/auth.routes";
import router from "./routes/test.routes";
import studentRoutes from "./routes/student.routes";
import DepartmentRouter from "./routes/department.routes";
import FacultyRouter from "./routes/faculty.routes";

dotenv.config();

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

// only testing
app.use("/api/test", router);


// auth routes
app.use("/api/auth", authrouter);


// student protected routes
app.use("/api/student", studentRoutes);

// Department routes
app.use("/api/department", DepartmentRouter);

// faculty routes
app.use("/api/faculty", FacultyRouter);

app.get("/db", async (req, res) => {
    try {
        const result = await pool
            .query("SELECT NOW()");

        res.json({
            success: true,
            serverTime: result.rows[0].now,
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: "Database connection failed",
        });
    }
});


app.use(errorHandler);

export default app;