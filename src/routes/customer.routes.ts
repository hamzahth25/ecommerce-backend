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
    authenticate
} from "../middlewares/auth.middleware";

import {
    authorize
} from "../middlewares/authorize.middleware";

import {
    customerSchema
} from "../validators/customer.validator";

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
    getAllCustomers
);

router.get(
    "/:id",
    authorize("admin", "user"),
    validate(idParamsSchema, "params"),
    getCustomerById
);


// Admin Routes

router.post(
    "/",
    authorize("admin"),
    validate(customerSchema, "body"),
    createCustomer
);

router.put(
    "/:id",
    authorize("admin"),
    validate(idParamsSchema, "params"),
    validate(customerSchema, "body"),
    updateCustomer
);

router.delete(
    "/:id",
    authorize("admin"),
    validate(idParamsSchema, "params"),
    deleteCustomer
);


export default router;