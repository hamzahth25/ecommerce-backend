import {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/app-error";

export function notFound(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    next(
        new AppError(
            404,
            "Route not found"
        )
    );
}