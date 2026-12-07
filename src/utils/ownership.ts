import type { Request } from "express";

import {
    AppError
} from "./app-error";


export function getCustomerScope(
    req: Request
): number | null {

    if (!req.user) {
        throw new AppError(
            401,
            "Authentication required"
        );
    }

    if (req.user.role === "admin") {
        return null;
    }

    if (req.user.role !== "user") {
        throw new AppError(
            403,
            "Access forbidden"
        );
    }

    const customerId = req.user.customer_id;

    if (
        customerId === null ||
        !Number.isInteger(customerId) ||
        customerId <= 0
    ) {
        throw new AppError(
            403,
            "User is not linked to a customer"
        );
    }

    return customerId;
}