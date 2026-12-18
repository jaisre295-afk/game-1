import { THEME } from '../config/theme.js';

/**
 * Solid architectural platform in the ceramic temple.
 * Supports distinct visual types ('stone', 'golden', 'floating') while
 * keeping its AABB collision box (x, y, width, height) rock-solid.
 */
export class Platform {
  /**
   * @param {object} config
   * @param {number} config.x
   * @param {number} config.y
   * @param {number} config.width
   * @param {number} config.height
   * @param {'floor'|'ledge'|'altar'|'pillar'} [config.style='ledge']
   * @param {'stone'|'golden'|'floating'} [config.type]
   */
  constructor({ x, y, width, height, style = 'ledge', type, motion = null }) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.style = style;
    this.type = type ?? this._defaultTypeForStyle(style);

    this.motion = motion
      ? {
          startX: motion.startX ?? x,
          startY: motion.startY ?? y,
          endX: motion.endX ?? x,
          endY: motion.endY ?? y,
          speed: motion.speed ?? 1.1,
          phase: motion.phase ?? 0,
        }
      : null;

    this.time = 0;
    this.dx = 0;
    this.dy = 0;
  }

  reset() {
    this.time = 0;
    this.dx = 0;
    this.dy = 0;
    if (this.motion) {
      this.x = this.motion.startX;
      this.y = this.motion.startY;
    }
  }

  /**
   * Smoothly oscillate between start and end positions if motion is configured.
   * @param {number} dt
   */
  update(dt) {
    if (!this.motion) {
      this.dx = 0;
      this.dy = 0;
      return;
    }

    const prevX = this.x;
    const prevY = this.y;
    this.time += dt;

    // Smooth ease-in-out oscillation [0, 1]
    const t = 0.5 - 0.5 * Math.cos(this.time * this.motion.speed + this.motion.phase);
    this.x = this.motion.startX + (this.motion.endX - this.motion.startX) * t;
    this.y = this.motion.startY + (this.motion.endY - this.motion.startY) * t;

    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  _defaultTypeForStyle(style) {
    if (style === 'altar') return 'golden';
    if (style === 'ledge') return 'floating';
    return 'stone';
  }

  /**
   * Render the platform according to its type.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} [time=0]
   */
  render(ctx, time = 0) {
    ctx.save();
    if (this.type === 'golden') {
      this._renderGolden(ctx);
    } else if (this.type === 'floating') {
      this._renderFloatingCeramic(ctx, time);
    } else {
      this._renderStone(ctx);
    }
    ctx.restore();
  }

  _renderStone(ctx) {
    const { x, y, width, height, style } = this;

    // Weathered slate-charcoal stone gradient
    const stoneGrad = ctx.createLinearGradient(x, y, x, y + height);
    stoneGrad.addColorStop(0, '#232c30');
    stoneGrad.addColorStop(0.4, '#171e21');
    stoneGrad.addColorStop(1, THEME.colors.charcoal);
    ctx.fillStyle = stoneGrad;
    ctx.fillRect(x, y, width, height);

    // Chiseled stone block seams
    ctx.strokeStyle = 'rgba(10, 14, 16, 0.65)';
    ctx.lineWidth = 1.2;
    const blockW = 72;
    const rowH = 36;
    for (let row = 0; row * rowH < height; row++) {
      const ry = y + row * rowH;
      if (row > 0) {
        ctx.beginPath();
        ctx.moveTo(x, ry);
        ctx.lineTo(x + width, ry);
        ctx.stroke();
      }
      const stagger = (row % 2) * (blockW * 0.5);
      for (let bx = x + stagger + blockW; bx < x + width; bx += blockW) {
        ctx.beginPath();
        ctx.moveTo(bx, ry);
        ctx.lineTo(bx, Math.min(ry + rowH, y + height));
        ctx.stroke();
      }
    }

    // Top chiseled stone bevel & subtle teal mineral trim
    ctx.fillStyle = '#2d3b40';
    ctx.fillRect(x, y, width, 5);
    ctx.fillStyle = 'rgba(37, 122, 133, 0.5)';
    ctx.fillRect(x, y + 5, width, 2);

    // Subtle stone border
    ctx.strokeStyle = style === 'pillar' ? 'rgba(201, 162, 77, 0.4)' : 'rgba(143, 163, 166, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
  }

  _renderGolden(ctx) {
    const { x, y, width, height } = this;

    // Dark obsidian core
    const coreGrad = ctx.createLinearGradient(x, y, x, y + height);
    coreGrad.addColorStop(0, '#1b2022');
    coreGrad.addColorStop(1, '#0c0f10');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(x, y, width, height);

    // Brushed gold top plate
    const goldGrad = ctx.createLinearGradient(x, y, x + width, y);
    goldGrad.addColorStop(0, THEME.colors.goldPrimary);
    goldGrad.addColorStop(0.5, THEME.colors.goldBright);
    goldGrad.addColorStop(1, THEME.colors.goldPrimary);
    ctx.fillStyle = goldGrad;
    ctx.fillRect(x, y, width, Math.min(7, height * 0.35));

    // Engraved geometric gold filigree along face
    ctx.strokeStyle = 'rgba(242, 207, 126, 0.32)';
    ctx.lineWidth = 1.2;
    const step = 36;
    for (let gx = x + 18; gx < x + width - 12; gx += step) {
      const cy = y + Math.min(18, height * 0.55);
      ctx.beginPath();
      ctx.moveTo(gx - 6, cy);
      ctx.lineTo(gx, cy - 4);
      ctx.lineTo(gx + 6, cy);
      ctx.lineTo(gx, cy + 4);
      ctx.closePath();
      ctx.stroke();
    }

    // Gleaming golden border & corner brackets
    ctx.strokeStyle = THEME.colors.goldBright;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);

    ctx.fillStyle = THEME.colors.goldBright;
    ctx.fillRect(x + 3, y + 3, 4, 4);
    ctx.fillRect(x + width - 7, y + 3, 4, 4);
  }

  _renderFloatingCeramic(ctx, time) {
    const { x, y, width, height } = this;
    const pulse = 0.65 + 0.35 * Math.sin(time * 3.4 + x * 0.02);

    // Glowing teal levitation field beneath platform
    const fieldHeight = 14 + pulse * 4;
    const fieldGrad = ctx.createLinearGradient(x, y + height, x, y + height + fieldHeight);
    fieldGrad.addColorStop(0, `rgba(59, 178, 191, ${0.38 * pulse})`);
    fieldGrad.addColorStop(1, 'rgba(59, 178, 191, 0)');
    ctx.fillStyle = fieldGrad;
    ctx.fillRect(x + 10, y + height, Math.max(0, width - 20), fieldHeight);

    // Deep teal-glazed ceramic hull
    const ceramicGrad = ctx.createLinearGradient(x, y, x, y + height);
    ceramicGrad.addColorStop(0, THEME.colors.tealMid);
    ceramicGrad.addColorStop(0.65, THEME.colors.tealDeep);
    ceramicGrad.addColorStop(1, '#08191d');
    ctx.fillStyle = ceramicGrad;
    ctx.fillRect(x, y, width, height);

    // Porcelain ivory top glaze cap
    ctx.fillStyle = THEME.colors.ceramicIvory;
    ctx.fillRect(x, y, width, 4);

    // Golden inlay stripe beneath ivory glaze
    ctx.fillStyle = THEME.colors.goldPrimary;
    ctx.fillRect(x, y + 4, width, 2);

    // Glowing levitation emitter nodes on underside
    ctx.fillStyle = `rgba(242, 207, 126, ${0.65 + 0.35 * pulse})`;
    const nodeY = y + height - 3;
    ctx.fillRect(x + 14, nodeY, 10, 3);
    ctx.fillRect(x + width - 24, nodeY, 10, 3);

    // Crisp outer rim
    ctx.strokeStyle = 'rgba(59, 178, 191, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
  }
}
