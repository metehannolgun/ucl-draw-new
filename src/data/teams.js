const vectorLogoIds = new Set(['aek', 'lens', 'viking', 'sabah', 'galatasaray']);

export const pots = [
  [
    ['paris', 'Paris', 'FRA'], ['bayern', 'Bayern München', 'GER'],
    ['real-madrid', 'Real Madrid', 'ESP'], ['liverpool', 'Liverpool', 'ENG'],
    ['inter', 'Inter', 'ITA'], ['man-city', 'Manchester City', 'ENG'],
    ['arsenal', 'Arsenal', 'ENG'], ['barcelona', 'Barcelona', 'ESP'],
    ['atleti', 'Atlético Madrid', 'ESP'],
  ],
  [
    ['dortmund', 'Borussia Dortmund', 'GER'], ['roma', 'Roma', 'ITA'],
    ['sporting', 'Sporting CP', 'POR'], ['aston-villa', 'Aston Villa', 'ENG'],
    ['porto', 'Porto', 'POR'], ['man-utd', 'Manchester United', 'ENG'],
    ['club-brugge', 'Club Brugge', 'BEL'], ['real-betis', 'Real Betis', 'ESP'],
    ['psv', 'PSV', 'NED'],
  ],
  [
    ['feyenoord', 'Feyenoord', 'NED'], ['lille', 'Lille', 'FRA'],
    ['bodo-glimt', 'Bodø/Glimt', 'NOR'], ['napoli', 'Napoli', 'ITA'],
    ['leipzig', 'Leipzig', 'GER'], ['villarreal', 'Villarreal', 'ESP'],
    ['fenerbahce', 'Eşşekbahçe', 'TUR'], ['shakhtar', 'Shakhtar Donetsk', 'UKR'],
    ['galatasaray', 'Galatasaray', 'TUR'],
  ],
  [
    ['slavia', 'Slavia Praha', 'CZE'], ['slovan', 'Slovan Bratislava', 'SVK'],
    ['stuttgart', 'Stuttgart', 'GER'], ['aek', 'AEK Athens', 'GRE'],
    ['lask', 'LASK', 'AUT'], ['como', 'Como', 'ITA'],
    ['lens', 'Lens', 'FRA'], ['viking', 'Viking', 'NOR'],
    ['sabah', 'Sabah', 'AZE'],
  ],
].map((pot, potIndex) => pot.map(([id, name, country]) => ({
  id,
  name,
  country,
  pot: potIndex + 1,
  logo: `/logos/${id}.${vectorLogoIds.has(id) ? 'svg' : 'png'}`,
})));

export const featuredTeams = {
  galatasaray: {
    id: 'galatasaray',
    name: 'Galatasaray',
    shortName: 'GS',
    country: 'TUR',
    pot: 3,
    theme: 'galatasaray',
    logo: '/logos/galatasaray.svg',
  },
  fenerbahce: {
    id: 'fenerbahce',
    name: 'Eşşekbahçe',
    shortName: 'EB',
    country: 'TUR',
    pot: 3,
    theme: 'fenerbahce',
    logo: '/logos/fenerbahce-3-stars.png',
  },
};

export const countryFlags = {
  AUT: '🇦🇹', AZE: '🇦🇿', BEL: '🇧🇪', CZE: '🇨🇿', ENG: '🏴', ESP: '🇪🇸',
  FRA: '🇫🇷', GER: '🇩🇪', GRE: '🇬🇷', ITA: '🇮🇹', NED: '🇳🇱', NOR: '🇳🇴',
  POR: '🇵🇹', SVK: '🇸🇰', TUR: '🇹🇷', UKR: '🇺🇦',
};
