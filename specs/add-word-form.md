# Add Word Form

## Problem Statement

The admin panel sidebar links to an "Add word" page at `/add-word`, but the route does not exist and the existing `CreateWordForm` component is an empty stub. Admins have no way to enter a new word with its basic details (word, importance, transcription) and its nested content — meanings (each with an image, type, description, translations, and tips), quotes, metrics (category importance/relativity), and similar words — nor to validate that data against the existing `CreateWordSchema` before submitting.

## Solution

Add the `/add-word` page, rendering a single `CreateWordForm` centered in the content area to the right of the sidebar, with the form as the only content on the page. Basic word fields are entered directly in the form. Nested collections are added and edited through dedicated dialog forms launched from their sections on the main form, with summaries of added items and edit/remove actions.

All validation is driven by the existing Zod schemas through React Hook Form. Selectable options (categories, languages, words for similar-word search) are fetched from the anticipated `/api/categories`, `/api/languages`, and `/api/words` endpoints using React Query hooks (no API routes are created in this feature). Submission is a placeholder: a valid form shows a success toast, logs the validated payload, and resets the form; nothing is persisted yet.

## User Stories

1. As an admin, I want to navigate to `/add-word` from the existing sidebar "Add word" link, so that I can enter a new word.
2. As an admin, I want the add-word page to show only the form, horizontally centered in the area to the right of the sidebar, so that the page stays focused and consistent with the layout.
3. As an admin, I want the form to have an "Add word" heading and a constrained readable width, so that I know what I am doing and fields are not stretched across the screen.
4. As an admin, I want to type the word, its importance (0–100 integer), and its transcription in the main form, so that the basic word details are captured.
5. As an admin, I want importance to start at a sensible default of 50, so that I can submit without editing it if I do not care about the exact value.
6. As an admin, I want clear validation messages when word, transcription, importance, or required collections are missing/invalid, so that I know what to fix before submitting.
7. As an admin, I want all collection sections (meanings, quotes, metrics, similar words) to start empty rather than pre-seeded with rows, so that I only add what I need.
8. As an admin, I want to open a "Create meaning" dialog from the Meanings section, so that I can add a meaning without leaving the page.
9. As an admin, I want the meaning dialog to require an image file, let me choose an image file (≤ 3 MB, `image/*`), preview it, and clear or replace it, so that I can attach the right visual and catch invalid files before saving.
10. As an admin, I want to choose a meaning's word type from the fixed list (noun, verb, adjective, adverb, pronoun, preposition, conjunction, interjection), starting at "noun", so that the meaning is categorised correctly.
11. As an admin, I want to enter a meaning description, so that the meaning itself is explained.
12. As an admin, I want to add one or more translations inline in the meaning dialog by picking a language and entering the translation text, with the first empty row ready to go, so that every meaning has at least one translation.
13. As an admin, I want to add and remove translation rows (down to a minimum of one), so that I can enter as many or as few translations as needed without saving an empty meaning.
14. As an admin, I want the language picker to list language codes fetched from `/api/languages`, showing a loading/disabled state while fetching and an error if fetching fails, so that I always know whether options are available.
15. As an admin, I want to add optional tips (description + example) as repeatable inline rows in the meaning dialog and remove them freely, so that I can enrich a meaning with usage hints.
16. As an admin, I want the meaning dialog to validate against the meaning schema before saving, show inline errors, and close on successful save, so that only valid meanings are added.
17. As an admin, I want each saved meaning to appear as a summary row in the Meanings section (type, description, translation count), so that I can review what I have added.
18. As an admin, I want to edit a saved meaning by reopening the dialog prefilled with its values, or remove it, so that I can fix mistakes or drop items.
19. As an admin, I want to add a quote through a "Create quote" dialog, edit it via a prefilled dialog, and remove quotes, so that I can manage quotes individually.
20. As an admin, I want the Quotes section to show how many quotes I have versus the minimum of four and tell me when fewer than four are present at submit, so that I can satisfy the quote requirement.
21. As an admin, I want to open a metrics dialog showing a table of all categories (from `/api/categories`) with columns "Name" and a relativity number input, so that I can set relativity for relevant categories in one place.
22. As an admin, I want blank relativity cells to exclude that category from the word's metrics, while each filled cell must be an integer 0–100, so that I only associate the categories I care about with accurate values.
23. As an admin, I want the metrics dialog to block saving unless at least one category has a filled relativity value, and to show inline/section errors otherwise, so that the metrics minimum is enforced before leaving the dialog.
24. As an admin, I want reopening the metrics dialog to prefill the current metric values, and saving to replace the whole metrics set, so that editing metrics never creates duplicates or stale rows.
25. As an admin, I want the main form's Metrics section to list the chosen metrics (category name → relativity) with an "Edit metrics" action and per-row remove, so that I can review and adjust them.
26. As an admin, I want to open a similar-word dialog with a search bar that filters words from `/api/words` as I type, lets me pick a word, and lets me enter a difference text, so that I can link similar words with their distinctions.
27. As an admin, I want the picked similar word to be shown and changeable, and saved similar words to appear as summary rows with edit and remove actions, so that I can manage them like other nested items.
28. As an admin, I want similar words to be optional (the section may remain empty), so that I can submit a word without similar words.
29. As an admin, I want meaning and tip `order` values to be managed automatically from their position in the array rather than typed by me, so that I never see or maintain technical ordering fields.
30. As an admin, I want every dialog to keep me from saving invalid data with inline field errors, and to close only after a valid save, so that invalid nested items never enter the main form.
31. As an admin, I want dialogs to be reusable for both creating a new item and editing an existing item prefilled, so that the interaction is consistent.
32. As an admin, I want each collection section to show minimum progress/count hints and to display schema validation errors after a submit attempt, so that I understand why the form cannot be submitted yet.
33. As an admin, I want the main form to validate the complete word against the word schema on submit (including minimum counts: ≥ 1 meaning, ≥ 4 quotes, ≥ 1 metric), so that only complete, valid data is accepted.
34. As an admin, I want whitespace trimmed and the word/translation normalized as defined by the schemas, so that stored data would be clean and consistent.
35. As an admin, I want a successful placeholder submit to show a success toast, log the validated payload to the console, and reset the form to its empty initial state, so that I get clear feedback and can start another entry.
36. As an admin, I want no network persistence, server action, or database write to happen on submit, so that this feature stays limited to the form UI until the backend exists.
37. As an admin, I want the options hooks to cache/deduplicate requests via React Query and surface loading and error states in the relevant controls, so that the UI behaves predictably when endpoints are slow or failing.
38. As a developer, I want the inferred types of the word sub-schemas exported from the word schema, so that the form and dialog components share one source of truth for their data shapes.
39. As a developer, I want the existing validation gap for `word` fixed (`.min(0)` → `.min(1)`) and readable messages on image file-size/type refinements, so that required/normalization validation behaves as intended.
40. As a developer, I want the form implemented with React Hook Form, Zod resolvers, and the project's existing shadcn (Base UI, base-lyra) components and Field patterns, so that it matches the rest of the app.

