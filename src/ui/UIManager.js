import { EVENTS, GAME_STATES } from '../config/constants.js';

/**
 * Coordinates DOM overlays (Main Menu, HUD, Pause, Controls) with game state.
 */
export class UIManager {
  /**
   * @param {object} deps
   * @param {import('../core/EventBus.js').EventBus} deps.eventBus
   * @param {import('../core/StateMachine.js').StateMachine} deps.stateMachine
   */
  constructor({ eventBus, stateMachine, progress }) {
    this.eventBus = eventBus;
    this.stateMachine = stateMachine;
    this.progress = progress;
    this.nextLevelToPlay = null;

    this.elements = {
      gameContainer: document.getElementById('game-container'),
      mainMenu: document.getElementById('main-menu'),
      hud: document.getElementById('hud'),
      pauseMenu: document.getElementById('pause-menu'),
      levelCompleteMenu: document.getElementById('level-complete-menu'),
      levelsModal: document.getElementById('levels-modal'),
      levelsList: document.getElementById('levels-list'),
      settingsModal: document.getElementById('settings-modal'),
      exitModal: document.getElementById('exit-modal'),
      controlsModal: document.getElementById('controls-modal'),
      hudChamber: document.getElementById('hud-chamber'),
      hudCheckpoint: document.getElementById('hud-checkpoint'),
      hudCheckpointText: document.getElementById('hud-checkpoint-text'),
      hudResonance: document.getElementById('hud-resonance'),
      hudCoins: document.getElementById('hud-coins'),
      completeCoins: document.getElementById('complete-coins'),
      btnStart: document.getElementById('btn-start'),
      btnLevels: document.getElementById('btn-levels'),
      btnCloseLevels: document.getElementById('btn-close-levels'),
      btnSettings: document.getElementById('btn-settings'),
      btnCloseSettings: document.getElementById('btn-close-settings'),
      btnExit: document.getElementById('btn-exit'),
      btnReturnMenu: document.getElementById('btn-return-menu'),
      toggleSound: document.getElementById('toggle-sound'),
      sliderMusicVolume: document.getElementById('slider-music-volume'),
      toggleVignette: document.getElementById('toggle-vignette'),
      toggleGoldGlow: document.getElementById('toggle-gold-glow'),
      btnControls: document.getElementById('btn-controls'),
      btnCloseControls: document.getElementById('btn-close-controls'),
      btnPause: document.getElementById('btn-pause'),
      btnMute: document.getElementById('btn-mute'),
      btnResume: document.getElementById('btn-resume'),
      btnRestart: document.getElementById('btn-restart'),
      btnQuit: document.getElementById('btn-quit'),
      btnContinue: document.getElementById('btn-continue'),
      btnCompleteMenu: document.getElementById('btn-complete-menu'),
    };

    this._bindEvents();
  }

