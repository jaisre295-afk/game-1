import { THEME } from '../config/theme.js';

/**
 * Patrolling ceramic temple construct with smooth movement animations
 * and distinct architectural variants ('sentinel', 'urn', 'guardian').
 */
export class Enemy {
  /**
   * @param {object} config
   * @param {number} config.platformY - Top Y coordinate of the platform it patrols
   * @param {number} config.minX - Left patrol bound
   * @param {number} config.maxX - Right patrol bound
   * @param {number} [config.speed=110] - Max horizontal patrol speed
   * @param {number} [config.startX] - Optional starting X
   * @param {number} [config.direction=1] - Initial direction (1 or -1)
   * @param {'sentinel'|'urn'|'guardian'} [config.variant='sentinel']
   */
  constructor({ platformY, minX, maxX, speed = 110, startX, direction = 1, variant = 'sentinel' }) {
    this.width = 30;
    this.height = 32;

    this.platformY = platformY;
    this.minX = minX;
    this.maxX = Math.max(minX + this.width, maxX - this.width);

    this.startX = startX ?? (this.minX + this.maxX) * 0.5;
    this.startDirection = direction >= 0 ? 1 : -1;
    this.variant = variant;

    this.x = this.startX;
    this.y = this.platformY - this.height;
    this.speed = speed;
    this.direction = this.startDirection;
    this.vx = this.direction * this.speed;
    this.time = Math.random() * Math.PI * 2;
    this.walkCycle = 0;
    this.tilt = 0;
  }

  reset() {
    this.x = this.startX;
    this.y = this.platformY - this.height;
    this.direction = this.startDirection;
    this.vx = this.direction * this.speed;
    this.walkCycle = 0;
    this.tilt = 0;
  }

  /**
   * Smoothly patrol between minX and maxX with soft turnaround damping.
   * @param {number} dt
   */
  update(dt) {
    this.time += dt;

    if (this.x <= this.minX) {
      this.x = this.minX;
      this.direction = 1;
    } else if (this.x >= this.maxX) {
      this.x = this.maxX;
      this.direction = -1;
    }

    const targetVx = this.direction * this.speed;
    const blend = 1 - Math.exp(-8 * dt);
    this.vx += (targetVx - this.vx) * blend;
    this.x += this.vx * dt;

    // Smooth animation state driven by current velocity
    const speedRatio = Math.abs(this.vx) / Math.max(1, this.speed);
    this.walkCycle += dt * (4 + speedRatio * 9);
    const targetTilt = (this.vx / Math.max(1, this.speed)) * 0.1;
    this.tilt += (targetTilt - this.tilt) * (1 - Math.exp(-10 * dt));
  }

