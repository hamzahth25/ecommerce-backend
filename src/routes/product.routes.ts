import express from "express";

import {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} from "../controllers/product.controller";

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
    productSchema
} from "../validators/product.validator";

import {
    idParamsSchema,
    paginationSchema
} from "../validators/common.validator";


const router = express.Router();


// Public Routes

router.get(
    "/",
    validate(paginationSchema, "query"),
    getAllProducts
);

router.get(
    "/:id",
    validate(idParamsSchema, "params"),
    getProductById
);


// Admin Routes

router.post(
    "/",
    authenticate,
    authorize("admin"),
    validate(productSchema, "body"),
    createProduct
);

router.put(
    "/:id",
    authenticate,
    authorize("admin"),
    validate(idParamsSchema, "params"),
    validate(productSchema, "body"),
    updateProduct
);

router.delete(
    "/:id",
    authenticate,
    authorize("admin"),
    validate(idParamsSchema, "params"),
    deleteProduct
);


export default router;