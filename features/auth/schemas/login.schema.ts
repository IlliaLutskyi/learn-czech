import z from "zod";

export const LoginSchema = z.object({
  email: z.email().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

export type Login = z.infer<typeof LoginSchema>;
