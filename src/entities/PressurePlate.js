import { THEME } from '../config/theme.js';

/**
 * Ceramic temple pressure plate that depresses when stepped on,
 * emits a golden activation pulse, and opens a linked PassageGate.
 */
export class PressurePlate {
  /**
   * @param {object} config
   * @param {number} config.x - Center X on platform
   * @param {number} config.platformY - Top Y of the platform
   * @param {PassageGate} [config.targetGate]
   */
  constructor({ x, platformY, targetGate = null }) {
    this.x = x;
    this.platformY = platformY;
    this.width = 48;
    this.height = 10;
    this.targetGate = targetGate;

    this.activated = false;
    this.pressProgress = 0;
    this.pulseTimer = 0;
    this.pulseDuration = 0.55;
    this.time = 0;
  }

  reset() {
    this.activated = false;
    this.pressProgress = 0;
    this.pulseTimer = 0;
    this.targetGate?.reset();
  }

  update(dt) {
    this.time += dt;
    const targetPress = this.activated ? 1 : 0;
    this.pressProgress += (targetPress - this.pressProgress) * (1 - Math.exp(-12 * dt));

    if (this.activated && this.pulseTimer < this.pulseDuration) {
      this.pulseTimer = Math.min(this.pulseDuration, this.pulseTimer + dt);
    }

    this.targetGate?.update(dt);
  }

  /**
   * Activate the pressure plate when the player steps on it.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean} True on the frame it becomes newly activated
   */
  tryActivate(player) {
    if (this.activated) return false;

    const left = this.x - this.width * 0.5;
    const top = this.platformY - this.height - 4;
    const overlaps =
      player.x < left + this.width &&
      player.x + player.width > left &&
      player.y < this.platformY &&
      player.y + player.height > top;

    if (overlaps) {
      this.activated = true;
      this.pulseTimer = 0;
      this.targetGate?.open();
      return true;
    }

    return false;
  }

