import { z } from "zod";

const emailSchema = z.string()
    .trim()
    .toLowerCase()
    .max(100)
    .pipe(
        z.email({
            error: "Invalid email format"
        })
    );

const passwordSchema = z.string()
    .min(8, {
        error: "Password must contain at least 8 characters"
    })
    .refine(
        (password) =>
            Buffer.byteLength(password, "utf8") <= 72,
        {
            error: "Password cannot exceed 72 bytes"
        }
    );


// Register Schema

export const registerSchema = z.strictObject({
    name: z.string()
        .trim()
        .min(1, {
            error: "Name is required"
        })
        .max(100, {
            error: "Name cannot exceed 100 characters"
        }),

    email: emailSchema,

    password: passwordSchema
});


// Login Schema

export const loginSchema = z.strictObject({
    email: emailSchema,

    password: passwordSchema
});


// Input Types

export type RegisterInput =
    z.infer<typeof registerSchema>;

export type LoginInput =
    z.infer<typeof loginSchema>;