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
    OrderItem,
    OrderItemDetails
} from "../types/order-item.type";

import {
    isValidId,
    type OrderItemInput
} from "../validators/order-item.validator";

import { AppError } from "../utils/app-error";

import {
    runTransaction
} from "../utils/transaction";

import {
    getPagination,
    createPaginationResponse
} from "../utils/pagination";

// Check Order

async function checkOrder(
    client: PoolClient,
    orderId: number
): Promise<void> {
    const order = await client.query(
        `SELECT order_id
     FROM orders
     WHERE order_id = $1
     FOR UPDATE`,
        [orderId]
    );

    if (order.rows.length === 0) {
        throw new AppError(
            400,
            "Order not found"
        );
    }

    const payment = await client.query(
        `SELECT payment_id
     FROM payments
     WHERE order_id = $1`,
        [orderId]
    );

    if (payment.rows.length > 0) {
        throw new AppError(
            409,
            "Cannot modify a paid order"
        );
    }
}


// Lock Product

async function lockProduct(
    client: PoolClient,
    productId: number
): Promise<void> {
    const result = await client.query(
        `SELECT product_id, stock, price
     FROM products
     WHERE product_id = $1
     FOR UPDATE`,
        [productId]
    );

    if (result.rows.length === 0) {
        throw new AppError(
            400,
            "Product not found"
        );
    }

    if (
        result.rows[0].stock === null ||
        result.rows[0].price === null
    ) {
        throw new AppError(
            409,
            "Product stock or price is unavailable"
        );
    }
}


// Deduct Stock

async function deductStock(
    client: PoolClient,
    productId: number,
    quantity: number
): Promise<void> {
    const result = await client.query(
        `UPDATE products
     SET stock = stock - $1
     WHERE product_id = $2
     AND stock >= $1`,
        [quantity, productId]
    );

    if (result.rowCount === 0) {
        throw new AppError(
            409,
            "Insufficient stock"
        );
    }
}


// Restore Stock

async function restoreStock(
    client: PoolClient,
    productId: number,
    quantity: number
): Promise<void> {
    const result = await client.query(
        `UPDATE products
     SET stock = stock + $1
     WHERE product_id = $2
     AND stock <= 2147483647 - $1`,
        [quantity, productId]
    );

    if (result.rowCount === 0) {
        throw new AppError(
            409,
            "Cannot restore product stock"
        );
    }
}


// GET All Order Items

