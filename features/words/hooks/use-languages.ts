"use client";

import { useQuery } from "@tanstack/react-query";

export type Language = {
  id: string;
  code: string;
};

export const LANGUAGES_ERROR_MESSAGE = "Failed to load languages";

async function fetchLanguages(): Promise<Language[]> {
  const response = await fetch("/api/languages");

  if (!response.ok) {
    throw new Error(LANGUAGES_ERROR_MESSAGE);
  }

  return response.json() as Promise<Language[]>;
}

export function useLanguages() {
  return useQuery({
    queryKey: ["languages"],
    queryFn: fetchLanguages,
  });
}
