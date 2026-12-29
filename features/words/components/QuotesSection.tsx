"use client";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { MIN_QUOTES, type CreateQuote } from "../schemas/word.schema";

type QuotesSectionProps = {
  quotes: CreateQuote[];
  error?: string;
  onAdd: () => void;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
};

const QuotesSection = ({
  quotes,
  error,
  onAdd,
  onEdit,
  onRemove,
}: QuotesSectionProps) => {
  return (
    <section aria-labelledby="quotes-heading" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="quotes-heading" className="text-sm font-medium">
            Quotes
          </h2>
          <span className="text-xs text-muted-foreground">
            {quotes.length} / {MIN_QUOTES} minimum
          </span>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          Add quote
        </Button>
      </div>

      {error && <FieldError>{error}</FieldError>}

      {quotes.length > 0 && (
        <ul className="flex flex-col gap-2">
          {quotes.map((quote, index) => (
            <li
              key={index}
              className="flex items-center justify-between gap-2 border border-border p-2"
            >
              <span className="min-w-0 text-xs">{quote.quote}</span>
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

export default QuotesSection;
