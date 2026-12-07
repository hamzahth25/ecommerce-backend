import {
    Request,
    Response,
    NextFunction
} from "express";

import type {
    UserRole
} from "../types/user.type";

import {
    AppError
} from "../utils/app-error";


export function authorize(
    ...allowedRoles: UserRole[]
) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {

        if (!req.user) {
            next(
                new AppError(
                    401,
                    "Authentication required"
                )
            );

            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            next(
                new AppError(
                    403,
                    "Access forbidden"
                )
            );

            return;
        }

        next();
    };
}