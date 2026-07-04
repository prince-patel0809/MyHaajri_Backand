import jwt, { Secret, SignOptions } from "jsonwebtoken";

const JWT_SECRET: Secret = process.env.JWT_SECRET as Secret;
const REFRESH_SECRET: Secret = process.env.REFRESH_SECRET as Secret;

export function generateAccessToken(payload: object): string {
    const options: SignOptions = {
        expiresIn: "1d",
    };

    return jwt.sign(payload, JWT_SECRET, options);
}

export function generateRefreshToken(payload: object): string {
    const options: SignOptions = {
        expiresIn: "7d",
    };

    return jwt.sign(payload, REFRESH_SECRET, options);
}