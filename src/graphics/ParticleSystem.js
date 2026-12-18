import { THEME } from '../config/theme.js';

/**
 * Lightweight world-space particle system for jump/land dust and golden sparks.
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  clear() {
    this.particles.length = 0;
  }

  /**
   * Emit a burst of dust or spark particles.
   * @param {object} config
   * @param {number} config.x
   * @param {number} config.y
   * @param {number} [config.count=8]
   * @param {string} [config.color]
   * @param {number} [config.speed=90]
   * @param {number} [config.spreadY=0.5]
   * @param {number} [config.life=0.38]
   */
  emit({
    x,
    y,
    count = 8,
    color = THEME.colors.ceramicWarm,
    speed = 90,
    spreadY = 0.5,
    life = 0.38,
  }) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * (1 + spreadY);
      const mag = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag - 15,
        radius: 1.8 + Math.random() * 2.2,
        life: life * (0.75 + Math.random() * 0.5),
        maxLife: life,
        color,
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 240 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
