import {
    Request,
    Response,
    NextFunction
} from "express";

import { pool } from "../config/db";

import {
    AUTH_COOKIE_NAME
} from "../config/cookie";

import type {
    PublicUser
} from "../types/user.type";

import {
    verifyToken
} from "../utils/jwt";

import {
    AppError
} from "../utils/app-error";


export async function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const token =
            req.cookies?.[AUTH_COOKIE_NAME];

        if (
            typeof token !== "string" ||
            token.length === 0
        ) {
            throw new AppError(
                401,
                "Authentication required"
            );
        }

        const payload = verifyToken(token);

        const result = await pool.query<PublicUser>(
            `SELECT
         user_id,
         name,
         email,
         role,
         customer_id,
         created_at
       FROM users
       WHERE user_id = $1`,
            [payload.userId]
        );

        if (result.rows.length === 0) {
            throw new AppError(
                401,
                "User account not found"
            );
        }

        req.user = result.rows[0];

        next();

    } catch (error) {
        next(error);
    }
}