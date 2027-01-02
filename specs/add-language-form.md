# Add Language Form

## Problem Statement

The admin panel sidebar links to an "Add language" page at `/add-language`, but the page does not exist. The languages API currently supports only listing languages, and admins have no way to create a new language code. Existing forms that consume languages therefore cannot be given new codes through the admin panel.

## Solution

Add the `/add-language` page with a single searchable `code` field built from a static ISO 639-1 language catalogue. The form uses React Hook Form with a Zod resolver and submits `{ code }` to `POST /api/languages`, where the existing `languages` table enforces uniqueness.

On success, the admin sees a success toast, the field resets to empty, the `languages` query is invalidated so language pickers refetch, and the admin remains on the page. On a duplicate code, the admin sees an error toast and keeps their selection. Invalid request bodies return `400` through the shared error handler; duplicates return `409`. Update and delete routes and their hook operations remain out of scope.

## User Stories

1. As an admin, I want to navigate to `/add-language` from the existing sidebar "Add language" link, so that I can add a language code.
2. As an admin, I want the page to contain only the creation form, centered with an "Add language" heading, so that the page stays focused and consistent with the add-word page.
3. As an admin, I want a single required field named `code`, so that creating a language stays a one-step action.
4. As an admin, I want the field to be a searchable combobox rather than a plain dropdown, so that I can quickly find a language among the full ISO 639-1 list.
5. As an admin, I want the combobox to offer every ISO 639-1 two-letter code with a readable English label such as `Czech (cs)`, so that I can identify languages without memorising codes.
6. As an admin, I want the options sorted alphabetically by their labels, so that I can scan the list predictably.
7. As an admin, I want to search by either the language name or its code, case-insensitively, so that both `Czech` and `cs` find the same option.
8. As an admin, I want a clear no-results message when a search matches no language, so that I know the list is filtered rather than broken.
9. As an admin, I want the field to start empty with a "Select language" placeholder, so that I must make an explicit choice.
10. As an admin, I want submitting without choosing a language to show an inline "Select a language" error and send no request, so that I cannot create an empty code.
11. As an admin, I want typed text that does not correspond to a listed language to be rejected, so that only valid ISO codes can be submitted.
12. As an admin, I want the combobox to store the lowercase language code while displaying the readable label, so that the API receives the canonical code.
13. As an admin, I want the form to use React Hook Form with a Zod resolver, so that validation and submission match the rest of the admin panel.
14. As an admin, I want the submit button to be disabled and show a spinner while the request is in flight, so that I do not submit twice.
15. As an admin, I want a successful creation to send `POST /api/languages` with `{ code }`, so that the new language is persisted.
16. As an admin, I want a success toast after creation, so that I have clear confirmation.
17. As an admin, I want the combobox to clear back to empty after success and the page to stay open, so that I can add another language immediately.
18. As an admin, I want successful creation to invalidate the existing `languages` query, so that any active language picker refetches and includes the new code.
19. As an admin, I want selecting an already-existing language to preserve my selection and show the server's "Language already exists" message in an error toast, so that I can choose a different code without retyping.
20. As an admin, I want all codes to remain visible even if some already exist, so that the form stays simple and the database remains the source of truth for duplicates.
21. As an admin, I want the new page and endpoint to remain protected by the existing admin-only proxy, so that no extra authentication behaviour is introduced.
22. As an API consumer, I want a valid `POST /api/languages` request to return `201` with a success message, so that the contract mirrors the existing category creation route.
23. As an API consumer, I want a duplicate code to return `409` with "Language already exists", so that conflicts are distinguishable from malformed requests.
24. As an API consumer, I want an invalid body to return `400` with a readable message and field-level errors, so that validation failures are not reported as server errors.
25. As an API consumer, I want malformed JSON to remain under the existing generic server-error path, so that this feature does not introduce special JSON parsing behaviour.
26. As a developer, I want the ISO 639-1 catalogue shared by the combobox and the Zod schema, so that the UI and API validate against the same set of codes.
27. As a developer, I want `useManageLanguage` to return `{ createLanguage, isCreating }` now, so that update and delete operations can be added later without changing the create call site.
28. As a developer, I want the hook to own the toast and query invalidation while the form owns reset and display state, so that the hook stays reusable by a future management table.
29. As a developer, I want no schema or migration changes, no new packages, and no modifications to shadcn components, so that this feature uses the project's existing foundations.
30. As a developer, I want the shared error handler to recognise Zod validation errors, so that all API routes using it return `400` instead of `500` for invalid bodies.
31. As a developer, I want focused integration tests for the form through its single UI seam, so that submission, reset, filtering, and error behaviour are protected without database-backed tests.

## Implementation Decisions

### Routing and access

- Add the `/add-language` page rendering only the creation form, centered in a constrained container, with an "Add language" heading.
- The existing sidebar link and existing admin-only proxy protection remain unchanged.
- The form uses the existing shadcn `Combobox` component unmodified. It is the project's shadcn-generated combobox for the `base-lyra` style and internally uses Base UI; feature code imports the shadcn component rather than a raw Base UI primitive.
- No other layout or navigation changes are needed.

### Language catalogue and validation

