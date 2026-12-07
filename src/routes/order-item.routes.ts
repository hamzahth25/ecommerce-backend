import express from "express";

import {
    getAllOrderItems,
    getOrderItemById,
    createOrderItem,
    updateOrderItem,
    deleteOrderItem
} from "../controllers/order-item.controller";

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
    orderItemSchema
} from "../validators/order-item.validator";

import {
    idParamsSchema,
    paginationSchema
} from "../validators/common.validator";


const router = express.Router();


router.use(authenticate);


// User and Admin Routes

router.get(
    "/",
    authorize("admin", "user"),
    validate(paginationSchema, "query"),
    getAllOrderItems
);

router.get(
    "/:id",
    authorize("admin", "user"),
    validate(idParamsSchema, "params"),
    getOrderItemById
);


// Admin Routes

router.post(
    "/",
    authorize("admin"),
    validate(orderItemSchema, "body"),
    createOrderItem
);

router.put(
    "/:id",
    authorize("admin"),
    validate(idParamsSchema, "params"),
    validate(orderItemSchema, "body"),
    updateOrderItem
);

router.delete(
    "/:id",
    authorize("admin"),
    validate(idParamsSchema, "params"),
    deleteOrderItem
);


export default router;