export async function getAllOrderItems(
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
            await pool.query<OrderItemDetails>(
                `SELECT
           order_items.item_id,
           order_items.order_id,
           order_items.product_id,
           order_items.quantity,
           products.name AS product_name,
           products.price,
           products.price * order_items.quantity
             AS subtotal
         FROM order_items

         LEFT JOIN products
         ON order_items.product_id = products.product_id

         LEFT JOIN orders
         ON order_items.order_id = orders.order_id

         WHERE (
           $1::INT IS NULL
           OR orders.customer_id = $1
         )

         ORDER BY order_items.item_id

         LIMIT $2 OFFSET $3`,
                [
                    customerId,
                    limit,
                    offset
                ]
            );

        const countResult = await pool.query(
            `SELECT COUNT(*)
       FROM order_items
       LEFT JOIN orders
       ON order_items.order_id = orders.order_id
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


// GET Order Item by ID

export async function getOrderItemById(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const customerId = getCustomerScope(req);

        const id: number = res.locals.params.id;

        const result =
            await pool.query<OrderItemDetails>(
                `SELECT
           order_items.item_id,
           order_items.order_id,
           order_items.product_id,
           order_items.quantity,
           products.name AS product_name,
           products.price,
           products.price * order_items.quantity
             AS subtotal
         FROM order_items

         LEFT JOIN products
         ON order_items.product_id = products.product_id

         LEFT JOIN orders
         ON order_items.order_id = orders.order_id

         WHERE order_items.item_id = $1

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
                "Order item not found"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// POST Create Order Item

export async function createOrderItem(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const {
            order_id,
            product_id,
            quantity
        }: OrderItemInput = req.body;

        const item = await runTransaction(
            async (client) => {
                await checkOrder(
                    client,
                    order_id
                );

                await lockProduct(
                    client,
                    product_id
                );

                await deductStock(
                    client,
                    product_id,
                    quantity
                );

                const result =
                    await client.query<OrderItem>(
                        `INSERT INTO order_items
             (order_id, product_id, quantity)
             VALUES ($1, $2, $3)
             RETURNING *`,
                        [
                            order_id,
                            product_id,
                            quantity
                        ]
                    );

                return result.rows[0];
            }
        );

        res.status(201).json(item);

    } catch (error) {
        next(error);
    }
}


// PUT Update Order Item

export async function updateOrderItem(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const {
            order_id,
            product_id,
            quantity
        }: OrderItemInput = req.body;

        const item = await runTransaction(
            async (client) => {
                const oldResult =
                    await client.query<OrderItem>(
                        `SELECT * FROM order_items
             WHERE item_id = $1
             FOR UPDATE`,
                        [id]
                    );

                if (oldResult.rows.length === 0) {
                    throw new AppError(
                        404,
                        "Order item not found"
                    );
                }

                const oldItem = oldResult.rows[0];

                if (
                    !isValidId(oldItem.order_id) ||
                    !isValidId(oldItem.product_id) ||
                    !isValidId(oldItem.quantity)
                ) {
                    throw new AppError(
                        409,
                        "Invalid existing order item"
                    );
                }

                const oldOrderId = oldItem.order_id;

                const oldProductId = oldItem.product_id;

                const oldQuantity = oldItem.quantity;

                const orderIds = [
                    ...new Set([
                        oldOrderId,
                        order_id
                    ])
                ].sort((a, b) => a - b);

                for (const orderId of orderIds) {
                    await checkOrder(
                        client,
                        orderId
                    );
                }

                const productIds = [
                    ...new Set([
                        oldProductId,
                        product_id
                    ])
                ].sort((a, b) => a - b);

                for (const productId of productIds) {
                    await lockProduct(
                        client,
                        productId
                    );
                }

                await restoreStock(
                    client,
                    oldProductId,
                    oldQuantity
                );

                await deductStock(
                    client,
                    product_id,
                    quantity
                );

                const result =
                    await client.query<OrderItem>(
                        `UPDATE order_items
             SET order_id = $1,
                 product_id = $2,
                 quantity = $3
             WHERE item_id = $4
             RETURNING *`,
                        [
                            order_id,
                            product_id,
                            quantity,
                            id
                        ]
                    );

                return result.rows[0];
            }
        );

        res.status(200).json(item);

    } catch (error) {
        next(error);
    }
}


// DELETE Order Item

export async function deleteOrderItem(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const item = await runTransaction(
            async (client) => {
                const oldResult =
                    await client.query<OrderItem>(
                        `SELECT * FROM order_items
             WHERE item_id = $1
             FOR UPDATE`,
                        [id]
                    );

                if (oldResult.rows.length === 0) {
                    throw new AppError(
                        404,
                        "Order item not found"
                    );
                }

                const oldItem = oldResult.rows[0];

                if (
                    !isValidId(oldItem.order_id) ||
                    !isValidId(oldItem.product_id) ||
                    !isValidId(oldItem.quantity)
                ) {
                    throw new AppError(
                        409,
                        "Invalid existing order item"
                    );
                }

                await checkOrder(
                    client,
                    oldItem.order_id
                );

                await lockProduct(
                    client,
                    oldItem.product_id
                );

                await restoreStock(
                    client,
                    oldItem.product_id,
                    oldItem.quantity
                );

                const result =
                    await client.query<OrderItem>(
                        `DELETE FROM order_items
             WHERE item_id = $1
             RETURNING *`,
                        [id]
                    );

                return result.rows[0];
            }
        );

        res.status(200).json({
            message: "Order item deleted successfully",
            order_item: item
        });

    } catch (error) {
        next(error);
    }
}