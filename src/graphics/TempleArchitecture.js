import { THEME } from '../config/theme.js';

/**
 * Renders atmospheric background temple architecture across distinct rooms:
 * - Room 1 (0-840): Kiln Atrium (warm amber-gold glow, ceramic urns)
 * - Room 2 (840-1620): Sanctum Nave (teal lancet windows, central Aperture monument)
 * - Room 3 (1620-2500): Astral Gallery (suspended astrolabe rings, deep obsidian chasm)
 * - Room 4 (2500-3200): Iris Threshold (gilded ceremonial archways, light shafts)
 * Keeps low contrast so foreground gameplay remains crisp.
 */
export class TempleArchitecture {
  /**
   * @param {object} config
   * @param {{ width: number, height: number }} config.bounds
   * @param {{ x: number, width: number }[]} config.pillars
   */
  constructor({ bounds, pillars }) {
    this.bounds = bounds;
    this.pillars = pillars;
    this.lanterns = this._buildLanterns();
    this.glyphPanels = this._buildGlyphPanels();
    this.lightShafts = this._buildLightShafts();
  }

  _buildLanterns() {
    const positions = [380, 820, 1580, 1980, 2460, 2860];
    return positions.map((x, idx) => ({
      x,
      chainLength: 90 + (idx % 3) * 35,
      phase: idx * 1.1,
    }));
  }

  _buildGlyphPanels() {
    return [
      { x: 380, y: 420, kind: 'aperture' },
      { x: 820, y: 390, kind: 'diamond' },
      { x: 1580, y: 390, kind: 'diamond' },
      { x: 1980, y: 430, kind: 'rings' },
      { x: 2460, y: 410, kind: 'aperture' },
      { x: 2860, y: 395, kind: 'rings' },
    ];
  }

  _buildLightShafts() {
    return [
      { x: 260, width: 110, color: 'rgba(242, 207, 126, 0.05)' },
      { x: 1200, width: 180, color: 'rgba(59, 178, 191, 0.05)' },
      { x: 2050, width: 130, color: 'rgba(59, 178, 191, 0.04)' },
      { x: 2980, width: 150, color: 'rgba(242, 207, 126, 0.06)' },
    ];
  }

  /**
   * Render all background architectural layers.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} time
   */
  render(ctx, time) {
    this._renderRoomBackdrops(ctx);
    this._renderLightShafts(ctx, time);
    this._renderUpperCornice(ctx);
    this._renderRecessedArches(ctx);
    this._renderAstrolabes(ctx, time);
    this._renderGlyphPanels(ctx, time);
    this._renderPillars(ctx, time);
    this._renderDecorativeUrns(ctx);
    this._renderLanterns(ctx, time);
    this._renderCentralApertureMonument(ctx, 1200, 520, time);
  }

  _renderRoomBackdrops(ctx) {
    const h = this.bounds.height;
    ctx.save();

    // Room 1: Warm Kiln Atrium tint
    const kilnGrad = ctx.createLinearGradient(0, 0, 840, 0);
    kilnGrad.addColorStop(0, 'rgba(122, 51, 38, 0.16)');
    kilnGrad.addColorStop(1, 'rgba(122, 51, 38, 0)');
    ctx.fillStyle = kilnGrad;
    ctx.fillRect(0, 84, 840, h - 84);

    // Room 3: Deep Astral Obsidian Gallery
    ctx.fillStyle = 'rgba(6, 10, 14, 0.35)';
    ctx.fillRect(1620, 84, 880, h - 84);

    // Room 4: Gilded Iris Threshold glow
    const threshGrad = ctx.createLinearGradient(2500, 0, 3200, 0);
    threshGrad.addColorStop(0, 'rgba(201, 162, 77, 0)');
    threshGrad.addColorStop(1, 'rgba(201, 162, 77, 0.12)');
    ctx.fillStyle = threshGrad;
    ctx.fillRect(2500, 84, 700, h - 84);

    ctx.restore();
  }

