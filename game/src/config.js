// Kebun Teralis — the garden's fixed numbers: layout, crops, seasons,
// economy. Everything tunable lives here so the other files stay logic.

export const VIEW = { w: 1280, h: 720 };

// The bed grid: six columns by four rows of square plots on the terrace.
export const GRID = { cols: 6, rows: 4, plot: 100, gap: 14, x: 30, y: 92 };
export const PLOT_COUNT = GRID.cols * GRID.rows;

// The right-hand panel and the bottom toolbar share these edges.
export const PANEL = { x: 724, w: 526 };
export const TOOLBAR = { y: 552, h: 160 };

// One run of the game: three seasons of eight days each.
export const SEASON_DAYS = 8;
export const TOTAL_DAYS = 24;
export const DAY_SECONDS = 55;
export const TARGET_COINS = 600;
export const START_COINS = 40;

// Soil moisture lives on a 0..100 scale per plot. A crop drinks growth
// only while its roots are wet; the night takes its share by season.
export const MOISTURE = {
  waterGain: 52,        // one good soak with the watering can
  growThreshold: 25,    // below this a crop stops growing
  lushThreshold: 60,    // above this growth runs a little faster
  dryCrack: 18,         // below this the soil draws cracked and pale
  rainPerSecond: 0.55,  // a rainy day tops every plot up slowly
  nightLoss: { rainy: 9, turning: 22, dry: 38 },
};

// The five crops. growDays is the whole story of the game: spinach pays
// in two days and keeps the purse alive, a pumpkin takes a week of care
// and pays for the whole bed. waterNeed flavours how fast each drinks.
export const CROPS = {
  spinach: {
    name: 'Spinach', seedCost: 4, sellPrice: 11, growDays: 2,
    leaf: '#3f9e4d', leafDark: '#2c7038', fruit: '#7ed492',
    blurb: 'ready in 2 days — the purse keeper',
  },
  chili: {
    name: 'Chili', seedCost: 7, sellPrice: 23, growDays: 3,
    leaf: '#4aa84f', leafDark: '#35793b', fruit: '#e23b2e',
    blurb: 'ready in 3 days — small pods, quick coin',
  },
  tomato: {
    name: 'Tomato', seedCost: 9, sellPrice: 31, growDays: 4,
    leaf: '#57a047', leafDark: '#3c7031', fruit: '#ef4b38',
    blurb: 'ready in 4 days — climbs the trellis',
  },
  corn: {
    name: 'Corn', seedCost: 12, sellPrice: 44, growDays: 5,
    leaf: '#6db356', leafDark: '#4a7d38', fruit: '#f6c945',
    blurb: 'ready in 5 days — tall and thirsty',
  },
  pumpkin: {
    name: 'Pumpkin', seedCost: 18, sellPrice: 78, growDays: 7,
    leaf: '#4f9e57', leafDark: '#356e3a', fruit: '#f08a24',
    blurb: 'ready in 7 days — one fruit pays for a bed',
  },
};
export const CROP_IDS = Object.keys(CROPS);

// The three seasons. Each crowns one crop at the market (bonus ×1.5) and
// rolls its weather from its own table: the rains water for free, the
// dry season drinks the soil, the turning season sits between.
export const SEASONS = [
  {
    id: 'rainy', name: 'Rainy Season', short: 'RAINS',
    bonusCrop: 'spinach', rainChance: 0.55, cloudChance: 0.3,
    sky: '#5d8a4a', note: 'The rains water the beds for free.',
  },
  {
    id: 'turning', name: 'Turning Season', short: 'TURNING',
    bonusCrop: 'corn', rainChance: 0.25, cloudChance: 0.4,
    sky: '#79b657', note: 'Corn fetches half again at market.',
  },
  {
    id: 'dry', name: 'Dry Season', short: 'DRY',
    bonusCrop: 'pumpkin', rainChance: 0.04, cloudChance: 0.26,
    sky: '#93bd5e', note: 'Pumpkins crown the dry-season market.',
  },
];

export const SEASON_BONUS = 1.5;
export const PRICE_SWING = 0.16;   // daily market prices wander ±16%
export const WEED_CHANCE = 0.11;   // per plot, per night
export const PEST_CHANCE = 0.07;   // per grown crop, per night
export const PEST_DAYS = 2;        // nights a caterpillar takes to eat a crop

export const TOOLS = [
  { id: 'plant', name: 'Plant', key: '1' },
  { id: 'water', name: 'Watering Can', key: '2' },
  { id: 'harvest', name: 'Harvest', key: '3' },
  { id: 'clear', name: 'Clear', key: '4' },
];

export function plotRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.x + col * (GRID.plot + GRID.gap),
    y: GRID.y + row * (GRID.plot + GRID.gap),
    w: GRID.plot,
    h: GRID.plot,
  };
}

export function plotCenter(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_DAYS))];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}
