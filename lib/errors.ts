import z from "zod";

export class CustomError extends Error {
  public statusCode: number;

  public constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function handleError(e: unknown) {
  if (e instanceof CustomError) {
    return Response.json({ message: e.message }, { status: e.statusCode });
  }

  if (e instanceof z.ZodError) {
    return Response.json(
      {
        message: e.issues[0]?.message ?? "Invalid request body",
        errors: z.flattenError(e).fieldErrors,
      },
      { status: 400 },
    );
  }

  if (e instanceof Error) console.log(e);

  return Response.json(
    { message: "Request failed with uknown error" },
    { status: 500 },
  );
}
