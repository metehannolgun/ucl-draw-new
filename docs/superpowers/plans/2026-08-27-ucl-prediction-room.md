# UCL Prediction Room Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the draw simulator with a four-person Supabase-backed room where each member submits one immutable 16-match prediction ballot, then compares predictions and tracks accuracy against manually entered results.

**Architecture:** The Vite/React client silently creates a Supabase anonymous session and joins one unguessable room through transaction-safe RPCs. Draft predictions remain in local storage until one atomic submission locks all 16 values; Realtime synchronizes membership, submissions, predictions, and manual results. Pure client functions calculate team totals and the leaderboard while PostgreSQL/RLS enforces room isolation and immutability.

**Tech Stack:** React 19, Vite 8, Supabase JS, PostgreSQL migrations/RPC/RLS, Vitest, Vercel

**Spec:** `docs/superpowers/specs/2026-08-27-ucl-prediction-room-design.md`

## Global Constraints

- Exactly four anonymous members per private room; no visible login, password, PIN, or email.
- Exactly 16 predictions per member, each in `0`, `1`, or `3`.
- A ballot is written once, atomically, and can never be updated or deleted.
- Other members' prediction values stay hidden until the current member submits.
- Any room member may manually set or correct a match result after confirmation.
- Galatasaray uses the current five-star crest; Fenerbahçe uses the requested three-star crest and the UI label “Eşşekbahçe”.
- Mobile-first layout, keyboard focus, reduced motion, and explicit loading/error states are required.
- Never expose a Supabase service-role key to the client or commit environment secrets.

---

### Task 1: Fixed match data and scoring domain

**Files:**
- Create: `src/data/matches.js`
- Create: `src/lib/predictions.js`
- Create: `src/lib/predictions.test.js`
- Modify: `src/data/teams.js`

**Interfaces:**
- Produces: `MATCHES`, a frozen 16-item array with `{ id, teamId, opponentId, venue }`.
- Produces: `isCompleteBallot(draft)`, `getTeamTotals(predictions)`, and `rankMembers({ members, submissions, predictions, results })`.

- [ ] **Step 1: Write failing tests for the domain rules**

```js
import { describe, expect, test } from 'vitest';
import { MATCHES } from '../data/matches.js';
import { getTeamTotals, isCompleteBallot, rankMembers } from './predictions.js';

test('contains eight official fixtures for each Turkish club', () => {
  expect(MATCHES).toHaveLength(16);
  expect(MATCHES.filter((match) => match.teamId === 'galatasaray')).toHaveLength(8);
  expect(MATCHES.filter((match) => match.teamId === 'fenerbahce')).toHaveLength(8);
});

test('accepts only a complete 0/1/3 ballot', () => {
  const complete = Object.fromEntries(MATCHES.map((match) => [match.id, 1]));
  expect(isCompleteBallot(complete)).toBe(true);
  expect(isCompleteBallot({ ...complete, [MATCHES[0].id]: 2 })).toBe(false);
  expect(isCompleteBallot(Object.fromEntries(Object.entries(complete).slice(1)))).toBe(false);
});

test('totals the two clubs separately', () => {
  const predictions = MATCHES.map((match) => ({ matchId: match.id, predictedPoints: match.teamId === 'galatasaray' ? 3 : 1 }));
  expect(getTeamTotals(predictions)).toEqual({ galatasaray: 24, fenerbahce: 8, overall: 32 });
});

test('ranks by correct count, then distance, then submission time', () => {
  const ranked = rankMembers({
    members: [{ userId: 'a', displayName: 'A' }, { userId: 'b', displayName: 'B' }],
    submissions: [{ userId: 'a', submittedAt: '2026-08-27T10:00:00Z' }, { userId: 'b', submittedAt: '2026-08-27T10:01:00Z' }],
    predictions: [
      { userId: 'a', matchId: 'gs-barcelona-home', predictedPoints: 1 },
      { userId: 'b', matchId: 'gs-barcelona-home', predictedPoints: 1 },
    ],
    results: [{ matchId: 'gs-barcelona-home', actualPoints: 1 }],
  });
  expect(ranked.map((row) => row.userId)).toEqual(['a', 'b']);
});
```

- [ ] **Step 2: Run the domain tests and verify RED**

Run: `npm test -- --run src/lib/predictions.test.js`

Expected: FAIL because `matches.js` and `predictions.js` do not exist.

- [ ] **Step 3: Add the 16 official fixtures and pure scoring functions**

