import { EVENTS, GAME_STATES } from '../config/constants.js';
import { Camera } from '../core/Camera.js';
import { Player } from '../entities/Player.js';
import { TempleLevel } from '../world/TempleLevel.js';

/**
 * Primary playable temple platformer scene.
 * Coordinates the TempleLevel, Player physics, smooth Camera, and HUD events.
 */
export class GameScene {
  /**
   * @param {object} deps
   * @param {import('../graphics/TempleBackdrop.js').TempleBackdrop} deps.backdrop
   * @param {import('../core/InputManager.js').InputManager} deps.input
   * @param {import('../core/EventBus.js').EventBus} deps.eventBus
   * @param {import('../core/StateMachine.js').StateMachine} deps.stateMachine
   */
  constructor({ backdrop, input, eventBus, stateMachine }) {
    this.backdrop = backdrop;
    this.input = input;
    this.eventBus = eventBus;
    this.stateMachine = stateMachine;

    this.level = new TempleLevel();
    this.player = new Player(this.level.spawnPoint.x, this.level.spawnPoint.y);
    this.camera = new Camera({
      followSpeed: 7.5,
      lookAheadX: 64,
      verticalBias: -40,
    });
    this.camera.setWorldBounds(this.level.bounds.width, this.level.bounds.height);

    this.resonance = 0;
    this.coins = 0;
    this.activeCheckpoint = { ...this.level.spawnPoint };
  }

  enter(params = {}, previousState) {
    if (params.reset || previousState === GAME_STATES.MENU) {
      this.reset();
    }
  }

  reset() {
    this.resonance = 0;
    this.coins = 0;
    this.activeCheckpoint = { ...this.level.spawnPoint };
    this.level.resetShards();
    this.level.resetCoins();
    this.level.resetCheckpointsAndEnemies();
    this.player.reset(this.activeCheckpoint.x, this.activeCheckpoint.y);
    this.camera.snapTo(this.player);

    this.eventBus.emit(EVENTS.CHAMBER_UPDATED, this.level.chamberName);
    this.eventBus.emit(EVENTS.RESONANCE_UPDATED, this.resonance);
    this.eventBus.emit(EVENTS.COINS_UPDATED, {
      coins: this.coins,
      totalCoins: this.level.coins.length,
    });
    this.eventBus.emit(EVENTS.CHECKPOINT_UPDATED, {
      active: false,
      label: 'Start',
    });
    this.eventBus.emit(EVENTS.GAME_RESET);
  }

  onResize(viewport) {
    this.backdrop.resize(viewport.width, viewport.height);
    this.camera.setViewport(viewport.width, viewport.height);
  }

  update(dt) {
    if (this.input.wasPressed('Escape')) {
      this.stateMachine.transition(GAME_STATES.PAUSED);
      return;
    }

    this.backdrop.update(dt);
    this.level.update(dt);
    this.player.update(dt, this.input, this.level.platforms, this.level.bounds);

    const gained = this.level.collectShards(this.player);
    if (gained > 0) {
      this.resonance += gained;
      this.eventBus.emit(EVENTS.RESONANCE_UPDATED, this.resonance);
    }

    const gainedCoins = this.level.collectCoins(this.player);
    if (gainedCoins > 0) {
      this.coins += gainedCoins;
      this.eventBus.emit(EVENTS.COINS_UPDATED, {
        coins: this.coins,
        totalCoins: this.level.coins.length,
      });
    }

    const newCheckpoint = this.level.updateCheckpoints(this.player);
    if (newCheckpoint) {
      this.activeCheckpoint = newCheckpoint;
      this.eventBus.emit(EVENTS.CHECKPOINT_UPDATED, {
        active: true,
        label: 'Active',
      });
    }

    const fellInPit = this.player.y + this.player.height >= this.level.bounds.height - 2;
    if (fellInPit || this.level.checkEnemyCollision(this.player)) {
      this.player.reset(this.activeCheckpoint.x, this.activeCheckpoint.y);
      this.camera.snapTo(this.player);
      return;
    }

    if (this.level.checkExitGate(this.player)) {
      this.eventBus.emit(EVENTS.LEVEL_COMPLETED, {
        coins: this.coins,
        totalCoins: this.level.coins.length,
      });
      this.stateMachine.transition(GAME_STATES.LEVEL_COMPLETE);
      return;
    }

    this.camera.follow(this.player, dt);
  }

  render(ctx, viewport) {
    // Screen-space atmospheric temple backdrop
    this.backdrop.render(ctx, viewport.width, viewport.height);

    // World-space temple architecture, solid platforms, and player
    this.camera.apply(ctx);
    this.level.renderBackground(ctx);
    this.level.renderForeground(ctx);
    this.player.render(ctx);
    this.camera.restore(ctx);
  }
}
