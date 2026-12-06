import { z } from "zod";

import {
    positiveIdSchema
} from "./common.validator";

const paymentDateSchema = z.iso.date({
    error: "Date must be a valid YYYY-MM-DD date"
}).refine(
    (date) => !date.startsWith("0000"),
    {
        error: "Invalid year"
    }
);

export const createPaymentSchema = z.strictObject({
    order_id: positiveIdSchema,

    amount: z.number()
        .positive({
            error: "Amount must be greater than zero"
        })
        .max(Number.MAX_SAFE_INTEGER),

    payment_method: z.enum(
        ["Cash", "Card"],
        {
            error: "Payment method must be Cash or Card"
        }
    ),

    date: paymentDateSchema.optional()
});

export const updatePaymentSchema =
    createPaymentSchema.extend({
        date: paymentDateSchema
    });

export type CreatePaymentInput =
    z.infer<typeof createPaymentSchema>;

export type UpdatePaymentInput =
    z.infer<typeof updatePaymentSchema>;

export function isValidPaymentId(
    id: unknown
): id is number {
    return positiveIdSchema.safeParse(id).success;
}