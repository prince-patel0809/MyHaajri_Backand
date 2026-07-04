import { PoolClient } from "pg";

export class AuthRepository {

    async findUserByEmail(client: PoolClient, email: string) {
        const result = await client.query(
            `SELECT id FROM users WHERE email = $1`,
            [email]
        );

        return result.rows[0];
    }

    async findStudentByEnrollment(
        client: PoolClient,
        enrollmentNumber: string
    ) {
        const result = await client.query(
            `SELECT id FROM students WHERE enrollment_number = $1`,
            [enrollmentNumber]
        );

        return result.rows[0];
    }

    async findStudentByDeviceId(
        client: PoolClient,
        deviceId: string
    ) {
        const result = await client.query(
            `SELECT id FROM students WHERE device_id = $1`,
            [deviceId]
        );

        return result.rows[0];
    }

    async findDepartment(
        client: PoolClient,
        departmentId: string
    ) {
        const result = await client.query(
            `SELECT id FROM departments WHERE id = $1`,
            [departmentId]
        );

        return result.rows[0];
    }

    async createUser(
        client: PoolClient,
        data: {
            name: string;
            email: string;
            passwordHash: string;
            role: string;
        }
    ) {

        const result = await client.query(
            `
            INSERT INTO users
            (
                name,
                email,
                password_hash,
                role
            )
            VALUES ($1,$2,$3,$4)
            RETURNING id,name,email
            `,
            [
                data.name,
                data.email,
                data.passwordHash,
                data.role,
            ]
        );

        return result.rows[0];
    }

    async createStudent(
        client: PoolClient,
        data: {
            userId: string;
            enrollmentNumber: string;
            departmentId: string;
            semester: number;
            section: string;
            rollNumber: number;
            deviceId: string;
        }
    ) {

        const result = await client.query(
            `
            INSERT INTO students
            (
                user_id,
                enrollment_number,
                department_id,
                semester,
                section,
                roll_number,
                device_id
            )
            VALUES
            ($1,$2,$3,$4,$5,$6,$7)
            RETURNING id
            `,
            [
                data.userId,
                data.enrollmentNumber,
                data.departmentId,
                data.semester,
                data.section,
                data.rollNumber,
                data.deviceId,
            ]
        );

        return result.rows[0];
    }

    async saveRefreshToken(
        client: PoolClient,
        userId: string,
        token: string
    ) {

        await client.query(
            `
            INSERT INTO refresh_tokens
            (
                user_id,
                token,
                expires_at
            )
            VALUES
            (
                $1,
                $2,
                NOW() + INTERVAL '7 days'
            )
            `,
            [userId, token]
        );

    }


    async loginStudent(
        client: PoolClient,
        enrollmentNumber: string
    ) {

        const result = await client.query(
            `
        SELECT

            s.id as student_id,
            s.device_id,

            u.id as user_id,
            u.name,
            u.email,
            u.password_hash,
            u.role,
            u.is_active

        FROM students s

        INNER JOIN users u
            ON s.user_id = u.id

        WHERE s.enrollment_number = $1
        `,
            [enrollmentNumber]
        );

        return result.rows[0];

    }


    async updateRefreshToken(
        client: PoolClient,
        userId: string,
        token: string
    ) {

        await client.query(

            `
        DELETE FROM refresh_tokens
        WHERE user_id=$1
        `,
            [userId]

        );

        await client.query(

            `
        INSERT INTO refresh_tokens
        (
            user_id,
            token,
            expires_at
        )

        VALUES

        (
            $1,
            $2,
            NOW()+INTERVAL '7 days'
        )
        `,
            [userId, token]

        );

    }


    async findRefreshToken(
        client: PoolClient,
        token: string
    ) {

        const result = await client.query(
            `
        SELECT
            id,
            user_id,
            token,
            expires_at
        FROM refresh_tokens
        WHERE token = $1
        `,
            [token]
        );

        return result.rows[0];

    }


    async deleteRefreshToken(
        client: PoolClient,
        token: string
    ) {

        await client.query(
            `
        DELETE FROM refresh_tokens
        WHERE token = $1
        `,
            [token]
        );

    }


    async deleteAllRefreshTokens(
        client: PoolClient,
        userId: string
    ) {

        await client.query(
            `
        DELETE FROM refresh_tokens
        WHERE user_id = $1
        `,
            [userId]
        );

    }



}



export const authRepository = new AuthRepository();