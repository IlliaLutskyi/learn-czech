# 06: Similar word dialog and section

**What to build:** An admin can optionally add similar words to the word form. The CreateSimilarWordForm dialog has a search bar that filters words fetched from `/api/words` as the admin types; choosing a word records its id and shows the selected word (changeable), and a difference field captures how the similar word differs. Saved similar words appear as summary rows with edit and remove actions.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] A `useWords` React Query hook fetches `/api/words` (plain array of `{ id, word }`) without any route being created.
- [ ] The Similar words section has an "Add similar word" action opening the dialog, is optional (no minimum error), and shows summary rows (word label + difference) with Edit and Remove actions.
- [ ] The dialog has a search bar (combobox) that filters the fetched words client-side by case-insensitive substring as the user types, with loading/error states for the words query.
- [ ] Selecting a search result stores the word id and displays the selected word, which can be changed; the difference is entered in a textarea.
- [ ] The dialog validates against the similar-word schema (`wordId` required, difference trimmed), shows inline errors, closes on successful save, and supports edit (prefilled) mode.
- [ ] Integration tests through the single seam (mocked fetch) cover searching/filtering, selecting a word, saving, editing prefilled, removing, validation, and loading/error states.
