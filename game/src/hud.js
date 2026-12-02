// The interface: the season calendar along the top, the seed pouch and
// the harvest basket on the right, the tools along the bottom, and the
// screens for the title, the night's summary and the season's close.
// The beds stay the hero; everything here frames them and stays tidy.

import {
  CROPS, CROP_IDS, DAY_SECONDS, PANEL, SEASONS, TARGET_COINS, TOOLS,
  TOOLBAR, dayInSeason, seasonOf,
} from './config.js';
import { basketCount, basketValue } from './garden.js';

// ---- Clickable layout, shared with the main loop ----

export function toolButtonRect(i) {
  return { x: 24 + i * 162, y: TOOLBAR.y + 16, w: 150, h: 52 };
}
export function endDayRect() {
  return { x: 1050, y: TOOLBAR.y + 16, w: 200, h: 52 };
}
export function seedRowRect(i) {
  return { x: PANEL.x + 8, y: 118 + i * 40, w: 510, h: 38 };
}
export function buyButtonRect(i) {
  return { x: 1148, y: 124 + i * 40, w: 94, h: 26 };
}
export function sellButtonRect() {
  return { x: 1128, y: 404, w: 114, h: 36 };
}
export function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// ---- Small drawing helpers ----

function box(ctx, x, y, w, h, fill, radius = 10) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function coin(ctx, x, y, r = 8) {
  ctx.fillStyle = '#f6c945';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c49a25';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

const WEATHER_LABEL = { sun: 'Sunny', cloud: 'Cloudy', rain: 'Rain' };

// ---- The top bar: title, day, the season calendar, the purse ----

export function drawTopBar(ctx, state) {
  const garden = state.garden;
  box(ctx, 0, 0, 1280, 58, '#1d4023', 0);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('KEBUN TERALIS', 22, 30);
  ctx.fillStyle = '#cfe8c8';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(`Day ${garden.day} of 24 · ${seasonOf(garden.day).name}`, 22, 50);

  // The season calendar: three blocks of eight day-pips, today lit.
  const calX = 356;
  SEASONS.forEach((season, si) => {
    const x = calX + si * 178;
    const isCurrent = seasonOf(garden.day).id === season.id;
    box(ctx, x, 8, 168, 42, isCurrent ? '#2e6b34' : 'rgba(255,255,255,0.10)', 8);
    ctx.fillStyle = isCurrent ? '#ffe9a8' : '#b9d3ae';
    ctx.font = '700 11.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(season.short, x + 84, 23);
    for (let d = 0; d < 8; d++) {
      const dayNum = si * 8 + d + 1;
      const px = x + 16 + d * 17.5;
      ctx.beginPath();
      ctx.arc(px, 38, 5, 0, Math.PI * 2);
      if (dayNum < garden.day) ctx.fillStyle = '#8fce62';
      else if (dayNum === garden.day) ctx.fillStyle = '#ffe066';
      else ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fill();
    }
  });

  // Weather today, then the purse with its target.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cfe8c8';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(`Sky: ${WEATHER_LABEL[garden.weather]}`, 916, 36);
  coin(ctx, 1086, 22, 9);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(`${garden.coins}`, 1102, 29);
  ctx.fillStyle = '#b9d3ae';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText(`/ ${TARGET_COINS} target`, 1102, 47);
  box(ctx, 1178, 14, 84, 10, 'rgba(255,255,255,0.18)', 5);
  box(ctx, 1178, 14, Math.min(84, (garden.coins / TARGET_COINS) * 84), 10, '#f6c945', 5);
}

// ---- The right panel: seed pouch, harvest basket, almanac ----

export function drawPanels(ctx, state) {
  const garden = state.garden;
  // Seed pouch.
  box(ctx, PANEL.x, 88, PANEL.w, 228, '#f7efdc', 10);
  ctx.fillStyle = '#2c3a22';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEED POUCH — click a row to choose, BUY to stock up', PANEL.x + 14, 108);
  CROP_IDS.forEach((id, i) => {
    const crop = CROPS[id];
    const row = seedRowRect(i);
    const selected = state.selectedCrop === id;
    box(ctx, row.x, row.y, row.w, row.h, selected ? '#ffe9a8' : 'rgba(44,58,34,0.07)', 7);
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(row.x + 17, row.y + 19, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(row.x + 17, row.y + 19, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c3a22';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(`${crop.name}  ×${garden.seeds[id]}`, row.x + 34, row.y + 17);
    ctx.fillStyle = '#68755a';
    ctx.font = '600 11.5px system-ui, sans-serif';
    const bonus = seasonOf(garden.day).bonusCrop === id ? ' · SEASON BONUS' : '';
    ctx.fillText(`${crop.blurb}${bonus}`, row.x + 34, row.y + 32);
    ctx.fillStyle = '#2c3a22';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`sells ${garden.prices[id]}`, 1138, row.y + 24);
    ctx.textAlign = 'left';
    const buy = buyButtonRect(i);
    box(ctx, buy.x, buy.y, buy.w, buy.h, garden.coins >= crop.seedCost ? '#2e6b34' : '#9aa48e', 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`BUY ${crop.seedCost}`, buy.x + buy.w / 2, buy.y + 17);
    ctx.textAlign = 'left';
  });

  // Harvest basket.
  box(ctx, PANEL.x, 328, PANEL.w, 124, '#f7efdc', 10);
  ctx.fillStyle = '#2c3a22';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText(`HARVEST BASKET — ${basketCount(garden)} in the basket`, PANEL.x + 14, 350);
  ctx.font = '600 12.5px system-ui, sans-serif';
  const parts = CROP_IDS.filter((id) => garden.basket[id] > 0)
    .map((id) => `${CROPS[id].name} ×${garden.basket[id]} (${garden.basket[id] * garden.prices[id]})`);
  ctx.fillStyle = parts.length ? '#2c3a22' : '#68755a';
  ctx.fillText(parts.length ? parts.join('   ·   ') : 'Empty — ripe crops land here when you harvest them.', PANEL.x + 14, 376);
  ctx.fillStyle = '#2c3a22';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`Basket value today: ${basketValue(garden)} coins`, PANEL.x + 14, 426);
  const sell = sellButtonRect();
  box(ctx, sell.x, sell.y, sell.w, sell.h, basketValue(garden) > 0 ? '#c47b24' : '#9aa48e', 7);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL ALL (J)', sell.x + sell.w / 2, sell.y + 23);
  ctx.textAlign = 'left';

  // Almanac.
  box(ctx, PANEL.x, 464, PANEL.w, 80, 'rgba(29, 64, 35, 0.92)', 10);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText('ALMANAC', PANEL.x + 14, 486);
  ctx.fillStyle = '#e6f2df';
  ctx.font = '600 13.5px system-ui, sans-serif';
  ctx.fillText(`Tomorrow's sky: ${WEATHER_LABEL[garden.tomorrow]} · ${seasonOf(garden.day).note}`, PANEL.x + 14, 508);
  ctx.fillStyle = '#b9d3ae';
  ctx.font = '600 12.5px system-ui, sans-serif';
  ctx.fillText('Wet soil grows, dry soil waits. Weeds halve growth. Watch for caterpillars.', PANEL.x + 14, 530);
}

// ---- The bottom toolbar: tools, the word of the garden, daylight ----

export function drawToolbar(ctx, state) {
  box(ctx, 0, TOOLBAR.y, 1280, 720 - TOOLBAR.y, 'rgba(20, 42, 24, 0.94)', 0);
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const active = state.tool === tool.id;
    box(ctx, r.x, r.y, r.w, r.h, active ? '#f6c945' : 'rgba(255,255,255,0.12)', 9);
    ctx.fillStyle = active ? '#2c3a22' : '#e6f2df';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.name, r.x + r.w / 2, r.y + 24);
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = active ? '#68755a' : '#9db894';
    ctx.fillText(`key ${tool.key}`, r.x + r.w / 2, r.y + 42);
  });
  ctx.textAlign = 'left';
  // Daylight: a sun travelling its track.
  ctx.fillStyle = '#b9d3ae';
  ctx.font = '600 12.5px system-ui, sans-serif';
  ctx.fillText('DAYLIGHT', 716, TOOLBAR.y + 30);
  box(ctx, 716, TOOLBAR.y + 40, 300, 8, 'rgba(255,255,255,0.16)', 4);
  const frac = Math.min(1, state.dayT / DAY_SECONDS);
  box(ctx, 716, TOOLBAR.y + 40, 300 * frac, 8, '#ffd76a', 4);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(716 + 300 * frac, TOOLBAR.y + 44, 7, 0, Math.PI * 2);
  ctx.fill();
  const end = endDayRect();
  box(ctx, end.x, end.y, end.w, end.h, '#2e6b34', 9);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END DAY ⏎', end.x + end.w / 2, end.y + 32);
  ctx.textAlign = 'left';
  // The garden's word: the latest message, and the controls under it.
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 16.5px system-ui, sans-serif';
  ctx.fillText(state.message || '', 24, TOOLBAR.y + 106);
  ctx.fillStyle = '#9db894';
  ctx.font = '600 12.5px system-ui, sans-serif';
  ctx.fillText('WASD/arrows walk · Space uses the tool · B buys the chosen seed · J sells the basket · M music', 24, TOOLBAR.y + 132);
  ctx.fillText(`Day ${state.garden.day} · ${dayInSeason(state.garden.day)} of the ${seasonOf(state.garden.day).name}`, 716, TOOLBAR.y + 106);
}

