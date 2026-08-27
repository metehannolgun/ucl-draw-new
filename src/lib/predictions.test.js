import { describe, expect, test } from 'vitest';
import { MATCHES } from '../data/matches.js';
import { getTeamTotals, isCompleteBallot, rankMembers } from './predictions.js';

describe('prediction rules', () => {
  test('contains eight fixtures for each Turkish club', () => {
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

  test('totals clubs separately', () => {
    const rows = MATCHES.map((match) => ({ matchId: match.id, predictedPoints: match.teamId === 'galatasaray' ? 3 : 1 }));
    expect(getTeamTotals(rows)).toEqual({ galatasaray: 24, fenerbahce: 8, overall: 32 });
  });

  test('ranks by correct count, distance, then submission time', () => {
    const ranked = rankMembers({
      members: [{ userId: 'late', displayName: 'Late' }, { userId: 'early', displayName: 'Early' }],
      submissions: [{ userId: 'late', submittedAt: '2026-08-27T10:01:00Z' }, { userId: 'early', submittedAt: '2026-08-27T10:00:00Z' }],
      predictions: [{ userId: 'late', matchId: 'gs-barcelona-home', predictedPoints: 1 }, { userId: 'early', matchId: 'gs-barcelona-home', predictedPoints: 1 }],
      results: [{ matchId: 'gs-barcelona-home', actualPoints: 1 }],
    });
    expect(ranked.map((row) => row.userId)).toEqual(['early', 'late']);
  });
});
