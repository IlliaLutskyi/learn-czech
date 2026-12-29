"use client";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { MIN_MEANINGS, type CreateMeaning } from "../schemas/word.schema";

type MeaningsSectionProps = {
  meanings: CreateMeaning[];
  error?: string;
  onAdd: () => void;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
};

const MeaningsSection = ({
  meanings,
  error,
  onAdd,
  onEdit,
  onRemove,
}: MeaningsSectionProps) => {
  return (
    <section aria-labelledby="meanings-heading" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="meanings-heading" className="text-sm font-medium">
            Meanings
          </h2>
          <span className="text-xs text-muted-foreground">
            {meanings.length} / {MIN_MEANINGS} minimum
          </span>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          Add meaning
        </Button>
      </div>

      {error && <FieldError>{error}</FieldError>}

      {meanings.length > 0 && (
        <ul className="flex flex-col gap-2">
          {meanings.map((meaning, index) => (
            <li
              key={index}
              className="flex items-center justify-between gap-2 border border-border p-2"
            >
              <div className="flex min-w-0 flex-col">
                <span className="text-xs font-medium">{meaning.type}</span>
                <span className="truncate text-xs">{meaning.description}</span>
                <span className="text-xs text-muted-foreground">
                  {meaning.translations.length}{" "}
                  {meaning.translations.length === 1
                    ? "translation"
                    : "translations"}
                </span>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(index)}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => onRemove(index)}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default MeaningsSection;
