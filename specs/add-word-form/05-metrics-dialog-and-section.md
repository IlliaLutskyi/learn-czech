# 05: Metrics dialog and section

**What to build:** An admin manages the word's metrics as a whole set through the CreateMetricsForm dialog: a table listing categories from `/api/categories` with the category name and a relativity input. The main form's Metrics section summarizes the chosen metrics, lets the admin reopen the dialog prefilled, or remove individual rows.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] A `useCategories` React Query hook fetches `/api/categories` (plain array of `{ id, name }`) without any route being created.
- [ ] The Metrics section shows summary rows (category name → relativity) for saved metrics, an "Edit metrics" action opening the metrics dialog prefilled with current values, a per-row remove action, and a minimum-1 progress hint with the schema error after a submit attempt when no metric exists.
- [ ] The metrics dialog renders a table of all categories with two columns: Name (read-only category name) and Relativity (number input); loading and error states are shown while categories are fetched.
- [ ] Blank relativity cells exclude that category; filled cells must be integers 0–100, and the dialog blocks saving unless at least one row is filled, showing inline/table errors (e.g. "Metrics are missing").
- [ ] Saving the dialog replaces the main form's entire metrics set with the filled rows (no duplicate categories, no stale rows) and closes the dialog.
- [ ] Integration tests through the single seam (mocked fetch) cover the categories table, blank-cell exclusion, validation failures, saving/replacing, prefilled editing, removal, and loading/error states.
