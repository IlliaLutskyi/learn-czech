"use client";

import { useQuery } from "@tanstack/react-query";

export type Language = {
  id: string;
  code: string;
};

async function fetchLanguages(): Promise<Language[]> {
  const response = await fetch("/api/languages");

  if (!response.ok) {
    throw new Error("Failed to load languages");
  }

  return response.json() as Promise<Language[]>;
}

export function useLanguages() {
  return useQuery({
    queryKey: ["languages"],
    queryFn: fetchLanguages,
  });
}
