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
    productSchema
} from "../validators/product.validator";

import {
    idParamsSchema,
    paginationSchema
} from "../validators/common.validator";

const router = express.Router();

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

router.post(
    "/",
    validate(productSchema, "body"),
    createProduct
);

router.put(
    "/:id",
    validate(idParamsSchema, "params"),
    validate(productSchema, "body"),
    updateProduct
);

router.delete(
    "/:id",
    validate(idParamsSchema, "params"),
    deleteProduct
);

export default router;