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
    authenticate
} from "../middlewares/auth.middleware";

import {
    authorize
} from "../middlewares/authorize.middleware";

import {
    createPaymentSchema,
    updatePaymentSchema
} from "../validators/payment.validator";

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
    getAllPayments
);

router.get(
    "/:id",
    authorize("admin", "user"),
    validate(idParamsSchema, "params"),
    getPaymentById
);


// Admin Routes

router.post(
    "/",
    authorize("admin"),
    validate(createPaymentSchema, "body"),
    createPayment
);

router.put(
    "/:id",
    authorize("admin"),
    validate(idParamsSchema, "params"),
    validate(updatePaymentSchema, "body"),
    updatePayment
);

router.delete(
    "/:id",
    authorize("admin"),
    validate(idParamsSchema, "params"),
    deletePayment
);


export default router;