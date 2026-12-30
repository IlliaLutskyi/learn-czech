"use client";

import { useQuery } from "@tanstack/react-query";

export type Word = {
  id: string;
  word: string;
};

export const WORDS_ERROR_MESSAGE = "Failed to load words";

async function fetchWords(): Promise<Word[]> {
  const response = await fetch("/api/words");

  if (!response.ok) {
    throw new Error(WORDS_ERROR_MESSAGE);
  }

  return response.json() as Promise<Word[]>;
}

export function useWords() {
  return useQuery({
    queryKey: ["words"],
    queryFn: fetchWords,
  });
}
