import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres";
import { relations } from "./relations";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is undefined");

export const db = drizzle(process.env.DATABASE_URL, {
  relations: relations,
});
