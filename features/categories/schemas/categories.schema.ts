import z from "zod";

export const CreateCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .transform((n) => n.trim().toLowerCase()),
});

export type CreateCategory = z.infer<typeof CreateCategorySchema>;
