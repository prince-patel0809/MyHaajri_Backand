import { PoolClient } from "pg";

class StudentRepository {

    async getStudentProfile(
        client: PoolClient,
        userId: string
    ) {

        const result = await client.query(
            `
        SELECT

            s.id AS student_id,

            s.enrollment_number,
            s.semester,
            s.section,
            s.roll_number,
            s.device_id,
            s.created_at,

            u.name,
            u.email,
            u.profile_image,
            u.is_verified,
            u.is_active,

            d.department_name,
            d.department_code

        FROM students s

        INNER JOIN users u
            ON s.user_id = u.id

        INNER JOIN departments d
            ON s.department_id = d.id

        WHERE u.id = $1
        `,
            [userId]
        );

        return result.rows[0];

    }




    async getAttendanceSummary(
        client: PoolClient,
        studentId: string
    ) {

        const query = `
        SELECT

            COUNT(*) AS total,

            COUNT(*) FILTER (
                WHERE status = 'Present'
            ) AS present,

            COUNT(*) FILTER (
                WHERE status = 'Absent'
            ) AS absent

        FROM attendance

        WHERE student_id = $1;
    `;

        const result = await client.query(
            query,
            [studentId]
        );

        return result.rows[0];
    }


    async getTodayLectures(
        client: PoolClient
    ) {

        const query = `
        SELECT

            ls.id,

            sb.subject_name,

            u.name AS faculty_name,

            ls.start_time,

            ls.end_time,

            ls.status

        FROM lecture_sessions ls

        INNER JOIN subjects sb
            ON ls.subject_id = sb.id

        INNER JOIN faculty f
            ON ls.faculty_id = f.id

        INNER JOIN users u
            ON f.user_id = u.id

        WHERE DATE(ls.start_time) = CURRENT_DATE

        ORDER BY ls.start_time;
    `;

        const result = await client.query(query);

        return result.rows;
    }


    async getNotificationCount(
        client: PoolClient,
        userId: string
    ) {

        const query = `
        SELECT
            COUNT(*)::int AS count
        FROM notifications
        WHERE user_id = $1
        AND is_read = false;
    `;

        const result = await client.query(
            query,
            [userId]
        );

        return result.rows[0];
    }


    async getAttendanceHistory(
        client: PoolClient,
        studentId: string
    ) {

        const query = `
        SELECT

            a.id,

            a.status,

            a.marked_at,

            ls.start_time,

            ls.end_time,

            sb.subject_name,

            u.name AS faculty_name

        FROM attendance a

        INNER JOIN lecture_sessions ls
            ON a.lecture_id = ls.id

        INNER JOIN subjects sb
            ON ls.subject_id = sb.id

        INNER JOIN faculty f
            ON ls.faculty_id = f.id

        INNER JOIN users u
            ON f.user_id = u.id

        WHERE a.student_id = $1

        ORDER BY a.marked_at DESC;
    `;

        const result = await client.query(
            query,
            [studentId]
        );

        return result.rows;

    }


    async getNotifications(
        client: PoolClient,
        userId: string
    ) {

        const query = `
        SELECT

            id,

            title,

            message,

            is_read,

            created_at

        FROM notifications

        WHERE user_id = $1

        ORDER BY created_at DESC;
    `;

        const result = await client.query(
            query,
            [userId]
        );

        return result.rows;

    }


    async getTodayLecture(
        client: PoolClient,
        userId: string
    ) {

        const query = `
        SELECT

            ls.id AS lecture_id,

            sb.subject_name,
            sb.subject_code,

            u.name AS faculty_name,

            ls.semester,
            ls.section,

            ls.start_time,
            ls.end_time,

            ls.status

        FROM lecture_sessions ls

        INNER JOIN subjects sb
            ON ls.subject_id = sb.id

        INNER JOIN faculty f
            ON ls.faculty_id = f.id

        INNER JOIN users u
            ON f.user_id = u.id

        INNER JOIN students st
            ON st.department_id = ls.department_id

        WHERE

            st.user_id = $1

            AND st.semester = ls.semester

            AND st.section = ls.section

            AND DATE(ls.start_time)=CURRENT_DATE

        ORDER BY ls.start_time ASC;
    `;

        const result = await client.query(
            query,
            [userId]
        );

        return result.rows;

    }


    async getSubjectAttendance(
        client: PoolClient,
        studentId: string
    ) {

        const query = `
        SELECT

            sb.id AS subject_id,

            sb.subject_name,

            sb.subject_code,

            COUNT(a.id) AS total_lectures,

            COUNT(*) FILTER(
                WHERE a.status = 'Present'
            ) AS present,

            COUNT(*) FILTER(
                WHERE a.status = 'Absent'
            ) AS absent

        FROM attendance a

        INNER JOIN lecture_sessions ls
            ON a.lecture_id = ls.id

        INNER JOIN subjects sb
            ON ls.subject_id = sb.id

        WHERE a.student_id = $1

        GROUP BY
            sb.id,
            sb.subject_name,
            sb.subject_code

        ORDER BY sb.subject_name;
    `;

        const result = await client.query(
            query,
            [studentId]
        );

        return result.rows;

    }