Use stable IDs such as `gs-barcelona-home` and `fb-liverpool-home`. Implement `isCompleteBallot` by comparing keys with all `MATCHES` IDs and values against `new Set([0, 1, 3])`. Implement ranking over resolved matches only, sorting by descending correct count, ascending absolute predicted-versus-actual total difference, then ascending `submittedAt`.

- [ ] **Step 4: Add the five-star Galatasaray crest reference**

Download the transparent current crest from `https://assets.footylogos.com/logos/galatasaray/galatasaray-logo-footylogos.svg` to `public/logos/galatasaray.svg`. Verify that the artwork contains five star shapes, add `galatasaray` to the vector-logo set, and point `featuredTeams.galatasaray.logo` to `/logos/galatasaray.svg`; keep the three-star Fenerbahçe file unchanged.

- [ ] **Step 5: Run the domain tests and verify GREEN**

Run: `npm test -- --run src/lib/predictions.test.js`

Expected: 4 tests pass with zero failures.

- [ ] **Step 6: Commit the domain layer**

```bash
git add src/data/matches.js src/data/teams.js src/lib/predictions.js src/lib/predictions.test.js public/logos/galatasaray.svg
git commit -m "feat: add official fixtures and prediction scoring"
```

### Task 2: Supabase schema, RPCs, and access control

**Files:**
- Create: `supabase/migrations/202608270001_prediction_room.sql`
- Create: `supabase/tests/prediction_room.sql`
- Create: `.env.example`
- Modify: `.gitignore`

**Interfaces:**
- Produces RPC: `join_room(p_join_code text, p_display_name text) -> room_members`.
- Produces RPC: `submit_predictions(p_room_id uuid, p_predictions jsonb) -> prediction_submissions`.
- Produces RPC: `set_match_result(p_room_id uuid, p_match_id text, p_actual_points smallint) -> match_results`.
- Produces read access to `room_members`, `prediction_submissions`, `predictions`, `matches`, and `match_results` under RLS.

- [ ] **Step 1: Write database assertions that fail before the migration**

Create a transaction-based SQL test that asserts all six tables exist, `predicted_points` rejects `2`, a fifth room member is rejected, a second submission from one user is rejected, and a user cannot select data from a room they did not join. Use `raise exception` when an expected failure does not occur and roll back the transaction at the end.

- [ ] **Step 2: Run the SQL test and verify RED**

Run: `supabase db reset && psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/prediction_room.sql`

Expected: FAIL because the migration objects do not exist.

- [ ] **Step 3: Create tables, constraints, fixture seed rows, and indexes**

Create the six tables from the approved spec. Add a unique index on `(room_id, lower(display_name))`, an index on `predictions(room_id, user_id)`, and an index on `match_results(room_id)`. Seed the exact 16 IDs exported by `MATCHES`.

- [ ] **Step 4: Implement transaction-safe RPCs**

`join_room` must lock the room row, reject blank names, return an existing membership for the same `auth.uid()`, reject duplicate case-insensitive names, and reject membership count `>= 4`. `submit_predictions` must validate membership, no prior submission, an array of exactly 16 unique known match IDs, and only integer `0/1/3` values before inserting all rows and the submission in one transaction. `set_match_result` must validate membership, match ID, and points before upsert.

- [ ] **Step 5: Enable RLS and Realtime**

Allow members to read rows from their own room. Allow a user to see their own predictions before submission; allow all room predictions only when the requesting user has a `prediction_submissions` row. Revoke direct insert/update/delete on `predictions` and direct mutation on `prediction_submissions`. Add the four live tables to `supabase_realtime` publication.

- [ ] **Step 6: Add safe environment documentation**

`.env.example` contains only:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
VITE_ROOM_CODE=YOUR_UNGUESSABLE_ROOM_CODE
```

Add `.env` and `.env.local` to `.gitignore`.

- [ ] **Step 7: Run database tests and verify GREEN**

Run: `supabase db reset && psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/prediction_room.sql`

Expected: all assertions complete and the transaction rolls back without errors.

- [ ] **Step 8: Commit the backend contract**

```bash
git add supabase .env.example .gitignore
git commit -m "feat: add secure prediction room schema"
```

### Task 3: Supabase client and room session

**Files:**
- Create: `src/lib/supabase.js`
- Create: `src/hooks/useRoom.js`
- Create: `src/components/JoinRoom.jsx`
- Create: `src/components/RoomStatus.jsx`
- Create: `src/hooks/useRoom.test.jsx`
- Modify: `package.json`, `src/App.jsx`

**Interfaces:**
- Consumes: `join_room`, room tables, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_ROOM_CODE`.
- Produces: `useRoom()` with `{ authUser, member, members, loading, error, joinRoom, refreshRoom }`.

