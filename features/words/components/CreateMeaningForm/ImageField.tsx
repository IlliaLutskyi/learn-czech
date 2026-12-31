import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Control, Controller } from "react-hook-form";
import { CreateMeaning } from "../../schemas/word.schema";
import { useRef } from "react";
import ImagePreview from "./ImagePreview";

type Props = { control: Control<CreateMeaning> };

const ImageField = ({ control }: Props) => {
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

export default ImageField;
