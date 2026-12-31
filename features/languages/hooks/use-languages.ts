"use client";

import { api } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export type Language = { id: string; code: string };
type Response = {
  languages: Language[];
};

async function fetchLanguages(): Promise<Response> {
  const res = await api.get("/languages");

  return res.data;
}

export function useLanguages() {
  return useQuery({
    queryKey: ["languages"],
    queryFn: fetchLanguages,
  });
}
