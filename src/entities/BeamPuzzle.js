import { THEME } from '../config/theme.js';

/**
 * Rotatable ceramic-and-gold mirror pedestal that redirects an energy beam.
 */
export class BeamMirror {
  /**
   * @param {object} config
   * @param {number} config.x - Center X on platform
   * @param {number} config.platformY - Top Y of platform
   * @param {number} [config.initialAngleIndex=0] - Index into angles array
   */
  constructor({ x, platformY, initialAngleIndex = 0 }) {
    this.x = x;
    this.platformY = platformY;
    this.centerY = platformY - 36;
    this.radius = 18;

    // 4 clean 45-degree reflection orientations (normal/surface angles in radians)
    this.angles = [-Math.PI * 0.25, Math.PI * 0.25, 0, Math.PI * 0.5];
    this.initialAngleIndex = initialAngleIndex;
    this.angleIndex = initialAngleIndex;
    this.displayAngle = this.angles[this.angleIndex];
    this.playerNearby = false;
    this.time = 0;
  }

  reset() {
    this.angleIndex = this.initialAngleIndex;
    this.displayAngle = this.angles[this.angleIndex];
    this.playerNearby = false;
  }

  rotate() {
    this.angleIndex = (this.angleIndex + 1) % this.angles.length;
  }

  /**
   * Reflects a horizontal rightward beam (1, 0) based on current mirror orientation.
   * @returns {{ dx: number, dy: number }}
   */
  getReflectedDirection() {
    const angle = this.angles[this.angleIndex];
    // Mirror surface normal is perpendicular to surface angle
    const nx = Math.cos(angle + Math.PI * 0.5);
    const ny = Math.sin(angle + Math.PI * 0.5);
    // Incoming ray is (1, 0); R = I - 2(I·N)N
    const dot = nx;
    return {
      dx: 1 - 2 * dot * nx,
      dy: -2 * dot * ny,
    };
  }

  update(dt, player) {
    this.time += dt;
    const targetAngle = this.angles[this.angleIndex];
    this.displayAngle += (targetAngle - this.displayAngle) * (1 - Math.exp(-14 * dt));

    const px = player.x + player.width * 0.5;
    const py = player.y + player.height * 0.5;
    this.playerNearby = Math.hypot(px - this.x, py - this.centerY) <= 56;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.platformY);

    // Pedestal base
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = this.playerNearby ? THEME.colors.goldBright : THEME.colors.goldPrimary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-8, -26);
    ctx.lineTo(8, -26);
    ctx.lineTo(14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rotatable mirror housing
    ctx.save();
    ctx.translate(0, -36);
    ctx.rotate(this.displayAngle);

    ctx.fillStyle = THEME.colors.tealMid;
    ctx.strokeStyle = THEME.colors.goldBright;
    ctx.lineWidth = 2;
    ctx.fillRect(-16, -4, 32, 8);
    ctx.strokeRect(-16, -4, 32, 8);

    // Reflective ceramic-ivory face
    ctx.fillStyle = THEME.colors.ceramicIvory;
    ctx.fillRect(-13, -2, 26, 4);
    ctx.restore();

    // Clear "[E] Rotate" prompt when player is nearby
    if (this.playerNearby) {
      const bob = Math.sin(this.time * 4) * 2;
      ctx.font = '600 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(14, 18, 20, 0.85)';
      ctx.fillRect(-44, -76 + bob, 88, 18);
      ctx.strokeStyle = THEME.colors.goldBright;
      ctx.lineWidth = 1;
      ctx.strokeRect(-44, -76 + bob, 88, 18);
      ctx.fillStyle = THEME.colors.goldBright;
      ctx.fillText('[E] Rotate', 0, -63 + bob);
    }

    ctx.restore();
  }
}

/**
 * Temple crystal receiver that unlocks a PassageGate when hit by the energy beam.
 */
export class BeamReceiver {
  /**
   * @param {object} config
   * @param {number} config.x
   * @param {number} config.y
   * @param {import('./PressurePlate.js').PassageGate} [config.targetGate]
   */
  constructor({ x, y, targetGate = null }) {
    this.x = x;
    this.y = y;
    this.radius = 16;
    this.targetGate = targetGate;
    this.activated = false;
    this.glow = 0;
    this.time = 0;
  }

