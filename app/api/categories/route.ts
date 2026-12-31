import { CreateCategorySchema } from "@/features/categories/schemas/categories.schema";
import { createCategory } from "@/features/categories/service/create-category.service";
import { getCategories } from "@/features/categories/service/get-categories.service";
import { handleError } from "@/lib/errors";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const validated = CreateCategorySchema.parse(data);

    await createCategory({ name: validated.name });

    return Response.json(
      { message: "Category was created successfully" },
      { status: 201 },
    );
  } catch (e) {
    return handleError(e);
  }
}

export async function GET() {
  try {
    const categories = await getCategories();

    return Response.json({ categories }, { status: 200 });
  } catch (e) {
    return handleError(e);
  }
}
