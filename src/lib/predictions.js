import { MATCHES } from '../data/matches.js';

const validPoints = new Set([0, 1, 3]);
const matchById = new Map(MATCHES.map((match) => [match.id, match]));

export function isCompleteBallot(draft) {
  return Object.keys(draft ?? {}).length === MATCHES.length
    && MATCHES.every(({ id }) => validPoints.has(draft[id]));
}

export function getTeamTotals(predictions) {
  const totals = { galatasaray: 0, fenerbahce: 0, overall: 0 };
  for (const row of predictions) {
    const match = matchById.get(row.matchId);
    if (!match || !validPoints.has(row.predictedPoints)) continue;
    totals[match.teamId] += row.predictedPoints;
    totals.overall += row.predictedPoints;
  }
  return totals;
}

export function rankMembers({ members, submissions, predictions, results }) {
  const actual = new Map(results.map((row) => [row.matchId, row.actualPoints]));
  const submittedAt = new Map(submissions.map((row) => [row.userId, row.submittedAt]));
  return members.map((member) => {
    const rows = predictions.filter((row) => row.userId === member.userId && actual.has(row.matchId));
    const correct = rows.filter((row) => row.predictedPoints === actual.get(row.matchId)).length;
    const predictedTotal = rows.reduce((sum, row) => sum + row.predictedPoints, 0);
    const actualTotal = rows.reduce((sum, row) => sum + actual.get(row.matchId), 0);
    return { ...member, correct, distance: Math.abs(predictedTotal - actualTotal), submittedAt: submittedAt.get(member.userId) ?? null };
  }).sort((a, b) => b.correct - a.correct || a.distance - b.distance || String(a.submittedAt).localeCompare(String(b.submittedAt)));
}
