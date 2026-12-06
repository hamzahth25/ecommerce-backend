
import { Pool } from "pg";
import { env } from "./env";

export const pool = new Pool({
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    connectionTimeoutMillis: 5000
});

pool.on("error", (error) => {
    console.error("Unexpected database error:", error.message);
});

export async function testConnection() {
    const result = await pool.query("SELECT 1 AS connected");

    console.log("PostgreSQL connected successfully");
    console.log(result.rows);
}