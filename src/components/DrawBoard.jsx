import { countryFlags } from '../data/teams.js';

function TeamMark({ name }) {
  const mark = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('');
  return <span className="opponent-mark" aria-hidden="true">{mark}</span>;
}

function TeamLogo({ team }) {
  return (
    <span className="opponent-logo" aria-hidden="true">
      <TeamMark name={team.name} />
      <img src={team.logo} alt="" onError={(event) => event.currentTarget.remove()} />
    </span>
  );
}

export default function DrawBoard({ results, compact = false }) {
  if (!results?.length) return null;

  return (
    <section className={`draw-board ${compact ? 'draw-board--compact' : ''}`} aria-label="Kura sonuçları">
      <div className="board-head" aria-hidden="true">
        <span>TORBA</span><span>RAKİP</span><span>SAHA</span>
      </div>
      <div className="match-grid">
        {results.map(({ team, pot, venue }, index) => (
          <article className="match-card" key={team.id} style={{ '--reveal-index': index }}>
            <span className="pot-number">{pot}</span>
            <div className="opponent">
              <TeamLogo team={team} />
              <div>
                <strong>{team.name}</strong>
                <span>{countryFlags[team.country]} {team.country}</span>
              </div>
            </div>
            <span className={`venue venue--${venue}`}>
              {venue === 'home' ? 'İÇ SAHA' : 'DEPLASMAN'}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
