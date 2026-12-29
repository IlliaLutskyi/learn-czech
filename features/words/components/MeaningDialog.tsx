"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CreateMeaning } from "../schemas/word.schema";
import CreateMeaningForm from "./CreateMeaningForm";

type MeaningDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialMeaning?: CreateMeaning;
  order: number;
  onSave: (meaning: CreateMeaning) => void;
};

const MeaningDialog = ({
  open,
  onOpenChange,
  initialMeaning,
  order,
  onSave,
}: MeaningDialogProps) => {
  const isEditing = Boolean(initialMeaning);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-labelledby="meaning-dialog-title"
        className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle id="meaning-dialog-title">
            {isEditing ? "Edit meaning" : "Add meaning"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update this meaning's image, type, description, and translations."
              : "Add a meaning with an image, type, description, and translations."}
          </DialogDescription>
        </DialogHeader>
        <CreateMeaningForm
          initialMeaning={initialMeaning}
          order={order}
          onSave={(meaning) => {
            onSave(meaning);
            onOpenChange(false);
          }}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default MeaningDialog;
