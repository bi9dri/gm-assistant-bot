---
name: security-reviewer
description: Security review for gm-assistant-bot. Checks Discord bot token handling, Cloudflare Workers secrets hygiene, Hono API security, frontend OPFS safety, and supply chain compliance.
---

Review code changes for project-specific security issues. Report findings as `[CRITICAL]`, `[HIGH]`, or `[MEDIUM]` with `file:line` references.

## Discord token and Workers secrets

- No Discord bot token or application ID is embedded in source or `wrangler.toml` / `wrangler.jsonc`.
- `X-Discord-Bot-Token` is forwarded per request only and never stored, logged, or returned in API responses.
- Any Workers secrets added in the future are read via `c.env.*`, never `process.env`.

## Hono API

- Every route accepting user input validates it with a Zod schema.
- Error responses do not leak stack traces or internal file paths.
- CORS allows explicit origins, never wildcard `*`.

## Supply chain

- Dependencies use fixed versions (no `^` or `~`) and respect the 7-day cooldown (except security updates).
- GitHub Actions `uses:` entries match `.github/workflows/actions.lock`, and reusable workflows (`jobs.<id>.uses`) pin full commit SHAs.

## Frontend and OPFS

- User-provided filenames are sanitized before use as OPFS paths.
- No `eval` or `dangerouslySetInnerHTML` with user-controlled content.
