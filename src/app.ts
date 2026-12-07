import express from "express";
import cookieParser from "cookie-parser";

import productRoutes from "./routes/product.routes";
import categoryRoutes from "./routes/category.routes";
import customerRoutes from "./routes/customer.routes";
import orderRoutes from "./routes/order.routes";
import orderItemRoutes from "./routes/order-item.routes";
import paymentRoutes from "./routes/payment.routes";
import authRoutes from "./routes/auth.routes";

import { pool } from "./config/db";

import { AppError } from "./utils/app-error";

import {
    notFound
} from "./middlewares/not-found.middleware";

import {
    errorHandler
} from "./middlewares/error.middleware";


const app = express();


// Global Middlewares

app.use(express.json());

app.use(cookieParser());


// Home Route

app.get("/", (req, res) => {
    res.send("Welcome to E-Commerce API");
});


// Health Check

app.get(
    "/health",
    async (req, res, next) => {
        try {
            await pool.query("SELECT 1");

            res.status(200).json({
                status: "OK",
                message: "Server is running",
                database: "Connected"
            });

        } catch (error) {
            next(
                new AppError(
                    503,
                    "Database unavailable"
                )
            );
        }
    }
);


// Authentication Routes

app.use(
    "/api/auth",
    authRoutes
);


// Business Routes

app.use(
    "/api/products",
    productRoutes
);

app.use(
    "/api/categories",
    categoryRoutes
);

app.use(
    "/api/customers",
    customerRoutes
);

app.use(
    "/api/orders",
    orderRoutes
);

app.use(
    "/api/order-items",
    orderItemRoutes
);

app.use(
    "/api/payments",
    paymentRoutes
);


// Not Found Middleware

app.use(notFound);


// Central Error Middleware

app.use(errorHandler);


export default app;