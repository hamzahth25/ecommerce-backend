import express from "express";

import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
} from "../controllers/category.controller";

import {
    validate
} from "../middlewares/validate.middleware";

import {
    categorySchema
} from "../validators/category.validator";

import {
    idParamsSchema,
    paginationSchema
} from "../validators/common.validator";

const router = express.Router();

router.get(
    "/",
    validate(paginationSchema, "query"),
    getAllCategories
);

router.get(
    "/:id",
    validate(idParamsSchema, "params"),
    getCategoryById
);

router.post(
    "/",
    validate(categorySchema, "body"),
    createCategory
);

router.put(
    "/:id",
    validate(idParamsSchema, "params"),
    validate(categorySchema, "body"),
    updateCategory
);

router.delete(
    "/:id",
    validate(idParamsSchema, "params"),
    deleteCategory
);

export default router;