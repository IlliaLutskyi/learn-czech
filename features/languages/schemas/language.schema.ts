import z from "zod";
import { LANGUAGE_CODE_SET } from "../constants/language-options";

export const CreateLanguageSchema = z.object({
  code: z
    .string()
    .refine((code) => LANGUAGE_CODE_SET.has(code), "Select a language"),
});

export type CreateLanguage = z.infer<typeof CreateLanguageSchema>;
