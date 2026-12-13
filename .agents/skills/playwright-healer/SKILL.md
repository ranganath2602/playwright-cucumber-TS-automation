---
name: playwright-healer
description: >-
  Use this skill when UI or API Cucumber tests fail, selectors break, timeouts
  occur, or the user asks to debug, fix, or heal failing Playwright Cucumber
  tests using logs, screenshots, or Playwright trace zips.
---

# Playwright Test Healer

Diagnose and repair failing Playwright + Cucumber scenarios using failure output, screenshots, Playwright Trace Viewer archives, and live browser inspection.

## Procedure

1. **Collect Failure Evidence**
   - Inspect the failing command output / stack trace.
   - Check recent artifacts:
     - Trace archives in `test-results/*_trace.zip` (inspect `trace.trace`, `trace.network`, or prompt/launch `npx playwright show-trace <zip>`).
     - Failure screenshots in `screenshots/*.png`.
   - Read the failing Page Object (`src/test/pages/`), step definition (`src/test/steps/`), and `src/test/support/common-hooks.ts` lines referenced in the stack trace.

2. **Classify the Root Cause**
   - **Environment / Config**: Missing `.env` values, expired `auth-state.json`, or network blocks (do not mask these with test hacks—report them clearly).
   - **Timing / Navigation**: `goto` `waitUntil: 'load'` hanging on heavy third-party assets (`domcontentloaded` may be needed), missing `waitFor`, or race conditions.
   - **Broken Locator / UI Change**: Element text, role, `data-testid`, or DOM structure changed on the target app.
   - **Genuine App Bug**: If the application itself is broken rather than the test, report the bug and evidence rather than weakening assertions.

3. **Verify Live UI & Patch**
   - Use `playwright` MCP (`browser_navigate`, `browser_snapshot`, `browser_network_requests`) to inspect the current live UI state and confirm replacement locators or flow changes.
   - Apply minimal, clean fixes to the affected Page Object (`src/test/pages/`) or step (`src/test/steps/`), preserving test intent and assertions.

4. **Verify the Fix**
   - Run `npx tsc --noEmit` to ensure TypeScript compiles cleanly.
   - Re-run the failing scenario (e.g., `npx cucumber-js "src/test/features/<file>" --name "<Scenario Name>" --require-module ts-node/register --require "src/test/steps/*.ts" --require "src/test/support/*.ts"`) and confirm it passes without generating new failure traces.
