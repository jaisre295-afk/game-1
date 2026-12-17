import { THEME } from '../config/theme.js';

/**
 * Glowing golden ceramic obelisk checkpoint that activates when touched by the player.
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
    this.width = 28;
    this.height = 58;
    this.activated = false;
    this.glowProgress = 0;
    this.pulseTimer = 0;
    this.pulseDuration = 0.45;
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
    this.pulseTimer = 0;
  }

  update(dt) {
    this.time += dt;
    const target = this.activated ? 1 : 0;
    this.glowProgress += (target - this.glowProgress) * (1 - Math.exp(-8 * dt));

    if (this.activated && this.pulseTimer < this.pulseDuration) {
      this.pulseTimer = Math.min(this.pulseDuration, this.pulseTimer + dt);
    }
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
      this.pulseTimer = 0;
      return true;
    }

    return false;
  }

  render(ctx) {
    const cx = this.x;
    const baseY = this.platformY;
    const beaconY = -58 + Math.sin(this.time * 3) * 2.5;

    ctx.save();
    ctx.translate(cx, baseY);

    // Warm golden aura (subtle when dormant, bright & pulsing when activated)
    const auraRadius = 18 + this.glowProgress * 22 + Math.sin(this.time * 4) * 2 * this.glowProgress;
    const auraAlpha = 0.22 + this.glowProgress * 0.58;
    const aura = ctx.createRadialGradient(0, beaconY, 2, 0, beaconY, auraRadius);
    aura.addColorStop(0, `rgba(242, 207, 126, ${auraAlpha})`);
    aura.addColorStop(0.55, `rgba(201, 162, 77, ${auraAlpha * 0.45})`);
    aura.addColorStop(1, 'rgba(201, 162, 77, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, beaconY, auraRadius, 0, Math.PI * 2);
    ctx.fill();

    // Ceramic & gold obelisk pedestal
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = this.activated ? THEME.colors.goldBright : THEME.colors.goldPrimary;
    ctx.lineWidth = this.activated ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-7, -42);
    ctx.lineTo(0, -52);
    ctx.lineTo(7, -42);
    ctx.lineTo(12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central golden rune slit
    ctx.fillStyle = this.activated ? THEME.colors.goldBright : 'rgba(201, 162, 77, 0.35)';
    ctx.fillRect(-1.5, -38, 3, 28);

    // Activation expanding golden ring pulse
    if (this.activated && this.pulseTimer < this.pulseDuration) {
      const t = this.pulseTimer / this.pulseDuration;
      const easeOut = 1 - Math.pow(1 - t, 3);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = THEME.colors.goldBright;
      ctx.lineWidth = 2.2 * (1 - t);
      ctx.beginPath();
      ctx.arc(0, beaconY, 6 + easeOut * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Floating golden diamond beacon
    const orbSize = this.activated ? 6.5 : 4.5;
    ctx.fillStyle = this.activated ? THEME.colors.goldBright : THEME.colors.goldPrimary;
    ctx.strokeStyle = THEME.colors.ceramicIvory;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, beaconY - orbSize);
    ctx.lineTo(orbSize * 0.75, beaconY);
    ctx.lineTo(0, beaconY + orbSize);
    ctx.lineTo(-orbSize * 0.75, beaconY);
    ctx.closePath();
    ctx.fill();
    if (this.activated) {
      ctx.stroke();
    }

    ctx.restore();
  }
}
