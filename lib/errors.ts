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

  if (e instanceof Error) console.log(e);

  return Response.json(
    { message: "Request failed with uknown error" },
    { status: 500 },
  );
}
