import { THEME } from '../config/theme.js';
import { Checkpoint } from '../entities/Checkpoint.js';
import { Coin } from '../entities/Coin.js';
import { Enemy } from '../entities/Enemy.js';
import { ExitGate } from '../entities/ExitGate.js';
import { Platform } from './Platform.js';

/**
 * Defines the temple chamber layout, solid platforms, decorative
 * background architecture, and collectible resonance shards.
 */
export class TempleLevel {
  constructor() {
    this.bounds = { width: 2400, height: 1000 };
    this.spawnPoint = { x: 160, y: 780 };
    this.chamberName = '01 // Kiln Atrium';
    this.time = 0;

    this.platforms = this._buildPlatforms();
    this.pillars = this._buildPillars();
    this.shards = [];
    this.coins = [];
    this.enemies = this._buildEnemies();
    this.checkpoints = this._buildCheckpoints();
    this.exitGate = new ExitGate({ x: 2290, platformY: 860 });
    this.resetShards();
    this.resetCoins();
  }

  _buildPlatforms() {
    return [
      // Main temple floor (left, sunken center basin, right)
      new Platform({ x: 0, y: 860, width: 760, height: 140, style: 'floor' }),
      new Platform({ x: 760, y: 900, width: 880, height: 100, style: 'floor' }),
      new Platform({ x: 1640, y: 860, width: 760, height: 140, style: 'floor' }),

      // Left atrium stepped ledges
      new Platform({ x: 260, y: 750, width: 160, height: 26, style: 'ledge' }),
      new Platform({ x: 480, y: 650, width: 180, height: 26, style: 'ledge' }),
      new Platform({ x: 160, y: 550, width: 200, height: 26, style: 'ledge' }),

      // Central Aperture Altar & flanking steps
      new Platform({ x: 790, y: 780, width: 160, height: 26, style: 'ledge' }),
      new Platform({ x: 1450, y: 780, width: 160, height: 26, style: 'ledge' }),
      new Platform({ x: 1020, y: 690, width: 360, height: 34, style: 'altar' }),

      // Upper sanctum bridges
      new Platform({ x: 680, y: 560, width: 220, height: 24, style: 'ledge' }),
      new Platform({ x: 1500, y: 560, width: 220, height: 24, style: 'ledge' }),
      new Platform({ x: 1090, y: 460, width: 220, height: 26, style: 'altar' }),

      // Right wing ledges
      new Platform({ x: 1820, y: 740, width: 180, height: 26, style: 'ledge' }),
      new Platform({ x: 2050, y: 630, width: 210, height: 26, style: 'ledge' }),
      new Platform({ x: 1800, y: 510, width: 170, height: 26, style: 'ledge' }),
    ];
  }

  _buildPillars() {
    return [
      { x: 120, width: 54 },
      { x: 540, width: 48 },
      { x: 960, width: 60 },
      { x: 1440, width: 60 },
      { x: 1860, width: 48 },
      { x: 2240, width: 54 },
    ];
  }

  resetShards() {
    const positions = [
      { x: 340, y: 705 },
      { x: 570, y: 605 },
      { x: 260, y: 505 },
      { x: 870, y: 735 },
      { x: 1200, y: 640 },
      { x: 1200, y: 410 },
      { x: 1910, y: 695 },
      { x: 2155, y: 585 },
      { x: 1885, y: 465 },
    ];

    this.shards = positions.map((pos, idx) => ({
      x: pos.x,
      y: pos.y,
      radius: 9,
      phase: idx * 0.7,
      collected: false,
    }));
  }

  resetCoins() {
    const positions = [
      // Starting floor
      { x: 300, y: 828 },
      { x: 360, y: 828 },
      // Left ledges
      { x: 520, y: 616 },
      { x: 210, y: 516 },
      // Sunken center basin
      { x: 1020, y: 868 },
      { x: 1200, y: 868 },
      { x: 1380, y: 868 },
      // Central altar & upper bridges
      { x: 1120, y: 656 },
      { x: 1280, y: 656 },
      { x: 760, y: 526 },
      { x: 1610, y: 526 },
      // Right wing platforms & floor
      { x: 1530, y: 746 },
      { x: 1850, y: 828 },
      { x: 2100, y: 596 },
    ];

    this.coins = positions.map((pos, idx) => new Coin(pos.x, pos.y, idx * 0.55));
  }

  _buildEnemies() {
    return [
      // Sunken center basin floor patrol
      new Enemy({ platformY: 900, minX: 800, maxX: 1600, speed: 120, direction: 1 }),
      // Left mid ledge patrol
      new Enemy({ platformY: 650, minX: 492, maxX: 648, speed: 85, direction: -1 }),
      // Upper right sanctum bridge patrol
      new Enemy({ platformY: 560, minX: 1512, maxX: 1708, speed: 95, direction: 1 }),
      // Right wing floor patrol
      new Enemy({ platformY: 860, minX: 1700, maxX: 2220, speed: 130, direction: -1 }),
    ];
  }

  _buildCheckpoints() {
    return [
      new Checkpoint({ x: 260, platformY: 550 }),
      new Checkpoint({ x: 1200, platformY: 690 }),
      new Checkpoint({ x: 1910, platformY: 740 }),
    ];
  }

  resetCheckpointsAndEnemies() {
    for (const checkpoint of this.checkpoints) {
      checkpoint.reset();
    }
    for (const enemy of this.enemies) {
      enemy.reset();
    }
  }

