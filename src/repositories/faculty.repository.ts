import { PoolClient } from "pg";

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

}




export default new FacultyRepository();