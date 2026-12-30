"use client";

import { useQuery } from "@tanstack/react-query";

export type Category = {
  id: string;
  name: string;
};

export const CATEGORIES_ERROR_MESSAGE = "Failed to load categories";

async function fetchCategories(): Promise<Category[]> {
  const response = await fetch("/api/categories");

  if (!response.ok) {
    throw new Error(CATEGORIES_ERROR_MESSAGE);
  }

  return response.json() as Promise<Category[]>;
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });
}
