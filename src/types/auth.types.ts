import { Request } from "express";
export interface RegisterStudentDTO {
    name: string;
    email: string;
    password: string;
    enrollmentNumber: string;
    departmentId: string;
    semester: number;
    section: string;
    rollNumber: number;
    deviceId: string;
}

export interface LoginStudentDTO {
    enrollmentNumber: string;
    password: string;
    deviceId: string;
}

