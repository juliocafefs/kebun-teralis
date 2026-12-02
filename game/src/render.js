// The scene: a grass terrace, twenty-four soil beds whose colour tells
// their moisture at a glance, the crops on them, and the gardener among
// them. The beds are the hero — everything else stays quiet.

import { GRID, MOISTURE, plotRect, seasonOf } from './config.js';
import { isReady } from './garden.js';
import { drawPest, drawPlant, drawWeed } from './plants.js';
import { drawGardener } from './gardener.js';

function lerpColor(a, b, t) {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

export function makeDecor(rng) {
  const tufts = [];
  for (let i = 0; i < 130; i++) {
    tufts.push({ x: rng() * 1280, y: 70 + rng() * 640, h: 6 + rng() * 9, lean: (rng() - 0.5) * 5 });
  }
  const flowers = [];
  const petal = ['#e88bb0', '#ffd76a', '#ffffff', '#f49ac1'];
  for (let i = 0; i < 26; i++) {
    flowers.push({ x: 12 + rng() * 690, y: 545 + rng() * 8, color: petal[Math.floor(rng() * petal.length)] });
  }
  return { tufts, flowers };
}

function drawGrass(ctx, state) {
  const season = seasonOf(state.garden.day);
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(1, '#5c9440');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(46, 94, 34, 0.35)';
  ctx.lineWidth = 1.6;
  for (const t of state.tufts) {
    if (t.x > 706 && t.y < 548) continue; // keep the panel area clean
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.quadraticCurveTo(t.x + t.lean, t.y - t.h * 0.6, t.x + t.lean * 1.6, t.y - t.h);
    ctx.stroke();
  }
}

function drawFenceAndTree(ctx) {
  // A low bamboo fence along the top of the beds.
  ctx.strokeStyle = '#a97e4f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(18, 84);
  ctx.lineTo(700, 84);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let x = 30; x <= 692; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, 74);
    ctx.lineTo(x, 92);
    ctx.stroke();
  }
  // One banana tree shading the garden's corner.
  ctx.strokeStyle = '#7a9a4e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(694, 548);
  ctx.quadraticCurveTo(688, 500, 696, 458);
  ctx.stroke();
  ctx.fillStyle = '#4f9e57';
  for (const [dx, dy, a] of [[-26, -12, -0.7], [22, -16, 0.5], [-4, -26, -0.1], [30, 2, 1.1], [-32, 4, -1.4]]) {
    ctx.save();
    ctx.translate(696 + dx * 0.4, 452 + dy * 0.4);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlot(ctx, state, plot, index) {
  const r = plotRect(index);
  const wet = plot.moisture / 100;
  // Wooden bed frame, then soil that darkens as it drinks.
  ctx.fillStyle = '#8a6844';
  ctx.beginPath();
  ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 9);
  ctx.fill();
  ctx.fillStyle = lerpColor('#b08954', '#644628', wet);
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 6);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.28)';
  ctx.lineWidth = 2;
  for (const fy of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + r.h * fy);
    ctx.lineTo(r.x + r.w - 8, r.y + r.h * fy);
    ctx.stroke();
  }
  // Cracked earth when the bed is parched.
  if (plot.moisture < MOISTURE.dryCrack) {
    ctx.strokeStyle = 'rgba(70, 48, 24, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(r.x + 18, r.y + 20);
    ctx.lineTo(r.x + 30, r.y + 34);
    ctx.lineTo(r.x + 26, r.y + 48);
    ctx.moveTo(r.x + 66, r.y + 62);
    ctx.lineTo(r.x + 76, r.y + 74);
    ctx.lineTo(r.x + 70, r.y + 86);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 24;
  if (plot.weed) drawWeed(ctx, cx - 26, baseY, state.time);
  drawPlant(ctx, plot, cx, baseY, state.time);
  if (plot.pest > 0 && plot.cropId) drawPest(ctx, cx + 8, baseY - 34, state.time);
  // A small droplet warns that this bed is thirsty.
  if (plot.cropId && plot.moisture < MOISTURE.growThreshold) {
    ctx.fillStyle = 'rgba(126, 195, 242, 0.9)';
    ctx.beginPath();
    ctx.moveTo(r.x + r.w - 14, r.y + 8);
    ctx.quadraticCurveTo(r.x + r.w - 6, r.y + 20, r.x + r.w - 14, r.y + 22);
    ctx.quadraticCurveTo(r.x + r.w - 22, r.y + 20, r.x + r.w - 14, r.y + 8);
    ctx.fill();
  }
  // Ready beds get a warm rim so the harvest is easy to spot.
  if (isReady(plot)) {
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, 7);
    ctx.stroke();
  }
  if (state.hoverPlot === index) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 9);
    ctx.stroke();
  }
}

export function drawScene(ctx, state) {
  drawGrass(ctx, state);
  drawFenceAndTree(ctx);
  // A flower border along the garden's foot.
  for (const f of state.flowers) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < state.garden.plots.length; i++) {
    drawPlot(ctx, state, state.garden.plots[i], i);
  }
  drawGardener(ctx, state.gardener, state.tool);
  // Weather mood: cloud dims the light, rain darkens it and streaks.
  if (state.garden.weather === 'cloud') {
    ctx.fillStyle = 'rgba(70, 84, 96, 0.13)';
    ctx.fillRect(0, 58, 1280, 494);
  } else if (state.garden.weather === 'rain') {
    ctx.fillStyle = 'rgba(52, 72, 92, 0.22)';
    ctx.fillRect(0, 58, 1280, 494);
    ctx.fillStyle = 'rgba(52, 72, 92, 0.35)';
    ctx.beginPath();
    ctx.ellipse(180, 66, 190, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(520, 60, 230, 30, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The day's last minutes go golden.
  const dayFrac = state.dayT / 55;
  if (state.mode === 'play' && dayFrac > 0.78) {
    ctx.fillStyle = `rgba(255, 150, 60, ${(dayFrac - 0.78) * 0.55})`;
    ctx.fillRect(0, 58, 1280, 494);
  }
}
