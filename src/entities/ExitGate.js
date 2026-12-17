import { THEME } from '../config/theme.js';

/**
 * Glowing iris aperture exit gate placed at the end of the temple chamber.
 */
export class ExitGate {
  /**
   * @param {object} config
   * @param {number} config.x - Center X of the gate
   * @param {number} config.platformY - Top Y of the platform the gate rests on
   */
  constructor({ x, platformY }) {
    this.x = x;
    this.platformY = platformY;
    this.width = 64;
    this.height = 96;
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
  }

  /**
   * Check if the player has reached the exit gate portal.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  overlaps(player) {
    const portalCenterX = this.x;
    const portalCenterY = this.platformY - 46;
    const px = player.x + player.width * 0.5;
    const py = player.y + player.height * 0.5;

    return Math.hypot(px - portalCenterX, py - portalCenterY) <= 34;
  }

  render(ctx) {
    const cx = this.x;
    const baseY = this.platformY;
    const portalY = baseY - 46;

    ctx.save();
    ctx.translate(cx, baseY);

    // Outer ceramic-obsidian arch frame
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(-34, -54);
    ctx.arc(0, -54, 34, Math.PI, 0, false);
    ctx.lineTo(34, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing portal aura
    const pulse = 1 + Math.sin(this.time * 3.2) * 0.06;
    const aura = ctx.createRadialGradient(0, -46, 4, 0, -46, 44 * pulse);
    aura.addColorStop(0, 'rgba(242, 207, 126, 0.92)');
    aura.addColorStop(0.45, 'rgba(59, 178, 191, 0.55)');
    aura.addColorStop(1, 'rgba(11, 38, 43, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -46, 44 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rotating teal & gold iris aperture rings
    ctx.save();
    ctx.translate(0, -46);

    ctx.save();
    ctx.rotate(this.time * 0.45);
    ctx.strokeStyle = THEME.colors.tealBright;
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-this.time * 0.7);
    ctx.strokeStyle = THEME.colors.goldBright;
    ctx.lineWidth = 2;
    const blades = 6;
    for (let i = 0; i < blades; i++) {
      const a = (i / blades) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
      ctx.lineTo(Math.cos(a + 0.45) * 22, Math.sin(a + 0.45) * 22);
      ctx.stroke();
    }
    ctx.restore();

    // Luminous ivory-gold core
    ctx.fillStyle = THEME.colors.ceramicIvory;
    ctx.beginPath();
    ctx.arc(0, 0, 7.5 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }
}