    // get lecture
    async getActiveLectures(
    client: PoolClient,
    userId: string
) {

    const query = `
        SELECT
            ls.id AS lecture_id,

            ls.subject_id,
            s.name AS subject_name,
            s.code AS subject_code,

            ls.faculty_id,
            u.name AS faculty_name,

            ls.department_id,
            d.department_name,

            ls.semester,
            ls.section,

            ls.latitude,
            ls.longitude,
            ls.radius,

            ls.start_time,
            ls.end_time,
            ls.status

        FROM lecture_sessions ls

        INNER JOIN subjects s
            ON ls.subject_id = s.id

        INNER JOIN faculty f
            ON ls.faculty_id = f.id

        INNER JOIN users u
            ON f.user_id = u.id

        INNER JOIN departments d
            ON ls.department_id = d.id

        INNER JOIN students st
            ON st.department_id = ls.department_id
            AND st.semester = ls.semester
            AND st.section = ls.section

        WHERE st.user_id = $1

        AND ls.status = 'ACTIVE'

        AND ls.start_time <= CURRENT_TIMESTAMP

        AND ls.end_time > CURRENT_TIMESTAMP

        ORDER BY ls.start_time ASC;
    `;

    const result = await client.query(
        query,
        [userId]
    );

    return result.rows;
}

async getLectureForAttendance(
    client: PoolClient,
    lectureId: string,
    studentUserId: string
) {

    const query = `
        SELECT
            ls.id AS lecture_id,
            ls.status AS lecture_status,
            ls.start_time,
            ls.end_time,
            ls.latitude AS lecture_latitude,
            ls.longitude AS lecture_longitude,
            ls.radius AS lecture_radius,
            ls.department_id AS lecture_department_id,
            ls.semester AS lecture_semester,
            ls.section AS lecture_section,

            s.id AS student_id,
            s.department_id AS student_department_id,
            s.semester AS student_semester,
            s.section AS student_section

        FROM lecture_sessions ls

        JOIN students s
            ON s.user_id = $2

        WHERE ls.id = $1

        LIMIT 1;
    `;

    const result = await client.query(
        query,
        [
            lectureId,
            studentUserId
        ]
    );

    return result.rows[0] || null;
}

async getAttendanceForLecture(
    client: PoolClient,
    lectureId: string,
    studentId: string
) {

    const query = `
        SELECT
            id,
            status,
            marked_at
        FROM attendance
        WHERE lecture_id = $1
        AND student_id = $2
        LIMIT 1;
    `;

    const result = await client.query(
        query,
        [
            lectureId,
            studentId
        ]
    );

    return result.rows[0] || null;
}


async markAttendance(
    client: PoolClient,
    lectureId: string,
    studentId: string,
    latitude: number,
    longitude: number,
    deviceId: string,
    distance: number
) {

    const query = `
        INSERT INTO attendance
        (
            lecture_id,
            student_id,
            status,
            marked_at,
            latitude,
            longitude,
            device_id,
            distance
        )
        VALUES
        (
            $1,
            $2,
            'PRESENT',
            CURRENT_TIMESTAMP,
            $3,
            $4,
            $5,
            $6
        )
        RETURNING *;
    `;

    const result = await client.query(
        query,
        [
            lectureId,
            studentId,
            latitude,
            longitude,
            deviceId,
            distance
        ]
    );

    return result.rows[0];
}


// Attendace History for Student
async getAttendanceHistories(
    client: PoolClient,
    studentUserId: string
) {

    const query = `
        SELECT
            ls.id AS lecture_id,

            s.name AS subject_name,
            s.code AS subject_code,

            d.department_name,

            ls.semester,
            ls.section,

            ls.start_time,
            ls.end_time,

            COALESCE(
                a.status,
                'ABSENT'
            ) AS attendance_status,

            a.marked_at,
            a.distance

        FROM lecture_sessions ls

        JOIN students st
            ON st.department_id = ls.department_id
            AND st.semester = ls.semester
            AND st.section = ls.section

        JOIN subjects s
            ON ls.subject_id = s.id

        JOIN departments d
            ON ls.department_id = d.id

        LEFT JOIN attendance a
            ON a.lecture_id = ls.id
            AND a.student_id = st.id

        WHERE st.user_id = $1

        AND ls.status = 'INACTIVE'

        ORDER BY
            ls.start_time DESC;
    `;

    const result = await client.query(
        query,
        [studentUserId]
    );

    return result.rows;
}


}

export const studentRepository = new StudentRepository();