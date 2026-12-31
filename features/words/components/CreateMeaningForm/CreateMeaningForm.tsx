"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { WordTypeSchema } from "@/types/word-type";
import { useLanguages } from "../../../languages/hooks/use-languages";
import {
  CreateMeaningSchema,
  type CreateMeaning,
} from "../../schemas/word.schema";
import LanguageSelect from "./LanguageSelect";
import ImageField from "./ImageField";
import TextInputField from "./TextField";

type Props = {
  initialMeaning?: CreateMeaning;
  order: number;
  onSave: (meaning: CreateMeaning) => void;
  onCancel: () => void;
};

const wordTypeItems = WordTypeSchema.options.map((type) => ({
  value: type,
  label: type,
}));

const CreateMeaningForm = ({
  initialMeaning,
  order,
  onSave,
  onCancel,
}: Props) => {
  const {
    data,
    isPending: isLanguagesLoading,
    isError: isLanguagesError,
    error: languagesError,
  } = useLanguages();

  const { handleSubmit, control, formState } = useForm<CreateMeaning>({
    resolver: zodResolver(CreateMeaningSchema),
    defaultValues: {
      image: initialMeaning?.image,
      type: initialMeaning?.type ?? "noun",
      description: initialMeaning?.description ?? "",
      order: initialMeaning?.order ?? order,
      translations: initialMeaning?.translations.map((translation) => ({
        ...translation,
      })) ?? [{ languageId: "", translation: "" }],
      tips:
        initialMeaning?.tips.map((tip) => ({
          ...tip,
        })) ?? [],
    },
  });

  const {
    fields: translationFields,
    append: appendTranslation,
    remove: removeTranslation,
  } = useFieldArray({
    control,
    name: "translations",
  });

  const {
    fields: tipFields,
    append: appendTip,
    remove: removeTip,
  } = useFieldArray({
    control,
    name: "tips",
  });

  function onSubmit(values: CreateMeaning) {
    const meaning = CreateMeaningSchema.parse({
      ...values,
      order,
      tips: values.tips.map((tip, index) => ({ ...tip, order: index })),
    });

    onSave(meaning);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <ImageField control={control} />

      <Controller
        control={control}
        name="type"
        render={({ field, fieldState }) => (
          <Field data-invalid={!!fieldState.error}>
            <FieldLabel htmlFor="meaning-type">Type</FieldLabel>
            <Select
              items={wordTypeItems}
              value={field.value}
              onValueChange={(value) => field.onChange(value ?? "")}
            >
              <SelectTrigger
                id="meaning-type"
                className="w-full"
                aria-invalid={!!fieldState.error}
              >
                <SelectValue>
                  {(value) =>
                    typeof value === "string" && value ? value : "noun"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {wordTypeItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.error && (
              <FieldError>{fieldState.error.message}</FieldError>
            )}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="description"
        render={({ field, fieldState }) => (
          <Field data-invalid={!!fieldState.error}>
            <FieldLabel htmlFor="meaning-description">Description</FieldLabel>
            <Textarea
              id="meaning-description"
              aria-invalid={!!fieldState.error}
              {...field}
            />
            {fieldState.error && (
              <FieldError>{fieldState.error.message}</FieldError>
            )}
          </Field>
        )}
      />

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-medium">Translations</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              appendTranslation({ languageId: "", translation: "" })
            }
          >
            Add translation
          </Button>
        </div>

        {isLanguagesError && <FieldError>{languagesError?.message}</FieldError>}

        <div className="flex flex-col gap-3">
          {translationFields.map((translationField, index) => (
            <div
              key={translationField.id}
              role="group"
              aria-label={`Translation ${index + 1}`}
              className="flex flex-col gap-2 border border-border p-2"
            >
              <LanguageSelect
                control={control}
                index={index}
                languages={data?.languages || []}
                isLoading={isLanguagesLoading}
                isError={isLanguagesError}
              />

              <TextInputField
                control={control}
                name={`translations.${index}.translation`}
                id={`translation-text-${index}`}
                label="Translation"
              />

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={translationFields.length <= 1}
                onClick={() => removeTranslation(index)}
              >
                Remove translation
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-medium">Tips</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              appendTip({
                description: "",
                example: "",
                order: tipFields.length,
              })
            }
          >
            Add tip
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          {tipFields.map((tipField, index) => (
            <div
              key={tipField.id}
              role="group"
              aria-label={`Tip ${index + 1}`}
              className="flex flex-col gap-2 border border-border p-2"
            >
              <TextInputField
                control={control}
                name={`tips.${index}.description`}
                id={`tip-description-${index}`}
                label="Description"
              />

              <TextInputField
                control={control}
                name={`tips.${index}.example`}
                id={`tip-example-${index}`}
                label="Example"
              />

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => removeTip(index)}
              >
                Remove tip
              </Button>
            </div>
          ))}
        </div>
      </section>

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

export default CreateMeaningForm;
