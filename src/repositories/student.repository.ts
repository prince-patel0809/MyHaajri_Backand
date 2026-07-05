import { PoolClient } from "pg";

class StudentRepository {

    async getStudentProfile(
        client: PoolClient,
        studentId: string
    ) {

        const result = await client.query(
            `
            SELECT

                s.id,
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

            WHERE s.id = $1
            `,
            [studentId]
        );

        return result.rows[0];

    }

}

export const studentRepository = new StudentRepository();