  _bindEvents() {
    this.elements.btnStart?.addEventListener('click', () => {
      const level = this.progress ? this.progress.getUnlockedLevel() : 1;
      this.stateMachine.transition(GAME_STATES.PLAYING, { reset: true, level });
    });

    this.elements.btnLevels?.addEventListener('click', () => {
      this._renderLevelCards();
      this._setOverlayVisible(this.elements.levelsModal, true);
    });

    this.elements.btnCloseLevels?.addEventListener('click', () => {
      this._setOverlayVisible(this.elements.levelsModal, false);
    });

    this.elements.btnControls?.addEventListener('click', () => {
      this._setOverlayVisible(this.elements.controlsModal, true);
    });

    this.elements.btnCloseControls?.addEventListener('click', () => {
      this._setOverlayVisible(this.elements.controlsModal, false);
    });

    this.elements.btnSettings?.addEventListener('click', () => {
      this._setOverlayVisible(this.elements.settingsModal, true);
    });

    this.elements.btnCloseSettings?.addEventListener('click', () => {
      this._setOverlayVisible(this.elements.settingsModal, false);
    });

    this.elements.btnExit?.addEventListener('click', () => {
      window.close();
      this._setOverlayVisible(this.elements.exitModal, true);
    });

    this.elements.btnReturnMenu?.addEventListener('click', () => {
      this._setOverlayVisible(this.elements.exitModal, false);
    });

    this.elements.toggleSound?.addEventListener('change', (e) => {
      const enabled = e.target.checked;
      if (this.elements.btnMute) {
        this.elements.btnMute.textContent = enabled ? 'Sound: On' : 'Sound: Off';
      }
      this.eventBus.emit(EVENTS.SOUND_TOGGLED, enabled);
    });

    this.elements.btnMute?.addEventListener('click', () => {
      if (!this.elements.toggleSound) return;
      this.elements.toggleSound.checked = !this.elements.toggleSound.checked;
      this.elements.toggleSound.dispatchEvent(new Event('change'));
    });

    this.elements.sliderMusicVolume?.addEventListener('input', (e) => {
      this.eventBus.emit(EVENTS.MUSIC_VOLUME_CHANGED, Number(e.target.value) / 100);
    });

    this.elements.toggleVignette?.addEventListener('change', (e) => {
      this.elements.gameContainer?.classList.toggle('no-vignette', !e.target.checked);
    });

    this.elements.toggleGoldGlow?.addEventListener('change', (e) => {
      document.documentElement.style.setProperty(
        '--gold-bright',
        e.target.checked ? '#f2cf7e' : '#c9a24d'
      );
    });

    this.elements.btnPause?.addEventListener('click', () => {
      this.stateMachine.transition(GAME_STATES.PAUSED);
    });

    this.elements.btnResume?.addEventListener('click', () => {
      this.stateMachine.transition(GAME_STATES.PLAYING);
    });

    this.elements.btnRestart?.addEventListener('click', () => {
      this.stateMachine.transition(GAME_STATES.PLAYING, { reset: true });
    });

    this.elements.btnQuit?.addEventListener('click', () => {
      this.stateMachine.transition(GAME_STATES.MENU);
    });

    this.elements.btnContinue?.addEventListener('click', () => {
      if (this.nextLevelToPlay) {
        this.stateMachine.transition(GAME_STATES.PLAYING, {
          reset: true,
          level: this.nextLevelToPlay,
        });
      } else {
        this.stateMachine.transition(GAME_STATES.MENU);
      }
    });

    this.elements.btnCompleteMenu?.addEventListener('click', () => {
      this.stateMachine.transition(GAME_STATES.MENU);
    });

    this.eventBus.on(EVENTS.STATE_CHANGED, ({ to }) => this._syncUIForState(to));
    this.eventBus.on(EVENTS.RESONANCE_UPDATED, (value) => {
      if (this.elements.hudResonance) {
        this.elements.hudResonance.textContent = String(value);
      }
    });
    this.eventBus.on(EVENTS.COINS_UPDATED, (payload) => {
      if (!this.elements.hudCoins) return;
      if (typeof payload === 'object' && payload !== null) {
        this.elements.hudCoins.textContent = `${payload.coins} / ${payload.totalCoins}`;
      } else {
        this.elements.hudCoins.textContent = String(payload);
      }
    });
    this.eventBus.on(EVENTS.CHECKPOINT_UPDATED, ({ active, label }) => {
      if (this.elements.hudCheckpoint) {
        this.elements.hudCheckpoint.classList.toggle('active', Boolean(active));
      }
      if (this.elements.hudCheckpointText) {
        this.elements.hudCheckpointText.textContent = label;
      }
    });
    this.eventBus.on(EVENTS.CHAMBER_UPDATED, (name) => {
      if (this.elements.hudChamber) {
        this.elements.hudChamber.textContent = name;
      }
    });
    this.eventBus.on(EVENTS.LEVEL_COMPLETED, ({ nextLevel, coins, totalCoins }) => {
      this.nextLevelToPlay = nextLevel ?? null;
      if (this.elements.completeCoins) {
        this.elements.completeCoins.textContent = `${coins} / ${totalCoins}`;
      }
      if (this.elements.btnContinue) {
        this.elements.btnContinue.textContent = this.nextLevelToPlay ? 'Continue' : 'All Chambers Cleared';
      }
    });
  }

  _renderLevelCards() {
    if (!this.elements.levelsList || !this.progress) return;
    const names = {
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
    this.elements.levelsList.innerHTML = '';

    for (let lvl = 1; lvl <= this.progress.totalLevels; lvl++) {
      const unlocked = this.progress.isUnlocked(lvl);
      const completed = this.progress.isCompleted(lvl);
      const stars = this.progress.getStars(lvl);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `level-card${completed ? ' completed' : ''}`;
      btn.disabled = !unlocked;

      const title = document.createElement('span');
      title.textContent = names[lvl] || `Chamber ${lvl}`;

      const meta = document.createElement('span');
      meta.className = 'level-card-meta';

      const badge = document.createElement('span');
      badge.className = 'level-badge';
      badge.textContent = completed ? 'Completed' : unlocked ? 'Unlocked' : 'Locked';
      meta.appendChild(badge);

      if (completed) {
        const starEl = document.createElement('span');
        starEl.className = 'level-stars';
        const filled = '★'.repeat(stars);
        const empty = '☆'.repeat(Math.max(0, 3 - stars));
        starEl.textContent = `${filled}${empty}`;
        meta.appendChild(starEl);
      }

      btn.appendChild(title);
      btn.appendChild(meta);
      btn.addEventListener('click', () => {
        this.stateMachine.transition(GAME_STATES.PLAYING, { reset: true, level: lvl });
      });

      this.elements.levelsList.appendChild(btn);
    }
  }

  _syncUIForState(state) {
    this._setOverlayVisible(this.elements.controlsModal, false);
    this._setOverlayVisible(this.elements.levelsModal, false);
    this._setOverlayVisible(this.elements.settingsModal, false);
    this._setOverlayVisible(this.elements.exitModal, false);
    this._setOverlayVisible(this.elements.mainMenu, state === GAME_STATES.MENU);
    this._setOverlayVisible(this.elements.pauseMenu, state === GAME_STATES.PAUSED);
    this._setOverlayVisible(this.elements.levelCompleteMenu, state === GAME_STATES.LEVEL_COMPLETE);

    if (this.elements.hud) {
      const showHud = state === GAME_STATES.PLAYING || state === GAME_STATES.PAUSED;
      this.elements.hud.classList.toggle('hidden', !showHud);
    }
  }

  _setOverlayVisible(el, visible) {
    if (!el) return;
    el.classList.toggle('active', visible);
    el.classList.toggle('hidden', !visible);
  }
}
