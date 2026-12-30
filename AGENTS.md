# gm-assistant-bot

## Runtime and package manager

- Use `pnpm` and the `vp` CLI. Never use `npm`, `yarn`, or `bun`.
- `pnpm --filter` matches `package.json` `name` (not workspace directory); wildcards work (`--filter '*'`).

## Dependency management

- Pin exact dependency versions only (no `^` or `~`) and adopt versions at least 7 days old, except for security updates.
- Do not bump versions by hand; Renovate (`.github/renovate.json5`) proposes updates. If CI fails on a Renovate PR, fix it on that branch instead of closing the PR.
- Pin the `pnpm` version only in `packageManager`, not `devEngines.packageManager` (Renovate does not update the latter).
- After adding or changing a `uses:` entry in `.github/workflows/`, run `gh actions-lock` and commit `.github/workflows/actions.lock` (never edit it by hand). Pin reusable workflows (`jobs.<id>.uses`) to a full commit SHA because `actions.lock` does not cover them.
- Avoid `overrides`. Use them temporarily only when a critical vulnerability affects a transitive dependency with no direct update, and document the advisory, why a direct update is not viable, and the removal condition in the PR.

## Key constraints

- daisyUI `.drawer` uses CSS Grid, so `.drawer-content` must stay `height: 100dvh` (`frontend/src/styles.css`). TanStack Router child `beforeLoad` context is not visible from `useRouteContext({ from: "__root__" })`, so `__root.tsx` resolves `layoutMode` by walking `state.matches` from deepest match upward.
- In `frontend/vite.config.ts`, place `cloudflare({ viteEnvironment: { name: "ssr" } })` before `tanstackStart()`, and omit both when `STORYBOOK=true` or `VITEST=true`.
- Guard `window` and `localStorage` with `typeof window === "undefined"` for SSR. Dynamically import `fake-indexeddb` only when `NODE_ENV === "test"`, and keep it in `optimizeDeps.include`.
- Legacy React Flow and step-list UIs are frozen. Implement new features only in `/template/$id/scenario` and `/session/$id/scenario` using directory route format (flat `$id.scenario.tsx` fails because `$id.tsx` has no `<Outlet/>`).
- Changing a node's Dexie `DataSchema` requires a Dexie version migration (use the `schema-migration` skill).
