"use client";

import { MIN_MEANINGS, type CreateMeaning } from "../schemas/word.schema";
import CollectionSection from "./CollectionSection";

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
    <CollectionSection
      headingId="meanings-heading"
      title="Meanings"
      addLabel="Add meaning"
      items={meanings}
      minimum={MIN_MEANINGS}
      error={error}
      onAdd={onAdd}
      onEdit={onEdit}
      onRemove={onRemove}
      renderSummary={(meaning) => (
        <>
          <span className="text-xs font-medium">{meaning.type}</span>
          <span className="truncate text-xs">{meaning.description}</span>
          <span className="text-xs text-muted-foreground">
            {meaning.translations.length}{" "}
            {meaning.translations.length === 1 ? "translation" : "translations"}
          </span>
        </>
      )}
    />
  );
};

export default MeaningsSection;
