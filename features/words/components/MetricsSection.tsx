"use client";

import type { Category } from "../../categories/hooks/use-categories";
import { MIN_METRICS, type CreateMetric } from "../schemas/word.schema";
import CollectionSection from "./CollectionSection";

type MetricsSectionProps = {
  metrics: CreateMetric[];
  categories: Category[];
  error?: string;
  onEdit: () => void;
  onRemove: (index: number) => void;
};

const MetricsSection = ({
  metrics,
  categories,
  error,
  onEdit,
  onRemove,
}: MetricsSectionProps) => {
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  return (
    <CollectionSection
      headingId="metrics-heading"
      title="Metrics"
      addLabel="Edit metrics"
      items={metrics}
      minimum={MIN_METRICS}
      error={error}
      onAdd={onEdit}
      onRemove={onRemove}
      renderSummary={(metric) => (
        <span className="min-w-0 truncate text-xs">
          {categoryNames.get(metric.categoryId) ?? metric.categoryId} →{" "}
          {metric.relativity}
        </span>
      )}
    />
  );
};

export default MetricsSection;
