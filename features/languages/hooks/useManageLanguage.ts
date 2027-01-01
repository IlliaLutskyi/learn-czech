"use client";

import { toast } from "@/components/ui/toast";
import { api } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type { CreateLanguage } from "../schemas/language.schema";

type CreateLanguageResponse = {
  message: string;
};

export function useManageLanguage() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: CreateLanguage) => {
      const res = await api.post<CreateLanguageResponse>("/languages", data);
      return res.data;
    },
    onSuccess: (res) => {
      toast.add({ type: "success", description: res.message });
      return queryClient.invalidateQueries({ queryKey: ["languages"] });
    },
    onError: (err) => {
      if (isAxiosError<{ message?: string }>(err)) {
        toast.add({
          type: "error",
          description: err.response?.data?.message,
        });
      }
    },
  });

  return {
    createLanguage: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
  };
}
