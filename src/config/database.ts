import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  max: Number(process.env.DB_MAX_CLIENTS) || 20,
  idleTimeoutMillis: Number(process.env.DB_IDLE_TIMEOUT) || 30000,
  connectionTimeoutMillis: Number(process.env.DB_CONN_TIMEOUT) || 2000,
});

pool.on("error", (err: Error) => {
  console.error("Unexpected database error", err.message);
});

process.on("SIGINT", async () => {
  console.log("Closing database pool...");
  await pool.end();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("Closing database pool...");
  await pool.end();
  process.exit(0);
});

export async function query(text: string, params: any[] = []) {
  try {
    const start = Date.now();
    const res = await pool.query(text, params);
    const duration = Date.now() - start;

    console.log("Executed query", { text, duration, rows: res.rowCount });

    return res;
  } catch (err) {
    if (err instanceof Error) {
      console.error("Database query error:", err.message, { text, params });
    } else {
      console.error("Unknown database error:", err, { text, params });
    }
    throw err;
  }
}

export async function withTransaction(callback: (client: any) => Promise<any>) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");

    if (err instanceof Error) {
      console.error("Transaction failed, rolled back:", err.message);
    } else {
      console.error("Unknown transaction error:", err);
    }

    throw err;
  } finally {
    client.release();
  }
}
