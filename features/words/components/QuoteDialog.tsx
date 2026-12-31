"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CreateQuote } from "../schemas/word.schema";
import CreateQuoteForm from "./CreateQuoteForm";

type QuoteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialQuote?: CreateQuote;
  onSave: (quote: CreateQuote) => void;
};

const QuoteDialog = ({
  open,
  onOpenChange,
  initialQuote,
  onSave,
}: QuoteDialogProps) => {
  const isEditing = Boolean(initialQuote);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-labelledby="quote-dialog-title"
        className="sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle id="quote-dialog-title">
            {isEditing ? "Edit quote" : "Add quote"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update this quote's text."
              : "Add a quote that illustrates this word."}
          </DialogDescription>
        </DialogHeader>
        <CreateQuoteForm
          initialQuote={initialQuote}
          onSave={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default QuoteDialog;