- Maintain one static ISO 639-1 catalogue of `{ code, label }` entries in the languages feature, covering all two-letter codes, with lowercase values and English labels in the format `Czech (cs)`.
- Sort options alphabetically by label.
- Reuse this catalogue as the source of allowed values for the Zod schema, so the client resolver and API handler agree on the valid codes.
- The form schema requires a valid listed code and uses the readable message "Select a language" for missing or invalid values.
- The combobox filters case-insensitively on both code and label, displays an empty-state message when nothing matches, and stores the selected code rather than its label.
- The field starts empty, uses the label "Language code" and placeholder "Select language", and is rendered through the existing React Hook Form `Controller`, shadcn `Field`, and `FieldError` pattern.
- Use the existing submit button and spinner components, with the button showing the label "Submit".
- No new dependencies, no shadcn component changes, and no schema/migration changes are required. The existing unique constraint on the language code enforces duplicates.

### Form and hook behaviour

- `useManageLanguage` returns `{ createLanguage, isCreating }`.
- `createLanguage` accepts `{ code }`, posts it to `/api/languages` through the shared axios client, and resolves after a successful request.
- The hook handles success and error toasts and invalidates the existing `["languages"]` React Query key on success.
- Only create is implemented now; the hook shape leaves room for update and delete operations once their routes exist.
- The form disables the submit button and shows a spinner while `isCreating` is true, and catches mutation rejection so a failed request does not become an unhandled rejection.
- On success, the form resets the field to empty, including the combobox's visible input, and remains on `/add-language`.
- On failure, the form preserves the current selection and the hook's error toast displays the server's `message`.
- Client validation prevents the form from sending a request when the field is empty or contains an unlisted value.

### API and service contract

- Add `POST` alongside the existing `GET` on the languages collection endpoint.
- Request body: `{ code: string }`.
- Success: `201` with `{ message: "Language was created successfully" }`.
- Duplicate: `409` with `{ message: "Language already exists" }`.
- Invalid body: `400` with a readable first-issue `message` and flattened field errors under `errors` (for example, `errors.code` contains the validation messages).
- Malformed JSON is intentionally not special-cased in this feature; it continues to fall through to the existing generic `500` response.
- The service inserts the code with conflict-do-nothing semantics and returning, then throws the existing custom conflict error when no row is returned. It does not pre-query for an existing code.
- The service returns the created language record; the route returns only the success message, matching the category creation convention.
- The API continues to validate independently of the client using the shared Zod schema.

### Shared error handling

- Update the shared API error helper to recognise Zod validation errors before the generic error branch.
- A Zod error returns `400` with a readable message and flattened field errors; generic errors continue to log and return the existing `500` response.
- The shared helper is used by both languages and categories routes, so invalid category creation bodies also change from `500` to `400`. No other route behaviour changes.
- Duplicate errors continue to use the existing custom error with their explicit status code.

## Testing Decisions

- A good test asserts only user-visible and network-observable behaviour through the form: rendered labels and options, filtering, validation messages, the request path and payload, toast text, reset, preserved selection, and query invalidation. Do not assert component internals, CSS classes, or hook state.
- The single seam is the same component-level integration seam used by the existing word form tests: render `CreateLanguageForm` in jsdom with a fresh React Query client, route axios through a mocked fetch implementation, and interact through user events. React Hook Form, Zod, React Query, the shadcn combobox, toasts, and axios remain real.
- Reuse the existing testing pattern for a fresh query client, JSON response helpers, mocked fetch routes, and the axios fetch adapter. Share the helpers if practical, but do not change existing test behaviour just for reuse.
- Cover through this seam:
  - The form renders with the heading, "Language code" label, placeholder, empty value, and options from the ISO 639-1 catalogue.
  - Typing filters options by language name and by code, and shows the no-results state when nothing matches.
  - Submitting empty shows "Select a language" and sends no request.
  - Choosing a language and submitting sends `POST /api/languages` with exactly `{ code }` using the lowercase code.
  - Success shows the success toast, clears both the form value and visible combobox input, stays on the page, and invalidates an active `languages` query.
  - A `409` duplicate response shows the server message, keeps the selected language, re-enables the button, and does not reset the form.
  - The button is disabled and shows progress while the request is pending.
- Prior art: the existing `CreateWordForm` integration tests and their test utilities.
- No database-backed service tests and no separate API route test suite are planned for this feature; the duplicate `409` UI path is tested with a mocked error response.

## Out of Scope

- Update and delete language hooks/services/routes, or any languages management table.
- Changing the `languages` table, adding migrations, or altering the existing unique constraint.
- Preloading existing languages into the form or hiding/disabling already-created codes.
- Adding update/delete operations to `useManageLanguage`.
- Changing authentication or proxy rules.
- Adding dependencies or modifying generated shadcn components.
- Special handling for malformed JSON in the language route.
- Refactoring the category form or category hook beyond the shared error-handler behaviour change.
- API integration or database-backed tests.

## Further Notes

- The original request used the spelling `langauges` and omitted the `/api` prefix; the feature follows the repository's existing `languages` naming and `/api/languages` endpoint.
- The existing `useLanguages` query is keyed by `["languages"]`, which is the invalidation target.
- The repository already has React Hook Form, the Zod resolver, Zod, axios, React Query, the toast component, the spinner, and the shadcn combobox installed.
- The project uses Next.js 16, React 19, Tailwind v4, shadcn's `base-lyra` style, and Zod v4.
- No issue tracker is configured for this project, so this spec is stored under `./specs` as requested.
