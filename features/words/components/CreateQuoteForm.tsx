"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  CreateQuoteSchema,
  type CreateQuote,
} from "../schemas/word.schema";

type CreateQuoteFormProps = {
  initialQuote?: CreateQuote;
  onSave: (quote: CreateQuote) => void;
  onCancel: () => void;
};

const CreateQuoteForm = ({
  initialQuote,
  onSave,
  onCancel,
}: CreateQuoteFormProps) => {
  const { handleSubmit, control, formState } = useForm<CreateQuote>({
    resolver: zodResolver(CreateQuoteSchema),
    defaultValues: {
      quote: initialQuote?.quote ?? "",
    },
  });

  function onSubmit(values: CreateQuote) {
    onSave(CreateQuoteSchema.parse(values));
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <Controller
        control={control}
        name="quote"
        render={({ field, fieldState }) => (
          <Field data-invalid={!!fieldState.error}>
            <FieldLabel htmlFor="quote">Quote</FieldLabel>
            <Textarea
              id="quote"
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

export default CreateQuoteForm;