## Implementation Decisions

### Routing and layout

- Add the `/add-word` page, rendering only `CreateWordForm`.
- Update the root layout's main content area so it flexes to fill the space to the right of the sidebar (`flex-1 min-w-0`), so horizontal centering measures against the remaining width.
- The form is rendered top-aligned in a centered container with a constrained max width (`max-w-2xl`), page padding, and its own "Add word" heading.

### Form composition and validation

- Main form uses React Hook Form with `zodResolver(CreateWordSchema)`, following the existing auth forms' pattern of `Controller` plus shadcn `Field` / `FieldLabel` / `FieldError` (Base UI components).
- Basic field controls: `word` = text input; `importance` = number input constrained to integers 0–100, default 50; `transcription` = text input.
- Initial main-form state: empty `word` and `transcription`, `importance: 50`, and empty arrays for `meanings`, `quotes`, `metrics`, `similarWords`.
- Schema tweaks in the word schema module: change `word` to `.min(1, "Word is required")`; export inferred TypeScript types for the word and nested schemas (word, meaning, metric, quote, translation, tip, similar word); add readable messages to the image file refinements (max size 3 MB, must be image).
- No changes to validation rules beyond the above.

### Main form sections and summaries

- Sections: Meanings, Quotes, Metrics, Similar words.
- Each section shows count/progress versus its schema minimum (quotes ≥ 4; meanings ≥ 1; metrics ≥ 1) and displays the schema error under the section after a submit attempt.
- Added items render as summary rows with Edit and Remove actions:
  - Meaning summary: type, description, translation count.
  - Quote summary: quote text.
  - Metric summary: category name → relativity; section provides an Edit metrics action (opens the metrics dialog prefilled) and per-row remove.
  - Similar word summary: selected word label + difference (label resolved from the words list when available).
- Sections remain usable after failed submits; submitting the main form validates the full object and shows field/section errors inline.

### Dialogs

- Four dialogs, all controlled from the main form, all supporting create and edit (edit prefilled from the existing item), each owning its own React Hook Form instance with the matching sub-schema resolver; each validates before saving, shows inline errors, and closes on successful save.
- **Meaning dialog**:
  - Image: required file input (`accept="image/*"`) producing a `File` object in form state, with thumbnail preview and clear/replace action; validation includes required file, size ≤ 3 MB, type `image/*`.
  - Type: select over the word type enum, default `"noun"`.
  - Description: textarea.
  - Translations: inline repeatable rows (language select + translation text input), initial state has one empty row, add/remove allowed down to one row. Language select uses `useLanguages` (shows language `code`), disabled/loading while fetching, inline error on fetch failure.
  - Tips: inline repeatable rows (description + example), initially empty, add/remove freely.
  - `order` fields for meanings and tips are not rendered as inputs; they are derived from array index when saving/submitting.
