---
name: playwright-planner
description: >-
  Use this skill when the user asks to plan new E2E tests, explore a web flow,
  design test scenarios, or create a Playwright test plan in specs/. Explores
  the live app via Playwright MCP and writes a structured Markdown test plan
  aligned with this repo's Cucumber + Page Object Model architecture.
---

# Playwright Test Planner

Design comprehensive, Gherkin-ready test plans in `specs/` by inspecting both existing test coverage and the live application UI.

## Prerequisites & Inputs
- Target URL / feature description (for Trello UI, base URL is `https://trello.com`; credentials live in `.env`).
- Existing feature files in `src/test/features/` and Page Objects in `src/test/pages/`.

## Procedure

1. **Survey Existing Coverage**
   - List `src/test/features/*.feature`, `src/test/pages/*.ts`, and `src/test/steps/*.ts` to avoid duplicating existing scenarios, Page Object methods, or step phrases.

2. **Explore Live UI (via `playwright` MCP)**
   - Navigate with `browser_navigate` and inspect interactive elements using `browser_snapshot`.
   - Walk through the target flow step by step (`browser_click`, `browser_fill_form`, `browser_type`, `browser_wait_for`) to observe actual routes, dialogs, loading states, and edge cases.
   - Check `browser_console_messages` and `browser_network_requests` for background API calls or async hydration timing.
   - Note accessible locators (`role`, `name`, `data-testid`, `placeholder`, `label`) directly from `browser_snapshot`.

3. **Author Test Plan in `specs/<feature-name>.md`**
   Include:
   - **Scope & Preconditions**: Required auth state (`BeforeAll` / `auth-state.json`), target workspace/board, and test data/env vars.
   - **Scenarios (Happy Path + Edge Cases)**: Each scenario with:
     - Proposed `@ui` (or `@crud`) tags and Gherkin `Given / When / Then` outline.
     - Exact UI interactions, expected state changes, and verifiable assertions.
     - Observed candidate locators (`getByTestId`, `getByRole`, etc.).
   - **POM & Step Mapping**: Which Page Object class (`LoginPage`, `BoardPage`, or new class in `AllPagesObject`) and step file will hold the implementation.

4. **Verify Plan**
   - Confirm the Markdown plan is saved under `specs/<feature-name>.md` and present a concise summary for user review before generating test code.
