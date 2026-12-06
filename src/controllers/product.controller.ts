import {
    Request,
    Response,
    NextFunction
} from "express";

import { pool } from "../config/db";

import { Product } from "../types/product.type";

import type {
    ProductInput
} from "../validators/product.validator";

import { AppError } from "../utils/app-error";

import {
    getPagination,
    createPaginationResponse
} from "../utils/pagination";

// GET All Products

export async function getAllProducts(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const {
            page,
            limit,
            offset
        } = getPagination(res.locals.query);

        const result = await pool.query<Product>(
            `SELECT * FROM products
       ORDER BY product_id
       LIMIT $1 OFFSET $2`,
            [limit, offset]
        );

        const countResult = await pool.query(
            "SELECT COUNT(*) FROM products"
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


// GET Product by ID

export async function getProductById(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const result = await pool.query<Product>(
            `SELECT * FROM products
       WHERE product_id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            throw new AppError(
                404,
                "Product not found"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// POST Create Product

export async function createProduct(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const {
            category_id,
            name,
            price,
            stock
        }: ProductInput = req.body;

        const category = await pool.query(
            `SELECT category_id
       FROM categories
       WHERE category_id = $1`,
            [category_id]
        );

        if (category.rows.length === 0) {
            throw new AppError(
                400,
                "Category not found"
            );
        }

        const result = await pool.query<Product>(
            `INSERT INTO products
       (category_id, name, price, stock)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
            [category_id, name, price, stock]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// PUT Update Product

export async function updateProduct(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const {
            category_id,
            name,
            price,
            stock
        }: ProductInput = req.body;

        const product = await pool.query(
            `SELECT product_id
       FROM products
       WHERE product_id = $1`,
            [id]
        );

        if (product.rows.length === 0) {
            throw new AppError(
                404,
                "Product not found"
            );
        }

        const category = await pool.query(
            `SELECT category_id
       FROM categories
       WHERE category_id = $1`,
            [category_id]
        );

        if (category.rows.length === 0) {
            throw new AppError(
                400,
                "Category not found"
            );
        }

        const result = await pool.query<Product>(
            `UPDATE products
       SET category_id = $1,
           name = $2,
           price = $3,
           stock = $4
       WHERE product_id = $5
       RETURNING *`,
            [
                category_id,
                name,
                price,
                stock,
                id
            ]
        );

        if (result.rowCount === 0) {
            throw new AppError(
                404,
                "Product not found"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// DELETE Product

export async function deleteProduct(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const result = await pool.query<Product>(
            `DELETE FROM products
       WHERE product_id = $1
       RETURNING *`,
            [id]
        );

        if (result.rowCount === 0) {
            throw new AppError(
                404,
                "Product not found"
            );
        }

        res.status(200).json({
            message: "Product deleted successfully",
            product: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
}