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
    orderItemSchema
} from "../validators/order-item.validator";

import {
    idParamsSchema,
    paginationSchema
} from "../validators/common.validator";

const router = express.Router();

router.get(
    "/",
    validate(paginationSchema, "query"),
    getAllOrderItems
);

router.get(
    "/:id",
    validate(idParamsSchema, "params"),
    getOrderItemById
);

router.post(
    "/",
    validate(orderItemSchema, "body"),
    createOrderItem
);

router.put(
    "/:id",
    validate(idParamsSchema, "params"),
    validate(orderItemSchema, "body"),
    updateOrderItem
);

router.delete(
    "/:id",
    validate(idParamsSchema, "params"),
    deleteOrderItem
);

export default router;