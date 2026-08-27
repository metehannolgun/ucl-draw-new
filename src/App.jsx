import { useEffect, useMemo, useState } from 'react';
import DrawBoard from './components/DrawBoard.jsx';
import { featuredTeams } from './data/teams.js';
import { drawOpponents } from './lib/draw.js';

const stages = ['galatasaray', 'fenerbahce'];

function TrophyIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3h8v3.5c0 3-1.7 5.3-4 5.3S8 9.5 8 6.5V3Zm0 2H4v1.5C4 9 5.5 10.5 8 11M16 5h4v1.5c0 2.5-1.5 4-4 4.5M12 12v4m-4 3h8m-6-3h4" />
    </svg>
  );
}

function Stepper({ stage }) {
  const activeIndex = stage === 'complete' ? 2 : stages.indexOf(stage);
  return (
    <div className="stepper" aria-label="Kura ilerlemesi">
      {['Galatasaray', 'Eşşekbahçe', 'Sonuç'].map((label, index) => (
        <div className={`step ${index <= activeIndex ? 'step--active' : ''}`} key={label}>
          <span>{index < activeIndex ? '✓' : index + 1}</span>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [stage, setStage] = useState('galatasaray');
  const [draws, setDraws] = useState({});
  const [isRevealing, setIsRevealing] = useState(false);
  const [summaryTeam, setSummaryTeam] = useState('galatasaray');
  const team = featuredTeams[stage] ?? featuredTeams[summaryTeam];
  const results = draws[stage];

  useEffect(() => () => window.clearTimeout(window.__drawTimer), []);

  const status = useMemo(() => {
    if (isRevealing) return `${team.name} rakipleri belirlendi.`;
    if (results) return `${team.name} kurası tamamlandı.`;
    return `${team.name} kura için hazır.`;
  }, [isRevealing, results, team.name]);

  function runDraw() {
    const nextDraw = drawOpponents(stage);
    setDraws((current) => ({ ...current, [stage]: nextDraw }));
    setIsRevealing(true);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.__drawTimer = window.setTimeout(() => setIsRevealing(false), reduceMotion ? 0 : 1900);
  }

  function continueFlow() {
    if (stage === 'galatasaray') setStage('fenerbahce');
    else {
      setStage('complete');
      setSummaryTeam('galatasaray');
    }
  }

  function restart() {
    setDraws({});
    setStage('galatasaray');
    setSummaryTeam('galatasaray');
    setIsRevealing(false);
  }

  return (
    <main className={`app theme--${team.theme}`}>
      <div className="stadium-light" aria-hidden="true" />
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Kura Gecesi ana sayfa">
          <span className="brand-icon"><TrophyIcon /></span>
          <span>KURA <b>GECESİ</b></span>
        </a>
        <span className="season">2026<span>/</span>27</span>
      </header>

      <div className="page" id="top">
        <section className="intro">
          <p className="eyebrow"><span /> ŞAMPİYONLAR LİGİ · LİG AŞAMASI</p>
          <h1>{stage === 'complete' ? <>Kura <em>tamamlandı.</em></> : <>Avrupa seni <em>bekliyor.</em></>}</h1>
          <p className="lede">
            {stage === 'complete'
              ? 'İki temsilcimizin sekiz rakibi belli oldu.'
              : 'Dört torba. Sekiz rakip. Tek dokunuşta kura heyecanı.'}
          </p>
        </section>

        <Stepper stage={stage} />

        {stage !== 'complete' ? (
          <section className="draw-shell">
            <div className="team-heading">
              <div className={`team-crest team-crest--${team.theme}`} aria-hidden="true">
                <img src={team.logo} alt="" />
              </div>
              <div>
                <span className="now-drawing">ŞİMDİ KURADA</span>
                <h2>{team.name}</h2>
                <p><span className="status-dot" /> 3. Torba · Türkiye</p>
              </div>
            </div>

            {!results ? (
              <div className="draw-action">
                <div className="ball" aria-hidden="true"><span>8</span><small>RAKİP</small></div>
                <button className="primary-button" onClick={runDraw}>
                  <span>Kurayı çek</span><span aria-hidden="true">→</span>
                </button>
                <p>UEFA 2026/27 kura kuralları uygulanır</p>
              </div>
            ) : (
              <>
                <DrawBoard results={results} />
                <button className="primary-button continue-button" onClick={continueFlow} disabled={isRevealing}>
                  <span>{stage === 'galatasaray' ? 'Eşşekbahçe kurasına geç' : 'Tüm sonuçları gör'}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </>
            )}
          </section>
        ) : (
          <section className="summary-shell">
            <div className="summary-tabs" role="tablist" aria-label="Takım sonuçları">
              {stages.map((teamId) => (
                <button
                  key={teamId}
                  role="tab"
                  aria-selected={summaryTeam === teamId}
                  onClick={() => setSummaryTeam(teamId)}
                >
                  <span className={`mini-crest mini-crest--${featuredTeams[teamId].theme}`}>
                    <img src={featuredTeams[teamId].logo} alt="" />
                  </span>
                  {featuredTeams[teamId].name}
                </button>
              ))}
            </div>
            <DrawBoard results={draws[summaryTeam]} compact />
            <button className="secondary-button" onClick={restart}>
              <span aria-hidden="true">↻</span> Yeniden çek
            </button>
          </section>
        )}

        <p className="sr-only" aria-live="polite">{status}</p>
        <footer>
          <span>BAĞIMSIZ KURA SİMÜLASYONU</span>
          <span>UEFA RESMÎ VERİLERİ · 26.08.2026</span>
        </footer>
      </div>
    </main>
  );
}
