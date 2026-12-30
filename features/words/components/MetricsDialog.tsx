"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CreateMetric } from "../schemas/word.schema";
import CreateMetricsForm from "./CreateMetricsForm";

type MetricsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialMetrics?: CreateMetric[];
  onSave: (metrics: CreateMetric[]) => void;
};

const MetricsDialog = ({
  open,
  onOpenChange,
  initialMetrics,
  onSave,
}: MetricsDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-labelledby="metrics-dialog-title"
        className="sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle id="metrics-dialog-title">Edit metrics</DialogTitle>
          <DialogDescription>
            Set relativity for relevant categories. Leave a cell blank to
            exclude that category.
          </DialogDescription>
        </DialogHeader>
        <CreateMetricsForm
          initialMetrics={initialMetrics}
          onSave={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default MetricsDialog;
