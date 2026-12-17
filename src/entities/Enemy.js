import { THEME } from '../config/theme.js';

/**
 * Patrolling temple sentinel construct that glides smoothly along a platform.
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
   */
  constructor({ platformY, minX, maxX, speed = 110, startX, direction = 1 }) {
    this.width = 30;
    this.height = 32;

    this.platformY = platformY;
    this.minX = minX;
    this.maxX = Math.max(minX + this.width, maxX - this.width);

    this.startX = startX ?? (this.minX + this.maxX) * 0.5;
    this.startDirection = direction >= 0 ? 1 : -1;

    this.x = this.startX;
    this.y = this.platformY - this.height;
    this.speed = speed;
    this.direction = this.startDirection;
    this.vx = this.direction * this.speed;
    this.time = Math.random() * Math.PI * 2;
  }

  reset() {
    this.x = this.startX;
    this.y = this.platformY - this.height;
    this.direction = this.startDirection;
    this.vx = this.direction * this.speed;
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
   * Render the patrolling sentinel construct.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const cx = this.x + this.width * 0.5;
    const bottomY = this.y + this.height;
    const hover = Math.sin(this.time * 4.2) * 2.5;

    ctx.save();
    ctx.translate(cx, bottomY);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, hover - 4);

    // Hovering obsidian ceramic hull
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

    // Inner teal armor plates
    ctx.fillStyle = THEME.colors.tealDeep;
    ctx.fillRect(-7, -20, 14, 12);

    // Glowing amber-crimson sentinel eye (faces patrol direction)
    const eyeX = this.direction * 4.5;
    const eyeY = -14;
    const eyeGlow = ctx.createRadialGradient(eyeX, eyeY, 1, eyeX, eyeY, 10);
    eyeGlow.addColorStop(0, 'rgba(255, 130, 72, 0.75)');
    eyeGlow.addColorStop(1, 'rgba(255, 130, 72, 0)');
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff9a5c';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
