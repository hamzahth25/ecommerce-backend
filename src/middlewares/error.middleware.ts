import {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/app-error";

export function errorHandler(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (res.headersSent) {
        next(error);
        return;
    }

    let statusCode = 500;
    let message = "Internal server error";

    let errors: {
        field: string;
        message: string;
    }[] = [];

    if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
        errors = error.errors;

    } else if (
        typeof error === "object" &&
        error !== null
    ) {
        if (
            "type" in error &&
            error.type === "entity.parse.failed"
        ) {
            statusCode = 400;
            message = "Invalid JSON body";

        } else if (
            "type" in error &&
            error.type === "entity.too.large"
        ) {
            statusCode = 413;
            message = "Request body is too large";

        } else if (
            "status" in error &&
            error.status === 400
        ) {
            statusCode = 400;
            message = "Invalid request";

        } else if ("code" in error) {
            switch (error.code) {
                case "23505":
                    statusCode = 409;
                    message =
                        "A record with this value already exists";
                    break;

                case "23503":
                    statusCode = 409;
                    message = "Foreign key conflict";
                    break;

                case "23502":
                    statusCode = 400;
                    message = "Required database field is missing";
                    break;

                case "23514":
                    statusCode = 400;
                    message = "Database constraint violation";
                    break;

                case "22P02":
                    statusCode = 400;
                    message = "Invalid data format";
                    break;

                case "22003":
                    statusCode = 400;
                    message = "Numeric value is out of range";
                    break;

                case "22001":
                    statusCode = 400;
                    message = "Value exceeds allowed length";
                    break;

                case "22007":
                case "22008":
                    statusCode = 400;
                    message = "Invalid date value";
                    break;

                case "40001":
                case "40P01":
                    statusCode = 409;
                    message =
                        "Concurrent operation conflict. Please retry";
                    break;

                case "ECONNREFUSED":
                case "ETIMEDOUT":
                case "57P01":
                case "57P03":
                case "53300":
                    statusCode = 503;
                    message = "Database unavailable";
                    break;
            }
        }
    }

    if (statusCode >= 500) {
        console.error("Server error:", statusCode);
    }

    res.status(statusCode).json({
        success: false,
        statusCode: statusCode,
        message: message,
        errors: errors
    });
}