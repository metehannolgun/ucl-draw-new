import { useMemo, useState } from 'react';
import { MATCHES } from '../data/matches.js';
import { featuredTeams } from '../data/teams.js';
import { getTeamTotals, isCompleteBallot } from '../lib/predictions.js';

const labels = { 0: 'Mağlubiyet', 1: 'Beraberlik', 3: 'Galibiyet' };
export default function PredictionBallot({ roomId, userId, submitted, predictions, busy, onSubmit }) {
  const storageKey = `ucl-predictions:${roomId}:${userId}`;
  const ownRows = predictions.filter((x) => x.userId === userId);
  const [draft, setDraft] = useState(() => submitted ? Object.fromEntries(ownRows.map((x) => [x.matchId, x.predictedPoints])) : JSON.parse(localStorage.getItem(storageKey) || '{}'));
  const [teamId, setTeamId] = useState('galatasaray');
  const [review, setReview] = useState(false);
  const totals = useMemo(() => getTeamTotals(Object.entries(draft).map(([matchId, predictedPoints]) => ({ matchId, predictedPoints }))), [draft]);
  function choose(id, points) { if (submitted) return; const next = { ...draft, [id]: points }; setDraft(next); localStorage.setItem(storageKey, JSON.stringify(next)); }
  const visible = MATCHES.filter((x) => x.teamId === teamId);
  return <section className="panel ballot"><div className="section-head"><div><span className="kicker">TAHMİN KUPONU</span><h2>{submitted ? 'Tahminlerin kilitlendi' : review ? 'Son kontrol' : `${Object.keys(draft).length}/16 tamamlandı`}</h2></div><div className="totals"><b>{totals.galatasaray}</b><span>GS</span><b>{totals.fenerbahce}</b><span>EB</span></div></div>
    {!review && <div className="team-tabs">{['galatasaray','fenerbahce'].map((id) => <button key={id} className={teamId===id?'active':''} onClick={() => setTeamId(id)}><img src={featuredTeams[id].logo} alt=""/>{featuredTeams[id].name}</button>)}</div>}
    <div className="fixture-list">{(review ? MATCHES : visible).map((match) => <article className="fixture" key={match.id}><img src={match.opponentLogo} alt=""/><div className="fixture-name"><strong>{match.opponentName}</strong><span>{match.venue==='home'?'İç saha':'Deplasman'}</span></div><div className="points" aria-label={`${match.opponentName} puan tahmini`}>{[0,1,3].map((point) => <button key={point} disabled={submitted || review} className={draft[match.id]===point?'selected':''} onClick={() => choose(match.id, point)} aria-label={`${point} puan, ${labels[point]}`}>{point}</button>)}</div></article>)}</div>
    {!submitted && <div className="sticky-action">{review ? <><button className="ghost" onClick={() => setReview(false)}>Geri dön</button><button className="primary" disabled={busy} onClick={() => { if (window.confirm('Tahminler kesinleşecek ve değiştirilemeyecek. Onaylıyor musun?')) onSubmit(draft); }}>{busy?'Kaydediliyor…':'Kesinleştir'}</button></> : <button className="primary" disabled={!isCompleteBallot(draft)} onClick={() => setReview(true)}>Tahminleri incele →</button>}</div>}
  </section>;
}
