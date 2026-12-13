# Project Agent Guidelines

This repository is a **Playwright + Cucumber.js (TypeScript)** end-to-end automation framework for Trello UI and REST API testing.

## Architecture Overview
- **Test Runner**: `@cucumber/cucumber` (`cucumber-js` with `ts-node/register`), configured in `cucumber.json` and `package.json`.
- **Feature Files**: `src/test/features/*.ui.feature` (`@ui`) and `src/test/features/*.api.feature` (`@crud`).
- **Page Object Model (POM)**: `src/test/pages/`
  - `base.page.ts`: Shared base page helpers (`BasePage`).
  - `login.page.ts`, `board.page.ts`: Page classes registered in `all-pages-object.ts` (`AllPagesObject`).
- **Step Definitions**: `src/test/steps/*.step.ts` using `this: ICustomWorld` (`src/test/support/custom-world.ts`).
- **Hooks & Failure Artifacts**: `src/test/support/common-hooks.ts`
  - `BeforeAll`: Logs into Trello and saves storage state to `auth-state.json`.
  - `Before` / `After`: Starts Playwright tracing (`screenshots`, `snapshots`, `sources`); on failure saves `test-results/*_trace.zip` and `screenshots/*.png`.

## Playwright Agents Workflow
Use the three workspace skills under `.agents/skills/` (powered by the connected `playwright` MCP server):
1. **Planner** (`.agents/skills/playwright-planner/SKILL.md`): Explores live UI flows and writes structured test plans in `specs/`.
2. **Generator** (`.agents/skills/playwright-generator/SKILL.md`): Implements plans from `specs/` as Gherkin `.feature` scenarios, Page Objects (`src/test/pages/`), and step definitions (`src/test/steps/`).
3. **Healer** (`.agents/skills/playwright-healer/SKILL.md`): Diagnoses failing runs from `test-results/*_trace.zip` and `screenshots/*.png`, verifies live selectors, and repairs broken Page Objects/steps.

## Conventions
- Prefer role, label, placeholder, and `data-testid` locators (`getByRole`, `getByTestId`, `getByLabel`, `getByPlaceholder`) over brittle CSS class selectors.
- Always run `npx tsc --noEmit` after TypeScript edits.
- Never commit `.env`, `auth-state.json`, `screenshots/`, or `test-results/`.
