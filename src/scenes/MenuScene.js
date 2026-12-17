import { THEME } from '../config/theme.js';

/**
 * Animated canvas backdrop for the Main Menu.
 */
export class MenuScene {
  /**
   * @param {import('../graphics/TempleBackdrop.js').TempleBackdrop} backdrop
   */
  constructor(backdrop) {
    this.backdrop = backdrop;
    this.time = 0;
  }

  enter() {
    // Ready for menu display
  }

  onResize(viewport) {
    this.backdrop.resize(viewport.width, viewport.height);
  }

  update(dt) {
    this.time += dt;
    this.backdrop.update(dt);
  }

  render(ctx, viewport) {
    const { width, height } = viewport;
    this.backdrop.render(ctx, width, height);
    this._renderApertureRings(ctx, width * 0.5, height * 0.5, Math.min(width, height) * 0.34);
  }

  _renderApertureRings(ctx, cx, cy, baseRadius) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer ceramic ring
    ctx.save();
    ctx.rotate(this.time * 0.08);
    ctx.strokeStyle = 'rgba(201, 162, 77, 0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([28, 14, 8, 14]);
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Middle teal-glazed segmented ring
    ctx.save();
    ctx.rotate(-this.time * 0.14);
    ctx.strokeStyle = 'rgba(37, 122, 133, 0.45)';
    ctx.lineWidth = 6;
    ctx.setLineDash([42, 22]);
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner golden aperture iris
    ctx.save();
    ctx.rotate(this.time * 0.22);
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.5;
    const blades = 8;
    const innerR = baseRadius * 0.48;
    for (let i = 0; i < blades; i++) {
      const angle = (i / blades) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * innerR * 0.55, Math.sin(angle) * innerR * 0.55);
      ctx.lineTo(Math.cos(angle + 0.35) * innerR, Math.sin(angle + 0.35) * innerR);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }
}
