import { THEME } from '../config/theme.js';

/**
 * Procedural animation controller and renderer for the Ceramic Aperture Seeker.
 * Smoothly blends between idle, running, and jumping/falling poses without
 * altering player physics or hitbox dimensions.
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
    const targetTilt = (player.vx / Math.max(1, player.moveSpeed)) * 0.14;
    this.tilt += (targetTilt - this.tilt) * (1 - Math.exp(-12 * dt));

    // Smooth vertical velocity factor (-1 rising, +1 falling)
    const targetVert = Math.max(-1, Math.min(1, player.vy / 620));
    this.verticalFactor += (targetVert - this.verticalFactor) * (1 - Math.exp(-10 * dt));
  }

  /**
   * Render the animated Aperture Seeker at its bottom-center anchor.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} player
   */
  render(ctx, player) {
    const cx = player.x + player.width * 0.5;
    const bottomY = player.y + player.height;
    const bodyW = player.width;
    const bodyH = player.height - 14;

    // Idle breathing vs running stride bob
    const idleBob = Math.sin(this.time * 2.6) * 1.3 * (1 - this.runBlend) * (1 - this.airBlend);
    const runBob = Math.abs(Math.sin(this.runCycle)) * -3.2 * this.runBlend;
    const airShift = this.verticalFactor * 1.8 * this.airBlend;
    const torsoBob = idleBob + runBob + airShift;

    // Cloak hem flare: widens slightly when falling or running
    const hemFlare =
      this.runBlend * 2.5 + Math.max(0, this.verticalFactor) * 4.5 * this.airBlend;
    const hemTrail = -player.facing * (this.runBlend * 3.5);

    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.scale(player.squashX, player.squashY);

    this._renderShadow(ctx, player);

    // Apply subtle lean around the feet
    ctx.save();
    ctx.rotate(this.tilt);

    this._renderFeet(ctx, player, torsoBob);
    this._renderCloak(ctx, bodyW, bodyH, torsoBob, hemFlare, hemTrail);
    this._renderHead(ctx, player, torsoBob);

    ctx.restore();
    ctx.restore();
  }

  _renderShadow(ctx, player) {
    // Fade shadow slightly as player rises, keep subtle anchor when grounded
    const alpha = player.isGrounded ? 0.35 : 0.14;
    const radiusX = player.isGrounded ? 14 : 10;
    ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, radiusX, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  _renderFeet(ctx, player, torsoBob) {
    const strideX = Math.sin(this.runCycle) * 7 * this.runBlend;
    const leftLift = Math.max(0, -Math.cos(this.runCycle)) * 4.5 * this.runBlend;
    const rightLift = Math.max(0, Math.cos(this.runCycle)) * 4.5 * this.runBlend;

    // Airborne foot tuck
    const airTuckY =
      this.airBlend * (this.verticalFactor < 0 ? -3.5 : -1.5);
    const airSpread = this.airBlend * 2;

    const leftX = -5 - strideX - airSpread * player.facing;
    const rightX = 5 + strideX + airSpread * player.facing;
    const leftY = -2 - leftLift + airTuckY + torsoBob * 0.15;
    const rightY = -2 - rightLift + airTuckY + torsoBob * 0.15;

    ctx.fillStyle = THEME.colors.goldPrimary;
    ctx.strokeStyle = THEME.colors.charcoal;
    ctx.lineWidth = 1;

    for (const [fx, fy] of [
      [leftX, leftY],
      [rightX, rightY],
    ]) {
      ctx.beginPath();
      ctx.ellipse(fx, fy, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  _renderCloak(ctx, bodyW, bodyH, torsoBob, hemFlare, hemTrail) {
    const topY = -bodyH + torsoBob;
    const bottomY = -3 + torsoBob * 0.35;

    const cloakGrad = ctx.createLinearGradient(0, topY, 0, bottomY);
    cloakGrad.addColorStop(0, THEME.colors.tealMid);
    cloakGrad.addColorStop(1, THEME.colors.tealDeep);

    ctx.fillStyle = cloakGrad;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-bodyW * 0.42, topY);
    ctx.lineTo(bodyW * 0.42, topY);
    ctx.lineTo(bodyW * 0.52 + hemFlare + hemTrail, bottomY);
    ctx.lineTo(-bodyW * 0.52 - hemFlare + hemTrail, bottomY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central golden chest trim
    ctx.fillStyle = THEME.colors.goldPrimary;
    ctx.fillRect(-1.5 + hemTrail * 0.25, topY + 4, 3, bodyH - 11);
  }

  _renderHead(ctx, player, torsoBob) {
    const headBob = torsoBob * 1.15;
    const headY = -player.height + 10 + headBob;
    const headX = player.facing * (this.runBlend * 1.5);

    // Ceramic mask / head
    ctx.fillStyle = THEME.colors.ceramicIvory;
    ctx.strokeStyle = THEME.colors.goldBright;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(headX, headY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing aperture visor eye
    const eyeX = headX + player.facing * 4;
    const eyeY = headY + this.verticalFactor * 1.4 * this.airBlend;

    ctx.fillStyle = THEME.colors.tealDeep;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Gentle core pulse while idle
    const pulse = 1.9 + Math.sin(this.time * 4) * 0.25 * (1 - this.runBlend);
    ctx.fillStyle = THEME.colors.goldBright;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, pulse, 0, Math.PI * 2);
    ctx.fill();
  }
}
