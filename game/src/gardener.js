// The gardener: a small figure in a straw hat who walks the beds and
// carries the tool in hand — the watering can, the seed pouch, the
// harvest basket or the hoe — so a screenshot always shows what is
// about to happen. Movement is WASD/arrows, or a click to walk to.

import { isDown } from './input.js';

const SPEED = 265;
export const GARDEN_BOUNDS = { x0: 24, y0: 84, x1: 706, y1: 640 };

export function createGardener() {
  return {
    x: 356, y: 596, tx: 356, ty: 596,
    face: 1, walkPhase: 0, moving: false,
    actionT: 0, actionTool: null,
  };
}

export function sendTo(gardener, x, y) {
  gardener.tx = Math.max(GARDEN_BOUNDS.x0, Math.min(GARDEN_BOUNDS.x1, x));
  gardener.ty = Math.max(GARDEN_BOUNDS.y0, Math.min(GARDEN_BOUNDS.y1, y));
}

export function startAction(gardener, tool) {
  gardener.actionT = 0.55;
  gardener.actionTool = tool;
}

export function updateGardener(gardener, dt) {
  let vx = 0;
  let vy = 0;
  if (isDown('KeyA') || isDown('ArrowLeft')) vx -= 1;
  if (isDown('KeyD') || isDown('ArrowRight')) vx += 1;
  if (isDown('KeyW') || isDown('ArrowUp')) vy -= 1;
  if (isDown('KeyS') || isDown('ArrowDown')) vy += 1;
  if (vx !== 0 || vy !== 0) {
    const len = Math.hypot(vx, vy);
    gardener.x += (vx / len) * SPEED * dt;
    gardener.y += (vy / len) * SPEED * dt;
    gardener.x = Math.max(GARDEN_BOUNDS.x0, Math.min(GARDEN_BOUNDS.x1, gardener.x));
    gardener.y = Math.max(GARDEN_BOUNDS.y0, Math.min(GARDEN_BOUNDS.y1, gardener.y));
    gardener.tx = gardener.x;
    gardener.ty = gardener.y;
    gardener.moving = true;
  } else {
    const dx = gardener.tx - gardener.x;
    const dy = gardener.ty - gardener.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 3) {
      const step = Math.min(dist, SPEED * dt);
      gardener.x += (dx / dist) * step;
      gardener.y += (dy / dist) * step;
      gardener.moving = true;
    } else {
      gardener.moving = false;
    }
  }
  if (gardener.moving) {
    gardener.walkPhase += dt * 11;
    const dx = gardener.tx - gardener.x;
    if (Math.abs(dx) > 2) gardener.face = dx > 0 ? 1 : -1;
    if (vx !== 0) gardener.face = vx > 0 ? 1 : -1;
  }
  gardener.actionT = Math.max(0, gardener.actionT - dt);
}

function drawToolInHand(ctx, gardener, tool, handX, handY) {
  const f = gardener.face;
  const acting = gardener.actionT > 0 && gardener.actionTool === tool;
  ctx.save();
  ctx.translate(handX, handY);
  ctx.scale(f, 1);
  if (tool === 'water') {
    ctx.rotate(acting ? 0.55 : 0.08);
    ctx.fillStyle = '#3a7bd5';
    ctx.beginPath();
    ctx.roundRect(-4, -6, 24, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#2c5ea6';
    ctx.beginPath();
    ctx.moveTo(18, 2);
    ctx.lineTo(30, 10);
    ctx.lineTo(27, 13);
    ctx.lineTo(17, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2c5ea6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(6, -8, 6, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7ec3f2';
    ctx.fillRect(-1, -9, 14, 3);
  } else if (tool === 'plant') {
    ctx.fillStyle = '#a4713a';
    ctx.beginPath();
    ctx.roundRect(-3, -4, 17, 15, 4);
    ctx.fill();
    ctx.fillStyle = '#7d5527';
    ctx.fillRect(-3, -4, 17, 4);
    ctx.fillStyle = '#7ed492';
    ctx.beginPath();
    ctx.arc(5, -6, 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (tool === 'harvest') {
    ctx.fillStyle = '#b5854a';
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(18, -2);
    ctx.lineTo(14, 12);
    ctx.lineTo(-2, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6234';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, 3);
    ctx.lineTo(16, 3);
    ctx.moveTo(-3, 8);
    ctx.lineTo(15, 8);
    ctx.stroke();
    ctx.fillStyle = '#ef4b38';
    ctx.beginPath();
    ctx.arc(2, -4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6c945';
    ctx.beginPath();
    ctx.arc(10, -4, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (tool === 'clear') {
    ctx.rotate(acting ? -0.5 : 0.35);
    ctx.strokeStyle = '#8a6844';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, 14);
    ctx.stroke();
    ctx.fillStyle = '#9aa5ad';
    ctx.beginPath();
    ctx.moveTo(13, 11);
    ctx.lineTo(24, 15);
    ctx.lineTo(20, 21);
    ctx.lineTo(11, 16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawGardener(ctx, gardener, tool) {
  const { x, y } = gardener;
  const bob = gardener.moving ? Math.abs(Math.sin(gardener.walkPhase)) * 3 : Math.sin(gardener.walkPhase * 0.2) * 0.6;
  const legSwing = gardener.moving ? Math.sin(gardener.walkPhase) * 6 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(30, 50, 20, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 17, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and boots.
  ctx.strokeStyle = '#5b4632';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 14);
  ctx.lineTo(x - 4 + legSwing, y + 1);
  ctx.moveTo(x + 5, y - 14);
  ctx.lineTo(x + 5 - legSwing, y + 1);
  ctx.stroke();
  // Body: a teal work shirt.
  ctx.fillStyle = '#2e8b84';
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 34 - bob, 20, 22, 6);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#e8b58a';
  ctx.beginPath();
  ctx.arc(x, y - 42 - bob, 8.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9c860';
  ctx.beginPath();
  ctx.ellipse(x, y - 47 - bob, 15, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y - 50 - bob, 8, 5.4, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Arm and the tool in hand.
  const handX = x + gardener.face * 12;
  const handY = y - 24 - bob;
  ctx.strokeStyle = '#2e8b84';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(x + gardener.face * 6, y - 31 - bob);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  drawToolInHand(ctx, gardener, tool, handX, handY);
}
