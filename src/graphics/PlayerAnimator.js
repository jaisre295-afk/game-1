import { THEME } from '../config/theme.js';

/**
 * Procedural animation controller and polished ceramic-hero renderer
 * for the Aperture Seeker. Preserves player hitbox and physics completely.
 */
export class PlayerAnimator {
  constructor() {
    this.time = 0;
    this.runCycle = 0;
    this.runBlend = 0;
    this.airBlend = 0;
    this.tilt = 0;
    this.verticalFactor = 0;
  }

  reset() {
    this.time = 0;
    this.runCycle = 0;
    this.runBlend = 0;
    this.airBlend = 0;
    this.tilt = 0;
    this.verticalFactor = 0;
  }

  /**
   * Advance animation state using read-only physics properties.
   * @param {number} dt
   * @param {{ vx: number, vy: number, moveSpeed: number, isGrounded: boolean, facing: number }} player
   */
  update(dt, player) {
    this.time += dt;

    const speedRatio = Math.min(1, Math.abs(player.vx) / Math.max(1, player.moveSpeed));
    const targetRun = player.isGrounded && speedRatio > 0.05 ? speedRatio : 0;
    const targetAir = player.isGrounded ? 0 : 1;

    const blendRate = 1 - Math.exp(-14 * dt);
    this.runBlend += (targetRun - this.runBlend) * blendRate;
    this.airBlend += (targetAir - this.airBlend) * blendRate;

    // Advance stride phase proportional to ground speed
    if (player.isGrounded && speedRatio > 0.02) {
      this.runCycle += dt * (7 + speedRatio * 9);
    }

    // Smooth forward lean into horizontal velocity
    const targetTilt = (player.vx / Math.max(1, player.moveSpeed)) * 0.13;
    this.tilt += (targetTilt - this.tilt) * (1 - Math.exp(-12 * dt));

    // Smooth vertical velocity factor (-1 rising, +1 falling)
    const targetVert = Math.max(-1, Math.min(1, player.vy / 620));
    this.verticalFactor += (targetVert - this.verticalFactor) * (1 - Math.exp(-10 * dt));
  }

  /**
   * Render the polished Ceramic Aperture Hero at its bottom-center anchor.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} player
   */
  render(ctx, player) {
    const cx = player.x + player.width * 0.5;
    const bottomY = player.y + player.height;
    const bodyW = player.width;
    const bodyH = player.height - 14;

    const idleBob = Math.sin(this.time * 2.6) * 1.2 * (1 - this.runBlend) * (1 - this.airBlend);
    const runBob = Math.abs(Math.sin(this.runCycle)) * -3.0 * this.runBlend;
    const airShift = this.verticalFactor * 1.6 * this.airBlend;
    const torsoBob = idleBob + runBob + airShift;

    const hemFlare =
      this.runBlend * 2.2 + Math.max(0, this.verticalFactor) * 4.2 * this.airBlend;
    const hemTrail = -player.facing * (this.runBlend * 3.2);

    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.scale(player.squashX, player.squashY);

    this._renderShadow(ctx, player);

    // Subtle lean around feet
    ctx.save();
    ctx.rotate(this.tilt);

    this._renderScarf(ctx, player, bodyH, torsoBob);
    this._renderBoots(ctx, player, torsoBob);
    this._renderArmorTunic(ctx, bodyW, bodyH, torsoBob, hemFlare, hemTrail);
    this._renderArm(ctx, player, bodyH, torsoBob);
    this._renderCeramicHead(ctx, player, torsoBob);

    ctx.restore();
    ctx.restore();
  }

