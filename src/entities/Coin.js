import { THEME } from '../config/theme.js';

/**
 * Collectible golden ceramic coin with idle spin/bob and collection animation.
 */
export class Coin {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} [phase=0]
   */
  constructor(x, y, phase = 0) {
    this.x = x;
    this.y = y;
    this.radius = 11;
    this.phase = phase;

    this.collected = false;
    this.collectTimer = 0;
    this.collectDuration = 0.36;
  }

  get isFinished() {
    return this.collected && this.collectTimer >= this.collectDuration;
  }

  reset() {
    this.collected = false;
    this.collectTimer = 0;
  }

  /**
   * Advance collection animation if collected.
   * @param {number} dt
   */
  update(dt) {
    if (this.collected && this.collectTimer < this.collectDuration) {
      this.collectTimer = Math.min(this.collectDuration, this.collectTimer + dt);
    }
  }

  /**
   * Check if the player's bounding box touches this uncollected coin.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean} True if newly collected this frame
   */
  tryCollect(player) {
    if (this.collected) return false;

    const closestX = Math.max(player.x, Math.min(this.x, player.x + player.width));
    const closestY = Math.max(player.y, Math.min(this.y, player.y + player.height));
    const dist = Math.hypot(this.x - closestX, this.y - closestY);

    if (dist <= this.radius + 3) {
      this.collected = true;
      this.collectTimer = 0;
      return true;
    }

    return false;
  }

  /**
   * Render the golden ceramic coin or its collection burst.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} time
   */
  render(ctx, time) {
    if (this.isFinished) return;

    if (this.collected) {
      this._renderCollectionBurst(ctx);
      return;
    }

    const bob = Math.sin(time * 3.1 + this.phase) * 3.5;
    const spinScaleX = 0.35 + 0.65 * Math.abs(Math.cos(time * 2.6 + this.phase));
    const cx = this.x;
    const cy = this.y + bob;

    ctx.save();
    ctx.translate(cx, cy);

    // Soft golden ambient glow
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, this.radius * 1.9);
    glow.addColorStop(0, 'rgba(242, 207, 126, 0.38)');
    glow.addColorStop(1, 'rgba(242, 207, 126, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Horizontal spin foreshortening
    ctx.scale(spinScaleX, 1);

    // Outer brushed-gold rim
    ctx.fillStyle = THEME.colors.goldBright;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner teal-glazed ceramic ring
    ctx.fillStyle = THEME.colors.tealDeep;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.66, 0, Math.PI * 2);
    ctx.fill();

    // Center golden square aperture motif
    ctx.fillStyle = THEME.colors.ceramicIvory;
    ctx.fillRect(-2.5, -2.5, 5, 5);

    ctx.restore();
  }

  _renderCollectionBurst(ctx) {
    const t = this.collectTimer / this.collectDuration;
    const easeOut = 1 - Math.pow(1 - t, 3);
    const alpha = Math.max(0, 1 - t);
    const liftY = this.y - easeOut * 28;
    const scale = 1 + easeOut * 0.4;

    ctx.save();
    ctx.translate(this.x, liftY);
    ctx.globalAlpha = alpha;

    // Expanding golden ring ripple
    ctx.strokeStyle = THEME.colors.goldBright;
    ctx.lineWidth = 2 * (1 - t);
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + easeOut * 18, 0, Math.PI * 2);
    ctx.stroke();

    // Fading rising coin
    ctx.scale(scale, scale);
    ctx.fillStyle = THEME.colors.goldBright;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = THEME.colors.tealDeep;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
