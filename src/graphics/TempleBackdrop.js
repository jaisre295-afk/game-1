import { THEME } from '../config/theme.js';

/**
 * Shared atmospheric backdrop renderer for the ancient futuristic ceramic temple.
 */
export class TempleBackdrop {
  constructor(moteCount = 36) {
    this.moteCount = moteCount;
    this.motes = [];
    this.time = 0;
    this.width = 0;
    this.height = 0;
  }

  resize(width, height) {
    const needsInit = this.motes.length === 0;
    this.width = width;
    this.height = height;

    if (needsInit && width > 0 && height > 0) {
      this._initMotes();
    }
  }

  _initMotes() {
    this.motes = Array.from({ length: this.moteCount }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      radius: 0.8 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 10,
      vy: -6 - Math.random() * 14,
      alpha: 0.15 + Math.random() * 0.45,
      isGold: Math.random() > 0.45,
    }));
  }

  update(dt) {
    this.time += dt;
    if (this.width === 0 || this.height === 0) return;

    for (const mote of this.motes) {
      mote.x += mote.vx * dt;
      mote.y += mote.vy * dt;

      if (mote.y < -10) {
        mote.y = this.height + 10;
        mote.x = Math.random() * this.width;
      }
      if (mote.x < -10) mote.x = this.width + 10;
      if (mote.x > this.width + 10) mote.x = -10;
    }
  }

  render(ctx, width, height) {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const maxRadius = Math.hypot(cx, cy);

    // Charcoal & deep teal radial gradient
    const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, maxRadius);
    bgGrad.addColorStop(0, THEME.colors.tealDeep);
    bgGrad.addColorStop(0.55, '#0c1d21');
    bgGrad.addColorStop(1, THEME.colors.charcoal);

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    this._renderCeramicGrid(ctx, width, height);
    this._renderMotes(ctx);
  }

  _renderCeramicGrid(ctx, width, height) {
    const tileSize = 64;
    const offsetX = (width % tileSize) * 0.5;
    const offsetY = (height % tileSize) * 0.5;

    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = THEME.colors.gridLine;

    ctx.beginPath();
    for (let x = offsetX; x <= width; x += tileSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = offsetY; y <= height; y += tileSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Subtle golden intersection nodes
    ctx.fillStyle = THEME.colors.gridAccent;
    for (let x = offsetX; x <= width; x += tileSize * 2) {
      for (let y = offsetY; y <= height; y += tileSize * 2) {
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    }
    ctx.restore();
  }

  _renderMotes(ctx) {
    ctx.save();
    for (const mote of this.motes) {
      ctx.globalAlpha = mote.alpha * (0.7 + 0.3 * Math.sin(this.time * 1.5 + mote.x));
      ctx.fillStyle = mote.isGold ? THEME.colors.goldBright : THEME.colors.tealBright;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
