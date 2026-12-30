"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CATEGORIES_ERROR_MESSAGE,
  useCategories,
  type Category,
} from "../hooks/use-categories";
import {
  CreateMetricSchema,
  type CreateMetric,
} from "../schemas/word.schema";

type MetricRow = {
  categoryId: string;
  relativity: number | null;
};

type MetricsFormValues = {
  metrics: MetricRow[];
};

const RELATIVITY_ERROR = "Relativity must be an integer from 0 to 100";

const MetricsFormSchema = z
  .object({
    metrics: z.array(
      z
        .object({
          categoryId: CreateMetricSchema.shape.categoryId,
          relativity: z.number().nullable(),
        })
        .superRefine((metric, ctx) => {
          if (
            metric.relativity !== null &&
            !CreateMetricSchema.shape.relativity.safeParse(metric.relativity)
              .success
          ) {
            ctx.addIssue({
              code: "custom",
              path: ["relativity"],
              message: RELATIVITY_ERROR,
            });
          }
        }),
    ),
  })
  .superRefine(({ metrics }, ctx) => {
    if (!metrics.some((metric) => metric.relativity !== null)) {
      ctx.addIssue({
        code: "custom",
        path: ["metrics"],
        message: "Metrics are missing",
      });
    }
  });

function buildMetricRows(
  categories: Category[],
  initialMetrics?: CreateMetric[],
): MetricRow[] {
  const existingRelativity = new Map(
    (initialMetrics ?? []).map((metric) => [
      metric.categoryId,
      metric.relativity,
    ]),
  );

  return categories.map((category) => ({
    categoryId: category.id,
    relativity: existingRelativity.get(category.id) ?? null,
  }));
}

type CreateMetricsFormProps = {
  initialMetrics?: CreateMetric[];
  onSave: (metrics: CreateMetric[]) => void;
  onCancel: () => void;
};

const CreateMetricsForm = ({
  initialMetrics,
  onSave,
  onCancel,
}: CreateMetricsFormProps) => {
  const {
    data: categories = [],
    isPending,
    isError,
    error,
  } = useCategories();
  const { handleSubmit, control, formState, reset } =
    useForm<MetricsFormValues>({
      resolver: zodResolver(MetricsFormSchema),
      defaultValues: {
        metrics: buildMetricRows(categories, initialMetrics),
      },
    });

  useEffect(() => {
    if (!isPending && !isError) {
      reset({ metrics: buildMetricRows(categories, initialMetrics) });
    }
  }, [categories, initialMetrics, isError, isPending, reset]);

  function onSubmit(values: MetricsFormValues) {
    const parsed = MetricsFormSchema.parse(values);
    const metrics = parsed.metrics.flatMap(({ categoryId, relativity }) =>
      relativity === null ? [] : [{ categoryId, relativity }],
    );

    onSave(metrics);
  }

  const metricsError =
    formState.errors.metrics?.root?.message ??
    formState.errors.metrics?.message;

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      {isPending ? (
        <p className="text-xs text-muted-foreground">Loading categories...</p>
      ) : isError ? (
        <FieldError>{error?.message ?? CATEGORIES_ERROR_MESSAGE}</FieldError>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Relativity</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category, index) => (
              <TableRow key={category.id}>
                <TableCell>{category.name}</TableCell>
                <TableCell>
                  <Controller
                    control={control}
                    name={`metrics.${index}.categoryId`}
                    render={({ field }) => (
                      <input
                        type="hidden"
                        ref={field.ref}
                        name={field.name}
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                      />
                    )}
                  />
                  <Controller
                    control={control}
                    name={`metrics.${index}.relativity`}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col gap-1">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          step={1}
                          aria-label={`Relativity for ${category.name}`}
                          aria-invalid={!!fieldState.error}
                          ref={field.ref}
                          name={field.name}
                          onBlur={field.onBlur}
                          value={
                            typeof field.value === "number" &&
                            !Number.isNaN(field.value)
                              ? field.value
                              : ""
                          }
                          onChange={(event) => {
                            const value = event.target.valueAsNumber;
                            field.onChange(
                              Number.isNaN(value) ? null : value,
                            );
                          }}
                        />
                        {fieldState.error && (
                          <FieldError>{fieldState.error.message}</FieldError>
                        )}
                      </div>
                    )}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {metricsError && <FieldError>{metricsError}</FieldError>}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={formState.isSubmitting || isPending || isError}
        >
          Save
        </Button>
      </div>
    </form>
  );
};

export default CreateMetricsForm;
