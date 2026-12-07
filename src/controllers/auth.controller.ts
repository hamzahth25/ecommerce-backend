import {
    Request,
    Response,
    NextFunction
} from "express";

import { pool } from "../config/db";

import type {
    User,
    PublicUser
} from "../types/user.type";

import type {
    RegisterInput,
    LoginInput
} from "../validators/auth.validator";

import {
    hashPassword,
    comparePassword
} from "../utils/password";

import {
    generateToken
} from "../utils/jwt";

import {
    AUTH_COOKIE_NAME,
    baseCookieOptions,
    authCookieOptions
} from "../config/cookie";

import {
    AppError
} from "../utils/app-error";


// Register User

export async function register(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const {
            name,
            email,
            password
        }: RegisterInput = req.body;

        const existingUser = await pool.query(
            `SELECT user_id
       FROM users
       WHERE LOWER(email) = $1`,
            [email]
        );

        if (existingUser.rows.length > 0) {
            throw new AppError(
                409,
                "Email already exists"
            );
        }

        const passwordHash =
            await hashPassword(password);

        const result = await pool.query<PublicUser>(
            `INSERT INTO users
       (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING
         user_id,
         name,
         email,
         role,
         customer_id,
         created_at`,
            [
                name,
                email,
                passwordHash
            ]
        );

        res.status(201).json({
            message: "User registered successfully",
            user: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
}


// Login User

export async function login(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const {
            email,
            password
        }: LoginInput = req.body;

        const result = await pool.query<User>(
            `SELECT
         user_id,
         name,
         email,
         password_hash,
         role,
         customer_id,
         created_at
       FROM users
       WHERE LOWER(email) = $1`,
            [email]
        );

        if (result.rows.length !== 1) {
            throw new AppError(
                401,
                "Invalid email or password"
            );
        }

        const user = result.rows[0];

        const isPasswordValid =
            await comparePassword(
                password,
                user.password_hash
            );

        if (!isPasswordValid) {
            throw new AppError(
                401,
                "Invalid email or password"
            );
        }

        const token = generateToken(
            user.user_id
        );

        const publicUser: PublicUser = {
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            role: user.role,
            customer_id: user.customer_id,
            created_at: user.created_at
        };

        res.cookie(
            AUTH_COOKIE_NAME,
            token,
            authCookieOptions
        );

        res.status(200).json({
            message: "Login successful",
            user: publicUser
        });

    } catch (error) {
        next(error);
    }
}


// Logout User

export function logout(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    try {
        res.clearCookie(
            AUTH_COOKIE_NAME,
            baseCookieOptions
        );

        res.status(200).json({
            message: "Logout successful"
        });

    } catch (error) {
        next(error);
    }
}


// Get Authenticated User

export function me(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    try {
        if (!req.user) {
            throw new AppError(
                401,
                "Authentication required"
            );
        }

        res.status(200).json({
            user: req.user
        });

    } catch (error) {
        next(error);
    }
}