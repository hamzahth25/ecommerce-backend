import {
    Request,
    Response,
    NextFunction
} from "express";

import { pool } from "../config/db";

import { Category } from "../types/category.type";

import type {
    CategoryInput
} from "../validators/category.validator";

import { AppError } from "../utils/app-error";

import {
    getPagination,
    createPaginationResponse
} from "../utils/pagination";

// GET All Categories

export async function getAllCategories(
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

        const result = await pool.query<Category>(
            `SELECT * FROM categories
       ORDER BY category_id
       LIMIT $1 OFFSET $2`,
            [limit, offset]
        );

        const countResult = await pool.query(
            "SELECT COUNT(*) FROM categories"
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


// GET Category by ID

export async function getCategoryById(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const result = await pool.query<Category>(
            `SELECT * FROM categories
       WHERE category_id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            throw new AppError(
                404,
                "Category not found"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// POST Create Category

export async function createCategory(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const { name }: CategoryInput = req.body;

        const result = await pool.query<Category>(
            `INSERT INTO categories (name)
       VALUES ($1)
       RETURNING *`,
            [name]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// PUT Update Category

export async function updateCategory(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const { name }: CategoryInput = req.body;

        const result = await pool.query<Category>(
            `UPDATE categories
       SET name = $1
       WHERE category_id = $2
       RETURNING *`,
            [name, id]
        );

        if (result.rowCount === 0) {
            throw new AppError(
                404,
                "Category not found"
            );
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        next(error);
    }
}


// DELETE Category

export async function deleteCategory(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id: number = res.locals.params.id;

        const result = await pool.query<Category>(
            `DELETE FROM categories
       WHERE category_id = $1
       RETURNING *`,
            [id]
        );

        if (result.rowCount === 0) {
            throw new AppError(
                404,
                "Category not found"
            );
        }

        res.status(200).json({
            message: "Category deleted successfully",
            category: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
}