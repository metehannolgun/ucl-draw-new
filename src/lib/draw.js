import { featuredTeams, pots } from '../data/teams.js';

function shuffle(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function pairs(items, random) {
  const combinations = [];
  for (let first = 0; first < items.length; first += 1) {
    for (let second = first + 1; second < items.length; second += 1) {
      combinations.push([items[first], items[second]]);
    }
  }
  return shuffle(combinations, random);
}

export function drawOpponents(teamId, random = Math.random) {
  const subject = featuredTeams[teamId];
  if (!subject) throw new Error('Bilinmeyen takım');

  const countryCounts = {};
  const selected = [];

  function selectPot(potIndex) {
    if (potIndex === pots.length) return true;

    const candidates = pots[potIndex].filter((team) => team.country !== subject.country);
    for (const pair of pairs(candidates, random)) {
      const pairCountryCounts = pair.reduce((counts, team) => {
        counts[team.country] = (counts[team.country] ?? 0) + 1;
        return counts;
      }, {});
      const exceedsCountryLimit = Object.entries(pairCountryCounts).some(
        ([country, added]) => (countryCounts[country] ?? 0) + added > 2,
      );
      if (exceedsCountryLimit) continue;

      for (const team of pair) countryCounts[team.country] = (countryCounts[team.country] ?? 0) + 1;
      selected.push({ team: pair[0], pot: potIndex + 1, venue: random() < 0.5 ? 'home' : 'away' });
      selected.push({ team: pair[1], pot: potIndex + 1, venue: selected.at(-1).venue === 'home' ? 'away' : 'home' });

      if (selectPot(potIndex + 1)) return true;

      selected.splice(-2);
      for (const team of pair) countryCounts[team.country] -= 1;
    }
    return false;
  }

  if (!selectPot(0)) throw new Error('Geçerli kura üretilemedi');
  return selected;
}

export function validateDraw(teamId, draw) {
  const subject = featuredTeams[teamId];
  if (!subject || draw.length !== 8) return false;
  if (new Set(draw.map(({ team }) => team.id)).size !== 8) return false;

  const countryCounts = {};
  for (const item of draw) {
    if (item.team.country === subject.country) return false;
    countryCounts[item.team.country] = (countryCounts[item.team.country] ?? 0) + 1;
  }
  if (Object.values(countryCounts).some((count) => count > 2)) return false;

  return [1, 2, 3, 4].every((pot) => {
    const potDraw = draw.filter((item) => item.pot === pot);
    return potDraw.length === 2 && new Set(potDraw.map(({ venue }) => venue)).size === 2;
  });
}
