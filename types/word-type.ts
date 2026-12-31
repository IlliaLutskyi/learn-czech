import z from "zod";

export const WordTypeSchema = z.enum([
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "preposition",
  "conjunction",
  "interjection",
]);

export type WordType = z.infer<typeof WordTypeSchema>;
