import { Control, Controller } from "react-hook-form";
import { CreateMeaning } from "../../schemas/word.schema";
import { Language } from "@/features/languages/hooks/use-languages";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Props = {
  control: Control<CreateMeaning>;
  index: number;
  languages: Language[];
  isLoading: boolean;
  isError: boolean;
};

const LanguageSelect = ({
  control,
  index,
  languages,
  isLoading,
  isError,
}: Props) => {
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

                  const language = languages.find((item) => item.id === value);
                  return (
                    language?.code ??
                    (value ? String(value) : "Select language")
                  );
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

export default LanguageSelect;
