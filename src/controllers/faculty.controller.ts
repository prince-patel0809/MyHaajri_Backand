import { NextFunction, Request, Response } from "express";
import facultyService from "../services/faculty.service";
import {
    generateLectureAttendanceExcel
} from "../utils/excel.util";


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


    async login(req: Request, res: Response) {

        try {

            const result = await facultyService.login(req.body);

            return res.status(200).json(result);

        } catch (error: any) {

            return res.status(400).json({

                success: false,
                message: error.message

            });

        }

    }

    async addSubject(
        req: Request,
        res: Response
    ) {

        try {

            console.log(req.user);

            const result =
                await facultyService.addSubject(
                    req.user!.userId,
                    req.body
                );

            return res.status(201).json(result);

        } catch (error: any) {

            return res.status(400).json({

                success: false,

                message: error.message

            });

        }

    }

    // get subjects
    async getSubjects(
        req: Request,
        res: Response
    ) {

        try {

            const result =
                await facultyService.getSubjects();

            return res.status(200).json(result);

        } catch (error: any) {

            return res.status(400).json({

                success: false,

                message: error.message

            });

        }

    }

    // create lecture 
    // async createLecture(
    //     req: Request,
    //     res: Response
    // ) {

    //     try {

    //         const result =
    //             await facultyService.createLecture(
    //                 req.user!.userId,
    //                 req.body
    //             );

    //         return res.status(201).json(result);

    //     } catch (error: any) {

    //         return res.status(400).json({

    //             success: false,

    //             message: error.message

    //         });

    //     }

    // }

    async getLectureSessions(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const result =
            await facultyService.getLectureSessions(
                req.user!.userId
            );

        return res.status(200).json(result);

    } catch (error) {

        next(error);

    }

}

async createLecture(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const result =
            await facultyService.createLecture(
                req.user!.userId,
                req.body
            );

        res.status(201).json(result);

    } catch (error) {

        next(error);

    }

}

async endLecture(
    req: Request,
    res: Response
) {

    try {

        const lectureId = Array.isArray(req.params.lectureId) 
            ? req.params.lectureId[0] 
            : req.params.lectureId;

        if (!lectureId) {

            return res.status(400).json({
                success: false,
                message: "Lecture ID is required."
            });

        }

        const result =
            await facultyService.endLecture(
                req.user!.userId,
                lectureId
            );

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="lecture-${lectureId}-attendance.xlsx"`
        );

        return res.status(200).send(result.file);

    } catch (error: any) {

        return res.status(400).json({

            success: false,

            message: error.message

        });

    }

}

async reactivateLecture(
    req: Request,
    res: Response
) {

    try {

        const lectureId = Array.isArray(req.params.lectureId)
            ? req.params.lectureId[0]
            : req.params.lectureId;

        if (!lectureId) {
            return res.status(400).json({
                success: false,
                message: "Lecture ID is required."
            });
        }

        const result =
            await facultyService.reactivateLecture(
                req.user!.userId,
                lectureId,
                req.body
            );

        return res.status(200).json(result);

    } catch (error: any) {

        return res.status(400).json({

            success: false,

            message: error.message

        });

    }

}


// get subjects by faculty
async getFacultySubjects(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const result =
            await facultyService.getFacultySubjects(
                req.user!.userId
            );

        res.status(200).json(result);

    } catch (error) {

        next(error);

    }

}

// lecture history by subject of facuty
async getSubjectDetails(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const subjectId = Array.isArray(req.params.subjectId)
            ? req.params.subjectId[0]
            : req.params.subjectId;

        if (!subjectId) {

            res.status(400).json({
                success: false,
                message: "Subject ID is required."
            });

            return;
        }

        const result =
            await facultyService.getSubjectDetails(
                req.user!.userId,
                subjectId
            );

        res.status(200).json(result);

    } catch (error) {

        next(error);

    }
}

// lecuture history excel
async generateLectureExcel(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const { lectureId } = req.params;

        if (!lectureId || Array.isArray(lectureId)) {
            res.status(400).json({
                success: false,
                message: "Lecture ID is required."
            });

            return;
        }

        const result =
            await facultyService.generateLectureExcel(
                req.user!.userId,
                lectureId
            );

        const workbook =
            await generateLectureAttendanceExcel(
                result.lecture,
                result.attendance
            );

        const buffer =
            await workbook.xlsx.writeBuffer();

        const subjectCode =
            result.lecture.subject_code
                .replace(/[^a-zA-Z0-9-_]/g, "_");

        const date =
            new Date(result.lecture.start_time)
                .toISOString()
                .split("T")[0];

        const filename =
            `${subjectCode}_Attendance_${date}.xlsx`;

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${filename}"`
        );

        res.send(buffer);

    } catch (error) {

        next(error);

    }
}

}

export default new FacultyController();