/**
 * Smooth 2D camera with exponential damping, directional look-ahead,
 * and world-bounds clamping.
 */
export class Camera {
  /**
   * @param {object} [options]
   * @param {number} [options.followSpeed=7.5]
   * @param {number} [options.lookAheadX=64]
   * @param {number} [options.verticalBias=-40]
   */
  constructor(options = {}) {
    this.x = 0;
    this.y = 0;
    this.followSpeed = options.followSpeed ?? 7.5;
    this.lookAheadX = options.lookAheadX ?? 64;
    this.verticalBias = options.verticalBias ?? -40;

    this.viewport = { width: 800, height: 600 };
    this.bounds = { width: 2400, height: 1100 };
  }

  setViewport(width, height) {
    this.viewport.width = width;
    this.viewport.height = height;
    this._clamp();
  }

  setWorldBounds(width, height) {
    this.bounds.width = width;
    this.bounds.height = height;
    this._clamp();
  }

  /**
   * Snap camera immediately to a target center (e.g., on level load/reset).
   * @param {{ x: number, y: number, width: number, height: number }} target
   */
  snapTo(target) {
    const centerX = target.x + target.width * 0.5;
    const centerY = target.y + target.height * 0.5 + this.verticalBias;
    this.x = centerX - this.viewport.width * 0.5;
    this.y = centerY - this.viewport.height * 0.5;
    this._clamp();
  }

  /**
   * Smoothly follow a target entity.
   * @param {{ x: number, y: number, width: number, height: number, facing?: number }} target
   * @param {number} dt
   */
  follow(target, dt) {
    const facing = target.facing ?? 0;
    const targetCenterX = target.x + target.width * 0.5 + facing * this.lookAheadX;
    const targetCenterY = target.y + target.height * 0.5 + this.verticalBias;

    const desiredX = targetCenterX - this.viewport.width * 0.5;
    const desiredY = targetCenterY - this.viewport.height * 0.5;

    const blend = 1 - Math.exp(-this.followSpeed * dt);
    this.x += (desiredX - this.x) * blend;
    this.y += (desiredY - this.y) * blend;

    this._clamp();
  }

  _clamp() {
    const maxX = this.bounds.width - this.viewport.width;
    const maxY = this.bounds.height - this.viewport.height;

    if (maxX <= 0) {
      this.x = maxX * 0.5;
    } else {
      this.x = Math.max(0, Math.min(maxX, this.x));
    }

    if (maxY <= 0) {
      this.y = maxY * 0.5;
    } else {
      this.y = Math.max(0, Math.min(maxY, this.y));
    }
  }

  /**
   * Apply camera translation to canvas context.
   * @param {CanvasRenderingContext2D} ctx
   */
  apply(ctx) {
    ctx.save();
    ctx.translate(-Math.round(this.x), -Math.round(this.y));
  }

  /**
   * Restore canvas context after world rendering.
   * @param {CanvasRenderingContext2D} ctx
   */
  restore(ctx) {
    ctx.restore();
  }
}
