"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { LANGUAGE_CODES, LANGUAGE_LABELS } from "../constants/language-options";
import { useManageLanguage } from "../hooks/useManageLanguage";
import {
  CreateLanguageSchema,
  type CreateLanguage,
} from "../schemas/language.schema";

const CreateLanguageForm = () => {
  const { createLanguage, isCreating } = useManageLanguage();

  const { control, handleSubmit, reset } = useForm<CreateLanguage>({
    resolver: zodResolver(CreateLanguageSchema),
    defaultValues: { code: "" },
  });

  async function onSubmit(data: CreateLanguage) {
    try {
      await createLanguage(data);
      reset();
    } catch {
      // The mutation hook reports the failure through a toast.
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <h1 className="text-center font-bold">Add language</h1>

      <Controller
        control={control}
        name="code"
        render={({ field, fieldState }) => (
          <Field data-invalid={!!fieldState.error}>
            <FieldLabel htmlFor="language-code">Language code</FieldLabel>
            <Combobox
              items={LANGUAGE_CODES}
              value={field.value || null}
              onValueChange={(value) => field.onChange(value ?? "")}
              itemToStringLabel={(code) => LANGUAGE_LABELS[code] ?? code}
            >
              <ComboboxInput
                id="language-code"
                placeholder="Select language"
                aria-invalid={!!fieldState.error}
              />
              <ComboboxContent>
                <ComboboxEmpty>No languages found.</ComboboxEmpty>
                <ComboboxList>
                  {(code: string) => (
                    <ComboboxItem key={code} value={code}>
                      {LANGUAGE_LABELS[code] ?? code}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
            {fieldState.error && (
              <FieldError>{fieldState.error.message}</FieldError>
            )}
          </Field>
        )}
      />

      <Button type="submit" disabled={isCreating}>
        {isCreating ? <Spinner /> : "Submit"}
      </Button>
    </form>
  );
};

export default CreateLanguageForm;
