import { EVENTS } from '../config/constants.js';

/**
 * Manages top-level game states (MENU, PLAYING, PAUSED) and their scenes.
 */
export class StateMachine {
  /**
   * @param {import('./EventBus.js').EventBus} eventBus
   */
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.states = new Map();
    this.currentStateName = null;
    this.currentState = null;
  }

  /**
   * Register a named state handler.
   * @param {string} name
   * @param {object} stateHandler - Object with optional enter, exit, update, render, onResize
   */
  register(name, stateHandler) {
    this.states.set(name, stateHandler);
  }

  /**
   * Transition to a registered state.
   * @param {string} name
   * @param {object} [params]
   */
  transition(name, params = {}) {
    if (!this.states.has(name)) {
      throw new Error(`State "${name}" is not registered.`);
    }

    const previousName = this.currentStateName;
    if (this.currentState?.exit) {
      this.currentState.exit(name);
    }

    this.currentStateName = name;
    this.currentState = this.states.get(name);

    if (this.currentState?.enter) {
      this.currentState.enter(params, previousName);
    }

    this.eventBus.emit(EVENTS.STATE_CHANGED, {
      from: previousName,
      to: name,
    });
  }

  /**
   * Update active state.
   * @param {number} dt
   */
  update(dt) {
    this.currentState?.update?.(dt);
  }

  /**
   * Render active state.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ width: number, height: number }} viewport
   */
  render(ctx, viewport) {
    this.currentState?.render?.(ctx, viewport);
  }

  /**
   * Notify active state of viewport resize.
   * @param {{ width: number, height: number }} viewport
   */
  onResize(viewport) {
    this.currentState?.onResize?.(viewport);
  }
}
