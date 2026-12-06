import { PoolClient } from "pg";

import { pool } from "../config/db";

export async function runTransaction<T>(
    operation: (client: PoolClient) => Promise<T>
): Promise<T> {
    const client = await pool.connect();

    let destroyClient = false;

    try {
        await client.query("BEGIN");

        const result = await operation(client);

        await client.query("COMMIT");

        return result;

    } catch (error) {
        try {
            await client.query("ROLLBACK");

        } catch (rollbackError) {
            console.error("Transaction rollback failed");

            destroyClient = true;
        }

        throw error;

    } finally {
        client.release(destroyClient);
    }
}