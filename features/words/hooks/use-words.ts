"use client";

import { api } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export type Word = {
  id: string;
  word: string;
};

const LIMIT = 5;

async function fetchWords(): Promise<Word[]> {
  const res = await api.get("/words", {
    params: {
      limit: LIMIT,
    },
  });

  return res.data;
}

export function useWords() {
  return useQuery({
    queryKey: ["words"],
    queryFn: fetchWords,
  });
}

export function createWordLabelResolver(words: Word[]) {
  const labels = new Map(words.map((word) => [word.id, word.word]));
  return (id: string) => labels.get(id) ?? id;
}
