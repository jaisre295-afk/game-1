import { THEME } from '../config/theme.js';
import { BeamEmitter, BeamMirror, BeamReceiver } from '../entities/BeamPuzzle.js';
import { Checkpoint } from '../entities/Checkpoint.js';
import { Coin } from '../entities/Coin.js';
import { Enemy } from '../entities/Enemy.js';
import { ExitGate } from '../entities/ExitGate.js';
import { FallingStone, FireVent } from '../entities/Hazards.js';
import { PassageGate, PressurePlate } from '../entities/PressurePlate.js';
import { TempleArchitecture } from '../graphics/TempleArchitecture.js';
import { Platform } from './Platform.js';

/**
 * Defines the temple chamber layout, solid platforms, obstacles, decorative
 * background architecture, collectibles, enemies, checkpoints, and exit gate.
 */
export class TempleLevel {
  constructor() {
    this.bounds = { width: 3200, height: 1050 };
    this.spawnPoint = { x: 120, y: 790 };
    this.levelNumber = 1;
    this.chamberNames = {
      1: '01 // Kiln Atrium',
      2: '02 // Sanctum Gallery',
      3: '03 // Iris Vault',
      4: '04 // Glazed Nave',
      5: '05 // Ember Steps',
      6: '06 // Astral Bridge',
      7: '07 // Gilded Cistern',
      8: '08 // Mirror Hall',
      9: '09 // Obsidian Spire',
      10: '10 // Grand Aperture',
    };
    this.chamberName = this.chamberNames[1];
    this.time = 0;

    this.platforms = this._buildPlatforms();
    this.pillars = this._buildPillars();
    this.architecture = new TempleArchitecture({
      bounds: this.bounds,
      pillars: this.pillars,
    });
    this.shards = [];
    this.coins = [];
    this.enemies = this._buildEnemies();
    this.checkpoints = this._buildCheckpoints();
    this.passageGate = new PassageGate({ x: 2770, y: 635, width: 28, height: 105 });
    this.pressurePlates = [
      new PressurePlate({ x: 2605, platformY: 740, targetGate: this.passageGate }),
    ];

    this.beamGate = new PassageGate({ x: 1835, y: 735, width: 26, height: 105 });
    this.beamMirror = new BeamMirror({ x: 1795, platformY: 840, initialAngleIndex: 1 });
    this.beamReceiver = new BeamReceiver({ x: 1795, y: 690, targetGate: this.beamGate });
    this.beamEmitter = new BeamEmitter({
      x: 1675,
      y: 804,
      mirror: this.beamMirror,
      receiver: this.beamReceiver,
    });

    this.hazards = [
      new FireVent({ x: 1030, platformY: 900, phase: 0.4 }),
      new FireVent({ x: 2720, platformY: 740, phase: 1.5 }),
      new FallingStone({ x: 1310, startY: 540, stopY: 900, phase: 0.2 }),
      new FallingStone({ x: 2140, startY: 560, stopY: 900, phase: 1.1 }),
    ];

    this.exitGate = new ExitGate({ x: 3120, platformY: 780 });

    this.loadLevel(1);
  }

