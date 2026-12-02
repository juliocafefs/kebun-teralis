// How every crop looks at every stage of its life, drawn procedurally
// on the canvas: seeds, sprout, young plant, nearly there, and ready —
// each crop with its own silhouette and colours so a bed can be read at
// a glance, which is what the screenshots live on.

import { CROPS } from './config.js';
import { stageOf } from './garden.js';

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fruit(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
}

function drawSeeds(ctx, cx, baseY, crop) {
  ctx.fillStyle = '#5d4126';
  for (const [dx, dy] of [[-14, 0], [0, 5], [14, 0], [-7, 9], [8, 10]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, baseY + dy, 3.4, 2.4, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  void crop;
}

function drawSprout(ctx, cx, baseY, crop, sway) {
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, baseY + 6);
  ctx.quadraticCurveTo(cx + sway, baseY - 4, cx + sway * 1.6, baseY - 12);
  ctx.stroke();
  leaf(ctx, cx + sway * 1.6, baseY - 12, 15, -2.6 + sway * 0.05, crop.leaf);
  leaf(ctx, cx + sway * 1.6, baseY - 12, 15, -0.5 - sway * 0.05, crop.leaf);
}

function drawSpinach(ctx, cx, baseY, t, crop, sway) {
  const leaves = t < 0.66 ? 5 : 8;
  const len = 14 + t * 22;
  for (let i = 0; i < leaves; i++) {
    const a = -2.9 + (i / (leaves - 1)) * 2.4 + sway * 0.04;
    leaf(ctx, cx, baseY + 4, len, a, i % 2 ? crop.leaf : crop.leafDark);
  }
  if (t >= 0.99) leaf(ctx, cx, baseY - 2, 20, -1.5, crop.fruit);
}

function drawChili(ctx, cx, baseY, t, crop, sway) {
  const h = 22 + t * 30;
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY + 6);
  ctx.quadraticCurveTo(cx + sway * 2, baseY - h * 0.5, cx + sway * 3, baseY - h);
  ctx.stroke();
  for (const [dx, dy, a] of [[-12, -h * 0.45, -2.8], [11, -h * 0.6, -0.3], [-8, -h * 0.8, -2.4], [9, -h * 0.3, -0.7]]) {
    leaf(ctx, cx + dx, baseY + dy, 15 + t * 6, a, crop.leaf);
  }
  if (t >= 0.66) {
    for (const [dx, dy] of [[-10, -h * 0.55], [12, -h * 0.75], [2, -h * 0.4]]) {
      ctx.fillStyle = t >= 0.99 ? crop.fruit : '#8fce62';
      ctx.beginPath();
      ctx.ellipse(cx + dx, baseY + dy + 6, 3.4, 7.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTomato(ctx, cx, baseY, t, crop, sway) {
  // A stick trellis the vine climbs — the garden's namesake.
  ctx.strokeStyle = '#8a6844';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 16, baseY + 8);
  ctx.lineTo(cx - 16, baseY - 52);
  ctx.moveTo(cx + 16, baseY + 8);
  ctx.lineTo(cx + 16, baseY - 52);
  ctx.moveTo(cx - 16, baseY - 30);
  ctx.lineTo(cx + 16, baseY - 30);
  ctx.stroke();
  const h = 20 + t * 34;
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, baseY + 6);
  ctx.bezierCurveTo(cx - 12, baseY - h * 0.4, cx + 12 + sway * 2, baseY - h * 0.7, cx + sway * 3, baseY - h);
  ctx.stroke();
  for (const [dx, dy, a] of [[-13, -h * 0.35, -2.9], [12, -h * 0.55, -0.2], [-10, -h * 0.75, -2.5], [8, -h * 0.9, -0.6]]) {
    leaf(ctx, cx + dx, baseY + dy, 14 + t * 5, a, crop.leaf);
  }
  if (t >= 0.66) {
    fruit(ctx, cx - 11, baseY - h * 0.5, 6.5, t >= 0.99 ? crop.fruit : '#a5c95e');
    fruit(ctx, cx + 12, baseY - h * 0.72, 6.5, t >= 0.99 ? crop.fruit : '#a5c95e');
    if (t >= 0.99) fruit(ctx, cx + 1, baseY - h * 0.3, 6, crop.fruit);
  }
}

function drawCorn(ctx, cx, baseY, t, crop, sway) {
  const h = 26 + t * 44;
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY + 6);
  ctx.quadraticCurveTo(cx + sway * 2, baseY - h * 0.55, cx + sway * 3.4, baseY - h);
  ctx.stroke();
  for (const [f, a, len] of [[0.3, -2.7, 24], [0.45, -0.45, 26], [0.62, -2.9, 22], [0.78, -0.3, 20]]) {
    leaf(ctx, cx + sway * 3 * f, baseY - h * f, len + t * 8, a, f % 0.3 < 0.15 ? crop.leaf : crop.leafDark);
  }
  if (t >= 0.66) {
    ctx.fillStyle = '#d9b23a';
    ctx.beginPath();
    ctx.ellipse(cx + sway * 3.4, baseY - h - 2, 3, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (t >= 0.99) {
    ctx.save();
    ctx.translate(cx + 8, baseY - h * 0.45);
    ctx.rotate(0.5);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c49a25';
    ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 2.6, -12);
      ctx.lineTo(i * 2.6, 12);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPumpkin(ctx, cx, baseY, t, crop, sway) {
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 2.6;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY + 4);
    ctx.bezierCurveTo(
      cx + dir * 16, baseY - 4 + sway,
      cx + dir * 30, baseY + 8,
      cx + dir * (24 + t * 16), baseY - 2 + sway,
    );
    ctx.stroke();
  }
  for (const [dx, dy, a] of [[-20, -4, -2.6], [18, -6, -0.5], [-4, -10, -1.6], [30, 2, -0.9]]) {
    leaf(ctx, cx + dx * (0.6 + t * 0.4), baseY + dy, 16 + t * 8, a, crop.leaf);
  }
  if (t >= 0.66) {
    const r = t >= 0.99 ? 17 : 9;
    const px = cx + 6;
    const py = baseY + 2;
    ctx.fillStyle = t >= 0.99 ? crop.fruit : '#7fae4c';
    ctx.beginPath();
    ctx.ellipse(px, py, r, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    if (t >= 0.99) {
      ctx.strokeStyle = '#d1711a';
      ctx.lineWidth = 2;
      for (const off of [-9, -3.5, 3.5, 9]) {
        ctx.beginPath();
        ctx.ellipse(px + off * 0.8, py, 3.4, r * 0.78, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#6d8f3f';
      ctx.fillRect(px - 2, py - r * 0.82 - 5, 4, 6);
    }
  }
}

const DRAWERS = {
  spinach: drawSpinach,
  chili: drawChili,
  tomato: drawTomato,
  corn: drawCorn,
  pumpkin: drawPumpkin,
};

// Draws the crop on a plot. (cx, baseY) is the middle of the soil, at
// the line the plant grows out of.
export function drawPlant(ctx, plot, cx, baseY, time) {
  const stage = stageOf(plot);
  if (stage < 0) return;
  const crop = CROPS[plot.cropId];
  const sway = Math.sin(time * 1.4 + cx * 0.05) * 1.6;
  if (stage === 0) {
    drawSeeds(ctx, cx, baseY, crop);
    return;
  }
  if (stage === 1) {
    drawSprout(ctx, cx, baseY, crop, sway);
    return;
  }
  const t = stage === 2 ? 0.45 : stage === 3 ? 0.75 : 1;
  DRAWERS[plot.cropId](ctx, cx, baseY, t, crop, sway);
  if (stage === 4) {
    // A ready crop glints — the harvest is asking to be taken.
    const tw = 0.5 + 0.5 * Math.sin(time * 3 + cx);
    ctx.globalAlpha = 0.35 + tw * 0.5;
    ctx.fillStyle = '#fff3a0';
    const sx = cx + 20;
    const sy = baseY - 44;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 7);
    ctx.lineTo(sx + 2.2, sy - 2.2);
    ctx.lineTo(sx + 7, sy);
    ctx.lineTo(sx + 2.2, sy + 2.2);
    ctx.lineTo(sx, sy + 7);
    ctx.lineTo(sx - 2.2, sy + 2.2);
    ctx.lineTo(sx - 7, sy);
    ctx.lineTo(sx - 2.2, sy - 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

// Weeds: a scraggly grey-green tuft that reads as trouble at a glance.
export function drawWeed(ctx, cx, baseY, time) {
  ctx.strokeStyle = '#7a8b57';
  ctx.lineWidth = 2.4;
  const sway = Math.sin(time * 2 + cx) * 1.2;
  for (const [dx, h, lean] of [[-13, 17, -5], [-5, 23, -2], [3, 19, 2], [11, 24, 5], [17, 15, 7]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, baseY + 8);
    ctx.quadraticCurveTo(cx + dx + lean, baseY - h * 0.6, cx + dx + lean * 1.7 + sway, baseY - h);
    ctx.stroke();
  }
}

// The caterpillar: green segments with a dark head, inching on a crop.
export function drawPest(ctx, cx, y, time) {
  const wig = Math.sin(time * 5 + cx) * 1.6;
  ctx.fillStyle = '#8bc34a';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(cx - 9 + i * 6, y + (i % 2 ? wig * 0.4 : -wig * 0.4), 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4a6b2a';
  ctx.beginPath();
  ctx.arc(cx + 11, y, 3.8, 0, Math.PI * 2);
  ctx.fill();
}
