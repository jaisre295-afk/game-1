import { THEME } from '../config/theme.js';

/**
 * Temple obelisk checkpoint that activates when touched by the player.
 */
export class Checkpoint {
  /**
   * @param {object} config
   * @param {number} config.x - Center X on platform
   * @param {number} config.platformY - Top Y of the platform
   */
  constructor({ x, platformY }) {
    this.x = x;
    this.platformY = platformY;
    this.width = 24;
    this.height = 54;
    this.activated = false;
    this.glowProgress = 0;
    this.time = 0;
  }

  /**
   * Spawn position for the player (28x44) centered at this checkpoint.
   * @returns {{ x: number, y: number }}
   */
  getSpawnPoint() {
    return {
      x: this.x - 14,
      y: this.platformY - 46,
    };
  }

  reset() {
    this.activated = false;
    this.glowProgress = 0;
  }

  update(dt) {
    this.time += dt;
    const target = this.activated ? 1 : 0;
    this.glowProgress += (target - this.glowProgress) * (1 - Math.exp(-8 * dt));
  }

  /**
   * Activate checkpoint if player touches it.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean} True on the frame it becomes newly activated
   */
  tryActivate(player) {
    if (this.activated) return false;

    const left = this.x - this.width * 0.5;
    const top = this.platformY - this.height;
    const overlaps =
      player.x < left + this.width &&
      player.x + player.width > left &&
      player.y < this.platformY &&
      player.y + player.height > top;

    if (overlaps) {
      this.activated = true;
      return true;
    }

    return false;
  }

  render(ctx) {
    const cx = this.x;
    const baseY = this.platformY;

    ctx.save();
    ctx.translate(cx, baseY);

    // Ceramic pedestal base
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = this.activated ? THEME.colors.goldBright : THEME.colors.goldDim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-7, -42);
    ctx.lineTo(0, -52);
    ctx.lineTo(7, -42);
    ctx.lineTo(12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central rune slit
    ctx.fillStyle = this.activated ? THEME.colors.tealGlow : 'rgba(37, 122, 133, 0.25)';
    ctx.fillRect(-1.5, -38, 3, 28);

    // Floating aperture beacon above obelisk when active
    const beaconY = -58 + Math.sin(this.time * 3) * 2.5;
    if (this.glowProgress > 0.02) {
      const aura = ctx.createRadialGradient(0, beaconY, 2, 0, beaconY, 22 * this.glowProgress);
      aura.addColorStop(0, 'rgba(242, 207, 126, 0.7)');
      aura.addColorStop(0.5, 'rgba(59, 178, 191, 0.3)');
      aura.addColorStop(1, 'rgba(59, 178, 191, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, beaconY, 22 * this.glowProgress, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = this.activated ? THEME.colors.goldBright : THEME.colors.tealMid;
    ctx.beginPath();
    ctx.arc(0, beaconY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
