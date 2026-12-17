import { THEME } from '../config/theme.js';
import { Checkpoint } from '../entities/Checkpoint.js';
import { Coin } from '../entities/Coin.js';
import { Enemy } from '../entities/Enemy.js';
import { ExitGate } from '../entities/ExitGate.js';
import { Platform } from './Platform.js';

/**
 * Defines the temple chamber layout, solid platforms, obstacles, decorative
 * background architecture, collectibles, enemies, checkpoints, and exit gate.
 */
export class TempleLevel {
  constructor() {
    this.bounds = { width: 3200, height: 1050 };
    this.spawnPoint = { x: 120, y: 790 };
    this.chamberName = '01 // Kiln Atrium';
    this.time = 0;

    this.platforms = this._buildPlatforms();
    this.pillars = this._buildPillars();
    this.shards = [];
    this.coins = [];
    this.enemies = this._buildEnemies();
    this.checkpoints = this._buildCheckpoints();
    this.exitGate = new ExitGate({ x: 3120, platformY: 780 });

    this.resetShards();
    this.resetCoins();
  }

  _buildPlatforms() {
    return [
      // Zone 1: Entry Courtyard (warm-up floor & gentle first gap)
      new Platform({ x: 0, y: 860, width: 480, height: 190, style: 'floor' }),
      new Platform({ x: 590, y: 820, width: 190, height: 230, style: 'floor' }),

      // Optional upper courtyard ledges
      new Platform({ x: 240, y: 760, width: 150, height: 24, style: 'ledge' }),
      new Platform({ x: 430, y: 670, width: 160, height: 24, style: 'ledge' }),
      new Platform({ x: 200, y: 580, width: 180, height: 24, style: 'ledge' }),

      // Zone 2: Sunken Kiln Basin & Central Aperture Altar
      new Platform({ x: 860, y: 900, width: 680, height: 150, style: 'floor' }),
      new Platform({ x: 1170, y: 825, width: 56, height: 75, style: 'pillar' }), // Hop-over obstacle
      new Platform({ x: 840, y: 780, width: 150, height: 24, style: 'ledge' }),
      new Platform({ x: 1080, y: 700, width: 240, height: 32, style: 'altar' }),
      new Platform({ x: 1410, y: 780, width: 150, height: 24, style: 'ledge' }),

      // Zone 3: Suspended Terraces & Forgiving Lower Route
      new Platform({ x: 1650, y: 840, width: 210, height: 210, style: 'floor' }),
      new Platform({ x: 1960, y: 760, width: 190, height: 26, style: 'ledge' }),
      new Platform({ x: 2240, y: 675, width: 210, height: 26, style: 'ledge' }),
      // Forgiving lower basin path below suspended terraces
      new Platform({ x: 2020, y: 900, width: 280, height: 150, style: 'floor' }),
      new Platform({ x: 2380, y: 820, width: 140, height: 230, style: 'floor' }),

      // Zone 4: Sanctum Approach, Obstacle Block & Exit Dais
      new Platform({ x: 2550, y: 740, width: 260, height: 310, style: 'floor' }),
      new Platform({ x: 2660, y: 685, width: 48, height: 55, style: 'pillar' }), // Hop-over obstacle
      new Platform({ x: 2680, y: 560, width: 200, height: 24, style: 'altar' }), // Bonus high overlook
      new Platform({ x: 2925, y: 780, width: 275, height: 270, style: 'floor' }),
    ];
  }

  _buildPillars() {
    return [
      { x: 140, width: 52 },
      { x: 640, width: 48 },
      { x: 1020, width: 58 },
      { x: 1360, width: 58 },
      { x: 1740, width: 48 },
      { x: 2140, width: 52 },
      { x: 2620, width: 52 },
      { x: 3040, width: 54 },
    ];
  }

  resetShards() {
    const positions = [
      { x: 315, y: 715 },
      { x: 510, y: 625 },
      { x: 290, y: 535 },
      { x: 915, y: 735 },
      { x: 1200, y: 645 },
      { x: 1485, y: 735 },
      { x: 1755, y: 790 },
      { x: 2345, y: 630 },
      { x: 2780, y: 515 },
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
      // Zone 1
      { x: 260, y: 826 },
      { x: 330, y: 826 },
      { x: 685, y: 786 },
      { x: 510, y: 636 },
      // Zone 2
      { x: 1020, y: 866 },
      { x: 1198, y: 786 },
      { x: 1380, y: 866 },
      { x: 1140, y: 664 },
      { x: 1260, y: 664 },
      // Zone 3
      { x: 1755, y: 806 },
      { x: 2160, y: 866 },
      { x: 2310, y: 640 },
      { x: 2380, y: 640 },
      // Zone 4
      { x: 2684, y: 648 },
      { x: 2740, y: 526 },
      { x: 2820, y: 526 },
    ];

    this.coins = positions.map((pos, idx) => new Coin(pos.x, pos.y, idx * 0.55));
  }

  _buildEnemies() {
    return [
      // Zone 2: Sunken basin patrols on either side of the central pillar obstacle
      new Enemy({ platformY: 900, minX: 880, maxX: 1155, speed: 95, direction: 1 }),
      new Enemy({ platformY: 900, minX: 1240, maxX: 1525, speed: 95, direction: -1 }),
      // Zone 3: Suspended terrace patrol
      new Enemy({ platformY: 675, minX: 2255, maxX: 2435, speed: 85, direction: 1 }),
      // Zone 4: Sanctum dais guard before the Exit Gate
      new Enemy({ platformY: 780, minX: 2940, maxX: 3075, speed: 85, direction: -1 }),
    ];
  }

  _buildCheckpoints() {
    return [
      new Checkpoint({ x: 290, platformY: 580 }),
      new Checkpoint({ x: 1200, platformY: 700 }),
      new Checkpoint({ x: 2055, platformY: 760 }),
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
   * Render solid platforms, obstacles, checkpoints, collectibles, enemies, and exit gate.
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
