import { PoolClient } from "pg";
import { CreateLectureInput } from "../validations/auth.validation";

class FacultyRepository {

    // Check if email already exists
    async findUserByEmail(
        client: PoolClient,
        email: string
    ) {

        const query = `
            SELECT id, email
            FROM users
            WHERE email = $1
        `;

        const result = await client.query(query, [email]);

        return result.rows[0];
    }

    // Create user
    async createUser(
        client: PoolClient,
        data: {
            name: string;
            email: string;
            password: string;
        }
    ) {

        const query = `
         INSERT INTO users
    (
        name,
        email,
        password_hash,
        role
    )
    VALUES
    (
        $1,
        $2,
        $3,
        'faculty'
    )
    RETURNING id, role
    `;

        const values = [
            data.name,
            data.email,
            data.password
        ];

        const result = await client.query(query, values);

        return result.rows[0];
    }

    // Create faculty
    async createFaculty(
        client: PoolClient,
        data: {
            userId: string;
            employeeId: string;
            departmentId: string;
            designation: string;
        }
    ) {

        const query = `
            INSERT INTO faculty
            (
                user_id,
                employee_id,
                department_id,
                designation
            )
            VALUES
            (
                $1,
                $2,
                $3,
                $4
            )
            RETURNING *
        `;

        const values = [
            data.userId,
            data.employeeId,
            data.departmentId,
            data.designation
        ];

        const result = await client.query(query, values);

        return result.rows[0];
    }


    async findFacultyByEmail(
        client: PoolClient,
        email: string
    ) {

        const query = `
        SELECT
            u.id,
            u.name,
            u.email,
            u.password_hash,
            u.role,
            f.employee_id,
            f.department_id,
            f.designation
        FROM users u
        JOIN faculty f
            ON u.id = f.user_id
        WHERE u.email = $1
    `;

        const result = await client.query(query, [email]);

        return result.rows[0];
    }


    // Add subject to faculty
    async addSubject(
        client: PoolClient,
        data: any,
        userId: string
    ) {

        const query = `
        INSERT INTO subjects
        (
            name,
            code,
            description,
            department_id,
            semester,
            branch,
            credits,
            total_lectures,
            subject_type,
            minimum_attendance_percentage,
            is_active,
            created_by,
            updated_by
        )
        VALUES
        (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
            true,
            $11,
            $11
        )
        RETURNING *
    `;

        const values = [

            data.name,
            data.code,
            data.description,
            data.departmentId,
            data.semester,
            data.branch,
            data.credits,
            data.totalLectures,
            data.subjectType,
            data.minimumAttendancePercentage,
            userId

        ];

        console.log("Repository User ID:", userId)

        const result = await client.query(query, values);

        return result.rows[0];

    }

    // async getFacultyByUserId(
    //     client: PoolClient,
    //     userId: string
    // ) {

    //     const query = `
    //     SELECT
    //         id,
    //         user_id
    //     FROM faculty
    //     WHERE user_id = $1
    // `;

    //     const result = await client.query(query, [userId]);

    //     return result.rows[0];

    // }

    // get subject
    async getSubjects(
        client: PoolClient
    ) {

        const query = `
        SELECT

            s.id,

            s.name,

            s.code,

            s.description,

            d.department_name,

            s.semester,

            s.branch,

            s.credits,

            s.total_lectures,

            s.subject_type,

            s.minimum_attendance_percentage,

            s.is_active

        FROM subjects s

        JOIN departments d

        ON d.id = s.department_id

        ORDER BY s.created_at DESC
    `;

        const result =
            await client.query(query);

        return result.rows;

    }


    // async createLecture(
    //     client: PoolClient,
    //     data: any,
    //     facultyId: string
    // ) {

    //     const query = `
    //     INSERT INTO lecture_sessions
    //     (
    //         subject_id,
    //         faculty_id,
    //         latitude,
    //         longitude,
    //         radius,
    //         start_time,
    //         end_time,
    //         status,
    //         department_id,
    //         semester,
    //         section
    //     )
    //     VALUES
    //     (
    //         $1,$2,$3,$4,$5,$6,$7,
    //         'ACTIVE',
    //         $8,$9,$10
    //     )
    //     RETURNING *
    // `;

    //     const values = [

    //         data.subjectId,
    //         facultyId,
    //         data.latitude,
    //         data.longitude,
    //         data.radius,
    //         data.startTime,
    //         data.endTime,
    //         data.departmentId,
    //         data.semester,
    //         data.section

