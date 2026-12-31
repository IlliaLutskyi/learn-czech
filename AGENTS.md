<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# Admin Panel: Czech Learning App

## About

Admin panel for managing words and all related data in a Czech language learning app.

## Stack

- **Framework (front end and back end):** Next.js
- **Validation:** Zod
- **Authentication:** Clerk
- **UI components:** shadcn/ui
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL with Drizzle ORM

## Project structure

- `./features`: main application logic, split by entity according to the database schema. Each entity folder holds its own components, schemas, services, hooks, utils, etc.
- `./components`: wrappers and components shared across features.
- `./types`: types shared across the whole project.

## Code conventions

- Define only one component per file (generated shadcn/ui files are an exception).
- Keep type names short. For example, name a component's props type `Props`, not `MeaningDialogProps`.
- Build UI with shadcn/ui components. Check for an existing one before writing your own.
- Use only the colors defined in `./app/globals.css`. Don't add custom colors.

## Rules

- Don't use `forwardRef`. Pass `ref` as a regular prop (React 19).
- Dont modify shadcn components.
- Dont modify any of files in `./drizzle`, ask before doing this.
- Dont make or deploy migrations, ask before doing this.
- Before installing any package, ask me first.

## Commands

## Communication

- If something is unclear or ambiguous, ask before making your own choice.
- After finishing a task, briefly explain the decisions you made and why.
