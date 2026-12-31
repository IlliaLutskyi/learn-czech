"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CreateSimilarWord } from "../schemas/word.schema";
import CreateSimilarWordForm from "./CreateSimilarWordForm";

type SimilarWordDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSimilarWord?: CreateSimilarWord;
  onSave: (similarWord: CreateSimilarWord) => void;
};

const SimilarWordDialog = ({
  open,
  onOpenChange,
  initialSimilarWord,
  onSave,
}: SimilarWordDialogProps) => {
  const isEditing = Boolean(initialSimilarWord);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-labelledby="similar-word-dialog-title"
        className="sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle id="similar-word-dialog-title">
            {isEditing ? "Edit similar word" : "Add similar word"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update this similar word and its difference."
              : "Link a similar word and describe how it differs."}
          </DialogDescription>
        </DialogHeader>
        <CreateSimilarWordForm
          initialSimilarWord={initialSimilarWord}
          onSave={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default SimilarWordDialog;
