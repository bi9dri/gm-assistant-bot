# Project Instructions for AI Assistants

## Runtime & Package Manager

- Use `pnpm` and the `vp` CLI (Node 26). Never use npm/yarn/bun.
- `--filter` matches `package.json` `name` (not workspace dir); wildcards ok (`--filter '*'`).

## Dependency Management

- **Fixed versions only** — no `^` / `~`.
- **Use versions ≥7 days old**, except for security updates.
- **GitHub Actions (`uses:`)**: reference release tags; `.github/workflows/actions.lock` pins each ref to a commit. After adding or changing a `uses:`, run `gh actions-lock` and commit the lockfile (never edit it by hand). Reusable workflows (`jobs.<id>.uses`) are not covered by the lockfile, so keep them pinned to a full commit SHA.
- **Renovate (`.github/renovate.json5`) proposes every update** — don't bump versions by hand. If CI fails on a Renovate PR, fix it on that branch rather than closing the PR.
- Pin the pnpm version only in `packageManager` (not `devEngines.packageManager`; Renovate does not update the latter).
- **Avoid `overrides`.** Only use temporarily when a critical vulnerability affects a transitive dependency with no direct update — document the advisory, why a direct update isn't viable, and the removal condition in the PR.

## Key Constraints

- **Full-height layout chain**: daisyUI `.drawer` is CSS Grid, so `.drawer-content` must stay `height: 100dvh` (`frontend/src/styles.css`). TanStack Router child `beforeLoad` context is not visible from `useRouteContext({ from: "__root__" })`, so `__root.tsx` resolves `layoutMode` by walking `state.matches` from deepest match upward.
- **Vite plugins (`frontend/vite.config.ts`)**: place `cloudflare({ viteEnvironment: { name: "ssr" } })` before `tanstackStart()`. Omit both plugins when `STORYBOOK=true` or `VITEST=true`.
- **SSR safety**: guard `window`/`localStorage` with `typeof window === "undefined"`. Dynamically import `fake-indexeddb` only when `NODE_ENV === "test"` (and keep it in `optimizeDeps.include`).
- **Scenario editor & legacy UIs**: legacy React Flow and step-list UIs are frozen; implement new features only in `/template/$id/scenario` and `/session/$id/scenario`. Use directory route format — flat `$id.scenario.tsx` is forbidden because `$id.tsx` has no `<Outlet/>`.

## Skills (`.agents/skills/`)

- **schema-migration** — MUST use when changing a node's Dexie `DataSchema`.
- **modern-web-guidance** — Use for UI patterns, accessibility, and CSS standards.

## Verification Gate

Before finishing any change, ensure all pass:
`pnpm test` · `pnpm typecheck` · `pnpm format` · `pnpm lint` · `pnpm knip`
