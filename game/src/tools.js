// The four tools and the market. A tool answers at once: click a bed and
// the planting, watering, harvesting or clearing happens in the same
// breath, with the gardener walking over to do it. Buying seeds and
// selling the basket live here too — they are the same economy.

import { CROPS, MOISTURE, plotCenter } from './config.js';
import { basketValue, isReady, stageOf } from './garden.js';
import { startAction } from './gardener.js';
import { sfx } from './audio.js';

export function applyTool(state, index) {
  const garden = state.garden;
  const plot = garden.plots[index];
  const center = plotCenter(index);
  state.gardener.tx = center.x + (index % 2 ? 34 : -34);
  state.gardener.ty = center.y + 44;
  if (state.tool === 'plant') plantHere(state, plot, center);
  else if (state.tool === 'water') waterHere(state, plot, center);
  else if (state.tool === 'harvest') harvestHere(state, plot, center);
  else clearHere(state, plot, center);
}

function plantHere(state, plot, center) {
  const garden = state.garden;
  if (plot.cropId) {
    state.say('That bed is already growing.');
    sfx.error();
    return;
  }
  if (plot.weed) {
    state.say('Clear the weeds first — tool 4.');
    sfx.error();
    return;
  }
  const id = state.selectedCrop;
  if (garden.seeds[id] <= 0) {
    state.say(`No ${CROPS[id].name} seeds left — buy more in the pouch (B).`);
    sfx.error();
    return;
  }
  garden.seeds[id] -= 1;
  plot.cropId = id;
  plot.growth = 0;
  plot.pest = 0;
  startAction(state.gardener, 'plant');
  state.particles.burst(center.x, center.y + 16, '#8a6844', 8, 90);
  state.particles.addText(center.x, center.y - 30, CROPS[id].name, '#dff5d8');
  sfx.plant();
}

function waterHere(state, plot, center) {
  plot.moisture = Math.min(100, plot.moisture + MOISTURE.waterGain);
  startAction(state.gardener, 'water');
  for (let i = 0; i < 7; i++) {
    state.particles.waterArc(center.x - 18 + i * 5, center.y - 6, 1);
  }
  sfx.water();
}

function harvestHere(state, plot, center) {
  const garden = state.garden;
  if (!plot.cropId) {
    state.say('Nothing to harvest in this bed.');
    sfx.error();
    return;
  }
  if (!isReady(plot)) {
    const crop = CROPS[plot.cropId];
    const left = Math.max(1, Math.ceil(crop.growDays - plot.growth));
    state.say(`${crop.name} is not ripe yet — about ${left} more day${left > 1 ? 's' : ''}.`);
    sfx.error();
    return;
  }
  const id = plot.cropId;
  garden.basket[id] += 1;
  garden.harvestedTotal += 1;
  garden.harvestedToday += 1;
  garden.harvestedBy[id] += 1;
  plot.cropId = null;
  plot.growth = 0;
  plot.pest = 0;
  plot.moisture = Math.max(0, plot.moisture - 6);
  startAction(state.gardener, 'harvest');
  state.particles.burst(center.x, center.y - 6, CROPS[id].fruit, 14, 150);
  state.particles.addText(center.x, center.y - 34, `+1 ${CROPS[id].name}`, '#ffe9a8', true);
  sfx.harvest();
}

function clearHere(state, plot, center) {
  if (plot.pest > 0) {
    plot.pest = 0;
    startAction(state.gardener, 'clear');
    state.particles.burst(center.x, center.y - 16, '#8bc34a', 10, 120);
    state.say('Caterpillar flicked off. The crop is safe.');
    sfx.clear();
    return;
  }
  if (plot.weed) {
    plot.weed = false;
    startAction(state.gardener, 'clear');
    state.particles.burst(center.x, center.y + 10, '#7a8b57', 10, 110);
    state.say('Weeds pulled. The bed breathes again.');
    sfx.clear();
    return;
  }
  state.say('Nothing to clear in this bed.');
  sfx.error();
}

export function buySeed(state, cropId) {
  const garden = state.garden;
  const cost = CROPS[cropId].seedCost;
  if (garden.coins < cost) {
    state.say(`Not enough coins for a ${CROPS[cropId].name} seed (${cost}).`);
    sfx.error();
    return;
  }
  garden.coins -= cost;
  garden.seeds[cropId] += 1;
  state.selectedCrop = cropId;
  sfx.coin();
}

export function sellAll(state) {
  const garden = state.garden;
  const value = basketValue(garden);
  if (value <= 0) {
    state.say('The basket is empty — harvest something first.');
    sfx.error();
    return;
  }
  garden.coins += value;
  garden.earnedTotal += value;
  garden.earnedToday += value;
  for (const id of Object.keys(garden.basket)) garden.basket[id] = 0;
  state.particles.addText(980, 420, `+${value} coins`, '#ffe066', true);
  state.say(`Sold the whole basket for ${value} coins.`);
  sfx.coin();
}

export { stageOf };