- **Quote dialog**: single quote text field.
- **Metrics dialog**:
  - Table of all categories from `useCategories`: column "Name" (read-only category name) and column "Relativity" (number input).
  - Blank relativity cells exclude that category. Filled values must be integers 0–100.
  - Dialog save is blocked unless at least one row is filled, with inline errors; shows loading/error state for categories.
  - On save, the filled rows become the main form's entire metrics array (replaces previous set); editing prefills cells from the current metrics.
- **Similar-word dialog**:
  - Search bar (shadcn Combobox built on Base UI; fallback to Base UI Combobox primitive if the registry component is unavailable) that filters words from `useWords` client-side by case-insensitive substring as the user types; choosing a result sets `wordId`, displays the selected word, and allows changing it.
  - Difference textarea.
  - Validated by the similar-word sub-schema (`wordId` required, difference trimmed).
  - Loading/error states for the words query.

### Ordering

- `order` for meanings is the meaning's index in the main form's `meanings` array; `order` for tips is the tip's index within its meaning's `tips` array. Not user-editable, kept valid in form state and final payload.

### Data fetching

- Add `@tanstack/react-query` (v5) and mount a client `QueryClientProvider` around the app's children in the root layout via a small client provider module.
- Add React Query hooks in the words feature:
  - `useCategories`: `GET /api/categories` → expects JSON array `[{ id, name }]`.
  - `useLanguages`: `GET /api/languages` → expects JSON array `[{ id, code }]`.
  - `useWords`: `GET /api/words` → expects JSON array `[{ id, word }]`.
- Hooks surface loading/error states; no API routes, route handlers, server actions, or DB queries are created.
- Similar-word filtering is client-side over the fetched words list.

### Submission

- On submit: run `CreateWordSchema` via resolver; invalid → inline field/section errors only.
- Valid → show a success toast, `console.log` the validated payload (transformed/normalized values, index-derived orders), and reset the form to its initial empty state (including closing dialogs if open).
- Placeholder only: no fetch of a create endpoint, no server action, no persistence.

### UI components and dependencies

- Install shadcn components via the project's shadcn CLI (Base UI base-lyra variants): dialog, select, textarea, table, card, combobox; if `combobox` is unavailable for this style, build the search bar from Base UI's Combobox primitive.
- Use existing shadcn components where applicable (button, input, field, label, spinner, toast).
- The only new npm dependency is `@tanstack/react-query`; leave unrelated stray dependencies untouched.

## Testing Decisions

- **Seam**: one new component-level integration seam — render `CreateWordForm` in a test DOM with a fresh `QueryClientProvider` and mocked `fetch` responses for `/api/categories`, `/api/languages`, and `/api/words`; interact through real user events (React Hook Form, dialogs, React Query all real).
- Good tests assert only user-visible/external behavior: rendered fields and defaults, validation messages shown, dialog open/save/close behavior, summary rows appearing/updating/removing, submit payload logged to console, and form reset. Do not assert implementation details such as internal hook state, CSS classes, or component internals.
- **Coverage planned through that single seam**:
  - Basic fields render with defaults; submitting empty form shows required errors (word, transcription, meanings, quotes min 4, metrics).
  - Meaning dialog: invalid image/translations blocked with inline errors; adding/removing translation rows; add tip; save adds summary; edit prefills; remove; create/edit share behavior.
  - Quote dialog add/edit/remove and minimum-4 messaging.
  - Metrics dialog table populated from mocked categories; blank cells excluded; saves ≥ 1 filled metric; invalid values (non-integer/out of range) blocked; edit prefills and replaces metrics; per-row remove.
  - Similar word dialog: search filters mocked words asynchronously, picking sets the word, difference saved, summary/edit/remove.
  - Valid submit: payload shape/normalized values/orders logged, success toast, form reset to empty defaults with section summaries cleared.
  - Hook loading/error states visible in controls when mocked requests are pending or fail.
- **Testing stack to add**: Vitest, jsdom, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, plus a `test` script. The project currently has no tests, no test runner, and no prior art to follow.
- Alternative considered and rejected unless requested: manual verification only with no test tooling additions.

## Out of Scope

- Creating `/api/categories`, `/api/languages`, `/api/words` route handlers or any server actions.
- Persisting the word (DB inserts, transactions, file/audio storage upload, Clerk user-word linking).
- Database schema changes, migrations, or reconciling schema/table mismatches (audio keys, `wordNormalized`, `example`, etc.).
- Editing or managing existing words, other add/manage pages, or unrelated routes/components.
- Real submission error handling for the create endpoint.
- Additional dependencies beyond `@tanstack/react-query` and the listed shadcn components.
- Removing the stray `react-form-hook` package.

## Further Notes

- The project uses Next.js 16 with React 19, Tailwind v4, shadcn 4 with Base UI components (`base-lyra` style), Zod v4, and React Hook Form + `@hookform/resolvers` already installed; `@tanstack/react-query` must be installed.
- Existing Clerk middleware already gates admin routes; no auth changes are needed.
- The validated submit payload should conform to the exported inferred word type so that a future persistence layer can consume it without reshaping the form.
- Since no issue tracker is configured in this project, this spec lives in `specs/add-word-form.md` as requested.
