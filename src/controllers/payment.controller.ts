import {
    Request,
    Response,
    NextFunction
} from "express";

import { PoolClient } from "pg";

import { pool } from "../config/db";

import {
    getCustomerScope
} from "../utils/ownership";

import {
    Payment,
    PaymentDetails
} from "../types/payment.type";

import {
    isValidPaymentId,
    type CreatePaymentInput,
    type UpdatePaymentInput
} from "../validators/payment.validator";

import { AppError } from "../utils/app-error";

import {
    runTransaction
} from "../utils/transaction";

import {
    getPagination,
    createPaginationResponse
} from "../utils/pagination";


// Lock Order

async function lockOrder(
    client: PoolClient,
    orderId: number
): Promise<void> {
    const result = await client.query(
        `SELECT order_id
     FROM orders
     WHERE order_id = $1
     FOR UPDATE`,
        [orderId]
    );

    if (result.rows.length === 0) {
        throw new AppError(
            400,
            "Order not found"
        );
    }
}


// Check Existing Payment

async function checkExistingPayment(
    client: PoolClient,
    orderId: number
): Promise<void> {
    const result = await client.query(
        `SELECT payment_id
     FROM payments
     WHERE order_id = $1`,
        [orderId]
    );

    if (result.rows.length > 0) {
        throw new AppError(
            409,
            "Payment already exists for this order"
        );
    }
}


// Check Payment Date

async function checkPaymentDate(
    client: PoolClient,
    date: string | null
): Promise<void> {
    const result = await client.query(
        `SELECT
       COALESCE($1::DATE, CURRENT_DATE)
       <= CURRENT_DATE AS valid`,
        [date]
    );

    if (!result.rows[0].valid) {
        throw new AppError(
            400,
            "Payment date cannot be in the future"
        );
    }
}


// Check Order Total

async function checkOrderTotal(
    client: PoolClient,
    orderId: number,
    amount: number
): Promise<void> {
    await client.query(
        `SELECT product_id
     FROM products
     WHERE product_id IN (
       SELECT product_id
       FROM order_items
       WHERE order_id = $1
     )
     ORDER BY product_id
     FOR SHARE`,
        [orderId]
    );

    const result = await client.query(
        `SELECT
       COUNT(*) AS item_count,

       COUNT(*) FILTER (
         WHERE products.price IS NULL
         OR order_items.quantity IS NULL
         OR order_items.quantity <= 0
       ) AS invalid_count,

       COALESCE(
         SUM(
           products.price *
           order_items.quantity
         ),
         0
       ) AS order_total,

       COALESCE(
         SUM(
           products.price *
           order_items.quantity
         ),
         0
       ) = $2::NUMERIC AS amount_matches

     FROM order_items
     LEFT JOIN products
     ON order_items.product_id = products.product_id
     WHERE order_items.order_id = $1`,
        [orderId, amount]
    );

    const order = result.rows[0];

    if (Number(order.item_count) === 0) {
        throw new AppError(
            409,
            "Cannot pay for an empty order"
        );
    }

    if (Number(order.invalid_count) > 0) {
        throw new AppError(
            409,
            "Order contains invalid items"
        );
    }

    if (!order.amount_matches) {
        throw new AppError(
            400,
            `Payment amount must equal order total: ${order.order_total}`
        );
    }
}


// Lock Existing Payment

async function lockExistingPayment(
    client: PoolClient,
    paymentId: number
): Promise<Payment> {
    const existing = await client.query(
        `SELECT order_id
     FROM payments
     WHERE payment_id = $1`,
        [paymentId]
    );

    if (existing.rows.length === 0) {
        throw new AppError(
            404,
            "Payment not found"
        );
    }

    const orderId = existing.rows[0].order_id;

    if (!isValidPaymentId(orderId)) {
        throw new AppError(
            409,
            "Payment has an invalid order"
        );
    }

    await lockOrder(
        client,
        orderId
    );

    const result = await client.query<Payment>(
        `SELECT
       payment_id,
       order_id,
       amount,
       payment_method,
       TO_CHAR(
         date,
         'YYYY-MM-DD'
       ) AS date
     FROM payments
     WHERE payment_id = $1
     FOR UPDATE`,
        [paymentId]
    );

    if (result.rows.length === 0) {
        throw new AppError(
            404,
            "Payment not found"
        );
    }

    if (result.rows[0].order_id !== orderId) {
        throw new AppError(
            409,
            "Payment has changed. Please retry"
        );
    }

    return result.rows[0];
}


// GET All Payments

