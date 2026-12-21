import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres";
import { relations } from "./relations";

export const db = drizzle(process.env.DATABASE_URL!, {
  relations: relations,
});
