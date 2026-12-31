"use client";

import { api } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export type Category = { id: string; name: string };

type Response = {
  categories: Category[];
};

async function fetchCategories(): Promise<Response> {
  const res = await api.get("/categories");
  return res.data;
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });
}
