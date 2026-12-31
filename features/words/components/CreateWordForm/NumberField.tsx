import { Control, Controller, Path } from "react-hook-form";
import { CreateWord } from "../../schemas/word.schema";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type Props = {
  control: Control<CreateWord>;
  name: Path<CreateWord>;
};
const NumberField = ({ control, name }: Props) => {
  return (
    <Controller
      control={control}
      name={name}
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
              typeof field.value === "number" && !Number.isNaN(field.value)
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
  );
};

export default NumberField;
