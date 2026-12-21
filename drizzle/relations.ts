import { defineRelations } from "drizzle-orm";

import * as tables from "./schemas";

export const relations = defineRelations(tables, (r) => ({
  words: {
    meanings: r.many.meanings(),
    quotes: r.many.quotes(),
    similarWords: r.many.similarWords(),
    users: r.many.usersWords(),
  },
  meanings: {
    word: r.one.words({
      from: r.meanings.wordId,
      to: r.words.id,
    }),
    translations: r.many.translations(),
    tips: r.many.tips(),
  },
  tips: {
    meaning: r.one.meanings({
      from: r.tips.meaningId,
      to: r.meanings.id,
    }),
  },
  translations: {
    meaning: r.one.meanings({
      from: r.translations.meaningId,
      to: r.meanings.id,
    }),
    language: r.one.languages({
      from: r.translations.languageId,
      to: r.languages.id,
    }),
  },
  languages: {
    translations: r.many.translations(),
  },
  usersWords: {
    words: r.one.words({
      from: r.usersWords.wordId,
      to: r.words.id,
    }),
  },
  similarWords: {
    similarWord: r.one.words({
      from: r.similarWords.similarToId,
      to: r.words.id,
    }),
  },
  quotes: {
    word: r.one.words({
      from: r.quotes.wordId,
      to: r.words.id,
    }),
  },
}));
