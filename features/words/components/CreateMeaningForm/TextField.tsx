import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Control, Controller, FieldPath } from "react-hook-form";
import { CreateMeaning } from "../../schemas/word.schema";

type TextInputFieldName =
  | `translations.${number}.translation`
  | `tips.${number}.description`
  | `tips.${number}.example`;

type TextInputFieldProps = {
  control: Control<CreateMeaning>;
  name: Extract<TextInputFieldName, FieldPath<CreateMeaning>>;
  id: string;
  label: string;
};

const TextInputField = ({ control, name, id, label }: TextInputFieldProps) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => (
      <Field data-invalid={!!fieldState.error}>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <Input id={id} aria-invalid={!!fieldState.error} {...field} />
        {fieldState.error && (
          <FieldError>{fieldState.error.message}</FieldError>
        )}
      </Field>
    )}
  />
);
export default TextInputField;
