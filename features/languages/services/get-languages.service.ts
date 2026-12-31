import { db } from "@/drizzle/db";
import { languages } from "@/drizzle/schemas";

export async function getLanguages() {
  const data = await db.select().from(languages);
  return data;
}
