import { THEME } from '../config/theme.js';

/**
 * Solid architectural platform in the ceramic temple.
 */
export class Platform {
  /**
   * @param {object} config
   * @param {number} config.x
   * @param {number} config.y
   * @param {number} config.width
   * @param {number} config.height
   * @param {'floor'|'ledge'|'altar'|'pillar'} [config.style='ledge']
   */
  constructor({ x, y, width, height, style = 'ledge' }) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.style = style;
  }

  /**
   * Render the platform with dark obsidian ceramic body, teal glaze trim, and gold inlays.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const { x, y, width, height, style } = this;

    ctx.save();

    // Base ceramic stone body
    const bodyGrad = ctx.createLinearGradient(x, y, x, y + height);
    bodyGrad.addColorStop(0, '#182226');
    bodyGrad.addColorStop(1, THEME.colors.charcoal);
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x, y, width, height);

    // Subtle vertical ceramic panel seams
    ctx.strokeStyle = 'rgba(37, 122, 133, 0.16)';
    ctx.lineWidth = 1;
    const seamSpacing = 64;
    for (let sx = x + seamSpacing; sx < x + width; sx += seamSpacing) {
      ctx.beginPath();
      ctx.moveTo(sx, y + 6);
      ctx.lineTo(sx, y + height - 2);
      ctx.stroke();
    }

    // Teal glazed top cap
    const capHeight = Math.min(8, height * 0.35);
    ctx.fillStyle = style === 'altar' ? THEME.colors.tealGlow : THEME.colors.tealMid;
    ctx.fillRect(x, y, width, capHeight);

    // Golden top rim line
    ctx.fillStyle = style === 'altar' ? THEME.colors.goldBright : THEME.colors.goldPrimary;
    ctx.fillRect(x, y, width, 2);

    // Outer border
    ctx.strokeStyle = 'rgba(201, 162, 77, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);

    // Corner golden rivets on ledges and altars
    if (style !== 'floor' && width >= 48 && height >= 18) {
      ctx.fillStyle = THEME.colors.goldPrimary;
      ctx.fillRect(x + 6, y + capHeight + 4, 3, 3);
      ctx.fillRect(x + width - 9, y + capHeight + 4, 3, 3);
    }

    ctx.restore();
  }
}
