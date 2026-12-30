"use client";

import { useWords } from "../hooks/use-words";
import type { CreateSimilarWord } from "../schemas/word.schema";
import CollectionSection from "./CollectionSection";

type SimilarWordsSectionProps = {
  similarWords: CreateSimilarWord[];
  onAdd: () => void;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
};

const SimilarWordsSection = ({
  similarWords,
  onAdd,
  onEdit,
  onRemove,
}: SimilarWordsSectionProps) => {
  const { data: words = [] } = useWords();
  const wordLabels = new Map(words.map((word) => [word.id, word.word]));

  return (
    <CollectionSection
      headingId="similar-words-heading"
      title="Similar words"
      addLabel="Add similar word"
      items={similarWords}
      onAdd={onAdd}
      onEdit={onEdit}
      onRemove={onRemove}
      renderSummary={(similarWord) => (
        <>
          <span className="text-xs font-medium">
            {wordLabels.get(similarWord.wordId) ?? similarWord.wordId}
          </span>
          <span className="truncate text-xs">{similarWord.difference}</span>
        </>
      )}
    />
  );
};

export default SimilarWordsSection;
