import { Router } from "express";
import facultyController from "../controllers/faculty.controller";
import { authorize } from "../middlewares/role.middleware";
import { authenticate } from "../middlewares/auth.middleware";


const FacultyRouter = Router();

FacultyRouter.post(
    "/register",
    facultyController.register
);

FacultyRouter.post("/login", facultyController.login);

FacultyRouter.post(
    "/add-subject",
    authenticate,
    authorize(["faculty"]),
    facultyController.addSubject
);

FacultyRouter.get(
    "/subjects",
    authenticate,
    authorize(["faculty"]),
    facultyController.getSubjects
);

FacultyRouter.post(
   "/create-lecture",
    authenticate,
    authorize(["faculty"]),
    facultyController.createLecture
);

FacultyRouter.get(
    "/lecture-sessions",
    authenticate,
    authorize(["faculty"]),
    facultyController.getLectureSessions
);

FacultyRouter.post(
    "/lecture/:lectureId/end",
    authenticate,
    authorize(["faculty"]),
    facultyController.endLecture.bind(facultyController)
);

FacultyRouter.patch(
    "/lecture/:lectureId/reactivate",
    authenticate,
    authorize(["faculty"]),
    facultyController.reactivateLecture.bind(
        facultyController
    )
);

FacultyRouter.get(
    "/lecture/subjects",
    authenticate,
    authorize(["faculty"]),
    facultyController.getFacultySubjects.bind(
        facultyController
    )
);

FacultyRouter.get(
    "/subjects/:subjectId",
    authenticate,
    authorize(["faculty"]),
    facultyController.getSubjectDetails.bind(
        facultyController
    )
);

FacultyRouter.get(
    "/lecture/:lectureId/attendance/excel",
    authenticate,
    authorize(["faculty"]),
    facultyController.generateLectureExcel.bind(
        facultyController
    )
);

export default FacultyRouter;