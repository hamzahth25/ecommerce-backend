import type { CookieOptions } from "express";

import { env } from "./env";


export const AUTH_COOKIE_NAME = "access_token";


export const baseCookieOptions: CookieOptions = {
    httpOnly: true,

    secure: env.NODE_ENV === "production",

    sameSite: "strict",

    path: "/"
};


export const authCookieOptions: CookieOptions = {
    ...baseCookieOptions,

    maxAge: env.JWT_EXPIRES_IN * 1000
};