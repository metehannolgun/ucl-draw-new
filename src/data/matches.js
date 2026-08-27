const fixtures = [
  ['gs-barcelona-home', 'galatasaray', 'barcelona', 'Barcelona', 'home'],
  ['gs-aston-villa-home', 'galatasaray', 'aston-villa', 'Aston Villa', 'home'],
  ['gs-feyenoord-home', 'galatasaray', 'feyenoord', 'Feyenoord', 'home'],
  ['gs-stuttgart-home', 'galatasaray', 'stuttgart', 'Stuttgart', 'home'],
  ['gs-paris-away', 'galatasaray', 'paris', 'Paris', 'away'],
  ['gs-sporting-away', 'galatasaray', 'sporting', 'Sporting CP', 'away'],
  ['gs-lille-away', 'galatasaray', 'lille', 'Lille', 'away'],
  ['gs-aek-away', 'galatasaray', 'aek', 'AEK Athens', 'away'],
  ['fb-liverpool-home', 'fenerbahce', 'liverpool', 'Liverpool', 'home'],
  ['fb-roma-home', 'fenerbahce', 'roma', 'Roma', 'home'],
  ['fb-villarreal-home', 'fenerbahce', 'villarreal', 'Villarreal', 'home'],
  ['fb-slavia-home', 'fenerbahce', 'slavia', 'Slavia Praha', 'home'],
  ['fb-atleti-away', 'fenerbahce', 'atleti', 'Atlético Madrid', 'away'],
  ['fb-aston-villa-away', 'fenerbahce', 'aston-villa', 'Aston Villa', 'away'],
  ['fb-shakhtar-away', 'fenerbahce', 'shakhtar', 'Shakhtar Donetsk', 'away'],
  ['fb-lask-away', 'fenerbahce', 'lask', 'LASK', 'away'],
];

export const MATCHES = Object.freeze(fixtures.map(([id, teamId, opponentId, opponentName, venue]) => Object.freeze({
  id, teamId, opponentId, opponentName, venue,
  opponentLogo: `/logos/${opponentId}.${['aek'].includes(opponentId) ? 'svg' : 'png'}`,
})));
