import express from "express";

import {
    register,
    login,
    logout,
    me
} from "../controllers/auth.controller";

import {
    validate
} from "../middlewares/validate.middleware";

import {
    authenticate
} from "../middlewares/auth.middleware";

import {
    registerSchema,
    loginSchema
} from "../validators/auth.validator";


const router = express.Router();


// Register

router.post(
    "/register",
    validate(registerSchema, "body"),
    register
);


// Login

router.post(
    "/login",
    validate(loginSchema, "body"),
    login
);


// Logout

router.post(
    "/logout",
    logout
);


// Get Authenticated User

router.get(
    "/me",
    authenticate,
    me
);


export default router;