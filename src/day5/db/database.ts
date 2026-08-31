import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

export default pool;

export async function checkDatabaseConnection(): Promise<void> {
  await pool.query("SELECT 1");
}
// pool
//   .query("SELECT NOW()")
//   .then((result) => {
//     console.log("Database connected:", result.rows[0]);
//   })
//   .catch((error) => {
//     console.error("Database connection failed:", error);
//   });
