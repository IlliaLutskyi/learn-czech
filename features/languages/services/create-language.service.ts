import { db } from "@/drizzle/db";
import { languages } from "@/drizzle/schemas";
import { CustomError } from "@/lib/errors";

type Props = {
  code: string;
};

export async function createLanguage({ code }: Props) {
  const [language] = await db
    .insert(languages)
    .values({ code })
    .onConflictDoNothing()
    .returning();

  if (!language) throw new CustomError("Language already exists", 409);

  return language;
}
