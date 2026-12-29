"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import MeaningDialog from "./MeaningDialog";
import MeaningsSection from "./MeaningsSection";
import {
  CreateWordSchema,
  type CreateMeaning,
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

type TextFieldProps = {
  control: Control<CreateWord>;
  name: "word" | "transcription";
  label: string;
};

const TextField = ({ control, name, label }: TextFieldProps) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => (
      <Field data-invalid={!!fieldState.error}>
        <FieldLabel htmlFor={name}>{label}</FieldLabel>
        <Input id={name} aria-invalid={!!fieldState.error} {...field} />
        {fieldState.error && (
          <FieldError>{fieldState.error.message}</FieldError>
        )}
      </Field>
    )}
  />
);

const CreateWordForm = () => {
  const { handleSubmit, control, formState, trigger } = useForm<CreateWord>({
    resolver: zodResolver(CreateWordSchema),
    defaultValues,
  });
  const [meaningDialog, setMeaningDialog] = useState<{
    index: number | null;
  } | null>(null);

  const meanings = useWatch({ control, name: "meanings" }) ?? [];
  const {
    append: appendMeaning,
    update: updateMeaning,
    replace: replaceMeanings,
  } = useFieldArray({
    control,
    name: "meanings",
  });

  function onSubmit() {
    // Placeholder submit; the full submit flow is implemented in a later ticket.
  }

  function handleSaveMeaning(meaning: CreateMeaning) {
    if (!meaningDialog) {
      return;
    }

    if (meaningDialog.index === null) {
      appendMeaning({ ...meaning, order: meanings.length });
    } else {
      updateMeaning(meaningDialog.index, {
        ...meaning,
        order: meaningDialog.index,
      });
    }

    setMeaningDialog(null);

    if (formState.isSubmitted) {
      void trigger("meanings");
    }
  }

  function handleRemoveMeaning(index: number) {
    replaceMeanings(
      meanings
        .filter((_, meaningIndex) => meaningIndex !== index)
        .map((meaning, meaningIndex) => ({
          ...meaning,
          order: meaningIndex,
        })),
    );

    if (formState.isSubmitted) {
      void trigger("meanings");
    }
  }

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-6"
      >
        <h1 className="font-bold text-center">Add word</h1>

        <section className="flex flex-col gap-4">
          <TextField control={control} name="word" label="Word" />
          <TextField
            control={control}
            name="transcription"
            label="Transcription"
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

        <MeaningsSection
          meanings={meanings}
          error={
            formState.errors.meanings?.root?.message ??
            formState.errors.meanings?.message
          }
          onAdd={() => setMeaningDialog({ index: null })}
          onEdit={(index) => setMeaningDialog({ index })}
          onRemove={handleRemoveMeaning}
        />

        <Button type="submit" disabled={formState.isSubmitting}>
          Submit
        </Button>
      </form>

      {meaningDialog && (
        <MeaningDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setMeaningDialog(null);
            }
          }}
          initialMeaning={
            meaningDialog.index === null
              ? undefined
              : meanings[meaningDialog.index]
          }
          order={meaningDialog.index ?? meanings.length}
          onSave={handleSaveMeaning}
        />
      )}
    </>
  );
};

export default CreateWordForm;
