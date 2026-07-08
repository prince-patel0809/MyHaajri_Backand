import { pool } from "../config/db";
import { departmentRepository } from "../repositories/department.repository";

class DepartmentService {

    async getAllDepartments() {

        const client = await pool.connect();

        try {

            const departments =
                await departmentRepository.getAllDepartments(
                    client
                );

            return {

                success: true,

                count: departments.length,

                departments

            };

        }

        finally {

            client.release();

        }

    }

}

export const departmentService = new DepartmentService();