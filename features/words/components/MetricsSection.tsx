"use client";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import type { Category } from "../hooks/use-categories";
import { MIN_METRICS, type CreateMetric } from "../schemas/word.schema";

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
    <section aria-labelledby="metrics-heading" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="metrics-heading" className="text-sm font-medium">
            Metrics
          </h2>
          <span className="text-xs text-muted-foreground">
            {metrics.length} / {MIN_METRICS} minimum
          </span>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onEdit}>
          Edit metrics
        </Button>
      </div>

      {error && <FieldError>{error}</FieldError>}

      {metrics.length > 0 && (
        <ul className="flex flex-col gap-2">
          {metrics.map((metric, index) => (
            <li
              key={index}
              className="flex items-center justify-between gap-2 border border-border p-2"
            >
              <span className="min-w-0 truncate text-xs">
                {categoryNames.get(metric.categoryId) ?? metric.categoryId} →{" "}
                {metric.relativity}
              </span>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => onRemove(index)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default MetricsSection;
