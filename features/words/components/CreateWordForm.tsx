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
import { toast } from "@/components/ui/toast";
import MeaningDialog from "./MeaningDialog";
import MeaningsSection from "./MeaningsSection";
import MetricsDialog from "./MetricsDialog";
import MetricsSection from "./MetricsSection";
import QuoteDialog from "./QuoteDialog";
import QuotesSection from "./QuotesSection";
import SimilarWordDialog from "./SimilarWordDialog";
import SimilarWordsSection from "./SimilarWordsSection";
import { useCategories } from "../hooks/use-categories";
import {
  CreateWordSchema,
  type CreateMeaning,
  type CreateMetric,
  type CreateQuote,
  type CreateSimilarWord,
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

type DialogTarget = {
  index: number | null;
};

function replaceAt<T>(items: T[], index: number | null, item: T) {
  return index === null
    ? [...items, item]
    : items.map((current, currentIndex) =>
        currentIndex === index ? item : current,
      );
}

function removeAt<T>(items: T[], index: number) {
  return items.filter((_, currentIndex) => currentIndex !== index);
}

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
  const { handleSubmit, control, formState, trigger, reset } =
    useForm<CreateWord>({
      resolver: zodResolver(CreateWordSchema),
      defaultValues,
    });
  const [meaningDialog, setMeaningDialog] = useState<DialogTarget | null>(
    null,
  );
  const [quoteDialog, setQuoteDialog] = useState<DialogTarget | null>(null);
  const [metricsDialogOpen, setMetricsDialogOpen] = useState(false);
  const [similarWordDialog, setSimilarWordDialog] =
    useState<DialogTarget | null>(null);

  const meanings = useWatch({ control, name: "meanings" }) ?? [];
  const { replace: replaceMeanings } = useFieldArray({
    control,
    name: "meanings",
  });
  const quotes = useWatch({ control, name: "quotes" }) ?? [];
  const { replace: replaceQuotes } = useFieldArray({
    control,
    name: "quotes",
  });
  const metrics = useWatch({ control, name: "metrics" }) ?? [];
  const { replace: replaceMetrics } = useFieldArray({
    control,
    name: "metrics",
  });
  const similarWords = useWatch({ control, name: "similarWords" }) ?? [];
  const { replace: replaceSimilarWords } = useFieldArray({
    control,
    name: "similarWords",
  });
  const { data: categories = [] } = useCategories();

  function closeDialogs() {
    setMeaningDialog(null);
    setQuoteDialog(null);
    setMetricsDialogOpen(false);
    setSimilarWordDialog(null);
  }

  function onSubmit(values: CreateWord) {
    const payload: CreateWord = {
      ...values,
      meanings: values.meanings.map((meaning, index) => ({
        ...meaning,
        order: index,
        tips: meaning.tips.map((tip, tipIndex) => ({
          ...tip,
          order: tipIndex,
        })),
      })),
    };

    console.log(payload);
    toast.add({
      type: "success",
      description: "Word added successfully",
    });
    closeDialogs();
    reset(defaultValues);
  }

  function setMeanings(nextMeanings: CreateMeaning[]) {
    replaceMeanings(
      nextMeanings.map((meaning, index) => ({ ...meaning, order: index })),
    );
  }

  function handleSaveMeaning(meaning: CreateMeaning) {
    if (!meaningDialog) {
      return;
    }

    setMeanings(replaceAt(meanings, meaningDialog.index, meaning));
    setMeaningDialog(null);

    if (formState.isSubmitted) {
      void trigger("meanings");
    }
  }

  function handleRemoveMeaning(index: number) {
    setMeanings(removeAt(meanings, index));

    if (formState.isSubmitted) {
      void trigger("meanings");
    }
  }

  function handleSaveQuote(quote: CreateQuote) {
    if (!quoteDialog) {
      return;
    }

    replaceQuotes(replaceAt(quotes, quoteDialog.index, quote));
    setQuoteDialog(null);

    if (formState.isSubmitted) {
      void trigger("quotes");
    }
  }

  function handleRemoveQuote(index: number) {
    replaceQuotes(removeAt(quotes, index));

    if (formState.isSubmitted) {
      void trigger("quotes");
    }
  }

  function handleSaveMetrics(nextMetrics: CreateMetric[]) {
    replaceMetrics(nextMetrics);
    setMetricsDialogOpen(false);

    if (formState.isSubmitted) {
      void trigger("metrics");
    }
  }

  function handleRemoveMetric(index: number) {
    replaceMetrics(removeAt(metrics, index));

    if (formState.isSubmitted) {
      void trigger("metrics");
    }
  }

  function handleSaveSimilarWord(similarWord: CreateSimilarWord) {
    if (!similarWordDialog) {
      return;
    }

    replaceSimilarWords(
      replaceAt(similarWords, similarWordDialog.index, similarWord),
    );
    setSimilarWordDialog(null);
  }

  function handleRemoveSimilarWord(index: number) {
    replaceSimilarWords(removeAt(similarWords, index));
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

        <QuotesSection
          quotes={quotes}
          error={
            formState.errors.quotes?.root?.message ??
            formState.errors.quotes?.message
          }
          onAdd={() => setQuoteDialog({ index: null })}
          onEdit={(index) => setQuoteDialog({ index })}
          onRemove={handleRemoveQuote}
        />

        <MetricsSection
          metrics={metrics}
          categories={categories}
          error={
            formState.errors.metrics?.root?.message ??
            formState.errors.metrics?.message
          }
          onEdit={() => setMetricsDialogOpen(true)}
          onRemove={handleRemoveMetric}
        />

        <SimilarWordsSection
          similarWords={similarWords}
          onAdd={() => setSimilarWordDialog({ index: null })}
          onEdit={(index) => setSimilarWordDialog({ index })}
          onRemove={handleRemoveSimilarWord}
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

      {quoteDialog && (
        <QuoteDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setQuoteDialog(null);
            }
          }}
          initialQuote={
            quoteDialog.index === null
              ? undefined
              : quotes[quoteDialog.index]
          }
          onSave={handleSaveQuote}
        />
      )}

      {metricsDialogOpen && (
        <MetricsDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setMetricsDialogOpen(false);
            }
          }}
          initialMetrics={metrics}
          onSave={handleSaveMetrics}
        />
      )}

      {similarWordDialog && (
        <SimilarWordDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setSimilarWordDialog(null);
            }
          }}
          initialSimilarWord={
            similarWordDialog.index === null
              ? undefined
              : similarWords[similarWordDialog.index]
          }
          onSave={handleSaveSimilarWord}
        />
      )}
    </>
  );
};

export default CreateWordForm;
