import { z } from "zod";

export const positiveIdSchema = z.number()
    .int()
    .positive()
    .max(2147483647);

export const idParamsSchema = z.object({
    id: z.string()
        .regex(/^[0-9]+$/, {
            error: "ID must be a positive integer"
        })
        .transform(Number)
        .pipe(positiveIdSchema)
});

const positiveIntegerStringSchema = z.string()
    .regex(/^[0-9]+$/, {
        error: "Must be a positive integer"
    })
    .transform(Number)
    .pipe(
        z.number()
            .int()
            .positive()
            .max(Number.MAX_SAFE_INTEGER)
    );

export const paginationSchema = z.object({
    page: positiveIntegerStringSchema
        .default(1),

    limit: positiveIntegerStringSchema
        .pipe(
            z.number().max(100, {
                error: "Limit cannot exceed 100"
            })
        )
        .default(10)
}).refine(
    (data) =>
        Number.isSafeInteger(
            (data.page - 1) * data.limit
        ),
    {
        error: "Invalid pagination offset",
        path: ["page"]
    }
);