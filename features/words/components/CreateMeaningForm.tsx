"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  type Control,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { WordTypeSchema } from "@/types/word-type";
import {
  LANGUAGES_ERROR_MESSAGE,
  useLanguages,
  type Language,
} from "../hooks/use-languages";
import {
  CreateMeaningSchema,
  type CreateMeaning,
} from "../schemas/word.schema";

type CreateMeaningFormProps = {
  initialMeaning?: CreateMeaning;
  order: number;
  onSave: (meaning: CreateMeaning) => void;
  onCancel: () => void;
};

const wordTypeItems = WordTypeSchema.options.map((type) => ({
  value: type,
  label: type,
}));

const ImagePreview = ({ file }: { file: File }) => {
  const previewUrl = useMemo(() => {
    if (typeof URL.createObjectURL !== "function") {
      return undefined;
    }

    try {
      return URL.createObjectURL(file);
    } catch {
      return undefined;
    }
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <div className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- blob preview URLs are local and unoptimized */}
      <img
        src={previewUrl}
        alt="Meaning image preview"
        className="size-16 border border-border object-cover"
      />
      <span className="text-xs text-muted-foreground">{file.name}</span>
    </div>
  );
};

const ImageField = ({ control }: { control: Control<CreateMeaning> }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Controller
      control={control}
      name="image"
      render={({ field, fieldState }) => {
        const image = field.value instanceof File ? field.value : undefined;

        return (
          <Field data-invalid={!!fieldState.error}>
            <FieldLabel htmlFor="meaning-image">Image</FieldLabel>
            <Input
              id="meaning-image"
              ref={inputRef}
              type="file"
              accept="image/*"
              name={field.name}
              aria-invalid={!!fieldState.error}
              onBlur={field.onBlur}
              onChange={(event) => {
                const file = event.target.files?.[0];
                field.onChange(file ?? undefined);
              }}
            />
            {image && (
              <div className="flex items-center justify-between gap-2">
                <ImagePreview file={image} />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    field.onChange(undefined);
                    if (inputRef.current) {
                      inputRef.current.value = "";
                    }
                  }}
                >
                  Clear image
                </Button>
              </div>
            )}
            {fieldState.error && (
              <FieldError>{fieldState.error.message}</FieldError>
            )}
          </Field>
        );
      }}
    />
  );
};

const LanguageSelect = ({
  control,
  index,
  languages,
  isLoading,
  isError,
}: {
  control: Control<CreateMeaning>;
  index: number;
  languages: Language[];
  isLoading: boolean;
  isError: boolean;
}) => {
  const inputId = `translation-language-${index}`;
  const items = languages.map((language) => ({
    value: language.id,
    label: language.code,
  }));

  return (
    <Controller
      control={control}
      name={`translations.${index}.languageId`}
      render={({ field, fieldState }) => (
        <Field data-invalid={!!fieldState.error}>
          <FieldLabel htmlFor={inputId}>Language</FieldLabel>
          <Select
            items={items}
            value={field.value || null}
            onValueChange={(value) => field.onChange(value ?? "")}
            disabled={isLoading || isError}
          >
            <SelectTrigger
              id={inputId}
              className="w-full"
              aria-invalid={!!fieldState.error}
            >
              <SelectValue>
                {(value) => {
                  if (isLoading) {
                    return "Loading languages...";
                  }

                  if (isError) {
                    return "Languages unavailable";
                  }

                  const language = languages.find(
                    (item) => item.id === value,
                  );
                  return language?.code ?? (value ? String(value) : "Select language");
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {items.map((item) => (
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
  );
};

const CreateMeaningForm = ({
  initialMeaning,
  order,
  onSave,
  onCancel,
}: CreateMeaningFormProps) => {
  const {
    data: languages = [],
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

        {isLanguagesError && (
          <FieldError>
            {languagesError?.message ?? LANGUAGES_ERROR_MESSAGE}
          </FieldError>
        )}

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
                languages={languages}
                isLoading={isLanguagesLoading}
                isError={isLanguagesError}
              />

              <Controller
                control={control}
                name={`translations.${index}.translation`}
                render={({ field, fieldState }) => (
                  <Field data-invalid={!!fieldState.error}>
                    <FieldLabel htmlFor={`translation-text-${index}`}>
                      Translation
                    </FieldLabel>
                    <Input
                      id={`translation-text-${index}`}
                      aria-invalid={!!fieldState.error}
                      {...field}
                    />
                    {fieldState.error && (
                      <FieldError>{fieldState.error.message}</FieldError>
                    )}
                  </Field>
                )}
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

        {tipFields.length > 0 && (
          <div className="flex flex-col gap-3">
            {tipFields.map((tipField, index) => (
              <div
                key={tipField.id}
                role="group"
                aria-label={`Tip ${index + 1}`}
                className="flex flex-col gap-2 border border-border p-2"
              >
                <Controller
                  control={control}
                  name={`tips.${index}.description`}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={!!fieldState.error}>
                      <FieldLabel htmlFor={`tip-description-${index}`}>
                        Description
                      </FieldLabel>
                      <Input
                        id={`tip-description-${index}`}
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
                  name={`tips.${index}.example`}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={!!fieldState.error}>
                      <FieldLabel htmlFor={`tip-example-${index}`}>
                        Example
                      </FieldLabel>
                      <Input
                        id={`tip-example-${index}`}
                        aria-invalid={!!fieldState.error}
                        {...field}
                      />
                      {fieldState.error && (
                        <FieldError>{fieldState.error.message}</FieldError>
                      )}
                    </Field>
                  )}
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
        )}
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
