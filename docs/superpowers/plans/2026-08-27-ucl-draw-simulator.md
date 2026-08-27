# UCL Draw Simulator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first 2026/27 UCL draw simulator for Galatasaray and Fenerbahçe.

**Architecture:** A static React/Vite app keeps official pot data separate from a pure draw engine. The UI coordinates the two-team sequence and renders validated results without a backend.

**Tech Stack:** React, Vite, Vitest, CSS

**Spec:** `docs/superpowers/specs/2026-08-27-ucl-draw-simulator-design.md`

## Global Constraints

- Use the official 2026/27 four pots of nine clubs.
- Draw two opponents from each pot, one home and one away.
- Exclude Turkish opponents and allow at most two opponents from another association.
- Galatasaray draw precedes Fenerbahçe draw.
- Mobile-first, keyboard accessible, and reduced-motion aware.

---

### Task 1: Draw engine and project foundation

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`
- Create: `src/data/teams.js`, `src/lib/draw.js`
- Test: `src/lib/draw.test.js`

**Interfaces:**
- Produces: `drawOpponents(teamId, random?) -> DrawResult[]`, where each result contains `team`, `pot`, and `venue`.

- [ ] Write tests that assert eight unique opponents, two per pot, one home and one away per pot, no Turkish opponent, and no more than two opponents per foreign association.
- [ ] Run `npm test -- --run` and confirm the tests fail before the engine exists.
- [ ] Add the official team data and a constraint-aware randomized draw implementation.
- [ ] Run `npm test -- --run` and confirm all engine tests pass.

### Task 2: Mobile-first draw experience

**Files:**
- Create: `src/main.jsx`, `src/App.jsx`, `src/components/DrawBoard.jsx`, `src/styles.css`

**Interfaces:**
- Consumes: `drawOpponents(teamId)`.
- Produces: a three-state flow for Galatasaray, Fenerbahçe, and combined completion.

- [ ] Build the semantic page shell, team stage, draw button, result grid, progress indicator, and restart action.
- [ ] Add sequential reveal state while keeping all result content accessible.
- [ ] Implement the navy, champagne, Galatasaray, and Fenerbahçe token system with a responsive result board.
- [ ] Add focus-visible states, live status text, and reduced-motion handling.

### Task 3: Verification and deployment readiness

**Files:**
- Create: `vercel.json`, `README.md`

**Interfaces:**
- Consumes: the completed static application.
- Produces: a Vercel-ready build with verified behavior and layout.

- [ ] Run `npm test -- --run` and confirm all logic tests pass.
- [ ] Run `npm run build` and confirm the production bundle succeeds.
- [ ] Inspect the app at mobile and desktop sizes; fix overflow, hierarchy, focus, and motion issues.
- [ ] Document local start and Vercel import steps without performing deployment.
