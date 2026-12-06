import { z } from "zod";

import {
    positiveIdSchema
} from "./common.validator";

export const productSchema = z.strictObject({
    category_id: positiveIdSchema,

    name: z.string()
        .trim()
        .min(1, {
            error: "Product name is required"
        })
        .max(100),

    price: z.number()
        .nonnegative({
            error: "Price cannot be negative"
        }),

    stock: z.number()
        .int({
            error: "Stock must be an integer"
        })
        .nonnegative({
            error: "Stock cannot be negative"
        })
        .max(2147483647)
});

export type ProductInput =
    z.infer<typeof productSchema>;