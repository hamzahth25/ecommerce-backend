import express from "express";

import {
    getAllOrders,
    getOrderById,
    createOrder,
    updateOrder,
    deleteOrder
} from "../controllers/order.controller";

import {
    validate
} from "../middlewares/validate.middleware";

import {
    orderSchema
} from "../validators/order.validator";

import {
    idParamsSchema,
    paginationSchema
} from "../validators/common.validator";

const router = express.Router();

router.get(
    "/",
    validate(paginationSchema, "query"),
    getAllOrders
);

router.get(
    "/:id",
    validate(idParamsSchema, "params"),
    getOrderById
);

router.post(
    "/",
    validate(orderSchema, "body"),
    createOrder
);

router.put(
    "/:id",
    validate(idParamsSchema, "params"),
    validate(orderSchema, "body"),
    updateOrder
);

router.delete(
    "/:id",
    validate(idParamsSchema, "params"),
    deleteOrder
);

export default router;