"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import {
  CreateCategory,
  CreateCategorySchema,
} from "../schemas/categories.schema";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCreateCategory } from "../hooks/useCreateCategory";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const CreateCategoryForm = () => {
  const { control, reset, handleSubmit, formState } = useForm({
    resolver: zodResolver(CreateCategorySchema),
    defaultValues: {
      name: "",
    },
  });

  const { mutateAsync: createCategory } = useCreateCategory();

  async function onSubmit(data: CreateCategory) {
    try {
      await createCategory(data);
      reset();
    } catch {
      // The mutation hook reports the failure through a toast.
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => {
          return (
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input {...field} />
              {fieldState.error && (
                <FieldError>{fieldState.error.message}</FieldError>
              )}
            </Field>
          );
        }}
      />

      <Button type="submit" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Spinner /> : "Submit"}
      </Button>
    </form>
  );
};

export default CreateCategoryForm;
