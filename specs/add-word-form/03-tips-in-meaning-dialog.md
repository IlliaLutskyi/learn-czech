# 03: Tips editor inside the Meaning dialog

**What to build:** An admin can add optional tips to a meaning inside the meaning dialog as inline repeatable rows with a description and an example, and those tips are saved with the meaning, shown when editing, and included in the form data.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] The meaning dialog includes an optional tips editor: inline repeatable rows (description + example) with add/remove, starting empty for a new meaning.
- [ ] Tips are validated by the meaning schema (values trimmed) and saved as part of the meaning.
- [ ] Editing a meaning prefills its saved tips; adding/removing tips is reflected when saving again.
- [ ] Tip `order` is not shown as an input and is derived from the tip's index in the tips array.
- [ ] Integration tests through the single seam cover adding tips, editing a meaning with prefilled tips, saving, and removing tips.