- [ ] **Step 1: Install the Supabase client and React test environment**

Run: `npm install @supabase/supabase-js && npm install -D @testing-library/react jsdom`

- [ ] **Step 2: Write a failing room-session test**

Render `useRoom` with an injected fake client that returns an anonymous user, then assert `joinRoom('Metehan')` calls `join_room` with `VITE_ROOM_CODE` and updates the current member. Add cases for `ROOM_FULL`, duplicate name, and missing environment variables.

- [ ] **Step 3: Run the hook test and verify RED**

Run: `npm test -- --run src/hooks/useRoom.test.jsx`

Expected: FAIL because `useRoom` does not exist.

- [ ] **Step 4: Implement the client and room hook**

Create one Supabase client with `persistSession: true`. On startup call `auth.getSession()` and `signInAnonymously()` only when no session exists. Join via RPC, load the room's members, subscribe to `room_members`, and clean up the channel on unmount.

- [ ] **Step 5: Build join and room-status components**

The join form validates a trimmed 2–24 character name, disables during submission, maps known RPC errors to Turkish copy, and shows `n/4 kişi` occupancy. `RoomStatus` shows member names and submitted/waiting state without exposing prediction values.

- [ ] **Step 6: Run hook tests and verify GREEN**

Run: `npm test -- --run src/hooks/useRoom.test.jsx`

Expected: all room-session tests pass.

- [ ] **Step 7: Commit the room session**

```bash
git add package.json package-lock.json src/lib/supabase.js src/hooks/useRoom.js src/hooks/useRoom.test.jsx src/components/JoinRoom.jsx src/components/RoomStatus.jsx src/App.jsx
git commit -m "feat: add anonymous prediction room session"
```

### Task 4: One-time prediction ballot

**Files:**
- Create: `src/hooks/usePredictions.js`
- Create: `src/components/TeamTabs.jsx`
- Create: `src/components/PredictionCard.jsx`
- Create: `src/components/PredictionBallot.jsx`
- Create: `src/components/SubmissionReview.jsx`
- Create: `src/components/PredictionBallot.test.jsx`
- Modify: `src/App.jsx`, `src/styles.css`

**Interfaces:**
- Consumes: `MATCHES`, `isCompleteBallot`, `submit_predictions`, and the current room member.
- Produces: `usePredictions(roomId, userId)` with `{ draft, setPrediction, totals, submitted, submitting, submit, error }`.

- [ ] **Step 1: Write the failing ballot behavior test**

Render the ballot with 16 fixtures, select values, and assert the review button stays disabled until all 16 have a `0/1/3` choice. Assert review displays team totals, confirmation invokes `submit_predictions` once with all 16 rows, successful submission removes the local draft, and a submitted ballot renders no editable controls.

- [ ] **Step 2: Run the ballot test and verify RED**

Run: `npm test -- --run src/components/PredictionBallot.test.jsx`

Expected: FAIL because ballot components do not exist.

- [ ] **Step 3: Implement local draft persistence and atomic submission**

Use the local-storage key `ucl-predictions:<roomId>:<userId>`. Write the draft after each selection, remove it only after the RPC confirms submission, and on ambiguous network failure call `prediction_submissions` once before offering retry.

- [ ] **Step 4: Build the mobile-first prediction screens**

Render team tabs, eight logo-backed match cards per tab, segmented `0 / 1 / 3` controls with explicit labels `Mağlubiyet / Beraberlik / Galibiyet`, completion `n/16`, sticky total bar, and a review screen. The final confirmation states that predictions cannot be changed.

- [ ] **Step 5: Implement locked state**

After submission, render the member's 16 values read-only and move the primary action to group comparison. Do not expose an edit, reset, update, or delete path.

- [ ] **Step 6: Run ballot tests and verify GREEN**

Run: `npm test -- --run src/components/PredictionBallot.test.jsx`

Expected: all ballot behavior tests pass.

- [ ] **Step 7: Commit the ballot flow**

```bash
git add src/hooks/usePredictions.js src/components/TeamTabs.jsx src/components/PredictionCard.jsx src/components/PredictionBallot.jsx src/components/SubmissionReview.jsx src/components/PredictionBallot.test.jsx src/App.jsx src/styles.css
git commit -m "feat: add immutable sixteen-match ballot"
```