  _renderLightShafts(ctx, time) {
    ctx.save();
    for (let i = 0; i < this.lightShafts.length; i++) {
      const shaft = this.lightShafts[i];
      const shimmer = 0.8 + 0.2 * Math.sin(time * 0.9 + i * 1.4);
      ctx.globalAlpha = shimmer;
      ctx.fillStyle = shaft.color;
      ctx.beginPath();
      ctx.moveTo(shaft.x - shaft.width * 0.35, 84);
      ctx.lineTo(shaft.x + shaft.width * 0.35, 84);
      ctx.lineTo(shaft.x + shaft.width * 0.85, this.bounds.height);
      ctx.lineTo(shaft.x - shaft.width * 0.05, this.bounds.height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _renderAstrolabes(ctx, time) {
    // Suspended golden astrolabe rings in Room 3 (Astral Gallery)
    const centers = [
      { x: 1920, y: 310, r: 64 },
      { x: 2290, y: 290, r: 52 },
    ];
    ctx.save();
    for (let i = 0; i < centers.length; i++) {
      const c = centers[i];
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(time * (0.14 + i * 0.06) * (i % 2 === 0 ? 1 : -1));
      ctx.strokeStyle = 'rgba(201, 162, 77, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(59, 178, 191, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, c.r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _renderDecorativeUrns(ctx) {
    const urns = [
      { x: 95, y: 860 },
      { x: 430, y: 860 },
      { x: 1715, y: 840 },
      { x: 2595, y: 740 },
      { x: 2965, y: 780 },
    ];
    ctx.save();
    for (const urn of urns) {
      ctx.save();
      ctx.translate(urn.x, urn.y);
      ctx.fillStyle = 'rgba(20, 42, 46, 0.65)';
      ctx.strokeStyle = 'rgba(201, 162, 77, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-7, -26);
      ctx.lineTo(7, -26);
      ctx.quadraticCurveTo(13, -12, 7, 0);
      ctx.lineTo(-7, 0);
      ctx.quadraticCurveTo(-13, -12, -7, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _renderUpperCornice(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 15, 18, 0.72)';
    ctx.fillRect(0, 0, this.bounds.width, 84);

    // Subtle golden frieze line
    ctx.fillStyle = 'rgba(201, 162, 77, 0.16)';
    ctx.fillRect(0, 82, this.bounds.width, 2);

    // Repeating ceramic frieze blocks
    ctx.fillStyle = 'rgba(20, 67, 74, 0.24)';
    for (let x = 24; x < this.bounds.width; x += 96) {
      ctx.fillRect(x, 52, 48, 22);
    }
    ctx.restore();
  }

  _renderRecessedArches(ctx) {
    ctx.save();
    const archSpacing = 380;
    for (let x = 180; x < this.bounds.width - 120; x += archSpacing) {
      ctx.fillStyle = 'rgba(9, 20, 24, 0.42)';
      ctx.strokeStyle = 'rgba(37, 122, 133, 0.14)';
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(x, this.bounds.height);
      ctx.lineTo(x, 340);
      ctx.arc(x + 110, 340, 110, Math.PI, 0, false);
      ctx.lineTo(x + 220, this.bounds.height);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner ceramic arch trim
      ctx.strokeStyle = 'rgba(201, 162, 77, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + 110, 340, 92, Math.PI, 0, false);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderGlyphPanels(ctx, time) {
    ctx.save();
    for (let i = 0; i < this.glyphPanels.length; i++) {
      const panel = this.glyphPanels[i];
      const pulse = 0.22 + 0.16 * Math.sin(time * 1.6 + i * 0.9);

      ctx.save();
      ctx.translate(panel.x, panel.y);

      // Recessed ceramic tablet
      ctx.fillStyle = 'rgba(12, 26, 30, 0.55)';
      ctx.strokeStyle = 'rgba(201, 162, 77, 0.15)';
      ctx.lineWidth = 1;
      ctx.fillRect(-34, -48, 68, 96);
      ctx.strokeRect(-34, -48, 68, 96);

      // Glowing ancient symbol
      ctx.strokeStyle = `rgba(59, 178, 191, ${pulse})`;
      ctx.fillStyle = `rgba(242, 207, 126, ${pulse * 0.85})`;
      ctx.lineWidth = 1.6;

      if (panel.kind === 'aperture') {
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillRect(-4, -4, 8, 8);
      } else if (panel.kind === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(16, 0);
        ctx.lineTo(0, 22);
        ctx.lineTo(-16, 0);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, -8, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 10, 12, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
    ctx.restore();
  }

  _renderPillars(ctx, time) {
    ctx.save();
    for (let i = 0; i < this.pillars.length; i++) {
      const pillar = this.pillars[i];
      const topY = 84;
      const height = this.bounds.height - 160;
      const centerX = pillar.x + pillar.width * 0.5;

      // Pillar shaft gradient
      const grad = ctx.createLinearGradient(pillar.x, 0, pillar.x + pillar.width, 0);
      grad.addColorStop(0, 'rgba(11, 38, 43, 0.52)');
      grad.addColorStop(0.5, 'rgba(20, 67, 74, 0.32)');
      grad.addColorStop(1, 'rgba(14, 18, 20, 0.56)');

      ctx.fillStyle = grad;
      ctx.fillRect(pillar.x, topY, pillar.width, height);

      // Stepped capital at top
      ctx.fillStyle = 'rgba(18, 32, 36, 0.7)';
      ctx.fillRect(pillar.x - 8, topY, pillar.width + 16, 18);
      ctx.fillStyle = 'rgba(201, 162, 77, 0.22)';
      ctx.fillRect(pillar.x - 8, topY + 18, pillar.width + 16, 2);

      // Golden ring bands along shaft
      ctx.fillStyle = 'rgba(201, 162, 77, 0.16)';
      ctx.fillRect(pillar.x - 2, topY + 180, pillar.width + 4, 4);
      ctx.fillRect(pillar.x - 2, topY + 460, pillar.width + 4, 4);

      // Subtle pulsing teal conduit line
      const conduitAlpha = 0.14 + 0.1 * Math.sin(time * 2 + i);
      ctx.fillStyle = `rgba(59, 178, 191, ${conduitAlpha})`;
      ctx.fillRect(centerX - 1.5, topY + 24, 3, height - 48);
    }
    ctx.restore();
  }

  _renderLanterns(ctx, time) {
    ctx.save();
    for (const lantern of this.lanterns) {
      const sway = Math.sin(time * 1.4 + lantern.phase) * 0.04;

      ctx.save();
      ctx.translate(lantern.x, 84);
      ctx.rotate(sway);

      // Suspension rod
      ctx.strokeStyle = 'rgba(201, 162, 77, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, lantern.chainLength);
      ctx.stroke();

      // Ceramic & gold lantern housing
      const ly = lantern.chainLength;
      ctx.fillStyle = THEME.colors.obsidian;
      ctx.strokeStyle = 'rgba(201, 162, 77, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-9, ly);
      ctx.lineTo(9, ly);
      ctx.lineTo(12, ly + 14);
      ctx.lineTo(0, ly + 24);
      ctx.lineTo(-12, ly + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft warm golden lantern glow
      const glow = ctx.createRadialGradient(0, ly + 12, 1, 0, ly + 12, 34);
      glow.addColorStop(0, 'rgba(242, 207, 126, 0.36)');
      glow.addColorStop(1, 'rgba(242, 207, 126, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, ly + 12, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(242, 207, 126, 0.78)';
      ctx.beginPath();
      ctx.arc(0, ly + 12, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  }

  _renderCentralApertureMonument(ctx, cx, cy, time) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer stone ring
    ctx.strokeStyle = 'rgba(201, 162, 77, 0.24)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 150, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating teal ceramic segments
    ctx.save();
    ctx.rotate(time * 0.18);
    ctx.strokeStyle = 'rgba(37, 122, 133, 0.35)';
    ctx.lineWidth = 10;
    ctx.setLineDash([44, 24]);
    ctx.beginPath();
    ctx.arc(0, 0, 122, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Counter-rotating golden iris ring
    ctx.save();
    ctx.rotate(-time * 0.28);
    ctx.strokeStyle = 'rgba(242, 207, 126, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([18, 14]);
    ctx.beginPath();
    ctx.arc(0, 0, 88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner ambient glow
    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 84);
    glow.addColorStop(0, 'rgba(242, 207, 126, 0.2)');
    glow.addColorStop(0.5, 'rgba(37, 122, 133, 0.14)');
    glow.addColorStop(1, 'rgba(11, 38, 43, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 84, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
