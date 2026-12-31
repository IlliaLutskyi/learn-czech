import { useMutation } from "@tanstack/react-query";
import { CreateCategory } from "../schemas/categories.schema";
import { api } from "@/lib/axios";
import { isAxiosError } from "axios";
import { toast } from "@/components/ui/toast";

export function useCreateCategory() {
  return useMutation({
    mutationFn: async (data: CreateCategory) => {
      const res = await api.post("/categories", data);
      return res.data as { message: string };
    },
    onError: (err) => {
      if (isAxiosError(err))
        return toast.add({
          type: "error",
          description: err.response?.data?.message,
        });
    },
    onSuccess: (res) => {
      toast.add({ description: res?.message });
    },
  });
}
