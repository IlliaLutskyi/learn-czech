# 04: Quotes section and Quote dialog

**What to build:** An admin can add, review, edit, and remove quotes on the word form through the Quotes section and its CreateQuoteForm dialog, and the form communicates the minimum requirement of four quotes.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] The Quotes section has an "Add quote" action opening the quote dialog, a count/minimum-4 progress hint, and shows the schema error after a submit attempt when fewer than four quotes exist.
- [ ] Saved quotes appear as summary rows showing the quote text, each with Edit and Remove actions.
- [ ] The quote dialog supports create and edit (prefilled) modes, has a single quote text field, validates against the quote schema (trimmed), shows inline errors, and closes on successful save.
- [ ] Integration tests through the single seam cover adding, editing, and removing quotes, the minimum-four error display, and dialog validation.