### Task 5: Group comparison, manual results, and leaderboard

**Files:**
- Create: `src/hooks/useGroupData.js`
- Create: `src/components/GroupComparison.jsx`
- Create: `src/components/ResultsEditor.jsx`
- Create: `src/components/Leaderboard.jsx`
- Create: `src/components/GroupDashboard.test.jsx`
- Modify: `src/App.jsx`, `src/styles.css`

**Interfaces:**
- Consumes: submitted room data, `set_match_result`, `rankMembers`, and Realtime events.
- Produces: a live dashboard that remains privacy-locked before the current member submits.

- [ ] **Step 1: Write failing dashboard tests**

Assert an unsubmitted member sees names and waiting states but no other prediction values. Assert a submitted member sees all submitted values. Assert setting a result requires confirmation, calls `set_match_result`, and updates the leaderboard. Assert ranking order matches correct count, distance, and submission time.

- [ ] **Step 2: Run dashboard tests and verify RED**

Run: `npm test -- --run src/components/GroupDashboard.test.jsx`

Expected: FAIL because dashboard components do not exist.

- [ ] **Step 3: Implement live group data**

Fetch members, submissions, allowed prediction rows, and results in one refresh. Subscribe to all four Realtime tables with room filters; debounce a full refresh after events. Expose `realtimeConnected` and fall back to a 30-second refresh only while disconnected.

- [ ] **Step 4: Build comparison and privacy states**

Use member cards on narrow screens and a match/member grid from 900px. Show `Tahmin bekleniyor` for missing submissions. Before the current member submits, replace all other values and totals with a lock message.

- [ ] **Step 5: Build manual results and leaderboard**

For each match, offer `0 / 1 / 3` actual-points controls and require a confirmation dialog describing the old and new value. Show resolved match count, correct counts, distance, rank, and tie-break explanation.

- [ ] **Step 6: Run dashboard tests and verify GREEN**

Run: `npm test -- --run src/components/GroupDashboard.test.jsx`

Expected: all privacy, results, and ranking tests pass.

- [ ] **Step 7: Commit the live dashboard**

```bash
git add src/hooks/useGroupData.js src/components/GroupComparison.jsx src/components/ResultsEditor.jsx src/components/Leaderboard.jsx src/components/GroupDashboard.test.jsx src/App.jsx src/styles.css
git commit -m "feat: add live group results and leaderboard"
```

### Task 6: Production configuration and release verification

**Files:**
- Modify: `README.md`, `vercel.json`
- Create: `docs/setup-supabase.md`

**Interfaces:**
- Consumes: a Supabase project URL, anon key, generated room code, and the completed client.
- Produces: one seeded four-person room and a Vercel production URL suitable for WhatsApp sharing.

- [ ] **Step 1: Create and configure the Supabase project**

Apply `supabase/migrations/202608270001_prediction_room.sql`, enable Anonymous Sign-Ins and Realtime, then insert one room using a random UUID-derived code and title `UCL 2026/27 Tahmin Odası`. Do not place the room code or credentials in Git.

- [ ] **Step 2: Configure local and Vercel environment values**

Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_ROOM_CODE` locally and in Vercel Production/Preview. Confirm no service-role key is present.

- [ ] **Step 3: Run the complete verification suite**

Run:

```bash
npm test -- --run
npm run build
```

Expected: all tests pass, Vite production build exits `0`, and no secret appears in `git grep -n 'service_role\|SUPABASE_SERVICE'`.

- [ ] **Step 4: Run the four-browser acceptance flow**

Open four isolated browser sessions, join with four names, verify a fifth is rejected, complete and submit all four ballots, verify pre-submit privacy and post-submit comparison, enter one real result, and confirm all four leaderboards update. Reload each browser and confirm identity/submission persists.

- [ ] **Step 5: Update setup and usage documentation**

Document Supabase migration, anonymous auth, room seed, Vercel environment variables, result editing, locked predictions, and the exact WhatsApp link format. Do not document or print secret values.

- [ ] **Step 6: Commit and deploy**

```bash
git add README.md vercel.json docs/setup-supabase.md
git commit -m "docs: add prediction room deployment guide"
git push origin main
vercel --prod
```

- [ ] **Step 7: Verify the production URL**

Open the production URL, confirm the join screen, five-star Galatasaray crest, three-star Fenerbahçe crest, all 16 fixtures, successful anonymous join, and no console errors. Share the final room URL only after this check passes.