  render(ctx) {
    const cx = this.x;
    const baseY = this.platformY;
    const depress = this.pressProgress * 5;
    const plateH = Math.max(4, this.height - depress);

    ctx.save();

    // Glowing conduit line to linked passage gate
    if (this.targetGate) {
      this._renderConduit(ctx, cx, baseY - 2, this.targetGate);
    }

    ctx.translate(cx, baseY);

    // Ambient glow around plate
    const glowAlpha = this.activated ? 0.55 + 0.15 * Math.sin(this.time * 4) : 0.2;
    const aura = ctx.createRadialGradient(0, -4, 4, 0, -4, 42);
    aura.addColorStop(0, `rgba(242, 207, 126, ${glowAlpha})`);
    aura.addColorStop(0.6, `rgba(59, 178, 191, ${glowAlpha * 0.4})`);
    aura.addColorStop(1, 'rgba(59, 178, 191, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -4, 42, 0, Math.PI * 2);
    ctx.fill();

    // Activation expanding golden ring
    if (this.activated && this.pulseTimer < this.pulseDuration) {
      const t = this.pulseTimer / this.pulseDuration;
      const easeOut = 1 - Math.pow(1 - t, 3);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = THEME.colors.goldBright;
      ctx.lineWidth = 2.5 * (1 - t);
      ctx.beginPath();
      ctx.arc(0, -4, 12 + easeOut * 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Obsidian base socket
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.fillRect(-this.width * 0.5 - 4, -4, this.width + 8, 4);

    // Movable ceramic & gold pressure pad
    ctx.fillStyle = this.activated ? THEME.colors.tealGlow : THEME.colors.tealMid;
    ctx.strokeStyle = this.activated ? THEME.colors.goldBright : THEME.colors.goldPrimary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.rect(-this.width * 0.5, -plateH, this.width, plateH);
    ctx.fill();
    ctx.stroke();

    // Center glowing rune strip
    ctx.fillStyle = this.activated ? THEME.colors.goldBright : 'rgba(242, 207, 126, 0.45)';
    ctx.fillRect(-12, -plateH + 1.5, 24, 2.5);

    ctx.restore();
  }

  _renderConduit(ctx, startX, startY, gate) {
    const endX = gate.x + gate.width * 0.5;
    const endY = gate.y + gate.height;

    ctx.save();
    ctx.strokeStyle = this.activated
      ? 'rgba(242, 207, 126, 0.55)'
      : 'rgba(37, 122, 133, 0.25)';
    ctx.lineWidth = this.activated ? 2.5 : 1.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = this.activated ? -this.time * 28 : 0;

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX, startY + 14);
    ctx.lineTo(endX, startY + 14);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Solid ceramic barrier that slides open smoothly when its PressurePlate is activated,
 * displaying a clear "PASSAGE OPEN" indicator.
 */
export class PassageGate {
  /**
   * @param {object} config
   * @param {number} config.x
   * @param {number} config.y
   * @param {number} [config.width=28]
   * @param {number} [config.height=105]
   */
  constructor({ x, y, width = 28, height = 105 }) {
    this.x = x;
    this.y = y;
    this.startY = y;
    this.width = width;
    this.height = height;

    this.isOpen = false;
    this.openProgress = 0;
    this.bannerTimer = 0;
    this.bannerDuration = 2.2;
    this.time = 0;
  }

  get isSolid() {
    return this.openProgress < 0.75;
  }

  reset() {
    this.isOpen = false;
    this.openProgress = 0;
    this.y = this.startY;
    this.bannerTimer = 0;
  }

  open() {
    if (!this.isOpen) {
      this.isOpen = true;
      this.bannerTimer = this.bannerDuration;
    }
  }

  update(dt) {
    this.time += dt;
    const target = this.isOpen ? 1 : 0;
    this.openProgress += (target - this.openProgress) * (1 - Math.exp(-5 * dt));
    this.y = this.startY - this.openProgress * (this.height - 8);

    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    }
  }

  render(ctx) {
    ctx.save();

    // Doorway frame
    ctx.strokeStyle = this.isOpen ? 'rgba(242, 207, 126, 0.45)' : 'rgba(201, 162, 77, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(this.x - 2, this.startY - 2, this.width + 4, this.height + 4);

    // Sliding ceramic gate slab
    const grad = ctx.createLinearGradient(this.x, this.y, this.x + this.width, this.y);
    grad.addColorStop(0, THEME.colors.tealDeep);
    grad.addColorStop(0.5, THEME.colors.obsidian);
    grad.addColorStop(1, THEME.colors.tealDeep);

    ctx.fillStyle = grad;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    ctx.strokeStyle = this.isOpen ? THEME.colors.goldBright : THEME.colors.goldPrimary;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.width - 1, this.height - 1);

    // Glowing lock/unlock rune in center of gate
    const runeY = this.y + this.height * 0.5;
    const runeX = this.x + this.width * 0.5;
    ctx.fillStyle = this.isOpen ? THEME.colors.goldBright : THEME.colors.tealBright;
    ctx.beginPath();
    ctx.arc(runeX, runeY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Clear visual "PASSAGE OPEN" indicator when unlocked
    if (this.bannerTimer > 0) {
      const alpha = Math.min(1, this.bannerTimer * 1.4);
      const floatY = this.startY - 22 - (1 - this.bannerTimer / this.bannerDuration) * 10;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '600 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(14, 18, 20, 0.85)';
      ctx.fillRect(runeX - 58, floatY - 13, 116, 18);
      ctx.strokeStyle = THEME.colors.goldBright;
      ctx.lineWidth = 1;
      ctx.strokeRect(runeX - 58, floatY - 13, 116, 18);
      ctx.fillStyle = THEME.colors.goldBright;
      ctx.fillText('PASSAGE OPEN', runeX, floatY);
      ctx.restore();
    }

    ctx.restore();
  }
}