  update(dt) {
    this.time += dt;
    for (const coin of this.coins) {
      coin.update(dt);
    }
    for (const enemy of this.enemies) {
      enemy.update(dt);
    }
    for (const checkpoint of this.checkpoints) {
      checkpoint.update(dt);
    }
    this.exitGate.update(dt);
  }

  /**
   * Check if player overlaps any uncollected resonance shards.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {number} Number of newly collected shards this frame
   */
  collectShards(player) {
    const px = player.x + player.width * 0.5;
    const py = player.y + player.height * 0.5;
    let collectedCount = 0;

    for (const shard of this.shards) {
      if (shard.collected) continue;
      const dist = Math.hypot(px - shard.x, py - shard.y);
      if (dist <= shard.radius + 20) {
        shard.collected = true;
        collectedCount += 1;
      }
    }

    return collectedCount;
  }

  /**
   * Activate any checkpoint touched by the player and return its spawn point if newly activated.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {{ x: number, y: number }|null}
   */
  updateCheckpoints(player) {
    for (const checkpoint of this.checkpoints) {
      if (checkpoint.tryActivate(player)) {
        return checkpoint.getSpawnPoint();
      }
    }
    return null;
  }

  /**
   * Return true if the player collides with any patrolling enemy.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  checkEnemyCollision(player) {
    return this.enemies.some((enemy) => enemy.overlaps(player));
  }

  /**
   * Return true if the player has reached the glowing iris exit gate.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  checkExitGate(player) {
    return this.exitGate.overlaps(player);
  }

  /**
   * Check if player touches any uncollected golden ceramic coins.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {number} Number of newly collected coins this frame
   */
  collectCoins(player) {
    let collectedCount = 0;
    for (const coin of this.coins) {
      if (coin.tryCollect(player)) {
        collectedCount += 1;
      }
    }
    return collectedCount;
  }

  /**
   * Activate any checkpoint touched by the player and return its spawn point if newly activated.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {{ x: number, y: number }|null}
   */
  updateCheckpoints(player) {
    for (const checkpoint of this.checkpoints) {
      if (checkpoint.tryActivate(player)) {
        return checkpoint.getSpawnPoint();
      }
    }
    return null;
  }

  /**
   * Return true if the player collides with any patrolling enemy.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  checkEnemyCollision(player) {
    return this.enemies.some((enemy) => enemy.overlaps(player));
  }

  /**
   * Return true if the player has reached the glowing iris exit gate.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  checkExitGate(player) {
    return this.exitGate.overlaps(player);
  }

  /**
   * Render background temple architecture (non-solid).
   * @param {CanvasRenderingContext2D} ctx
   */
  renderBackground(ctx) {
    this._renderPillars(ctx);
    this._renderCentralApertureMonument(ctx, 1200, 520);
  }

  /**
   * Render solid platforms and interactive shards.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderForeground(ctx) {
    for (const platform of this.platforms) {
      platform.render(ctx);
    }
    for (const checkpoint of this.checkpoints) {
      checkpoint.render(ctx);
    }
    this.exitGate.render(ctx);
    this._renderShards(ctx);
    for (const coin of this.coins) {
      coin.render(ctx, this.time);
    }
    for (const enemy of this.enemies) {
      enemy.render(ctx);
    }
  }

  _renderPillars(ctx) {
    ctx.save();
    for (const pillar of this.pillars) {
      const grad = ctx.createLinearGradient(pillar.x, 0, pillar.x + pillar.width, 0);
      grad.addColorStop(0, 'rgba(11, 38, 43, 0.45)');
      grad.addColorStop(0.5, 'rgba(20, 67, 74, 0.28)');
      grad.addColorStop(1, 'rgba(14, 18, 20, 0.5)');

      ctx.fillStyle = grad;
      ctx.fillRect(pillar.x, 80, pillar.width, this.bounds.height - 180);

      // Vertical golden conduit strip
      ctx.fillStyle = 'rgba(201, 162, 77, 0.18)';
      ctx.fillRect(pillar.x + pillar.width * 0.5 - 1, 100, 2, this.bounds.height - 220);
    }
    ctx.restore();
  }

  _renderCentralApertureMonument(ctx, cx, cy) {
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
    ctx.rotate(this.time * 0.18);
    ctx.strokeStyle = 'rgba(37, 122, 133, 0.35)';
    ctx.lineWidth = 10;
    ctx.setLineDash([44, 24]);
    ctx.beginPath();
    ctx.arc(0, 0, 122, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Counter-rotating golden iris ring
    ctx.save();
    ctx.rotate(-this.time * 0.28);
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

  _renderShards(ctx) {
    ctx.save();
    for (const shard of this.shards) {
      if (shard.collected) continue;

      const bob = Math.sin(this.time * 2.8 + shard.phase) * 4;
      const sx = shard.x;
      const sy = shard.y + bob;

      ctx.save();
      ctx.translate(sx, sy);

      // Halo
      const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, 18);
      halo.addColorStop(0, 'rgba(242, 207, 126, 0.55)');
      halo.addColorStop(1, 'rgba(242, 207, 126, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      // Diamond ceramic-gold shard
      ctx.fillStyle = THEME.colors.goldBright;
      ctx.strokeStyle = THEME.colors.ceramicIvory;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -shard.radius);
      ctx.lineTo(shard.radius * 0.72, 0);
      ctx.lineTo(0, shard.radius);
      ctx.lineTo(-shard.radius * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
    ctx.restore();
  }
}
