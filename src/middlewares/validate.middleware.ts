import {
    Request,
    Response,
    NextFunction
} from "express";

import { z } from "zod";

import { AppError } from "../utils/app-error";

type RequestSource =
    "body" | "params" | "query";

export function validate(
    schema: z.ZodType,
    source: RequestSource
) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const result = schema.safeParse(
            req[source]
        );

        if (!result.success) {
            const errors = result.error.issues.map(
                (issue) => ({
                    field: issue.path.join("."),
                    message: issue.message
                })
            );

            next(
                new AppError(
                    400,
                    "Validation failed",
                    errors
                )
            );

            return;
        }

        if (source === "body") {
            req.body = result.data;

        } else {
            res.locals[source] = result.data;
        }

        next();
    };
}