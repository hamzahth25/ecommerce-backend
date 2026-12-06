import { z } from "zod";

import {
    positiveIdSchema
} from "./common.validator";

export const orderSchema = z.strictObject({
    customer_id: positiveIdSchema
});

export type OrderInput =
    z.infer<typeof orderSchema>;