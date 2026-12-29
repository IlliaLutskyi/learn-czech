"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  CreateWordSchema,
  type CreateWord,
} from "../schemas/word.schema";

const defaultValues: CreateWord = {
  word: "",
  importance: 50,
  transcription: "",
  meanings: [],
  quotes: [],
  metrics: [],
  similarWords: [],
};

const CreateWordForm = () => {
  const { handleSubmit, control, formState } = useForm<CreateWord>({
    resolver: zodResolver(CreateWordSchema),
    defaultValues,
  });

  function onSubmit() {
    // Placeholder submit; the full submit flow is implemented in a later ticket.
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
    >
      <h1 className="font-bold text-center">Add word</h1>

      <section className="flex flex-col gap-4">
        <Controller
          control={control}
          name="word"
          render={({ field, fieldState }) => (
            <Field data-invalid={!!fieldState.error}>
              <FieldLabel htmlFor="word">Word</FieldLabel>
              <Input
                id="word"
                aria-invalid={!!fieldState.error}
                {...field}
              />
              {fieldState.error && (
                <FieldError>{fieldState.error.message}</FieldError>
              )}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="transcription"
          render={({ field, fieldState }) => (
            <Field data-invalid={!!fieldState.error}>
              <FieldLabel htmlFor="transcription">Transcription</FieldLabel>
              <Input
                id="transcription"
                aria-invalid={!!fieldState.error}
                {...field}
              />
              {fieldState.error && (
                <FieldError>{fieldState.error.message}</FieldError>
              )}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="importance"
          render={({ field, fieldState }) => (
            <Field data-invalid={!!fieldState.error}>
              <FieldLabel htmlFor="importance">Importance</FieldLabel>
              <Input
                id="importance"
                type="number"
                min={0}
                max={100}
                step={1}
                ref={field.ref}
                name={field.name}
                onBlur={field.onBlur}
                aria-invalid={!!fieldState.error}
                value={
                  typeof field.value === "number" &&
                  !Number.isNaN(field.value)
                    ? field.value
                    : ""
                }
                onChange={(event) => {
                  const value = event.target.valueAsNumber;
                  field.onChange(Number.isNaN(value) ? undefined : value);
                }}
              />
              {fieldState.error && (
                <FieldError>{fieldState.error.message}</FieldError>
              )}
            </Field>
          )}
        />
      </section>

      <Button type="submit" disabled={formState.isSubmitting}>
        Submit
      </Button>
    </form>
  );
};

export default CreateWordForm;
