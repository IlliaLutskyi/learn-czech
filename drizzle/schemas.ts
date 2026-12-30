import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const WordType = pgEnum("word_type", [
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "preposition",
  "conjunction",
  "interjection",
]);

export const WordStatus = pgEnum("word_status", [
  "mastered",
  "learning",
  "known",
]);

export const languages = pgTable(
  "languages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull(),
  },
  (t) => [unique().on(t.code)],
);

export const translations = pgTable(
  "translations",
  {
    translation: text("translation").notNull(),
    meaningId: uuid("meaning_id")
      .notNull()
      .references(() => meanings.id, { onDelete: "cascade" }),
    languageId: uuid("language_id")
      .notNull()
      .references(() => languages.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.meaningId, t.languageId] })],
);

export const tips = pgTable(
  "tips",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    description: text("description").notNull(),
    example: text("example").notNull(),
    order: integer("order").notNull(),
    meaningId: uuid("meaning_id")
      .notNull()
      .references(() => meanings.id, { onDelete: "cascade" }),
  },
  (t) => [index().on(t.meaningId), check("order-check", sql`${t.order} >= 0`)],
);

export const meanings = pgTable(
  "meanings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: WordType("type").notNull(),
    description: text("description").notNull(),
    example: text("example").notNull(),
    imageKey: text("image_key"),
    audioKey: text("audio_key"),
    order: integer("order").notNull(),
    wordId: uuid("word_id")
      .notNull()
      .references(() => words.id, { onDelete: "cascade" }),
  },
  (t) => [index().on(t.wordId), check("order-check", sql`${t.order} >= 0`)],
);

export const quotes = pgTable(
  "quotes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quote: text("quote").notNull(),
    audioKey: text("audio_key").notNull(),
    wordId: uuid("word_id")
      .notNull()
      .references(() => words.id, { onDelete: "cascade" }),
  },
  (t) => [index().on(t.wordId)],
);

export const similarWords = pgTable(
  "similar_words",
  {
    description: text("description").notNull(),
    wordId: uuid("word_id")
      .notNull()
      .references(() => words.id, { onDelete: "cascade" }),
    similarToId: uuid("similar_to_id")
      .notNull()
      .references(() => words.id, { onDelete: "cascade" }),
    order: integer("order").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.wordId, t.similarToId] }),
    index().on(t.similarToId),
  ],
);

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
});

export const metrics = pgTable(
  "metrics",
  {
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    wordId: uuid("word_id")
      .notNull()
      .references(() => words.id, { onDelete: "cascade" }),
    relativity: integer("relativity").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.categoryId, t.wordId] }),
    check(
      "relativity-check",
      sql`${t.relativity} >= 0 and ${t.relativity} <= 100`,
    ),
  ],
);

export const words = pgTable(
  "words",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    word: text("word").notNull(),
    wordNormalized: text("word_normalized").notNull(),
    transcription: text("transcription").notNull(),
    audioKey: text("audio_key").notNull(),
  },
  (t) => [index("word_normalized_index").on(t.wordNormalized)],
);

export const usersWords = pgTable(
  "users_words",
  {
    userId: text("user_id").notNull(),
    wordId: uuid("word_id")
      .notNull()
      .references(() => words.id, { onDelete: "cascade" }),
    status: WordStatus("status").default("learning").notNull(),
    reps: integer("reps"),
    repeatAt: timestamp("repeat_at").notNull(),
    lastRepeatedAt: timestamp("last_repeated_at"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.wordId] })],
);
