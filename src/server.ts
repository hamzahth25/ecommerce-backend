
import { env } from "./config/env";
import app from "./app";
import { pool, testConnection } from "./config/db";

async function startServer() {
    try {
        await testConnection();

        app.listen(env.PORT, () => {
            console.log(`Server is running on port ${env.PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);

        await pool.end();
        process.exit(1);
    }
}

startServer();
