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
  useCategories,
  type Category,
} from "../../categories/hooks/use-categories";
import { CreateMetricSchema, type CreateMetric } from "../schemas/word.schema";

const MetricsFormSchema = z.object({ metrics: z.array(CreateMetricSchema) });

function buildMetricRows(
  categories: Category[],
  initialMetrics?: CreateMetric[],
) {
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
  const { data, isPending, isError, error } = useCategories();

  const categories = data?.categories || [];
  const { handleSubmit, control, formState, reset } = useForm({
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

  function onSubmit(data: z.infer<typeof MetricsFormSchema>) {
    const metrics = data.metrics.flatMap(({ categoryId, relativity }) =>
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
        <FieldError>{error?.message}</FieldError>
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
                            field.onChange(Number.isNaN(value) ? null : value);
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
