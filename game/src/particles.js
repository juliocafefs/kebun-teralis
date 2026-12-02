// Particles and floating text: watering droplets, harvest leaf-bursts,
// ready-crop sparkles, rain. One pool, a few kinds, all drawn as simple
// shapes so the garden stays readable.

const MAX_PARTICLES = 420;

export class Particles {
  constructor() {
    this.drops = [];
    this.texts = [];
  }

  spawn(p) {
    if (this.drops.length >= MAX_PARTICLES) this.drops.shift();
    this.drops.push({ life: 0, ...p });
  }

  // A fan of droplets from the watering can's spout, arcing onto a bed.
  waterArc(x, y, dir = 1) {
    for (let i = 0; i < 3; i++) {
      this.spawn({
        kind: 'drop',
        x: x + dir * (4 + Math.random() * 10),
        y,
        vx: dir * (30 + Math.random() * 60),
        vy: 20 + Math.random() * 40,
        size: 2 + Math.random() * 2,
        ttl: 0.55,
        color: '#7ec3f2',
      });
    }
  }

  burst(x, y, color, count = 10, speed = 120) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      this.spawn({
        kind: 'leaf',
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 60,
        size: 3 + Math.random() * 4,
        ttl: 0.7 + Math.random() * 0.4,
        color,
        spin: (Math.random() - 0.5) * 9,
      });
    }
  }

  sparkle(x, y) {
    this.spawn({
      kind: 'spark', x, y,
      vx: (Math.random() - 0.5) * 14,
      vy: -14 - Math.random() * 18,
      size: 3 + Math.random() * 3,
      ttl: 0.8,
      color: '#ffe066',
    });
  }

  rainDrop(x, y) {
    this.spawn({
      kind: 'rain', x, y,
      vx: -36, vy: 620,
      size: 9 + Math.random() * 6,
      ttl: 1.4,
      color: 'rgba(174, 214, 241, 0.75)',
    });
  }

  addText(x, y, text, color = '#ffffff', big = false) {
    this.texts.push({ x, y, text, color, big, life: 0, ttl: 1.5 });
  }

  update(dt) {
    for (const p of this.drops) {
      p.life += dt;
      if (p.kind === 'drop' || p.kind === 'leaf') p.vy += 340 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.drops = this.drops.filter((p) => p.life < p.ttl);
    for (const t of this.texts) {
      t.life += dt;
      t.y -= 22 * dt;
    }
    this.texts = this.texts.filter((t) => t.life < t.ttl);
  }

  draw(ctx) {
    for (const p of this.drops) {
      const fade = 1 - p.life / p.ttl;
      ctx.globalAlpha = Math.max(0, fade);
      if (p.kind === 'rain') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + 2, p.y + p.size);
        ctx.stroke();
      } else if (p.kind === 'spark') {
        ctx.fillStyle = p.color;
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s);
        ctx.lineTo(p.x + s * 0.32, p.y - s * 0.32);
        ctx.lineTo(p.x + s, p.y);
        ctx.lineTo(p.x + s * 0.32, p.y + s * 0.32);
        ctx.lineTo(p.x, p.y + s);
        ctx.lineTo(p.x - s * 0.32, p.y + s * 0.32);
        ctx.lineTo(p.x - s, p.y);
        ctx.lineTo(p.x - s * 0.32, p.y - s * 0.32);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'leaf') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.spin ?? 0) * p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const t of this.texts) {
      const fade = 1 - t.life / t.ttl;
      ctx.globalAlpha = Math.max(0, fade);
      ctx.font = t.big ? '700 21px system-ui, sans-serif' : '700 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(20, 40, 20, 0.65)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}
