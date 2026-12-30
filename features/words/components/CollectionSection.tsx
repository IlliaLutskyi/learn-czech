"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";

type CollectionSectionProps<T> = {
  headingId: string;
  title: string;
  addLabel: string;
  items: T[];
  minimum?: number;
  error?: string;
  onAdd: () => void;
  onEdit?: (index: number) => void;
  onRemove: (index: number) => void;
  renderSummary: (item: T) => ReactNode;
};

function CollectionSection<T>({
  headingId,
  title,
  addLabel,
  items,
  minimum,
  error,
  onAdd,
  onEdit,
  onRemove,
  renderSummary,
}: CollectionSectionProps<T>) {
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id={headingId} className="text-sm font-medium">
            {title}
          </h2>
          {minimum !== undefined && (
            <span className="text-xs text-muted-foreground">
              {items.length} / {minimum} minimum
            </span>
          )}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          {addLabel}
        </Button>
      </div>

      {error && <FieldError>{error}</FieldError>}

      {items.length > 0 && (
        <ul className="flex flex-col gap-2">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex items-center justify-between gap-2 border border-border p-2"
            >
              <div className="flex min-w-0 flex-col">
                {renderSummary(item)}
              </div>
              <div className="flex shrink-0 gap-1">
                {onEdit && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(index)}
                  >
                    Edit
                  </Button>
                )}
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
}

export default CollectionSection;
