import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = Number(
    process.env.JWT_EXPIRES_IN ?? 86400
);

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
}

if (
    !Number.isSafeInteger(JWT_EXPIRES_IN) ||
    JWT_EXPIRES_IN <= 0
) {
    throw new Error("Invalid JWT_EXPIRES_IN");
}

export const env = {
    PORT: Number(process.env.PORT) || 3000,
    NODE_ENV: process.env.NODE_ENV || "development",

    DB_HOST: process.env.DB_HOST,
    DB_PORT: Number(process.env.DB_PORT),
    DB_USER: process.env.DB_USER,
    DB_PASSWORD: process.env.DB_PASSWORD,
    DB_NAME: process.env.DB_NAME,

    JWT_SECRET: JWT_SECRET,
    JWT_EXPIRES_IN: JWT_EXPIRES_IN
};