  _renderShadow(ctx, player) {
    const alpha = player.isGrounded ? 0.36 : 0.14;
    const radiusX = player.isGrounded ? 14 : 10;
    ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, radiusX, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  _renderScarf(ctx, player, bodyH, torsoBob) {
    const neckY = -bodyH + 1 + torsoBob;
    const dir = -player.facing;
    const billow = 4 + this.runBlend * 11 + this.airBlend * 7;
    const wave = Math.sin(this.time * 7 + this.runCycle * 0.5) * (1.2 + this.runBlend * 2.6);
    const lift = -this.verticalFactor * 5 * this.airBlend;

    ctx.save();
    ctx.fillStyle = THEME.colors.tealGlow;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1.1;

    ctx.beginPath();
    ctx.moveTo(dir * 3, neckY);
    ctx.quadraticCurveTo(
      dir * (billow * 0.6),
      neckY + 3 + wave * 0.4 + lift * 0.5,
      dir * billow,
      neckY + 6 + wave + lift
    );
    ctx.lineTo(dir * (billow - 3), neckY + 11 + wave + lift);
    ctx.quadraticCurveTo(
      dir * (billow * 0.45),
      neckY + 8 + wave * 0.3 + lift * 0.4,
      dir * 2,
      neckY + 6
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderBoots(ctx, player, torsoBob) {
    const strideX = Math.sin(this.runCycle) * 7 * this.runBlend;
    const leftLift = Math.max(0, -Math.cos(this.runCycle)) * 4.5 * this.runBlend;
    const rightLift = Math.max(0, Math.cos(this.runCycle)) * 4.5 * this.runBlend;

    const airTuckY = this.airBlend * (this.verticalFactor < 0 ? -3.5 : -1.5);
    const airSpread = this.airBlend * 2;

    const leftX = -5 - strideX - airSpread * player.facing;
    const rightX = 5 + strideX + airSpread * player.facing;
    const leftY = -2.5 - leftLift + airTuckY + torsoBob * 0.15;
    const rightY = -2.5 - rightLift + airTuckY + torsoBob * 0.15;

    for (const [fx, fy] of [
      [leftX, leftY],
      [rightX, rightY],
    ]) {
      // Ceramic ivory shin guard
      ctx.fillStyle = THEME.colors.ceramicWarm;
      ctx.strokeStyle = THEME.colors.goldPrimary;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 4.4, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Golden toe cap highlight
      ctx.fillStyle = THEME.colors.goldBright;
      ctx.beginPath();
      ctx.arc(fx + player.facing * 1.8, fy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _renderArmorTunic(ctx, bodyW, bodyH, torsoBob, hemFlare, hemTrail) {
    const topY = -bodyH + torsoBob;
    const bottomY = -4 + torsoBob * 0.35;

    const tunicGrad = ctx.createLinearGradient(0, topY, 0, bottomY);
    tunicGrad.addColorStop(0, THEME.colors.tealMid);
    tunicGrad.addColorStop(0.55, THEME.colors.tealDeep);
    tunicGrad.addColorStop(1, THEME.colors.obsidian);

    ctx.fillStyle = tunicGrad;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-bodyW * 0.4, topY);
    ctx.lineTo(bodyW * 0.4, topY);
    ctx.lineTo(bodyW * 0.5 + hemFlare + hemTrail, bottomY);
    ctx.lineTo(-bodyW * 0.5 - hemFlare + hemTrail, bottomY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ceramic chestplate highlight
    ctx.fillStyle = THEME.colors.ceramicIvory;
    ctx.beginPath();
    ctx.moveTo(-5, topY + 2);
    ctx.lineTo(5, topY + 2);
    ctx.lineTo(3, topY + 11);
    ctx.lineTo(-3, topY + 11);
    ctx.closePath();
    ctx.fill();

    // Golden sash & center aperture line
    ctx.fillStyle = THEME.colors.goldBright;
    ctx.fillRect(-1.2, topY + 11, 2.4, bodyH - 17);

    // Belt / waist trim
    ctx.fillStyle = THEME.colors.goldPrimary;
    ctx.fillRect(-bodyW * 0.4, topY + 12, bodyW * 0.8, 2.2);
  }

  _renderArm(ctx, player, bodyH, torsoBob) {
    const shoulderX = -player.facing * 6;
    const shoulderY = -bodyH + 5 + torsoBob;

    const runSwing = Math.sin(this.runCycle + Math.PI) * 0.55 * this.runBlend;
    const airRaise = this.airBlend * (this.verticalFactor < 0 ? -0.45 : -0.75);
    const armAngle = runSwing + airRaise * player.facing;

    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(armAngle);

    // Ceramic shoulder pauldron
    ctx.fillStyle = THEME.colors.ceramicIvory;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Forearm & golden gauntlet cuff
    ctx.strokeStyle = THEME.colors.tealMid;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(player.facing * 2, 11);
    ctx.stroke();

    ctx.fillStyle = THEME.colors.goldBright;
    ctx.beginPath();
    ctx.arc(player.facing * 2, 11, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _renderCeramicHead(ctx, player, torsoBob) {
    const headBob = torsoBob * 1.15;
    const headY = -player.height + 10.5 + headBob;
    const headX = player.facing * (this.runBlend * 1.4);

    ctx.save();
    ctx.translate(headX, headY);

    // Porcelain mask dome
    const maskGrad = ctx.createRadialGradient(-2, -3, 2, 0, 0, 11);
    maskGrad.addColorStop(0, '#f5f0e6');
    maskGrad.addColorStop(0.7, THEME.colors.ceramicIvory);
    maskGrad.addColorStop(1, '#bfb5a2');

    ctx.fillStyle = maskGrad;
    ctx.strokeStyle = THEME.colors.goldBright;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Golden temple crest on top of mask
    ctx.fillStyle = THEME.colors.goldPrimary;
    ctx.beginPath();
    ctx.moveTo(-3.5, -9.5);
    ctx.lineTo(0, -14);
    ctx.lineTo(3.5, -9.5);
    ctx.closePath();
    ctx.fill();

    // Recessed dark-teal aperture visor
    const eyeX = player.facing * 4.2;
    const eyeY = this.verticalFactor * 1.3 * this.airBlend;

    ctx.fillStyle = THEME.colors.tealDeep;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Luminous golden iris core
    const pulse = 1.9 + Math.sin(this.time * 4) * 0.25 * (1 - this.runBlend);
    ctx.fillStyle = THEME.colors.goldBright;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
