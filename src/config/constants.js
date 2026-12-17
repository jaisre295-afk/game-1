/**
 * Core game constants and state identifiers.
 */
export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
});

export const EVENTS = Object.freeze({
  STATE_CHANGED: 'state:changed',
  RESONANCE_UPDATED: 'hud:resonanceUpdated',
  COINS_UPDATED: 'hud:coinsUpdated',
  CHAMBER_UPDATED: 'hud:chamberUpdated',
  GAME_RESET: 'game:reset',
  PULSE_EMITTED: 'game:pulseEmitted',
});

export const ENGINE_CONFIG = Object.freeze({
  MAX_DELTA_TIME: 0.05, // Clamp dt to 50ms to prevent large jumps on tab switch
  MIN_DPR: 1,
  MAX_DPR: 2,
});
