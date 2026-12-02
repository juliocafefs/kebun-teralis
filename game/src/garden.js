// The garden itself: plots, soil moisture, crops, weeds, caterpillars,
// weather and the turning of days and seasons. This file owns the rules
// of growth; drawing and tools live elsewhere and read what it keeps.

import {
  CROPS, CROP_IDS, MOISTURE, PEST_CHANCE, PEST_DAYS, PLOT_COUNT,
  PRICE_SWING, SEASON_BONUS, SEASON_DAYS, TOTAL_DAYS, WEED_CHANCE,
  dayInSeason, seasonOf,
} from './config.js';
import { randRange } from './random.js';

function emptyPlot() {
  return { cropId: null, growth: 0, moisture: 45, weed: false, pest: 0 };
}

export function createGarden(rng) {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  const garden = {
    rng,
    plots,
    day: 1,
    coins: 40,
    weather: 'sunny',
    tomorrow: 'sunny',
    seeds: { spinach: 3, chili: 2, tomato: 1, corn: 0, pumpkin: 0 },
    basket: { spinach: 0, chili: 0, tomato: 0, corn: 0, pumpkin: 0 },
    prices: {},
    earnedTotal: 0,
    earnedToday: 0,
    harvestedTotal: 0,
    harvestedToday: 0,
    harvestedBy: { spinach: 0, chili: 0, tomato: 0, corn: 0, pumpkin: 0 },
    readyToday: 0,
    lostToPests: 0,
    lastNight: null,
  };
  garden.tomorrow = rollWeather(garden, seasonOf(1));
  startDay(garden);
  return garden;
}

function rollWeather(garden, season) {
  const roll = garden.rng();
  if (roll < season.rainChance) return 'rain';
  if (roll < season.rainChance + season.cloudChance) return 'cloud';
  return 'sun';
}

// Today's market: every price wanders a little, and the season's crowned
// crop fetches half again its base price.
export function rollPrices(garden) {
  const season = seasonOf(garden.day);
  for (const id of CROP_IDS) {
    const swing = 1 + randRange(garden.rng, -PRICE_SWING, PRICE_SWING);
    const bonus = season.bonusCrop === id ? SEASON_BONUS : 1;
    garden.prices[id] = Math.max(1, Math.round(CROPS[id].sellPrice * swing * bonus));
  }
}

function startDay(garden) {
  garden.weather = garden.tomorrow;
  garden.tomorrow = rollWeather(garden, seasonOf(Math.min(TOTAL_DAYS, garden.day + 1)));
  garden.earnedToday = 0;
  garden.harvestedToday = 0;
  garden.readyToday = 0;
  rollPrices(garden);
}

// Growth stage of a planted crop: 0 seeds, 1 sprout, 2 young, 3 nearly
// there, 4 ready to harvest. -1 for an empty plot.
export function stageOf(plot) {
  if (!plot.cropId) return -1;
  const crop = CROPS[plot.cropId];
  if (plot.growth >= crop.growDays) return 4;
  return Math.min(3, Math.floor((plot.growth / crop.growDays) * 3.4));
}

export function isReady(plot) {
  return stageOf(plot) === 4;
}

// Growth during the day, in real time: a watered crop visibly swells.
// Wet roots grow, lush roots grow a touch faster, weeds steal half of
// it, and a dry plot simply waits.
export function growTick(garden, dtDays, dtSeconds) {
  const rain = garden.weather === 'rain';
  for (const plot of garden.plots) {
    if (rain) plot.moisture = Math.min(100, plot.moisture + MOISTURE.rainPerSecond * dtSeconds);
    if (!plot.cropId) continue;
    if (plot.moisture < MOISTURE.growThreshold) continue;
    let rate = plot.moisture >= MOISTURE.lushThreshold ? 1.15 : 0.85;
    if (plot.weed) rate *= 0.45;
    const crop = CROPS[plot.cropId];
    const before = plot.growth;
    plot.growth = Math.min(crop.growDays, plot.growth + rate * dtDays);
    if (before < crop.growDays && plot.growth >= crop.growDays) garden.readyToday += 1;
  }
}

// The night: moisture drains by season, weeds creep in, caterpillars
// settle on grown crops and eat one if they are left two nights, then
// the day turns. Returns a small report for the summary screen.
export function endDay(garden) {
  const season = seasonOf(garden.day);
  const report = {
    day: garden.day,
    seasonName: season.name,
    earned: garden.earnedToday,
    harvested: garden.harvestedToday,
    ripened: garden.readyToday,
    eaten: 0,
    newWeeds: 0,
    newPests: 0,
    rainTonight: garden.tomorrow === 'rain',
    nextSeason: null,
  };
  for (const plot of garden.plots) {
    plot.moisture = Math.max(0, plot.moisture - MOISTURE.nightLoss[season.id]);
    if (plot.pest > 0) {
      plot.pest -= 1;
      if (plot.pest === 0 && plot.cropId) {
        plot.cropId = null;
        plot.growth = 0;
        report.eaten += 1;
        garden.lostToPests += 1;
      }
    }
    if (garden.rng() < WEED_CHANCE && !plot.weed) {
      plot.weed = true;
      report.newWeeds += 1;
    }
    if (plot.cropId && stageOf(plot) >= 2 && plot.pest === 0 && garden.rng() < PEST_CHANCE) {
      plot.pest = PEST_DAYS;
      report.newPests += 1;
    }
  }
  const wasSeason = seasonOf(garden.day).id;
  garden.day += 1;
  if (garden.day <= TOTAL_DAYS && seasonOf(garden.day).id !== wasSeason) {
    report.nextSeason = seasonOf(garden.day).name;
  }
  garden.lastNight = report;
  if (garden.day <= TOTAL_DAYS) startDay(garden);
  return report;
}

export function basketValue(garden) {
  return CROP_IDS.reduce((sum, id) => sum + garden.basket[id] * garden.prices[id], 0);
}

export function basketCount(garden) {
  return CROP_IDS.reduce((sum, id) => sum + garden.basket[id], 0);
}

export { dayInSeason, seasonOf, SEASON_DAYS };
