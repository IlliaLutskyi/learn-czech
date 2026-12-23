import z from "zod";

export const VerifySchema = z.object({
  code: z.string().min(1, "Verification code is required"),
});

export type Verify = z.infer<typeof VerifySchema>;
