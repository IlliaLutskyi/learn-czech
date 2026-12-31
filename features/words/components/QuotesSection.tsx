"use client";

import { MIN_QUOTES, type CreateQuote } from "../schemas/word.schema";
import CollectionSection from "./CollectionSection";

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
    <CollectionSection
      headingId="quotes-heading"
      title="Quotes"
      addLabel="Add quote"
      items={quotes}
      minimum={MIN_QUOTES}
      error={error}
      onAdd={onAdd}
      onEdit={onEdit}
      onRemove={onRemove}
      renderSummary={(quote) => <span className="text-xs">{quote.quote}</span>}
    />
  );
};

export default QuotesSection;
