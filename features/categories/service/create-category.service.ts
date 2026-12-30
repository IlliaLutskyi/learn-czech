import { db } from "@/drizzle/db";
import { categories } from "@/drizzle/schemas";
import { CustomError } from "@/lib/errors";

type Props = {
  name: string;
};

export async function createCategory({ name }: Props) {
  try {
    const [category] = await db
      .insert(categories)
      .values({ name })
      .onConflictDoNothing()
      .returning();

    if (!category) throw new CustomError("Category already exists", 400);

    return category;
  } catch (err) {
    throw err;
  }
}
