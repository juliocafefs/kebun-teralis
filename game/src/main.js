// Kebun Teralis — boot, the loop, and the wiring between the gardener's
// hands and the garden's rules. Three screens (title, the garden, the
// night's summary) plus the season's close; a day lasts DAY_SECONDS of
// daylight and ends cleanly into its summary.

import { DAY_SECONDS, PLOT_COUNT, TARGET_COINS, TOOLS, plotRect } from './config.js';
import { mulberry32 } from './random.js';
import { attachInput, endFrameInput, getMouse, pressed } from './input.js';
import { sfx, toggleMusic, unlockAudio, updateMusic } from './audio.js';
import { Particles } from './particles.js';
import { createGarden, endDay, growTick, isReady } from './garden.js';
import { createGardener, sendTo, updateGardener } from './gardener.js';
import { applyTool, buySeed, sellAll } from './tools.js';
import { drawScene, makeDecor } from './render.js';
import {
  buyButtonRect, drawNightSummary, drawPanels, drawSeasonOver, drawTitle,
  drawToolbar, drawTopBar, endDayRect, pointIn, seedRowRect, sellButtonRect,
  toolButtonRect,
} from './hud.js';
import { CROP_IDS } from './config.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? '20261201') || 20261201;

function freshState(rng) {
  return {
    mode: 'title',
    time: 0,
    rng,
    dayT: 0,
    tool: 'plant',
    selectedCrop: 'spinach',
    message: '',
    hoverPlot: -1,
    sparkleT: 0,
    rainT: 0,
    garden: createGarden(rng),
    gardener: createGardener(),
    particles: new Particles(),
    ...makeDecor(mulberry32(7)),
    say(text) { this.message = text; },
  };
}

let state = freshState(mulberry32(seed));

function nightfall() {
  endDay(state.garden);
  state.dayT = 0;
  if (state.garden.day > 24) {
    state.mode = 'over';
    if (state.garden.coins >= TARGET_COINS) sfx.win();
    else sfx.dayEnd();
  } else {
    state.mode = 'summary';
    sfx.dayEnd();
  }
}

function wake() {
  state.mode = 'play';
  state.dayT = 0;
  state.say('A new morning. The beds are waiting.');
}

function plotAt(x, y) {
  for (let i = 0; i < PLOT_COUNT; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function handleClick(x, y) {
  unlockAudio();
  if (state.mode === 'title') {
    state.mode = 'play';
    state.say('Choose a seed, click a bed to plant it. Water what you plant.');
    sfx.click();
    return;
  }
  if (state.mode === 'summary') {
    wake();
    return;
  }
  if (state.mode === 'over') {
    state = freshState(mulberry32((Math.random() * 1e9) | 0));
    state.mode = 'play';
    return;
  }
  // Play: panels and toolbar first, then the beds, then a walk.
  if (pointIn(endDayRect(), x, y)) {
    nightfall();
    return;
  }
  for (let i = 0; i < TOOLS.length; i++) {
    if (pointIn(toolButtonRect(i), x, y)) {
      state.tool = TOOLS[i].id;
      sfx.click();
      return;
    }
  }
  for (let i = 0; i < CROP_IDS.length; i++) {
    if (pointIn(buyButtonRect(i), x, y)) {
      buySeed(state, CROP_IDS[i]);
      return;
    }
    if (pointIn(seedRowRect(i), x, y)) {
      state.selectedCrop = CROP_IDS[i];
      sfx.click();
      return;
    }
  }
  if (pointIn(sellButtonRect(), x, y)) {
    sellAll(state);
    return;
  }
  const plot = plotAt(x, y);
  if (plot >= 0) {
    applyTool(state, plot);
    return;
  }
  sendTo(state.gardener, x, y);
}

function handleKeys() {
  if (state.mode === 'title') {
    if (pressed('Enter') || pressed('Space')) {
      unlockAudio();
      state.mode = 'play';
      state.say('Choose a seed, click a bed to plant it. Water what you plant.');
    }
    return;
  }
  if (state.mode === 'summary') {
    if (pressed('Enter') || pressed('Space')) wake();
    return;
  }
  if (state.mode === 'over') {
    if (pressed('Enter')) {
      state = freshState(mulberry32((Math.random() * 1e9) | 0));
      state.mode = 'play';
    }
    return;
  }
  TOOLS.forEach((tool, i) => {
    if (pressed(`Digit${i + 1}`)) {
      state.tool = tool.id;
      sfx.click();
    }
  });
  if (pressed('KeyB')) buySeed(state, state.selectedCrop);
  if (pressed('KeyJ')) sellAll(state);
  if (pressed('KeyM')) toggleMusic();
  if (pressed('Enter')) nightfall();
  if (pressed('Space')) {
    // Use the tool on the nearest bed underfoot.
    let best = -1;
    let bestDist = 92;
    for (let i = 0; i < PLOT_COUNT; i++) {
      const r = plotRect(i);
      const d = Math.hypot(r.x + r.w / 2 - state.gardener.x, r.y + r.h / 2 - state.gardener.y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    if (best >= 0) applyTool(state, best);
  }
}

function update(dt) {
  state.time += dt;
  state.particles.update(dt);
  if (state.mode !== 'play') return;
  updateGardener(state.gardener, dt);
  growTick(state.garden, dt / DAY_SECONDS, dt);
  state.dayT += dt;
  // Ready crops throw the odd sparkle so the eye finds them.
  state.sparkleT -= dt;
  if (state.sparkleT <= 0) {
    state.sparkleT = 0.35;
    const ready = state.garden.plots
      .map((plot, i) => (isReady(plot) ? i : -1))
      .filter((i) => i >= 0);
    if (ready.length) {
      const r = plotRect(ready[Math.floor(state.rng() * ready.length)]);
      state.particles.sparkle(r.x + 20 + state.rng() * 60, r.y + 26);
    }
  }
  // Rain falls while the sky says so.
  if (state.garden.weather === 'rain') {
    state.rainT -= dt;
    if (state.rainT <= 0) {
      state.rainT = 0.03;
      state.particles.rainDrop(state.rng() * 720, 62);
    }
  }
  const mouse = getMouse();
  state.hoverPlot = plotAt(mouse.x, mouse.y);
  if (state.dayT >= DAY_SECONDS) nightfall();
}

function draw() {
  drawScene(ctx, state);
  state.particles.draw(ctx);
  drawTopBar(ctx, state);
  drawPanels(ctx, state);
  drawToolbar(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  else if (state.mode === 'summary') drawNightSummary(ctx, state);
  else if (state.mode === 'over') drawSeasonOver(ctx, state);
}

// Screenshot mode: freeze on the staged scene's frame.
const shotName = params.get('shot');
if (shotName) {
  applyShot(state, shotName);
  draw();
  requestAnimationFrame(() => {
    draw();
    window.__MF_READY = true;
  });
} else {
  attachInput(canvas);
  canvas.addEventListener('mousedown', () => {
    const mouse = getMouse();
    handleClick(mouse.clickX >= 0 ? mouse.clickX : mouse.x, mouse.clickY >= 0 ? mouse.clickY : mouse.y);
  });
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    handleKeys();
    update(dt);
    updateMusic();
    draw();
    endFrameInput();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
