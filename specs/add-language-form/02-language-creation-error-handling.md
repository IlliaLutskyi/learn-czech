# 02: Language creation error handling

**What to build:** Language creation reports API failures usefully. Duplicate codes return `409` and leave the admin's selection intact, while invalid request bodies return `400` with readable field errors instead of a generic server error. Malformed JSON and unexpected failures remain under the existing generic `500` handling.

**Blocked by:** 01 — Add language creation happy path

**Status:** ready-for-agent

- [ ] Creating a language whose code already exists returns `409` with `{ message: "Language already exists" }`.
- [ ] The creation service uses conflict-do-nothing insert semantics and throws the existing custom conflict error when no row is returned; it does not perform a separate existence query.
- [ ] When a duplicate error reaches the form, the admin sees the server message in an error toast, keeps the currently selected language and visible label, the button is re-enabled, and the form is not reset.
- [ ] Submitting an invalid request body directly to `POST /api/languages` returns `400` with a readable first-issue `message` and flattened field errors under `errors` (including `errors.code`).
- [ ] The shared API error helper recognises Zod validation errors before generic errors and returns `400` with that response shape. Invalid category creation bodies also change from `500` to `400`; generic errors still log and return the existing `500` response.
- [ ] Malformed JSON is not special-cased and continues to return the generic `500` response.
- [ ] The new client validation message stays short and readable rather than exposing the full list of valid codes.
- [ ] Form integration tests use a mocked `409` response to verify the duplicate toast, preserved selection, re-enabled button, and no reset. The happy-path creation behaviour remains covered.
- [ ] No new packages, no shadcn modifications, no migration changes, and no separate database-backed API test suite are added. The existing test suite and lint pass.