  reset() {
    this.activated = false;
    this.glow = 0;
    this.targetGate?.reset();
  }

  activate() {
    if (!this.activated) {
      this.activated = true;
      this.targetGate?.open();
      return true;
    }
    return false;
  }

  update(dt) {
    this.time += dt;
    const target = this.activated ? 1 : 0;
    this.glow += (target - this.glow) * (1 - Math.exp(-8 * dt));
    this.targetGate?.update(dt);
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Aura
    const auraR = 24 + this.glow * 16;
    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, auraR);
    aura.addColorStop(0, `rgba(242, 207, 126, ${0.25 + this.glow * 0.65})`);
    aura.addColorStop(1, 'rgba(59, 178, 191, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Outer ceramic ring
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = this.activated ? THEME.colors.goldBright : THEME.colors.tealBright;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner crystal core
    ctx.fillStyle = this.activated ? THEME.colors.goldBright : THEME.colors.tealMid;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

/**
 * Emits a glowing energy beam toward a BeamMirror and redirects it to a BeamReceiver.
 */
export class BeamEmitter {
  /**
   * @param {object} config
   * @param {number} config.x
   * @param {number} config.y
   * @param {BeamMirror} config.mirror
   * @param {BeamReceiver} config.receiver
   */
  constructor({ x, y, mirror, receiver }) {
    this.x = x;
    this.y = y;
    this.mirror = mirror;
    this.receiver = receiver;
    this.time = 0;
    this.beamEnd = { x: mirror.x, y: mirror.centerY };
  }

  reset() {
    this.mirror.reset();
    this.receiver.reset();
  }

  /**
   * Update emitter, mirror, receiver, and compute beam reflection.
   * @param {number} dt
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean} True if receiver was newly activated this frame
   */
  update(dt, player) {
    this.time += dt;
    this.mirror.update(dt, player);
    this.receiver.update(dt);

    const dir = this.mirror.getReflectedDirection();
    const startX = this.mirror.x;
    const startY = this.mirror.centerY;

    // Check if reflected ray hits the receiver
    const toRecX = this.receiver.x - startX;
    const toRecY = this.receiver.y - startY;
    const proj = toRecX * dir.dx + toRecY * dir.dy;

    let newlyActivated = false;
    if (proj > 0) {
      const closestX = startX + dir.dx * proj;
      const closestY = startY + dir.dy * proj;
      const dist = Math.hypot(closestX - this.receiver.x, closestY - this.receiver.y);
      if (dist <= this.receiver.radius + 6) {
        this.beamEnd = { x: this.receiver.x, y: this.receiver.y };
        newlyActivated = this.receiver.activate();
        return newlyActivated;
      }
    }

    // Otherwise extend beam 260px in reflected direction
    this.beamEnd = {
      x: startX + dir.dx * 260,
      y: startY + dir.dy * 260,
    };
    return false;
  }

  render(ctx) {
    // Draw glowing beam segments
    this._renderBeamSegment(ctx, this.x, this.y, this.mirror.x, this.mirror.centerY);
    this._renderBeamSegment(
      ctx,
      this.mirror.x,
      this.mirror.centerY,
      this.beamEnd.x,
      this.beamEnd.y
    );

    // Emitter housing
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.fillStyle = THEME.colors.obsidian;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-12, -12, 24, 24);
    ctx.strokeRect(-12, -12, 24, 24);

    ctx.fillStyle = THEME.colors.tealBright;
    ctx.beginPath();
    ctx.arc(6, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    this.mirror.render(ctx);
    this.receiver.render(ctx);
  }

  _renderBeamSegment(ctx, x1, y1, x2, y2) {
    const pulse = 0.75 + 0.25 * Math.sin(this.time * 8);

    ctx.save();
    ctx.lineCap = 'round';

    // Outer teal glow
    ctx.strokeStyle = `rgba(59, 178, 191, ${0.35 * pulse})`;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Bright golden-ivory core
    ctx.strokeStyle = this.receiver.activated ? THEME.colors.goldBright : THEME.colors.ceramicIvory;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.restore();
  }
}
