import { z } from "zod";

export const customerSchema = z.strictObject({
    name: z.string()
        .trim()
        .min(1, {
            error: "Customer name is required"
        })
        .max(100),

    email: z.string()
        .trim()
        .toLowerCase()
        .max(100)
        .pipe(
            z.email({
                error: "Invalid email format"
            })
        ),

    phone: z.string()
        .trim()
        .max(20)
        .nullable()
        .optional(),

    address: z.string()
        .trim()
        .max(200)
        .nullable()
        .optional()
});

export type CustomerInput =
    z.infer<typeof customerSchema>;