"use client";

import { api } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export type Language = {
  id: string;
  code: string;
};

async function fetchLanguages(): Promise<Language[]> {
  const res = await api.get("/languages");

  return res.data;
}

export function useLanguages() {
  return useQuery({
    queryKey: ["languages"],
    queryFn: fetchLanguages,
  });
}
