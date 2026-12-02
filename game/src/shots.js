// Staged scenes for the entry screenshots, reached as ?shot=<name>&seed=1.
// Each arranges a real moment of the game — the same beds, the same HUD,
// the same gardener — and freezes it for the camera.

import { plotCenter } from './config.js';
import { rollPrices } from './garden.js';
import { sendTo, startAction } from './gardener.js';

function setPlot(garden, index, cropId, growth, moisture, extra = {}) {
  const plot = garden.plots[index];
  plot.cropId = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.weed = Boolean(extra.weed);
  plot.pest = extra.pest ?? 0;
}

// A garden in full swing: every stage of life on the beds at once.
function busyGarden(garden) {
  setPlot(garden, 0, 'pumpkin', 7, 62);
  setPlot(garden, 1, 'tomato', 4, 74);
  setPlot(garden, 2, 'corn', 4.1, 55);
  setPlot(garden, 3, 'chili', 3, 81);
  setPlot(garden, 4, 'spinach', 1.1, 47);
  setPlot(garden, 5, null, 0, 38, { weed: true });
  setPlot(garden, 6, 'tomato', 1.8, 66);
  setPlot(garden, 7, 'corn', 5, 71);
  setPlot(garden, 8, 'pumpkin', 5.4, 58);
  setPlot(garden, 9, 'spinach', 2, 84);
  setPlot(garden, 10, 'chili', 0.5, 43);
  setPlot(garden, 11, 'spinach', 0.05, 69);
  setPlot(garden, 12, 'chili', 2.3, 52, { pest: 1 });
  setPlot(garden, 13, 'tomato', 3.1, 63);
  setPlot(garden, 14, null, 0, 77);
  setPlot(garden, 15, 'corn', 2.2, 49);
  setPlot(garden, 16, 'pumpkin', 0.9, 88);
  setPlot(garden, 17, 'spinach', 1.6, 36);
  setPlot(garden, 18, 'tomato', 4, 79);
  setPlot(garden, 19, 'chili', 1.4, 60);
  setPlot(garden, 20, null, 0, 9);
  setPlot(garden, 21, 'corn', 0.7, 44);
  setPlot(garden, 22, 'pumpkin', 7, 68);
  setPlot(garden, 23, 'spinach', 0.05, 57);
}

const SCENES = {
  // The cover: a Turning-Season morning, the watering can in hand over
  // a thirsty bed, ripe pumpkins and tomatoes waiting, a caterpillar
  // on the chili, the calendar and both inventories on screen.
  play(state) {
    const garden = state.garden;
    garden.day = 11;
    garden.weather = 'sun';
    garden.tomorrow = 'cloud';
    garden.coins = 214;
    busyGarden(garden);
    rollPrices(garden);
    garden.seeds = { spinach: 2, chili: 1, tomato: 3, corn: 2, pumpkin: 1 };
    garden.basket = { spinach: 3, chili: 1, tomato: 2, corn: 0, pumpkin: 0 };
    state.tool = 'water';
    state.selectedCrop = 'tomato';
    state.dayT = 18;
    const spot = plotCenter(8);
    sendTo(state.gardener, spot.x - 40, spot.y + 46);
    state.gardener.x = state.gardener.tx;
    state.gardener.y = state.gardener.ty;
    state.gardener.face = 1;
    startAction(state.gardener, 'water');
    for (let i = 0; i < 6; i++) state.particles.waterArc(spot.x - 14 + i * 5, spot.y - 4, 1);
    state.message = 'The pumpkins are ripe — and a caterpillar has found the chili.';
  },

  title(state) {
    const garden = state.garden;
    garden.day = 6;
    garden.weather = 'sun';
    busyGarden(garden);
    rollPrices(garden);
    state.mode = 'title';
    const spot = plotCenter(14);
    sendTo(state.gardener, spot.x, spot.y + 60);
    state.gardener.x = state.gardener.tx;
    state.gardener.y = state.gardener.ty;
  },

  // The rains: a young, lush garden under a downpour, every bed drinking.
  rain(state) {
    const garden = state.garden;
    garden.day = 4;
    garden.weather = 'rain';
    garden.tomorrow = 'rain';
    garden.coins = 96;
    setPlot(garden, 0, 'spinach', 2, 92);
    setPlot(garden, 1, 'chili', 1.6, 88);
    setPlot(garden, 2, 'tomato', 2.4, 95);
    setPlot(garden, 3, 'spinach', 0.6, 90);
    setPlot(garden, 4, 'corn', 1.2, 85);
    setPlot(garden, 5, 'spinach', 2, 97);
    setPlot(garden, 6, 'chili', 3, 91);
    setPlot(garden, 7, 'tomato', 0.4, 86);
    setPlot(garden, 8, null, 0, 94);
    setPlot(garden, 9, 'pumpkin', 1.8, 89);
    setPlot(garden, 10, 'spinach', 1.2, 93);
    setPlot(garden, 11, 'corn', 3.4, 87);
    setPlot(garden, 12, 'tomato', 4, 96);
    setPlot(garden, 13, 'chili', 0.9, 90);
    setPlot(garden, 14, null, 0, 82, { weed: true });
    setPlot(garden, 15, 'spinach', 0.1, 95);
    rollPrices(garden);
    garden.basket = { spinach: 2, chili: 0, tomato: 1, corn: 0, pumpkin: 0 };
    state.tool = 'harvest';
    state.dayT = 26;
    const spot = plotCenter(12);
    sendTo(state.gardener, spot.x + 54, spot.y + 48);
    state.gardener.x = state.gardener.tx;
    state.gardener.y = state.gardener.ty;
    state.gardener.face = -1;
    for (let i = 0; i < 170; i++) {
      state.particles.rainDrop(10 + state.rng() * 700, 40 + state.rng() * 400);
    }
    state.particles.update(0.22);
    state.message = 'Rain! The beds drink for free today — plant something thirsty.';
  },

  // The season's close: the target met, the tally on the card.
  over(state) {
    const garden = state.garden;
    garden.day = 24;
    garden.weather = 'sun';
    busyGarden(garden);
    rollPrices(garden);
    garden.coins = 642;
    garden.earnedTotal = 918;
    garden.harvestedTotal = 47;
    garden.harvestedBy = { spinach: 18, chili: 11, tomato: 8, corn: 6, pumpkin: 4 };
    garden.lostToPests = 2;
    state.mode = 'over';
  },
};

export function applyShot(state, name) {
  const scene = SCENES[name] || SCENES.play;
  if (name !== 'title' && name !== 'over') state.mode = 'play';
  scene(state);
  state.particles.update(0.016);
}
