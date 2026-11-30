import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

let pool: mysql.Pool | undefined;

export function getDb() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing. Configure MySQL connection details in .env.");
  pool ??= mysql.createPool(uri);
  return drizzle(pool, { schema, mode: "default" });
}