export async function getAllPayments(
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

        const result = await pool.query<PaymentDetails>(
            `SELECT
         payments.payment_id,
         payments.order_id,
         payments.amount,
         payments.payment_method,
         TO_CHAR(
           payments.date,
           'YYYY-MM-DD'
         ) AS date,
         orders.customer_id,
         customers.name AS customer_name

       FROM payments

       LEFT JOIN orders
       ON payments.order_id = orders.order_id

       LEFT JOIN customers
       ON orders.customer_id = customers.customer_id

       WHERE (
         $1::INT IS NULL
         OR orders.customer_id = $1
       )

       ORDER BY payments.payment_id

       LIMIT $2 OFFSET $3`,
            [
                customerId,
                limit,
                offset
            ]
        );

        const countResult = await pool.query(
            `SELECT COUNT(*)
       FROM payments
       LEFT JOIN orders
       ON payments.order_id = orders.order_id
       WHERE (
         $1::INT IS NULL
         OR orders.customer_id = $1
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


// GET Payment by ID

export async function getPaymentById(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const customerId = getCustomerScope(req);

        const id: number = res.locals.params.id;

        const result = await pool.query<PaymentDetails>(
            `SELECT
         payments.payment_id,
         payments.order_id,
         payments.amount,
         payments.payment_method,
         TO_CHAR(
           payments.date,
           'YYYY-MM-DD'
         ) AS date,
         orders.customer_id,
         customers.name AS customer_name

       FROM payments

       LEFT JOIN orders
       ON payments.order_id = orders.order_id

       LEFT JOIN customers
       ON orders.customer_id = customers.customer_id

       WHERE payments.payment_id = $1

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
                "Payment not found"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// POST Create Payment

export async function createPayment(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const {
            order_id,
            amount,
            payment_method,
            date
        }: CreatePaymentInput = req.body;

        const payment = await runTransaction(
            async (client) => {
                await lockOrder(
                    client,
                    order_id
                );

                await checkExistingPayment(
                    client,
                    order_id
                );

                await checkPaymentDate(
                    client,
                    date ?? null
                );

                await checkOrderTotal(
                    client,
                    order_id,
                    amount
                );

                const result =
                    await client.query<Payment>(
                        `INSERT INTO payments
             (order_id, amount, payment_method, date)
             VALUES (
               $1,
               $2,
               $3,
               COALESCE($4::DATE, CURRENT_DATE)
             )
             RETURNING
               payment_id,
               order_id,
               amount,
               payment_method,
               TO_CHAR(
                 date,
                 'YYYY-MM-DD'
               ) AS date`,
                        [
                            order_id,
                            amount,
                            payment_method,
                            date ?? null
                        ]
                    );

                return result.rows[0];
            }
        );

        res.status(201).json(payment);

    } catch (error) {
        next(error);
    }
}


// PUT Update Payment

export async function updatePayment(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const {
            order_id,
            amount,
            payment_method,
            date
        }: UpdatePaymentInput = req.body;

        const payment = await runTransaction(
            async (client) => {
                const oldPayment =
                    await lockExistingPayment(
                        client,
                        id
                    );

                if (oldPayment.order_id !== order_id) {
                    throw new AppError(
                        409,
                        "Cannot change payment order"
                    );
                }

                await checkPaymentDate(
                    client,
                    date
                );

                await checkOrderTotal(
                    client,
                    order_id,
                    amount
                );

                const result =
                    await client.query<Payment>(
                        `UPDATE payments
             SET amount = $1,
                 payment_method = $2,
                 date = $3
             WHERE payment_id = $4
             RETURNING
               payment_id,
               order_id,
               amount,
               payment_method,
               TO_CHAR(
                 date,
                 'YYYY-MM-DD'
               ) AS date`,
                        [
                            amount,
                            payment_method,
                            date,
                            id
                        ]
                    );

                return result.rows[0];
            }
        );

        res.status(200).json(payment);

    } catch (error) {
        next(error);
    }
}


// DELETE Payment

export async function deletePayment(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const payment = await runTransaction(
            async (client) => {
                await lockExistingPayment(
                    client,
                    id
                );

                const result =
                    await client.query<Payment>(
                        `DELETE FROM payments
             WHERE payment_id = $1
             RETURNING
               payment_id,
               order_id,
               amount,
               payment_method,
               TO_CHAR(
                 date,
                 'YYYY-MM-DD'
               ) AS date`,
                        [id]
                    );

                return result.rows[0];
            }
        );

        res.status(200).json({
            message: "Payment deleted successfully",
            payment: payment
        });

    } catch (error) {
        next(error);
    }
}