# Video Streaming Monorepo

## Project Structure

- **Monorepo** managed with Nx and npm workspaces.
- `main-app/` — Next.js 16 frontend with Auth.js v5, Drizzle ORM, React Query.
- `monochrome/` — Design system package (`@video/monochrome`). Contains all UI components, tokens, and styles.
- A dedicated backend service for video processing/streaming is planned but not yet started.

## Git Workflow

- NEVER commit or make changes directly on `main`. Always ask the user for a branch name, create it, and work there.
- When work is done, offer to create a pull request.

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

## Environment Variables

- NEVER read `.env.local` — it contains secrets.
- Use `main-app/.env.example` as the reference for required env vars.
- Drizzle Kit config loads `.env.local` explicitly via `config({ path: ".env.local" })` since `dotenv/config` only loads `.env`.

## Code Conventions

- Use TypeScript throughout.
- React Query (`@tanstack/react-query`) is wired up via `lib/providers.tsx` for data fetching in dashboard/content pages.
- Monochrome exports an `Avatar` component (props: `name`, `src`, `size`, `className`, `imgProps`).

## Nx

- Root `package.json` scripts use `npx nx run-many` to orchestrate tasks across workspaces.
- `nx.json` is at the repo root.
- `.nx/cache` and `.nx/workspace-data` are gitignored.

## Known Quirks

- Tailwind must be installed as a devDependency at the monorepo root so PostCSS can resolve it when Nx runs `next dev` from the root.
- `.env.example` is gitignored by the `!.env.example` pattern not working as expected. Use `git add -f` to stage it.
