import { CreateLanguageSchema } from "@/features/languages/schemas/language.schema";
import { createLanguage } from "@/features/languages/services/create-language.service";
import { getLanguages } from "@/features/languages/services/get-languages.service";
import { handleError } from "@/lib/errors";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const validated = CreateLanguageSchema.parse(data);

    await createLanguage({ code: validated.code });

    return Response.json(
      { message: "Language was created successfully" },
      { status: 201 },
    );
  } catch (e) {
    return handleError(e);
  }
}

export async function GET() {
  try {
    const languages = await getLanguages();

    return Response.json({ languages }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}
