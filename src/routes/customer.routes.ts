import express from "express";

import {
    getAllCustomers,
    getCustomerById,
    createCustomer,
    updateCustomer,
    deleteCustomer
} from "../controllers/customer.controller";

import {
    validate
} from "../middlewares/validate.middleware";

import {
    customerSchema
} from "../validators/customer.validator";

import {
    idParamsSchema,
    paginationSchema
} from "../validators/common.validator";

const router = express.Router();

router.get(
    "/",
    validate(paginationSchema, "query"),
    getAllCustomers
);

router.get(
    "/:id",
    validate(idParamsSchema, "params"),
    getCustomerById
);

router.post(
    "/",
    validate(customerSchema, "body"),
    createCustomer
);

router.put(
    "/:id",
    validate(idParamsSchema, "params"),
    validate(customerSchema, "body"),
    updateCustomer
);

router.delete(
    "/:id",
    validate(idParamsSchema, "params"),
    deleteCustomer
);

export default router;