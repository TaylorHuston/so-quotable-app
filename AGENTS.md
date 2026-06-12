<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->

## Branch Policy

- Do not do feature or bug-fix implementation work directly on `main`.
- Before changing app code, create or switch to a scoped branch for the story or issue.
- Keep `main` as the integration branch for reviewed or completed work.
- Work branches branch from `main`.
- Use `feature/<story-id-or-short-slug>` for story or user-facing feature work, for example `feature/SQ-001`.
- Use `bugfix/<story-id-or-short-slug>` for bug fixes when there is no story branch.
- Use `task/<short-slug>` for maintenance, tooling, process, docs, or infrastructure work.
- Do not use `codex/` branches unless the user explicitly asks for that branch name.
