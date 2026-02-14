# Video Streaming Monorepo

## Project Structure

- **Monorepo** managed with Nx and npm workspaces.
- `main-app/` — Next.js 16 frontend with Auth.js v5, Drizzle ORM, React Query.
- `monochrome/` — Design system package (`@video/monochrome`). Contains all UI components, tokens, and styles.
- `services/video-processor/` — Go worker service for FFmpeg video transcoding (planned).
- **Read `ARCHITECTURE.md` at the repo root before starting any feature work.** It contains the full system design, database schema, upload/playback flows, technology choices, and phased build plan.

## Git Workflow

- NEVER commit or make changes directly on `main`. Always ask the user for a branch name, create it, and work there.
- When work is done, offer to create a pull request.
- After a PR is merged, switch back to `main`, pull the latest changes, and delete the stale local branch.

## Styling Rules

- NEVER use Tailwind utility classes directly in `main-app/`. All visual styling must live in the `monochrome` design system.
- If a component, variant, or style doesn't exist in monochrome, create it there first, then consume it in `main-app/`.
- `main-app/` may only use layout-level CSS (e.g. page grids) if absolutely necessary, but prefer monochrome layout primitives.

## Auth & Database

- Auth stack: Auth.js v5 (next-auth beta) + Drizzle ORM + PostgreSQL + bcryptjs.
- Supports Google OAuth and email/password credentials.
- Auth is a lightweight BFF inside Next.js. A separate backend will be added later for media processing.
- DB schema lives in `main-app/lib/db/schema.ts`. Migrations via Drizzle Kit.

## Next.js 16 Conventions

- `middleware.ts` is deprecated. Use `proxy.ts` with `export const proxy` instead.
- `React.FormEvent` is deprecated in React 19. Use `React.SubmitEvent`.

### Server vs. Client Components

- **Default to Server Components.** Every component in `app/` is a Server Component unless it has `"use client"`. Keep components on the server whenever possible — they can `await` data, access the DB directly, and never ship JS to the browser.
- Only add `"use client"` when the component needs browser APIs, hooks (`useState`, `useEffect`, `useQuery`, etc.), or event handlers (`onClick`, `onSubmit`, etc.).
- Keep client components as leaf nodes. Push `"use client"` as far down the tree as possible — extract the interactive part into a small client component and keep the parent as a server component.

### Server Actions (`"use server"`)

- **Use Server Actions for all mutations (writes/updates/deletes).** Place them in `lib/actions/<domain>.ts` files with the `"use server"` directive at the top.
- Server Actions run on the server and can access the DB directly via Drizzle — do NOT create API routes (`app/api/`) for mutations. API routes are only needed for reads consumed by `useQuery` on the client or for webhooks/external integrations.
- Server Actions are plain async functions. They work seamlessly as the `mutationFn` in React Query's `useMutation`, or as form `action` props.
- Always validate inputs and authenticate the session (`await auth()`) inside every Server Action.

### When to use API routes vs. Server Actions

| Need | Use | Why |
|------|-----|-----|
| Client-side read (`useQuery`) | API route (`GET`) | `useQuery` needs a URL to fetch from |
| Server-side read | Direct DB call in Server Component | No API route or action needed |
| Mutation from client component | Server Action + `useMutation` | Runs on server, no API boilerplate |
| Mutation from form (no JS needed) | Server Action + `<form action={...}>` | Progressive enhancement |
| External webhook / third-party callback | API route | Needs a stable HTTP endpoint |

## Environment Variables

- NEVER read `.env.local` — it contains secrets.
- Use `main-app/.env.example` as the reference for required env vars.
- Drizzle Kit config loads `.env.local` explicitly via `config({ path: ".env.local" })` since `dotenv/config` only loads `.env`.

## Code Conventions

- Use TypeScript throughout.
- React Query (`@tanstack/react-query`) is wired up via `lib/providers.tsx` for data fetching in dashboard/content pages.
- **Always prefer React Query (`useQuery`, `useMutation`, `useQueryClient`) for client-side data fetching and mutations in `main-app/`.** Do not use raw `useEffect` + `fetch` + `useState` patterns for loading data. Use `useQuery` for reads and `useMutation` for writes. Invalidate queries via `queryClient.invalidateQueries()` after mutations to keep data in sync.
- Monochrome exports an `Avatar` component (props: `name`, `src`, `size`, `className`, `imgProps`).

## Nx

- Root `package.json` scripts use `npx nx run-many` to orchestrate tasks across workspaces.
- `nx.json` is at the repo root.
- `.nx/cache` and `.nx/workspace-data` are gitignored.

## Known Quirks

- Tailwind must be installed as a devDependency at the monorepo root so PostCSS can resolve it when Nx runs `next dev` from the root.
- `.env.example` is gitignored by the `!.env.example` pattern not working as expected. Use `git add -f` to stage it.
