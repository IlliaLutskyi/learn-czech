# 07: Full submit flow and end-to-end verification

**What to build:** The complete add-word experience works end to end: submitting validates the whole word against the word schema across all sections (basic fields, meanings with translations/tips, quotes, metrics, similar words), surfaces field/section errors when incomplete, and on a valid form shows a success toast, logs the normalized validated payload, and resets the form to its empty initial state. No persistence occurs.

**Blocked by:** 02, 03, 04, 05, 06

**Status:** ready-for-agent

- [ ] Submitting the form validates against the full word schema and displays field and section errors for invalid basic fields and unmet collection minimums (meanings ≥ 1, quotes ≥ 4, metrics ≥ 1).
- [ ] On a valid submit: a success toast is shown, the validated payload is logged to the console with normalized values (trimmed/lowercased per schema) and index-derived `order` values for meanings and tips, the form resets to its initial empty state (importance 50, all arrays empty), and any open dialog is closed.
- [ ] No create endpoint is called and no server action or database write occurs on submit.
- [ ] End-to-end integration tests through the single seam cover the complete happy path (adding meanings with translations/tips, at least four quotes, metrics, similar words, then submitting) and the invalid-submit path across all sections.
- [ ] Lint and the full test suite pass.
