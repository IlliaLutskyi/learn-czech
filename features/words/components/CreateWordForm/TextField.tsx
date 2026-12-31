import { Control, Controller } from "react-hook-form";
import { CreateWord } from "../../schemas/word.schema";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type Props = {
  control: Control<CreateWord>;
  name: "word" | "transcription";
  label: string;
};

const TextField = ({ control, name, label }: Props) => (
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

export default TextField;
