import { WordTypeSchema } from "@/types/word-type";
import z from "zod";

const MAX_FILE_SIZE = 1024 * 1024 * 3; // 3 Mb
export const MIN_MEANINGS = 1;
export const MIN_QUOTES = 4;
export const MIN_METRICS = 1;

export const CreateMetricSchema = z.object({
  categoryId: z.string().min(1, "CategoryId is missing"),
  relativity: z.int().min(0).max(100).nullable(),
});

export const CreateTipSchema = z.object({
  description: z.string().transform((d) => d.trim()),
  example: z.string().transform((e) => e.trim()),
  order: z.int().min(0),
});

export const CreateQuoteSchema = z.object({
  quote: z.string().transform((q) => q.trim()),
});

export const CreateTranslationSchema = z.object({
  languageId: z.string().min(1, "LanguageId is missing"),
  translation: z.string().transform((t) => t.trim().toLowerCase()),
});

export const CreateMeaningSchema = z.object({
  image: z
    .file("Image is required")
    .refine((f) => f.size <= MAX_FILE_SIZE, "Max file size is 3 MB")
    .refine((f) => f.type.startsWith("image"), "File must be an image"),
  type: WordTypeSchema,
  description: z.string().transform((d) => d.trim()),
  order: z.int().min(0),
  translations: z
    .array(CreateTranslationSchema)
    .min(1, "Translations are missing"),
  tips: z.array(CreateTipSchema),
});

export const CreateSimilarWordSchema = z.object({
  wordId: z.string().min(1, "SimilarWordId is missing"),
  difference: z.string().transform((d) => d.trim()),
});

export const CreateWordSchema = z.object({
  word: z
    .string()
    .transform((w) => w.trim().toLocaleLowerCase())
    .pipe(z.string().min(1, "Word is required")),
  importance: z.int().min(0).max(100),
  transcription: z.string().min(1, "Transcription is required"),
  meanings: z
    .array(CreateMeaningSchema)
    .min(MIN_MEANINGS, "Meanings are missing"),
  quotes: z
    .array(CreateQuoteSchema)
    .min(MIN_QUOTES, `At least ${MIN_QUOTES} quotes are required`),
  metrics: z.array(CreateMetricSchema).min(MIN_METRICS, "Metrics are missing"),
  similarWords: z.array(CreateSimilarWordSchema),
});

export type CreateMetric = z.infer<typeof CreateMetricSchema>;
export type CreateTip = z.infer<typeof CreateTipSchema>;
export type CreateQuote = z.infer<typeof CreateQuoteSchema>;
export type CreateTranslation = z.infer<typeof CreateTranslationSchema>;
export type CreateMeaning = z.infer<typeof CreateMeaningSchema>;
export type CreateSimilarWord = z.infer<typeof CreateSimilarWordSchema>;
export type CreateWord = z.infer<typeof CreateWordSchema>;
