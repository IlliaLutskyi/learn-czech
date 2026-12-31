CREATE TYPE "word_status" AS ENUM('mastered', 'learning', 'known');--> statement-breakpoint
CREATE TYPE "word_type" AS ENUM('noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection');--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE TABLE "languages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"code" text NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE TABLE "meanings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"type" "word_type" NOT NULL,
	"description" text NOT NULL,
	"example" text NOT NULL,
	"image_key" text,
	"audio_key" text,
	"order" integer NOT NULL,
	"word_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "metrics" (
	"category_id" uuid,
	"word_id" uuid,
	"relativity" integer NOT NULL,
	CONSTRAINT "metrics_pkey" PRIMARY KEY("category_id","word_id"),
	CONSTRAINT "relativity-check" CHECK ("relativity" >= 0 and "relativity" <= 100)
);
--> statement-breakpoint
CREATE TABLE "quotes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"quote" text NOT NULL,
	"audio_key" text NOT NULL,
	"word_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "similar_words" (
	"description" text NOT NULL,
	"word_id" uuid,
	"similar_to_id" uuid,
	"order" integer NOT NULL,
	CONSTRAINT "similar_words_pkey" PRIMARY KEY("word_id","similar_to_id")
);
--> statement-breakpoint
CREATE TABLE "tips" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"description" text NOT NULL,
	"example" text NOT NULL,
	"meaning_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "translations" (
	"translation" text NOT NULL,
	"meaning_id" uuid,
	"language_id" uuid,
	CONSTRAINT "translations_pkey" PRIMARY KEY("meaning_id","language_id")
);
--> statement-breakpoint
CREATE TABLE "users_words" (
	"user_id" text,
	"word_id" uuid,
	"status" "word_status" DEFAULT 'learning'::"word_status" NOT NULL,
	"reps" integer,
	"repeat_at" timestamp NOT NULL,
	"last_repeated_at" timestamp,
	CONSTRAINT "users_words_pkey" PRIMARY KEY("user_id","word_id")
);
--> statement-breakpoint
CREATE TABLE "words" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"word" text NOT NULL,
	"word_normalized" text NOT NULL,
	"transcription" text NOT NULL,
	"audio_key" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX "meanings_word_id_index" ON "meanings" ("word_id");--> statement-breakpoint
CREATE INDEX "quotes_word_id_index" ON "quotes" ("word_id");--> statement-breakpoint
CREATE INDEX "similar_words_similar_to_id_index" ON "similar_words" ("similar_to_id");--> statement-breakpoint
CREATE INDEX "tips_meaning_id_index" ON "tips" ("meaning_id");--> statement-breakpoint
CREATE INDEX "word_normalized_index" ON "words" ("word_normalized");--> statement-breakpoint
ALTER TABLE "meanings" ADD CONSTRAINT "meanings_word_id_words_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "metrics" ADD CONSTRAINT "metrics_category_id_categories_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "metrics" ADD CONSTRAINT "metrics_word_id_words_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_word_id_words_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "similar_words" ADD CONSTRAINT "similar_words_word_id_words_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "similar_words" ADD CONSTRAINT "similar_words_similar_to_id_words_id_fkey" FOREIGN KEY ("similar_to_id") REFERENCES "words"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tips" ADD CONSTRAINT "tips_meaning_id_meanings_id_fkey" FOREIGN KEY ("meaning_id") REFERENCES "meanings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "translations" ADD CONSTRAINT "translations_meaning_id_meanings_id_fkey" FOREIGN KEY ("meaning_id") REFERENCES "meanings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "translations" ADD CONSTRAINT "translations_language_id_languages_id_fkey" FOREIGN KEY ("language_id") REFERENCES "languages"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "users_words" ADD CONSTRAINT "users_words_word_id_words_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE;