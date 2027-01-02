# 01: Add language creation happy path

**What to build:** An admin can open `/add-language`, choose a language from a searchable ISO 639-1 combobox, and create it through `POST /api/languages`. A successful creation persists the code, confirms with a toast, resets the field, keeps the admin on the page, and refreshes the languages query.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The `/add-language` page is reachable from the existing sidebar link, remains protected by the existing admin guard, and renders only a centered form with an "Add language" heading.
- [ ] The form has one required `code` field built with React Hook Form and the Zod resolver, using the label "Language code" and placeholder "Select language".
- [ ] The field uses the existing shadcn Combobox component unmodified. It starts empty, stores the lowercase code, and displays English labels in the form `Czech (cs)`.
- [ ] The combobox offers the full ISO 639-1 two-letter list, sorted alphabetically by label, from a static catalogue shared with the Zod schema.
- [ ] Search filters options case-insensitively by both language name and code, and a no-results message appears when nothing matches.
- [ ] Submitting without a selection shows the inline error "Select a language" and sends no request. Typed text that does not match a listed language is rejected with the same validation behaviour.
- [ ] The "Submit" button is disabled and shows a spinner while creation is in flight.
- [ ] A valid submission sends `POST /api/languages` with `{ code }`. The API validates against the shared catalogue, inserts the code into the existing languages table, and returns `201` with `{ message: "Language was created successfully" }`.
- [ ] `useManageLanguage` returns `{ createLanguage, isCreating }`. `createLanguage` posts the code, owns toast handling, and invalidates the existing `languages` query on success. Update and delete operations are not added.
- [ ] On success, the admin sees a success toast, the form value and visible combobox text clear, the page stays open, and an active languages query is invalidated/refetched.
- [ ] Focused integration tests render the form with a fresh query client and mocked fetch, covering options, filtering, required validation, payload, pending state, success reset, and query invalidation through user-visible behaviour.
- [ ] No schema or migration changes, no new packages, and no shadcn component modifications are introduced. The existing test suite and lint pass.
