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
    authenticate
} from "../middlewares/auth.middleware";

import {
    authorize
} from "../middlewares/authorize.middleware";

import {
    categorySchema
} from "../validators/category.validator";

import {
    idParamsSchema,
    paginationSchema
} from "../validators/common.validator";


const router = express.Router();


// Public Routes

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


// Admin Routes

router.post(
    "/",
    authenticate,
    authorize("admin"),
    validate(categorySchema, "body"),
    createCategory
);

router.put(
    "/:id",
    authenticate,
    authorize("admin"),
    validate(idParamsSchema, "params"),
    validate(categorySchema, "body"),
    updateCategory
);

router.delete(
    "/:id",
    authenticate,
    authorize("admin"),
    validate(idParamsSchema, "params"),
    deleteCategory
);


export default router;