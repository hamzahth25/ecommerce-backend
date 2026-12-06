import { z } from "zod";

export const categorySchema = z.strictObject({
    name: z.string()
        .trim()
        .min(1, {
            error: "Category name is required"
        })
        .max(100, {
            error: "Category name cannot exceed 100 characters"
        })
});

export type CategoryInput =
    z.infer<typeof categorySchema>;