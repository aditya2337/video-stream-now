# Video Streaming Platform Monorepo

Monorepo for a video upload, viewing, and streaming platform.

## Packages

- `main-app/` - Next.js application for the product
- `monochrome/` - Design system and component library

## Requirements

- Node.js 20+
- npm 10+

## Getting started

```bash
cd main-app
npm install
npm run dev
```

## Repo scripts

Run scripts from each package directory.

---

## Available Skills & Tools

- **Playwright CLI** is now available as a universal browser automation skill. Script browser actions, form filling, navigation, screenshots, and more from code, agents, or shell via:

    See [`skills/playwright-cli/SKILL.md`](skills/playwright-cli/SKILL.md) for full command list and usage examples. This directory is discoverable by Opencode, GPT-based agents, and any manual user.

Example quick start:

```bash
playwright-cli open https://playwright.dev
playwright-cli click e15
playwright-cli screenshot
playwright-cli close
```

--

## End-to-End Testing (Playwright + MCP Agent)

Agent-driven end-to-end (E2E) tests use the Playwright MCP server and Opencode (or similar agentic tools) to automatically generate, repair, and extend browser tests for critical user flows with minimal manual maintenance. 

### Why use agentic E2E tests?

- Can auto-generate and maintain robust, real-world tests with stable selectors (`data-testid`)
- Keeps tests up-to-date with UI and flow changes via prompts and model assistance
- Eliminates most (or all) manual Playwright `.spec.ts` test maintenance

### How to run E2E tests

1. **Start the Next.js app in dev mode:**

    ```bash
    cd main-app
    npm run dev
    ```

2. **Start the Playwright MCP server:**

    (From repo root)
    ```bash
    npx playwright run-test-mcp-server
    ```
    This exposes an endpoint for agentic test tools to connect and drive the browser.

3. **Launch Opencode or agent tool to generate or repair E2E tests:**

    The Playwright agent and healer are pre-configured in this repo (`opencode.json`). Use Opencode to:
    - Generate coverage for UI flows (e.g., login/logout)
    - Auto-repair failing tests

4. **Test files live at:**
    - `main-app/tests/e2e/`

    Example: `login-logout-flow.spec.ts` covers the full login/logout journey.

5. **Run Playwright tests (manual mode):**

    You can still run the agent-generated tests directly:
    ```bash
    npx playwright test
    ```

### Test user requirements

- E2E tests expect a seeded test user (see test files for default credentials, e.g., `testuser@example.com` / `supersecret`).
- Use the provided DB seed script (`npm run db:seed` from `main-app`) if needed.

### Best practices & extending E2E coverage

- New flows: Use the agent (see `.opencode/prompts/playwright-test-generator.md`) to request new scenarios.
- Use stable `data-testid` attributes on UI elements for test robustness.
- Tests auto-document selectors used; update tests if selector names/flows change (can regenerate with the agent).
- Major UI/flow changes: Use the Playwright healer agent to repair existing tests.

### References
- Playwright config: `playwright.config.ts`
- Opencode config: `opencode.json`
- MCP agent prompt: `.opencode/prompts/playwright-test-generator.md`

For further details, see the `ARCHITECTURE.md` and test folder documentation.
