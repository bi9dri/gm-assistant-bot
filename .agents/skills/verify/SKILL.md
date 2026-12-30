---
name: verify
description: Verify frontend UI changes end-to-end by driving Storybook stories with Playwright + the pre-installed Chromium. Use after changing flow editor / node UI components to observe real runtime behavior (clicks, drags, renders) instead of relying on unit tests alone.
---

# Verify frontend UI changes via Storybook and Playwright

## Launch Storybook

```bash
nohup pnpm --filter gm-assistant-bot-frontend storybook --ci > /tmp/storybook.log 2>&1 &
# wait until: curl -s -o /dev/null -w "%{http_code}" http://localhost:6006/iframe.html?id=<story-id>&viewMode=story  => 200 (~6s)
```

Storybook writes `frontend/debug-storybook.log` on errors. Delete it before committing.

## Story URLs

Stories live in `frontend/test/stories/` and seed the Zustand stores directly, so no IndexedDB or app setup is needed. Open the direct iframe URL without the manager UI:

`http://localhost:6006/iframe.html?id=<kebab-title>--<story>&viewMode=story` (for example, `flow-steplistpanel--default`).

## Drive with Playwright

Run a script with `node <script>.ts` from `frontend/` so `@playwright/test` resolves. Always pass `executablePath` because the pinned `@playwright/test` revision may not match the pre-installed browser:

```ts
import { chromium } from "@playwright/test";

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
```

Gotchas:

- `page.waitForSelector("li")` matches Storybook's hidden error template (`<li>Please check the Storybook config.</li>`) and times out. Wait for real content instead: `page.getByText("<known row title>").waitFor()`.
- dnd-kit's `PointerSensor` has `activationConstraint: { distance: 5 }`. After `mouse.down()`, move more than 5px first, then move to the target in steps, then `mouse.up()`. Press `Escape` mid-drag to cancel.

## Local VRT in sandbox environments

Build Storybook first (`pnpm --filter gm-assistant-bot-frontend build-storybook`); Playwright's `webServer` config starts the Vite dev server on `:3000`.

If `pnpm --filter gm-assistant-bot-frontend test:vrt` fails with `Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-<rev>/...`, symlink the pre-installed revision instead of running `playwright install`:

```bash
ln -sfn /opt/pw-browsers/chromium-<have> /opt/pw-browsers/chromium-<want>
mkdir -p /opt/pw-browsers/chromium_headless_shell-<want>
ln -sfn /opt/pw-browsers/chromium_headless_shell-<have>/chrome-linux \
  /opt/pw-browsers/chromium_headless_shell-<want>/chrome-headless-shell-linux64
ln -sfn headless_shell \
  /opt/pw-browsers/chromium_headless_shell-<have>/chrome-linux/chrome-headless-shell
```
