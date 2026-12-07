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
    authenticate
} from "../middlewares/auth.middleware";

import {
    authorize
} from "../middlewares/authorize.middleware";

import {
    orderSchema
} from "../validators/order.validator";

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
    getAllOrders
);

router.get(
    "/:id",
    authorize("admin", "user"),
    validate(idParamsSchema, "params"),
    getOrderById
);


// Admin Routes

router.post(
    "/",
    authorize("admin"),
    validate(orderSchema, "body"),
    createOrder
);

router.put(
    "/:id",
    authorize("admin"),
    validate(idParamsSchema, "params"),
    validate(orderSchema, "body"),
    updateOrder
);

router.delete(
    "/:id",
    authorize("admin"),
    validate(idParamsSchema, "params"),
    deleteOrder
);


export default router;