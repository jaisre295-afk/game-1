import { SoundManager } from '../audio/SoundManager.js';
import { EVENTS, GAME_STATES } from '../config/constants.js';
import { THEME } from '../config/theme.js';
import { Camera } from '../core/Camera.js';
import { ProgressManager } from '../core/ProgressManager.js';
import { Player } from '../entities/Player.js';
import { ParticleSystem } from '../graphics/ParticleSystem.js';
import { TempleLevel } from '../world/TempleLevel.js';

/**
 * Primary playable temple platformer scene.
 * Coordinates the TempleLevel, Player physics, smooth Camera,
 * world particles, procedural audio feedback, and HUD events.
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

    this.particles = new ParticleSystem();
    this.sound = new SoundManager();
    this.progress = new ProgressManager(10);

    this.currentLevel = this.progress.getUnlockedLevel();
    this.resonance = 0;
    this.coins = 0;
    this.activeCheckpoint = { ...this.level.spawnPoint };
    this.respawnFlash = 0;

    this.eventBus.on(EVENTS.SOUND_TOGGLED, (enabled) => {
      this.sound.setEnabled(enabled);
    });

    this.eventBus.on(EVENTS.MUSIC_VOLUME_CHANGED, (volume) => {
      this.sound.setMusicVolume(volume);
    });

    this.eventBus.on(EVENTS.STATE_CHANGED, ({ to }) => {
      if (to === GAME_STATES.MENU) {
        this.sound.playMusic('menu');
      } else if (to === GAME_STATES.PLAYING) {
        this.sound.playMusic('gameplay');
      }
    });
  }

  enter(params = {}, previousState) {
    if (params.level !== undefined) {
      this.currentLevel = params.level;
    }
    if (params.reset || previousState === GAME_STATES.MENU || params.level !== undefined) {
      this.reset();
    }
  }

  reset() {
    this.resonance = 0;
    this.coins = 0;
    this.respawnFlash = 0;
    this.activeCheckpoint = { ...this.level.spawnPoint };
    this.level.loadLevel(this.currentLevel);
    this.particles.clear();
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

    if (this.respawnFlash > 0) {
      this.respawnFlash = Math.max(0, this.respawnFlash - dt * 2.4);
    }

    const prevGrounded = this.player.isGrounded;
    const prevVy = this.player.vy;

    this.backdrop.update(dt);
    this.level.update(dt);
    this.player.update(dt, this.input, this.level.getSolidSolids(), this.level.bounds);
    this.particles.update(dt);

    // Jump & landing dust feedback (read-only observation of player state)
    if (prevGrounded && !this.player.isGrounded && this.player.vy < -100) {
      this.sound.playJump();
      this.particles.emit({
        x: this.player.x + this.player.width * 0.5,
        y: this.player.y + this.player.height,
        count: 6,
        color: THEME.colors.ceramicWarm,
        speed: 75,
        life: 0.3,
      });
    } else if (!prevGrounded && this.player.isGrounded && prevVy > 160) {
      this.sound.playLand();
      this.particles.emit({
        x: this.player.x + this.player.width * 0.5,
        y: this.player.y + this.player.height,
        count: 7,
        color: THEME.colors.tealBright,
        speed: 85,
        life: 0.32,
      });
    }

    const gained = this.level.collectShards(this.player);
    if (gained > 0) {
      this.resonance += gained;
      this.sound.playShard();
      this.eventBus.emit(EVENTS.RESONANCE_UPDATED, this.resonance);
    }

    const gainedCoins = this.level.collectCoins(this.player);
    if (gainedCoins > 0) {
      this.coins += gainedCoins;
      this.sound.playCoin();
      this.eventBus.emit(EVENTS.COINS_UPDATED, {
        coins: this.coins,
        totalCoins: this.level.coins.length,
      });
    }

    const newCheckpoint = this.level.updateCheckpoints(this.player);
    if (newCheckpoint) {
      this.activeCheckpoint = newCheckpoint;
      this.sound.playCheckpoint();
      this.particles.emit({
        x: this.player.x + this.player.width * 0.5,
        y: this.player.y + this.player.height * 0.5,
        count: 14,
        color: THEME.colors.goldBright,
        speed: 120,
        life: 0.45,
      });
      this.eventBus.emit(EVENTS.CHECKPOINT_UPDATED, {
        active: true,
        label: 'Active',
      });
    }

    if (this.level.updatePressurePlates(this.player)) {
      this.sound.playPuzzleSolved();
      this.particles.emit({
        x: this.player.x + this.player.width * 0.5,
        y: this.player.y + this.player.height,
        count: 12,
        color: THEME.colors.goldBright,
        speed: 110,
        life: 0.45,
      });
    }

    if (this.input.wasPressed('KeyE') && this.level.tryRotateMirror()) {
      this.sound.playShard();
    }

    if (this.level.updateBeamPuzzle(dt, this.player)) {
      this.sound.playPuzzleSolved();
      this.particles.emit({
        x: this.level.beamReceiver.x,
        y: this.level.beamReceiver.y,
        count: 14,
        color: THEME.colors.goldBright,
        speed: 120,
        life: 0.45,
      });
    }

    const fellInPit = this.player.y + this.player.height >= this.level.bounds.height - 2;
    if (
      fellInPit ||
      this.level.checkEnemyCollision(this.player) ||
      this.level.checkHazardCollision(this.player)
    ) {
      this.sound.playRespawn();
      this.respawnFlash = 0.7;
      this.player.reset(this.activeCheckpoint.x, this.activeCheckpoint.y);
      this.camera.snapTo(this.player);
      this.particles.emit({
        x: this.player.x + this.player.width * 0.5,
        y: this.player.y + this.player.height * 0.5,
        count: 12,
        color: THEME.colors.goldBright,
        speed: 100,
        life: 0.4,
      });
      return;
    }

    if (this.level.checkExitGate(this.player)) {
      this.sound.playLevelComplete();
      const totalCoins = this.level.coins.length;
      const ratio = totalCoins > 0 ? this.coins / totalCoins : 1;
      const earnedStars = ratio >= 0.8 ? 3 : ratio >= 0.4 ? 2 : 1;
      this.progress.completeLevel(this.currentLevel, earnedStars);
      const nextLevel =
        this.currentLevel < this.progress.totalLevels ? this.currentLevel + 1 : null;
      this.eventBus.emit(EVENTS.LEVEL_COMPLETED, {
        level: this.currentLevel,
        nextLevel,
        coins: this.coins,
        totalCoins,
        stars: earnedStars,
      });
      this.stateMachine.transition(GAME_STATES.LEVEL_COMPLETE);
      return;
    }

    this.camera.follow(this.player, dt);
  }

  render(ctx, viewport) {
    // Screen-space atmospheric temple backdrop
    this.backdrop.render(ctx, viewport.width, viewport.height);

    // World-space temple architecture, solid platforms, particles, and player
    this.camera.apply(ctx);
    this.level.renderBackground(ctx);
    this.level.renderForeground(ctx);
    this.particles.render(ctx);
    this.player.render(ctx);
    this.camera.restore(ctx);

    // Subtle golden-teal respawn flash
    if (this.respawnFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(242, 207, 126, ${this.respawnFlash * 0.25})`;
      ctx.fillRect(0, 0, viewport.width, viewport.height);
      ctx.restore();
    }
  }
}
