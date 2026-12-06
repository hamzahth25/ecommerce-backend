import { z } from "zod";

import {
    positiveIdSchema
} from "./common.validator";

export const orderItemSchema = z.strictObject({
    order_id: positiveIdSchema,

    product_id: positiveIdSchema,

    quantity: z.number()
        .int({
            error: "Quantity must be an integer"
        })
        .positive({
            error: "Quantity must be greater than zero"
        })
        .max(2147483647)
});

export type OrderItemInput =
    z.infer<typeof orderItemSchema>;

export function isValidId(
    id: unknown
): id is number {
    return positiveIdSchema.safeParse(id).success;
}