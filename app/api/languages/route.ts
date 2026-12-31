import { getLanguages } from "@/features/languages/services/get-languages.service";
import { handleError } from "@/lib/errors";

export async function GET() {
  try {
    const languages = await getLanguages();

    return Response.json({ languages }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}
