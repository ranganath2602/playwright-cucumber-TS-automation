---
name: playwright-generator
description: >-
  Use this skill when the user asks to generate, implement, or scaffold new
  Cucumber + Playwright tests from a test plan in specs/ or a feature
  specification. Produces .feature scenarios, Page Object methods, and step
  definitions verified against live selectors.
---

# Playwright Test Generator

Translate test plans from `specs/` (or explicit scenario specs) into maintainable Cucumber `.feature` files, TypeScript Page Objects, and step definitions matching this repository's patterns.

## Procedure

1. **Read the Target Plan & Existing Code**
   - Read the plan in `specs/<feature-name>.md` (if present).
   - Inspect `src/test/pages/all-pages-object.ts`, relevant Page Objects in `src/test/pages/`, and existing steps in `src/test/steps/` so you reuse existing helpers and avoid duplicate Cucumber step expressions.

2. **Verify Locators Live (via `playwright` MCP)**
   - Before writing selectors, verify them on the live page using `browser_navigate` + `browser_snapshot` (or mark unverified selectors clearly if credentials/environment are unavailable).
   - Prefer `getByTestId`, `getByRole`, `getByLabel`, and `getByPlaceholder` over fragile hashed CSS classes.
   - Use web-first assertions (`expect(locator).toBeVisible()`, `toHaveText()`, etc.) instead of arbitrary `waitForTimeout` calls where possible.

3. **Implement Across the Three Layers**
   - **Page Object (`src/test/pages/*.page.ts`)**:
     - Extend `BasePage`, define `readonly` `Locator` fields initialized in the constructor, and expose cohesive async action/assertion methods.
     - If adding a new Page Object class, register it in `src/test/pages/all-pages-object.ts`.
   - **Step Definitions (`src/test/steps/*.step.ts`)**:
     - Import `Given`, `When`, `Then` from `@cucumber/cucumber` and `ICustomWorld` from `../support/custom-world`.
     - Use `async function (this: ICustomWorld, ...)` and delegate browser interactions to `this.pagesObj?.<page>`.
   - **Feature File (`src/test/features/*.ui.feature` or `*.api.feature`)**:
     - Tag UI scenarios with `@ui` (or API scenarios with `@crud`) so `npm run test:ui` / `npm run test:ui:ci` / `npm run test:crud` pick them up.

4. **Validate**
   - Run `npx tsc --noEmit` to confirm zero TypeScript errors.
   - Run a Cucumber dry-run or targeted scenario (`npx cucumber-js <feature> --dry-run --require-module ts-node/register --require "src/test/steps/*.ts" --require "src/test/support/*.ts"`) to confirm every Gherkin step binds cleanly without undefined or ambiguous steps.
   - When `.env` credentials are configured, execute the targeted scenario (`--name "<Scenario Name>"`) and confirm it passes.
