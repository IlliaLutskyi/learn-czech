"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { WORDS_ERROR_MESSAGE, useWords } from "../hooks/use-words";
import {
  CreateSimilarWordSchema,
  type CreateSimilarWord,
} from "../schemas/word.schema";

type CreateSimilarWordFormProps = {
  initialSimilarWord?: CreateSimilarWord;
  onSave: (similarWord: CreateSimilarWord) => void;
  onCancel: () => void;
};

const CreateSimilarWordForm = ({
  initialSimilarWord,
  onSave,
  onCancel,
}: CreateSimilarWordFormProps) => {
  const {
    data: words = [],
    isPending,
    isError,
    error,
  } = useWords();
  const { handleSubmit, control, formState } = useForm<CreateSimilarWord>({
    resolver: zodResolver(CreateSimilarWordSchema),
    defaultValues: {
      wordId: initialSimilarWord?.wordId ?? "",
      difference: initialSimilarWord?.difference ?? "",
    },
  });

  const wordIds = useMemo(() => words.map((word) => word.id), [words]);
  const wordLabels = useMemo(
    () => new Map(words.map((word) => [word.id, word.word])),
    [words],
  );

  function getWordLabel(id: string) {
    return wordLabels.get(id) ?? id;
  }

  function onSubmit(values: CreateSimilarWord) {
    onSave(CreateSimilarWordSchema.parse(values));
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <Controller
        control={control}
        name="wordId"
        render={({ field, fieldState }) => (
          <Field data-invalid={!!fieldState.error}>
            <FieldLabel htmlFor="similar-word-search">Search words</FieldLabel>
            <Combobox
              items={wordIds}
              value={field.value || null}
              onValueChange={(value) => field.onChange(value ?? "")}
              filter={(id, query) =>
                getWordLabel(id).toLowerCase().includes(query.toLowerCase())
              }
              itemToStringLabel={getWordLabel}
              disabled={isPending || isError}
            >
              <ComboboxInput
                id="similar-word-search"
                aria-invalid={!!fieldState.error}
                disabled={isPending || isError}
              />
              <ComboboxContent>
                <ComboboxEmpty>No words found.</ComboboxEmpty>
                <ComboboxList>
                  {(id: string) => (
                    <ComboboxItem key={id} value={id}>
                      {getWordLabel(id)}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
            {isPending && (
              <p className="text-xs text-muted-foreground">Loading words...</p>
            )}
            {isError && (
              <FieldError>
                {error?.message ?? WORDS_ERROR_MESSAGE}
              </FieldError>
            )}
            {fieldState.error && (
              <FieldError>{fieldState.error.message}</FieldError>
            )}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="difference"
        render={({ field, fieldState }) => (
          <Field data-invalid={!!fieldState.error}>
            <FieldLabel htmlFor="similar-word-difference">
              Difference
            </FieldLabel>
            <Textarea
              id="similar-word-difference"
              aria-invalid={!!fieldState.error}
              {...field}
            />
            {fieldState.error && (
              <FieldError>{fieldState.error.message}</FieldError>
            )}
          </Field>
        )}
      />

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={formState.isSubmitting}>
          Save
        </Button>
      </div>
    </form>
  );
};

export default CreateSimilarWordForm;
