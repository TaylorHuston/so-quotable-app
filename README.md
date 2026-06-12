# so-quotable

The new iteration of So Quotable: a Next.js and Convex app for generating shareable quote images from verified quotes and source images.

This project is also a working testbed for experimenting with LLM-assisted coding workflows.

## Stack

- Next.js App Router
- React
- TypeScript
- Convex
- Convex Auth
- Tailwind CSS
- shadcn/ui
- Vercel

## Local Development

Install dependencies:

```bash
npm install
```

Start the app and Convex backend:

```bash
npm run dev
```

The generated template includes a `predev` script that initializes Convex before running the frontend and backend dev servers.

## Convex

Before editing Convex backend code, read:

```text
convex/_generated/ai/guidelines.md
```

Those generated guidelines are the canonical Convex API and code-quality rules for this project.

## Admin Access

Initial admin access is configured through Convex environment allowlisting and self-activation from `/admin`.

See `docs/admin-operations.md` for the bootstrap workflow and local E2E helper boundaries.
