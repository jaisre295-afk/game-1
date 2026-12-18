import { THEME } from '../config/theme.js';

/**
 * Temple floor fire vent that cycles through idle -> warning -> active flame.
 */
export class FireVent {
  /**
   * @param {object} config
   * @param {number} config.x - Center X on platform
   * @param {number} config.platformY - Top Y of platform
   * @param {number} [config.phase=0]
   */
  constructor({ x, platformY, phase = 0 }) {
    this.x = x;
    this.platformY = platformY;
    this.width = 34;
    this.flameHeight = 68;
    this.phase = phase;
    this.timer = phase;

    this.idleDuration = 1.8;
    this.warningDuration = 0.85;
    this.activeDuration = 1.1;
    this.cycleDuration = this.idleDuration + this.warningDuration + this.activeDuration;
  }

  reset() {
    this.timer = this.phase;
  }

  get state() {
    const t = this.timer % this.cycleDuration;
    if (t < this.idleDuration) return 'idle';
    if (t < this.idleDuration + this.warningDuration) return 'warning';
    return 'active';
  }

  update(dt) {
    this.timer += dt;
  }

  /**
   * Fair AABB overlap check only when the flame column is active.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  overlaps(player) {
    if (this.state !== 'active') return false;
    const pad = 6;
    const left = this.x - this.width * 0.5 + pad;
    const right = this.x + this.width * 0.5 - pad;
    const top = this.platformY - this.flameHeight + 10;

    return (
      player.x < right &&
      player.x + player.width > left &&
      player.y < this.platformY &&
      player.y + player.height > top
    );
  }

  render(ctx) {
    const state = this.state;
    const cx = this.x;
    const baseY = this.platformY;

    ctx.save();
    ctx.translate(cx, baseY);

    // Ceramic-bronze vent grate
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = state === 'idle' ? THEME.colors.goldPrimary : '#ff8a4c';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-18, -6, 36, 6);
    ctx.strokeRect(-18, -6, 36, 6);

    if (state === 'warning') {
      // Clear pulsing ember warning glow
      const pulse = 0.5 + 0.5 * Math.sin(this.timer * 22);
      const warnGrad = ctx.createRadialGradient(0, -10, 2, 0, -10, 26);
      warnGrad.addColorStop(0, `rgba(255, 160, 72, ${0.75 * pulse})`);
      warnGrad.addColorStop(1, 'rgba(255, 100, 40, 0)');
      ctx.fillStyle = warnGrad;
      ctx.beginPath();
      ctx.arc(0, -10, 26, 0, Math.PI * 2);
      ctx.fill();
    } else if (state === 'active') {
      // Animated flickering flame column
      const flicker = Math.sin(this.timer * 28) * 5;
      const h = this.flameHeight + flicker;

      const flameGrad = ctx.createLinearGradient(0, -6, 0, -h);
      flameGrad.addColorStop(0, 'rgba(255, 210, 110, 0.95)');
      flameGrad.addColorStop(0.45, 'rgba(255, 115, 50, 0.88)');
      flameGrad.addColorStop(1, 'rgba(217, 65, 35, 0)');

      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(-13, -6);
      ctx.quadraticCurveTo(-15, -h * 0.55, 0, -h);
      ctx.quadraticCurveTo(15, -h * 0.55, 13, -6);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}

/**
 * Heavy ceramic-obsidian stone block that shakes as a warning, then falls.
 */
export class FallingStone {
  /**
   * @param {object} config
   * @param {number} config.x - Left X
   * @param {number} config.startY - Resting ceiling Y
   * @param {number} config.stopY - Floor Y where it lands
   * @param {number} [config.phase=0]
   */
  constructor({ x, startY, stopY, phase = 0 }) {
    this.x = x;
    this.startY = startY;
    this.stopY = stopY;
    this.width = 36;
    this.height = 36;
    this.phase = phase;

    this.y = startY;
    this.vy = 0;
    this.state = 'hanging'; // 'hanging' | 'warning' | 'falling' | 'resting'
    this.timer = phase;
  }

  reset() {
    this.y = this.startY;
    this.vy = 0;
    this.state = 'hanging';
    this.timer = this.phase;
  }

  update(dt) {
    this.timer += dt;

    if (this.state === 'hanging') {
      if (this.timer >= 2.0) {
        this.state = 'warning';
        this.timer = 0;
      }
    } else if (this.state === 'warning') {
      if (this.timer >= 0.8) {
        this.state = 'falling';
        this.vy = 0;
        this.timer = 0;
      }
    } else if (this.state === 'falling') {
      this.vy = Math.min(720, this.vy + 1400 * dt);
      this.y += this.vy * dt;
      if (this.y + this.height >= this.stopY) {
        this.y = this.stopY - this.height;
        this.vy = 0;
        this.state = 'resting';
        this.timer = 0;
      }
    } else if (this.state === 'resting') {
      if (this.timer >= 1.1) {
        this.y = this.startY;
        this.state = 'hanging';
        this.timer = 0;
      }
    }
  }

  /**
   * Fair AABB overlap check only while the stone is actively falling.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  overlaps(player) {
    if (this.state !== 'falling') return false;
    const pad = 4;
    return (
      player.x + pad < this.x + this.width - pad &&
      player.x + player.width - pad > this.x + pad &&
      player.y + pad < this.y + this.height - pad &&
      player.y + player.height - pad > this.y + pad
    );
  }

  render(ctx) {
    const shakeX = this.state === 'warning' ? Math.sin(this.timer * 48) * 3 : 0;
    const drawX = this.x + shakeX;

    ctx.save();

    // Vertical warning drop-zone line when shaking
    if (this.state === 'warning') {
      ctx.strokeStyle = 'rgba(255, 130, 72, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(this.x + this.width * 0.5, this.y + this.height);
      ctx.lineTo(this.x + this.width * 0.5, this.stopY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Obsidian-ceramic falling block
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = this.state === 'warning' || this.state === 'falling' ? '#ff8a4c' : THEME.colors.goldPrimary;
    ctx.lineWidth = 1.8;
    ctx.fillRect(drawX, this.y, this.width, this.height);
    ctx.strokeRect(drawX, this.y, this.width, this.height);

    // Inner hazard diamond
    const cx = drawX + this.width * 0.5;
    const cy = this.y + this.height * 0.5;
    ctx.fillStyle = this.state === 'warning' ? '#ff9a5c' : THEME.colors.tealMid;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx - 8, cy);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
