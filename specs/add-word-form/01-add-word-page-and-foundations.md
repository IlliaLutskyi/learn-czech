# 01: Add-word page, basic word form, shared foundations

**What to build:** An admin visiting `/add-word` sees the "Add word" form as the only page content, horizontally centered in the area to the right of the sidebar, and can enter the basic word details (word, importance, transcription) with validation driven by the word schema. This ticket also lays the shared foundations every later slice relies on: the integration test setup, React Query provider, installed shadcn components, and the word schema fixes/type exports.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The add-word page renders only the form, top-aligned and horizontally centered in the content area right of the sidebar (`max-w-2xl`, padded), with its own "Add word" heading; the app's main content area flexes to fill the remaining width so centering is measured against it.
- [ ] The form has basic fields: word (text input), importance (number input, integer 0–100, default 50), and transcription (text input). All collection arrays (meanings, quotes, metrics, similar words) start empty.
- [ ] The main form uses React Hook Form with the Zod resolver for the word schema and the project's existing shadcn Field/Controller pattern.
- [ ] Submitting an empty form surfaces "Word is required" and "Transcription is required"; invalid importance values are rejected.
- [ ] Word schema is corrected so `word` requires at least one character, inferred TypeScript types for the word and nested schemas are exported, and image file refinements have readable messages (max 3 MB, must be an image).
- [ ] Integration test tooling is configured and runs through the single seam: rendering the form with a fresh QueryClientProvider and mocked fetch responses; tests cover rendering, defaults, and basic required-field errors.
- [ ] React Query is installed with a client provider wrapping the app's children, the required shadcn components (dialog, select, textarea, table, card, combobox with Base UI fallback if unavailable) are installed, and no API routes are created.
- [ ] Lint and the test suite pass.
