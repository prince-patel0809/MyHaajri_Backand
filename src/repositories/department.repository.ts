import { PoolClient } from "pg";

class DepartmentRepository {

    async getAllDepartments(client: PoolClient) {

        const result = await client.query(
            `
            SELECT

                id,
                department_name,
                department_code

            FROM departments

            ORDER BY department_name ASC
            `
        );

        return result.rows;

    }






}

export const departmentRepository = new DepartmentRepository();