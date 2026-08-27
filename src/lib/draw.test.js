import { describe, expect, test } from 'vitest';
import { drawOpponents, validateDraw } from './draw.js';

const turkishTeams = ['galatasaray', 'fenerbahce'];

describe.each(turkishTeams)('drawOpponents(%s)', (teamId) => {
  test('returns eight unique opponents with two from every pot', () => {
    const result = drawOpponents(teamId, () => 0.42);

    expect(result).toHaveLength(8);
    expect(new Set(result.map(({ team }) => team.id)).size).toBe(8);
    expect(result.filter(({ pot }) => pot === 1)).toHaveLength(2);
    expect(result.filter(({ pot }) => pot === 2)).toHaveLength(2);
    expect(result.filter(({ pot }) => pot === 3)).toHaveLength(2);
    expect(result.filter(({ pot }) => pot === 4)).toHaveLength(2);
  });

  test('assigns one home and one away opponent in every pot', () => {
    const result = drawOpponents(teamId, () => 0.73);

    for (const pot of [1, 2, 3, 4]) {
      const venues = result
        .filter((opponent) => opponent.pot === pot)
        .map(({ venue }) => venue)
        .sort();
      expect(venues).toEqual(['away', 'home']);
    }
  });

  test('never draws a Turkish opponent or more than two from one foreign country', () => {
    for (let index = 0; index < 200; index += 1) {
      let seed = index + 1;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const result = drawOpponents(teamId, random);
      const countries = result.reduce((counts, { team }) => {
        counts[team.country] = (counts[team.country] ?? 0) + 1;
        return counts;
      }, {});

      expect(result.some(({ team }) => team.country === 'TUR')).toBe(false);
      expect(Math.max(...Object.values(countries))).toBeLessThanOrEqual(2);
      expect(validateDraw(teamId, result)).toBe(true);
    }
  });
});

test('validateDraw rejects a structurally invalid result', () => {
  expect(validateDraw('galatasaray', [])).toBe(false);
});