// ---- Full screens ----

function card(ctx, w, h) {
  const x = (1280 - w) / 2;
  const y = (720 - h) / 2 - 20;
  ctx.fillStyle = 'rgba(16, 32, 18, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  box(ctx, x, y, w, h, '#f7efdc', 14);
  return { x, y, w, h };
}

export function drawTitle(ctx, state) {
  const { x, y, w } = card(ctx, 640, 430);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2e6b34';
  ctx.font = '900 52px system-ui, sans-serif';
  ctx.fillText('KEBUN TERALIS', x + w / 2, y + 74);
  ctx.fillStyle = '#68755a';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText('a tiny tropical trellis garden', x + w / 2, y + 104);
  ctx.fillStyle = '#2c3a22';
  ctx.font = '600 16px system-ui, sans-serif';
  const lines = [
    `Tend 24 beds through three seasons — 24 days in all.`,
    `Plant, water and harvest your way to ${TARGET_COINS} coins`,
    'before the dry season ends.',
    '',
    'Spinach pays in two days; a pumpkin takes a week of watering.',
    'Soil moisture carries overnight — the rains fill it for free,',
    'the dry season drinks it. Each season crowns one crop at market.',
    'Pull the weeds, flick the caterpillars, sell while prices smile.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 148 + i * 24));
  ctx.fillStyle = '#c47b24';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText('Click or press Enter to take up the watering can', x + w / 2, y + 392);
  ctx.textAlign = 'left';
  void state;
}

export function drawNightSummary(ctx, state) {
  const r = state.garden.lastNight;
  if (!r) return;
  const { x, y, w } = card(ctx, 560, 360);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2e6b34';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(`Night falls on Day ${r.day}`, x + w / 2, y + 52);
  ctx.fillStyle = '#2c3a22';
  ctx.font = '600 16.5px system-ui, sans-serif';
  const lines = [
    `Earned today: ${r.earned} coins · Harvested: ${r.harvested} · Ripened: ${r.ripened}`,
    r.eaten ? `${r.eaten} crop${r.eaten > 1 ? 's' : ''} eaten by caterpillars in the night.` : 'No crop was lost in the night.',
    r.newWeeds || r.newPests
      ? `Trouble crept in: ${r.newWeeds} weed${r.newWeeds === 1 ? '' : 's'}, ${r.newPests} caterpillar${r.newPests === 1 ? '' : 's'}.`
      : 'The beds slept clean and quiet.',
    r.rainTonight ? 'Rain in the night — the soil drinks deep.' : 'A dry night — the soil gives up its moisture.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 108 + i * 30));
  if (r.nextSeason) {
    ctx.fillStyle = '#c47b24';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(`Tomorrow opens the ${r.nextSeason}.`, x + w / 2, y + 246);
  }
  ctx.fillStyle = '#68755a';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('Click or press Enter to wake', x + w / 2, y + 322);
  ctx.textAlign = 'left';
}

export function drawSeasonOver(ctx, state) {
  const garden = state.garden;
  const won = garden.coins >= TARGET_COINS;
  const { x, y, w } = card(ctx, 600, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#c47b24' : '#2e6b34';
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.fillText(won ? 'PANEN RAYA — GREAT HARVEST!' : 'THE SEASON CLOSES', x + w / 2, y + 58);
  ctx.fillStyle = '#2c3a22';
  ctx.font = '600 16.5px system-ui, sans-serif';
  const best = CROP_IDS.reduce((a, b) => (garden.harvestedBy[a] >= garden.harvestedBy[b] ? a : b));
  const lines = [
    won ? `You reached the ${TARGET_COINS}-coin target with ${garden.coins} coins.` : `You finish with ${garden.coins} of the ${TARGET_COINS} coins you chased.`,
    `Earned across the season: ${garden.earnedTotal} coins`,
    `Crops harvested: ${garden.harvestedTotal} · Most picked: ${CROPS[best].name} ×${garden.harvestedBy[best]}`,
    `Lost to caterpillars: ${garden.lostToPests}`,
    '',
    'Every bed rests now, waiting for the rains to come again.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 116 + i * 28));
  ctx.fillStyle = '#c47b24';
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.fillText('Click or press Enter to garden again', x + w / 2, y + 356);
  ctx.textAlign = 'left';
}
