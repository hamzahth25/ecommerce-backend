import {
    Request,
    Response,
    NextFunction
} from "express";

import { pool } from "../config/db";

import { Customer } from "../types/customer.type";

import type {
    CustomerInput
} from "../validators/customer.validator";

import { AppError } from "../utils/app-error";

import {
    getPagination,
    createPaginationResponse
} from "../utils/pagination";

import {
    getCustomerScope
} from "../utils/ownership";

// GET All Customers

export async function getAllCustomers(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const customerId = getCustomerScope(req);

        const {
            page,
            limit,
            offset
        } = getPagination(res.locals.query);

        const result = await pool.query<Customer>(
            `SELECT *
       FROM customers
       WHERE (
         $1::INT IS NULL
         OR customer_id = $1
       )
       ORDER BY customer_id
       LIMIT $2 OFFSET $3`,
            [
                customerId,
                limit,
                offset
            ]
        );

        const countResult = await pool.query(
            `SELECT COUNT(*)
       FROM customers
       WHERE (
         $1::INT IS NULL
         OR customer_id = $1
       )`,
            [customerId]
        );

        const total = Number(
            countResult.rows[0].count
        );

        const response = createPaginationResponse(
            result.rows,
            total,
            page,
            limit
        );

        res.status(200).json(response);

    } catch (error) {
        next(error);
    }
}


// GET Customer by ID

export async function getCustomerById(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const result = await pool.query<Customer>(
            `SELECT * FROM customers
       WHERE customer_id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            throw new AppError(
                404,
                "Customer not found"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// POST Create Customer

export async function createCustomer(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const {
            name,
            email,
            phone,
            address
        }: CustomerInput = req.body;

        const existingCustomer = await pool.query(
            `SELECT customer_id
       FROM customers
       WHERE LOWER(email) = $1`,
            [email]
        );

        if (existingCustomer.rows.length > 0) {
            throw new AppError(
                409,
                "Email already exists"
            );
        }

        const result = await pool.query<Customer>(
            `INSERT INTO customers
       (name, email, phone, address)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
            [
                name,
                email,
                phone?.trim() || null,
                address?.trim() || null
            ]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// PUT Update Customer

export async function updateCustomer(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const {
            name,
            email,
            phone,
            address
        }: CustomerInput = req.body;

        const customer = await pool.query(
            `SELECT customer_id
       FROM customers
       WHERE customer_id = $1`,
            [id]
        );

        if (customer.rows.length === 0) {
            throw new AppError(
                404,
                "Customer not found"
            );
        }

        const duplicateEmail = await pool.query(
            `SELECT customer_id
       FROM customers
       WHERE LOWER(email) = $1
       AND customer_id != $2`,
            [email, id]
        );

        if (duplicateEmail.rows.length > 0) {
            throw new AppError(
                409,
                "Email already exists"
            );
        }

        const result = await pool.query<Customer>(
            `UPDATE customers
       SET name = $1,
           email = $2,
           phone = $3,
           address = $4
       WHERE customer_id = $5
       RETURNING *`,
            [
                name,
                email,
                phone?.trim() || null,
                address?.trim() || null,
                id
            ]
        );

        if (result.rowCount === 0) {
            throw new AppError(
                404,
                "Customer not found"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// DELETE Customer

export async function deleteCustomer(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const result = await pool.query<Customer>(
            `DELETE FROM customers
       WHERE customer_id = $1
       RETURNING *`,
            [id]
        );

        if (result.rowCount === 0) {
            throw new AppError(
                404,
                "Customer not found"
            );
        }

        res.status(200).json({
            message: "Customer deleted successfully",
            customer: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
}