/**
 * Core game constants and state identifiers.
 */
export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
});

export const EVENTS = Object.freeze({
  STATE_CHANGED: 'state:changed',
  RESONANCE_UPDATED: 'hud:resonanceUpdated',
  COINS_UPDATED: 'hud:coinsUpdated',
  CHECKPOINT_UPDATED: 'hud:checkpointUpdated',
  CHAMBER_UPDATED: 'hud:chamberUpdated',
  LEVEL_COMPLETED: 'game:levelCompleted',
  SOUND_TOGGLED: 'settings:soundToggled',
  MUSIC_VOLUME_CHANGED: 'settings:musicVolumeChanged',
  GAME_RESET: 'game:reset',
  PULSE_EMITTED: 'game:pulseEmitted',
});

export const ENGINE_CONFIG = Object.freeze({
  MAX_DELTA_TIME: 0.05, // Clamp dt to 50ms to prevent large jumps on tab switch
  MIN_DPR: 1,
  MAX_DPR: 2,
});
