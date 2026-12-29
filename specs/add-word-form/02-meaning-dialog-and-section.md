# 02: Meaning dialog and Meanings section

**What to build:** An admin can add, review, edit, and remove meanings on the word form. The Meanings section lists saved meanings and opens the CreateMeaningForm dialog for new or existing meanings. Inside the dialog the admin uploads a required image (with preview and clear/replace), picks a word type, enters a description, and manages inline translation rows whose language options are fetched from `/api/languages` via React Query.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] A `useLanguages` React Query hook fetches `/api/languages` (plain array of `{ id, code }`) without any route being created.
- [ ] The Meanings section has an "Add meaning" action that opens the meaning dialog, shows count/minimum-1 progress, and shows the schema error after a submit attempt when no meaning exists.
- [ ] Saved meanings appear as summary rows showing type, description, and translation count, each with Edit and Remove actions.
- [ ] The meaning dialog supports create and edit (prefilled) modes, validates against the meaning schema before saving, shows inline field errors, and closes on successful save.
- [ ] Image field: required file input accepting `image/*` with thumbnail preview and clear/replace, enforcing max 3 MB and image type with readable errors.
- [ ] Word type select offers the eight word types and defaults to "noun"; description is a textarea.
- [ ] Translations are inline repeatable rows (starts with one empty row, add/remove down to a minimum of one). Each row has a language Select populated from the languages hook (showing the code, disabled/loading while fetching, inline error on failure) and a translation text input.
- [ ] Meaning `order` is not shown as an input and is derived from the meaning's index in the meanings array.
- [ ] Integration tests through the single seam (mocked fetch) cover adding, editing, removing meanings, dialog validation, and the language loading/error states.
