import { db } from "@/drizzle/db";
import { categories } from "@/drizzle/schemas";

export async function getCategories() {
  const data = await db.select().from(categories);

  return data;
}