    //     ];

    //     const result = await client.query(query, values);

    //     return result.rows[0];

    // }

    // async getActiveLecture(
    //     client: PoolClient,
    //     facultyId: string,
    //     section: string
    // ) {

    //     const query = `
    //     SELECT id
    //     FROM lecture_sessions
    //     WHERE faculty_id = $1
    //     AND status = 'ACTIVE'
    //     AND section = $2
    //     LIMIT 1
    // `;

    //     const result = await client.query(
    //         query,
    //         [
    //             facultyId,
    //             section
    //         ]
    //     );

    //     return result.rows[0];

    // }

    // get faculty
    async getLectureSessionsByFaculty(
    client: PoolClient,
    facultyId: string
) {

    const query = `
        SELECT

            ls.id AS lecture_id,

            ls.subject_id,
            s.name AS subject_name,
            s.code AS subject_code,

            ls.department_id,
            d.department_name,

            ls.semester,
            ls.section,

            ls.latitude,
            ls.longitude,
            ls.radius,

            ls.start_time,
            ls.end_time,
            ls.status,

            ls.created_at

        FROM lecture_sessions ls

        INNER JOIN subjects s
            ON ls.subject_id = s.id

        INNER JOIN departments d
            ON ls.department_id = d.id

        WHERE ls.faculty_id = $1

        ORDER BY ls.start_time DESC;
    `;

    const result = await client.query(
        query,
        [facultyId]
    );

    return result.rows;
}


async getFacultyByUserId(
    client: PoolClient,
    userId: string
) {

    const query = `
        SELECT
            id,
            user_id,
            department_id,
            employee_id,
            designation
        FROM faculty
        WHERE user_id = $1
        LIMIT 1;
    `;

    const result = await client.query(
        query,
        [userId]
    );

    return result.rows[0] || null;
}

async getSubjectForLecture(
    client: PoolClient,
    subjectId: string
) {

    const query = `
        SELECT
            id,
            name,
            code,
            department_id,
            semester,
            is_active
        FROM subjects
        WHERE id = $1
        LIMIT 1;
    `;

    const result = await client.query(
        query,
        [subjectId]
    );

    return result.rows[0] || null;
}

async getActiveLectures(
    client: PoolClient,
    facultyId: string,
    departmentId: string,
    semester: number,
    section: string
) {

    const query = `
        SELECT
            id,
            subject_id,
            start_time,
            end_time,
            status
        FROM lecture_sessions
        WHERE faculty_id = $1
        AND department_id = $2
        AND semester = $3
        AND section = $4
        AND status = 'ACTIVE'
        AND start_time <= CURRENT_TIMESTAMP
        AND end_time > CURRENT_TIMESTAMP
        LIMIT 1;
    `;

    const result = await client.query(
        query,
        [
            facultyId,
            departmentId,
            semester,
            section
        ]
    );

    return result.rows[0] || null;
}

async createLecture(
    client: PoolClient,
    data: any,
    facultyId: string,
    departmentId: string,
    semester: number
) {

    console.log("========== CREATE LECTURE ==========");

    console.log("Department ID:", departmentId);
    console.log("Semester:", semester);
    console.log("Faculty ID:", facultyId);

    const query = `
        INSERT INTO lecture_sessions
        (
            subject_id,
            faculty_id,
            latitude,
            longitude,
            radius,
            start_time,
            end_time,
            status,
            department_id,
            semester,
            section
        )
        VALUES
        (
            $1,
            $2,
            $3,
            $4,
            $5,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP + ($6 * INTERVAL '1 minute'),
            'ACTIVE',
            $7,
            $8,
            $9
        )
        RETURNING *;
    `;

    const values = [
        data.subjectId,       // $1
        facultyId,            // $2
        data.latitude,        // $3
        data.longitude,       // $4
        data.radius,          // $5
        data.durationMinutes, // $6
        departmentId,         // $7 ← from subject
        semester,             // $8 ← from subject
        data.section          // $9
    ];

    console.log("INSERT VALUES:", values);

    const result =
        await client.query(query, values);

    console.log(
        "CREATED LECTURE:",
        result.rows[0]
    );

    return result.rows[0];
}

async getLectureAttendance(
    client: PoolClient,
    lectureId: string
) {

    const query = `
        SELECT
            s.enrollment_number,
            u.name AS student_name,
            u.email,
            s.semester,
            s.section,

            COALESCE(a.status, 'ABSENT') AS status,

            a.marked_at,
            a.latitude,
            a.longitude,
            a.device_id

        FROM lecture_sessions ls

        JOIN students s
            ON s.department_id = ls.department_id
            AND s.semester = ls.semester
            AND s.section = ls.section

        JOIN users u
            ON s.user_id = u.id

        LEFT JOIN attendance a
            ON a.lecture_id = ls.id
            AND a.student_id = s.id

        WHERE ls.id = $1

        ORDER BY s.enrollment_number;
    `;

    const result = await client.query(
        query,
        [lectureId]
    );

    return result.rows;
}


async endLecture(
    client: PoolClient,
    lectureId: string,
    facultyId: string
) {

    const query = `
        UPDATE lecture_sessions
        SET
            status = 'INACTIVE',
            end_time = CURRENT_TIMESTAMP
        WHERE id = $1
        AND faculty_id = $2
        AND status = 'ACTIVE'

        RETURNING *;
    `;

    const result = await client.query(
        query,
        [lectureId, facultyId]
    );

    return result.rows[0] || null;
}

async getActiveLectureById(
    client: PoolClient,
    lectureId: string,
    facultyId: string
) {

    const query = `
        SELECT
            ls.*,
            s.name AS subject_name,
            s.code AS subject_code,
            d.department_name
        FROM lecture_sessions ls

        JOIN subjects s
            ON ls.subject_id = s.id

        JOIN departments d
            ON ls.department_id = d.id

        WHERE ls.id = $1
        AND ls.faculty_id = $2
        AND ls.status = 'ACTIVE'

        LIMIT 1;
    `;

    const result = await client.query(
        query,
        [lectureId, facultyId]
    );

    return result.rows[0] || null;
}


async getActiveLecture(
    client: PoolClient,
    facultyId: string,
    lectureId: string
) {

    const query = `
        SELECT
            ls.*,
            s.name AS subject_name,
            s.code AS subject_code,
            d.department_name
        FROM lecture_sessions ls

        JOIN subjects s
            ON ls.subject_id = s.id

        JOIN departments d
            ON ls.department_id = d.id

        WHERE ls.faculty_id = $1
        AND ls.id = $2
        AND ls.status = 'ACTIVE'

        LIMIT 1;
    `;

    const result = await client.query(
        query,
        [facultyId, lectureId]
    );

    return result.rows[0] || null;
}

async createLectureFromExisting(
    client: PoolClient,
    lectureId: string,
    durationMinutes: number
) {

    const query = `
        INSERT INTO lecture_sessions
        (
            subject_id,
            faculty_id,
            latitude,
            longitude,
            radius,
            start_time,
            end_time,
            status,
            department_id,
            semester,
            section
        )
        SELECT
            subject_id,
            faculty_id,
            latitude,
            longitude,
            radius,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP +
                ($2 * INTERVAL '1 minute'),
            'ACTIVE',
            department_id,
            semester,
            section
        FROM lecture_sessions
        WHERE id = $1

        RETURNING *;
    `;

    const result = await client.query(
        query,
        [
            lectureId,
            durationMinutes
        ]
    );

    return result.rows[0] || null;
}


async reactivateLecture(
    client: PoolClient,
    lectureId: string,
    facultyId: string,
    durationMinutes: number
) {

    const query = `
        UPDATE lecture_sessions
        SET
            status = 'ACTIVE',
            start_time = CURRENT_TIMESTAMP,
            end_time = CURRENT_TIMESTAMP
                + ($3 * INTERVAL '1 minute')
        WHERE id = $1
        AND faculty_id = $2
        AND status = 'INACTIVE'

        RETURNING *;
    `;

    const result = await client.query(
        query,
        [
            lectureId,
            facultyId,
            durationMinutes
        ]
    );

    return result.rows[0] || null;
}

async getLectureByIdForFaculty(
    client: PoolClient,
    lectureId: string,
    facultyId: string
) {

    const query = `
        SELECT
            id,
            subject_id,
            faculty_id,
            department_id,
            semester,
            section,
            status,
            start_time,
            end_time
        FROM lecture_sessions
        WHERE id = $1
        AND faculty_id = $2
        LIMIT 1;
    `;

    const result = await client.query(
        query,
        [
            lectureId,
            facultyId
        ]
    );

    return result.rows[0] || null;
}

// get subjects of the Faculty
async getFacultySubjects(
    client: PoolClient,
    facultyId: string
) {

    const query = `
        SELECT
            s.id AS subject_id,
            s.name AS subject_name,
            s.code AS subject_code,

            d.id AS department_id,
            d.department_name,

            ls.semester,
            ls.section,

            COUNT(ls.id) AS total_lectures,

            MAX(ls.start_time) AS last_lecture_date

        FROM lecture_sessions ls

        JOIN subjects s
            ON ls.subject_id = s.id

        JOIN departments d
            ON ls.department_id = d.id

        WHERE ls.faculty_id = $1

        GROUP BY
            s.id,
            s.name,
            s.code,
            d.id,
            d.department_name,
            ls.semester,
            ls.section

        ORDER BY
            MAX(ls.start_time) DESC;
    `;

    const result = await client.query(
        query,
        [facultyId]
    );

    return result.rows;
}

// lecture history for a subject
async getSubjectDetails(
    client: PoolClient,
    facultyId: string,
    subjectId: string
) {

    // -----------------------------------------
    // 1. Get subject information
    // -----------------------------------------

    const subjectQuery = `
        SELECT
            s.id AS subject_id,
            s.name AS subject_name,
            s.code AS subject_code,

            d.id AS department_id,
            d.department_name,

            s.semester

        FROM subjects s

        JOIN departments d
            ON s.department_id = d.id

        WHERE s.id = $1

        AND EXISTS (
            SELECT 1
            FROM lecture_sessions ls
            WHERE ls.subject_id = s.id
            AND ls.faculty_id = $2
        )

        LIMIT 1;
    `;

    const subjectResult = await client.query(
        subjectQuery,
        [
            subjectId,
            facultyId
        ]
    );

    if (subjectResult.rows.length === 0) {
        return null;
    }

    const subject = subjectResult.rows[0];


    // -----------------------------------------
    // 2. Get active lectures
    // -----------------------------------------

    const activeLectureQuery = `
        SELECT
            ls.id AS lecture_id,

            ls.start_time,
            ls.end_time,

            ls.status,

            ls.latitude,
            ls.longitude,
            ls.radius,

            ls.department_id,
            ls.semester,
            ls.section,

            COUNT(a.id) AS present_count

        FROM lecture_sessions ls

        LEFT JOIN attendance a
            ON a.lecture_id = ls.id
            AND a.status = 'PRESENT'

        WHERE ls.subject_id = $1
        AND ls.faculty_id = $2
        AND ls.status = 'ACTIVE'

        GROUP BY
            ls.id

        ORDER BY
            ls.start_time DESC;
    `;

    const activeLectureResult =
        await client.query(
            activeLectureQuery,
            [
                subjectId,
                facultyId
            ]
        );


    // -----------------------------------------
    // 3. Get lecture history
    // -----------------------------------------

    const lectureHistoryQuery = `
        SELECT
            ls.id AS lecture_id,

            ls.start_time,
            ls.end_time,

            ls.status,

            ls.department_id,
            ls.semester,
            ls.section,

            COUNT(a.id)
                FILTER (
                    WHERE a.status = 'PRESENT'
                ) AS present_count,

            COUNT(a.id)
                FILTER (
                    WHERE a.status = 'ABSENT'
                ) AS absent_count

        FROM lecture_sessions ls

        LEFT JOIN attendance a
            ON a.lecture_id = ls.id

        WHERE ls.subject_id = $1
        AND ls.faculty_id = $2

        GROUP BY
            ls.id

        ORDER BY
            ls.start_time DESC;
    `;

    const lectureHistoryResult =
        await client.query(
            lectureHistoryQuery,
            [
                subjectId,
                facultyId
            ]
        );


    return {
        subject,
        activeLectures:
            activeLectureResult.rows,
        lectures:
            lectureHistoryResult.rows
    };
}


// history lectures excel

async getLectureForExcel(
    client: PoolClient,
    facultyId: string,
    lectureId: string
) {
    const query = `
        SELECT
            ls.id AS lecture_id,
            ls.start_time,
            ls.end_time,
            ls.status,

            s.id AS subject_id,
            s.name AS subject_name,
            s.code AS subject_code,

            d.department_name,

            ls.semester,
            ls.section

        FROM lecture_sessions ls

        JOIN subjects s
            ON s.id = ls.subject_id

        JOIN departments d
            ON d.id = ls.department_id

        WHERE ls.id = $1
        AND ls.faculty_id = $2

        LIMIT 1;
    `;

    const result = await client.query(query, [
        lectureId,
        facultyId
    ]);

    return result.rows[0] || null;
}



}

export default new FacultyRepository();