  /**
   * Load a specific chamber level (1-3) and reset entities.
   * @param {number} levelNumber
   */
  loadLevel(levelNumber) {
    this.levelNumber = Math.max(1, Math.min(10, levelNumber));
    this.chamberName = this.chamberNames[this.levelNumber] || this.chamberNames[1];

    const speedScale = 1 + (this.levelNumber - 1) * 0.08;
    this.enemies = this._buildEnemies(speedScale);
    this.resetShards();
    this.resetCoins();
    this.resetCheckpointsAndEnemies();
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
      new Platform({
        x: 775,
        y: 830,
        width: 115,
        height: 24,
        style: 'ledge',
        type: 'floating',
        motion: { startX: 775, startY: 830, endX: 775, endY: 735, speed: 1.25 },
      }), // Smooth vertical lift
      new Platform({ x: 920, y: 775, width: 130, height: 24, style: 'ledge' }),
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
      new Platform({
        x: 2450,
        y: 635,
        width: 120,
        height: 24,
        style: 'ledge',
        type: 'floating',
        motion: { startX: 2450, startY: 635, endX: 2575, endY: 635, speed: 1.15, phase: 0.8 },
      }), // Smooth horizontal ferry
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

  _buildEnemies(speedScale = 1) {
    return [
      // Zone 2: Sunken basin patrols on either side of the central pillar obstacle
      new Enemy({ platformY: 900, minX: 880, maxX: 1155, speed: 95 * speedScale, direction: 1, variant: 'sentinel' }),
      new Enemy({ platformY: 900, minX: 1240, maxX: 1525, speed: 95 * speedScale, direction: -1, variant: 'urn' }),
      // Zone 3: Suspended terrace patrol
      new Enemy({ platformY: 675, minX: 2255, maxX: 2435, speed: 85 * speedScale, direction: 1, variant: 'urn' }),
      // Zone 4: Sanctum dais guard before the Exit Gate
      new Enemy({ platformY: 780, minX: 2940, maxX: 3075, speed: 85 * speedScale, direction: -1, variant: 'guardian' }),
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
    for (const platform of this.platforms) {
      platform.reset();
    }
    for (const checkpoint of this.checkpoints) {
      checkpoint.reset();
    }
    for (const enemy of this.enemies) {
      enemy.reset();
    }
    for (const plate of this.pressurePlates) {
      plate.reset();
    }
    this.beamEmitter.reset();
    for (const hazard of this.hazards) {
      hazard.reset();
    }
  }

  getSolidSolids() {
    const solids = [...this.platforms];
    if (this.passageGate?.isSolid) {
      solids.push(this.passageGate);
    }
    if (this.beamGate?.isSolid) {
      solids.push(this.beamGate);
    }
    return solids;
  }

  update(dt) {
    this.time += dt;
    for (const platform of this.platforms) {
      platform.update(dt);
    }
    for (const plate of this.pressurePlates) {
      plate.update(dt);
    }
    for (const coin of this.coins) {
      coin.update(dt);
    }
    for (const enemy of this.enemies) {
      enemy.update(dt);
    }
    for (const checkpoint of this.checkpoints) {
      checkpoint.update(dt);
    }
    for (const hazard of this.hazards) {
      hazard.update(dt);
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
   * Activate any pressure plate stepped on by the player.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean} True if a plate was newly activated this frame
   */
  updatePressurePlates(player) {
    let activated = false;
    for (const plate of this.pressurePlates) {
      if (plate.tryActivate(player)) {
        activated = true;
      }
    }
    return activated;
  }

  /**
   * Update beam puzzle reflection and return true if receiver newly activated.
   * @param {number} dt
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  updateBeamPuzzle(dt, player) {
    return this.beamEmitter.update(dt, player);
  }

  /**
   * Rotate mirror if player is nearby.
   * @returns {boolean}
   */
  tryRotateMirror() {
    if (this.beamMirror.playerNearby) {
      this.beamMirror.rotate();
      return true;
    }
    return false;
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
   * Return true if the player touches any active fire vent or falling stone.
   * @param {{ x: number, y: number, width: number, height: number }} player
   * @returns {boolean}
   */
  checkHazardCollision(player) {
    return this.hazards.some((hazard) => hazard.overlaps(player));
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
    this.architecture.render(ctx, this.time);
  }

  /**
   * Render solid platforms, obstacles, checkpoints, collectibles, enemies, and exit gate.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderForeground(ctx) {
    for (const platform of this.platforms) {
      platform.render(ctx, this.time);
    }
    for (const checkpoint of this.checkpoints) {
      checkpoint.render(ctx);
    }
    for (const plate of this.pressurePlates) {
      plate.render(ctx);
    }
    this.passageGate.render(ctx);
    this.beamGate.render(ctx);
    this.beamEmitter.render(ctx);
    this.exitGate.render(ctx);
    this._renderShards(ctx);
    for (const coin of this.coins) {
      coin.render(ctx, this.time);
    }
    for (const enemy of this.enemies) {
      enemy.render(ctx);
    }
    for (const hazard of this.hazards) {
      hazard.render(ctx);
    }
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
