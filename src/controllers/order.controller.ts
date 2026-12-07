import {
    Request,
    Response,
    NextFunction
} from "express";

import {
    getCustomerScope
} from "../utils/ownership";

import { pool } from "../config/db";

import {
    Order,
    OrderWithCustomer
} from "../types/order.type";

import type {
    OrderInput
} from "../validators/order.validator";

import { AppError } from "../utils/app-error";

import {
    getPagination,
    createPaginationResponse
} from "../utils/pagination";

// GET All Orders

export async function getAllOrders(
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

        const result =
            await pool.query<OrderWithCustomer>(
                `SELECT
           orders.order_id,
           orders.customer_id,
           customers.name AS customer_name
         FROM orders
         LEFT JOIN customers
         ON orders.customer_id = customers.customer_id
         WHERE (
           $1::INT IS NULL
           OR orders.customer_id = $1
         )
         ORDER BY orders.order_id
         LIMIT $2 OFFSET $3`,
                [
                    customerId,
                    limit,
                    offset
                ]
            );

        const countResult = await pool.query(
            `SELECT COUNT(*)
       FROM orders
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


// GET Order by ID

export async function getOrderById(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const customerId = getCustomerScope(req);

        const id: number = res.locals.params.id;

        const result =
            await pool.query<OrderWithCustomer>(
                `SELECT
           orders.order_id,
           orders.customer_id,
           customers.name AS customer_name
         FROM orders
         LEFT JOIN customers
         ON orders.customer_id = customers.customer_id
         WHERE orders.order_id = $1
         AND (
           $2::INT IS NULL
           OR orders.customer_id = $2
         )`,
                [
                    id,
                    customerId
                ]
            );

        if (result.rows.length === 0) {
            throw new AppError(
                404,
                "Order not found"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// POST Create Order

export async function createOrder(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const {
            customer_id
        }: OrderInput = req.body;

        const customer = await pool.query(
            `SELECT customer_id
       FROM customers
       WHERE customer_id = $1`,
            [customer_id]
        );

        if (customer.rows.length === 0) {
            throw new AppError(
                400,
                "Customer not found"
            );
        }

        const result = await pool.query<Order>(
            `INSERT INTO orders (customer_id)
       VALUES ($1)
       RETURNING *`,
            [customer_id]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// PUT Update Order

export async function updateOrder(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const {
            customer_id
        }: OrderInput = req.body;

        const order = await pool.query(
            `SELECT order_id
       FROM orders
       WHERE order_id = $1`,
            [id]
        );

        if (order.rows.length === 0) {
            throw new AppError(
                404,
                "Order not found"
            );
        }

        const customer = await pool.query(
            `SELECT customer_id
       FROM customers
       WHERE customer_id = $1`,
            [customer_id]
        );

        if (customer.rows.length === 0) {
            throw new AppError(
                400,
                "Customer not found"
            );
        }

        const result = await pool.query<Order>(
            `UPDATE orders
       SET customer_id = $1
       WHERE order_id = $2
       AND NOT EXISTS (
         SELECT 1 FROM order_items
         WHERE order_id = $2
       )
       AND NOT EXISTS (
         SELECT 1 FROM payments
         WHERE order_id = $2
       )
       RETURNING *`,
            [customer_id, id]
        );

        if (result.rowCount === 0) {
            throw new AppError(
                409,
                "Order cannot be updated because it is linked to items or payments, or has changed"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// DELETE Order

export async function deleteOrder(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const result = await pool.query<Order>(
            `DELETE FROM orders
       WHERE order_id = $1
       RETURNING *`,
            [id]
        );

        if (result.rowCount === 0) {
            throw new AppError(
                404,
                "Order not found"
            );
        }

        res.status(200).json({
            message: "Order deleted successfully",
            order: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
}