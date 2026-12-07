import jwt from "jsonwebtoken";

import { env } from "../config/env";

import { AppError } from "./app-error";

export interface TokenPayload {
    userId: number;
}


// Generate JWT

export function generateToken(
    userId: number
): string {
    const payload: TokenPayload = {
        userId
    };

    const token = jwt.sign(
        payload,
        env.JWT_SECRET!,
        {
            algorithm: "HS256",
            expiresIn: env.JWT_EXPIRES_IN
        }
    );

    return token;
}


// Verify JWT

export function verifyToken(
    token: string
): TokenPayload {
    try {
        const decoded = jwt.verify(
            token,
            env.JWT_SECRET!,
            {
                algorithms: ["HS256"]
            }
        );

        if (
            typeof decoded === "string" ||
            typeof decoded.userId !== "number" ||
            !Number.isInteger(decoded.userId) ||
            decoded.userId <= 0 ||
            decoded.userId > 2147483647 ||
            typeof decoded.exp !== "number" ||
            !Number.isFinite(decoded.exp)
        ) {
            throw new AppError(
                401,
                "Invalid token payload"
            );
        }

        return {
            userId: decoded.userId
        };

    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            throw new AppError(
                401,
                "Token has expired"
            );
        }

        if (error instanceof jwt.NotBeforeError) {
            throw new AppError(
                401,
                "Token is not active yet"
            );
        }

        if (error instanceof jwt.JsonWebTokenError) {
            throw new AppError(
                401,
                "Invalid token"
            );
        }

        throw error;
    }
}