  /**
   * Forgiving AABB overlap check against the player.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  overlaps(player) {
    const pad = 4;
    return (
      player.x + pad < this.x + this.width - pad &&
      player.x + player.width - pad > this.x + pad &&
      player.y + pad < this.y + this.height &&
      player.y + player.height - pad > this.y + pad
    );
  }

  /**
   * Render the patrolling ceramic temple construct.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const cx = this.x + this.width * 0.5;
    const bottomY = this.y + this.height;

    ctx.save();
    ctx.translate(cx, bottomY);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(this.tilt);

    if (this.variant === 'urn') {
      this._renderUrnWatcher(ctx);
    } else if (this.variant === 'guardian') {
      this._renderSanctumGuardian(ctx);
    } else {
      this._renderKilnSentinel(ctx);
    }

    ctx.restore();
  }

  _renderKilnSentinel(ctx) {
    const hover = Math.sin(this.time * 4.2) * 2.5;
    ctx.translate(0, hover - 5);

    // Pulsing under-hover ring
    const ringPulse = 8 + Math.sin(this.time * 8) * 1.5;
    ctx.strokeStyle = 'rgba(217, 107, 67, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 2, ringPulse, 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Obsidian ceramic hexagonal carapace
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = '#d96b43';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.lineTo(-9, -24);
    ctx.lineTo(9, -24);
    ctx.lineTo(14, -6);
    ctx.lineTo(7, 0);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner teal glaze plates & gold rivet
    ctx.fillStyle = THEME.colors.tealDeep;
    ctx.fillRect(-7, -20, 14, 12);
    ctx.fillStyle = THEME.colors.goldPrimary;
    ctx.fillRect(-1.5, -26, 3, 4);

    this._renderHazardEye(ctx, this.direction * 4.5, -14, 3.2);
  }

  _renderUrnWatcher(ctx) {
    const bob = Math.abs(Math.sin(this.walkCycle)) * -2.2;
    const stride = Math.sin(this.walkCycle) * 5.5;
    const leftLift = Math.max(0, -Math.cos(this.walkCycle)) * 3.2;
    const rightLift = Math.max(0, Math.cos(this.walkCycle)) * 3.2;

    // Articulated ceramic spider-legs
    ctx.strokeStyle = '#d96b43';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (const [lx, ly] of [
      [-5 - stride, -1 - leftLift],
      [5 + stride, -1 - rightLift],
    ]) {
      ctx.beginPath();
      ctx.moveTo(lx * 0.4, -9 + bob);
      ctx.lineTo(lx, ly);
      ctx.stroke();

      ctx.fillStyle = THEME.colors.goldPrimary;
      ctx.beginPath();
      ctx.arc(lx, ly, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, bob - 6);

    // Glazed terracotta-obsidian amphora body
    const urnGrad = ctx.createLinearGradient(0, -22, 0, 0);
    urnGrad.addColorStop(0, '#7a3326');
    urnGrad.addColorStop(0.5, '#3b1c1a');
    urnGrad.addColorStop(1, THEME.colors.obsidian);

    ctx.fillStyle = urnGrad;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-7, -22);
    ctx.lineTo(7, -22);
    ctx.quadraticCurveTo(15, -12, 8, 0);
    ctx.lineTo(-8, 0);
    ctx.quadraticCurveTo(-15, -12, -7, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Decorative teal glaze band
    ctx.fillStyle = THEME.colors.tealMid;
    ctx.fillRect(-10, -14, 20, 4);

    this._renderHazardEye(ctx, this.direction * 4.5, -12, 2.8);
  }

  _renderSanctumGuardian(ctx) {
    const hover = Math.sin(this.time * 3.6) * 2.8;
    ctx.translate(0, hover - 5);

    // Rotating golden-crimson iris halo behind construct
    ctx.save();
    ctx.translate(0, -14);
    ctx.rotate(this.time * 1.4 * this.direction);
    ctx.strokeStyle = 'rgba(255, 138, 76, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Twin bobbing ceramic side fins
    const finOffset = Math.sin(this.time * 5) * 1.8;
    ctx.fillStyle = THEME.colors.tealMid;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1.1;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 10, -19 + finOffset);
      ctx.lineTo(side * 15, -13 + finOffset);
      ctx.lineTo(side * 10, -7 + finOffset);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Stepped obelisk ceramic chassis
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = '#ff8a4c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -27);
    ctx.lineTo(11, -15);
    ctx.lineTo(8, 0);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-11, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden brow trim
    ctx.fillStyle = THEME.colors.goldBright;
    ctx.fillRect(-5, -20, 10, 2);

    this._renderHazardEye(ctx, this.direction * 3.8, -13, 3.4);
  }

  _renderHazardEye(ctx, eyeX, eyeY, coreRadius) {
    const eyeGlow = ctx.createRadialGradient(eyeX, eyeY, 1, eyeX, eyeY, 10);
    eyeGlow.addColorStop(0, 'rgba(255, 130, 72, 0.8)');
    eyeGlow.addColorStop(1, 'rgba(255, 130, 72, 0)');
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff9a5c';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, coreRadius, 0, Math.PI * 2);
    ctx.fill();
  }
}
