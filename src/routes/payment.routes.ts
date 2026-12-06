import express from "express";

import {
    getAllPayments,
    getPaymentById,
    createPayment,
    updatePayment,
    deletePayment
} from "../controllers/payment.controller";

import {
    validate
} from "../middlewares/validate.middleware";

import {
    createPaymentSchema,
    updatePaymentSchema
} from "../validators/payment.validator";

import {
    idParamsSchema,
    paginationSchema
} from "../validators/common.validator";

const router = express.Router();

router.get(
    "/",
    validate(paginationSchema, "query"),
    getAllPayments
);

router.get(
    "/:id",
    validate(idParamsSchema, "params"),
    getPaymentById
);

router.post(
    "/",
    validate(createPaymentSchema, "body"),
    createPayment
);

router.put(
    "/:id",
    validate(idParamsSchema, "params"),
    validate(updatePaymentSchema, "body"),
    updatePayment
);

router.delete(
    "/:id",
    validate(idParamsSchema, "params"),
    deletePayment
);

export default router;