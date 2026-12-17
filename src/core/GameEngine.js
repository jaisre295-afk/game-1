import { ENGINE_CONFIG } from '../config/constants.js';

/**
 * Core game loop and HiDPI canvas manager.
 */
export class GameEngine {
  /**
   * @param {object} options
   * @param {HTMLCanvasElement} options.canvas
   * @param {import('./StateMachine.js').StateMachine} options.stateMachine
   * @param {import('./InputManager.js').InputManager} options.input
   */
  constructor({ canvas, stateMachine, input }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stateMachine = stateMachine;
    this.input = input;

    this.viewport = { width: 0, height: 0, dpr: 1 };
    this.isRunning = false;
    this.rafId = null;
    this.lastTimestamp = 0;

    this._onResize = this.resize.bind(this);
    this._loop = this._tick.bind(this);
  }

  /**
   * Initialize canvas sizing and start the animation loop.
   */
  start() {
    if (this.isRunning) return;
    this.resize();
    window.addEventListener('resize', this._onResize);

    this.isRunning = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  /**
   * Stop the animation loop and detach listeners.
   */
  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this._onResize);
  }

  /**
   * Resize the canvas to match CSS dimensions with clamped devicePixelRatio.
   */
  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(
      Math.max(window.devicePixelRatio || 1, ENGINE_CONFIG.MIN_DPR),
      ENGINE_CONFIG.MAX_DPR
    );

    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));

    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.viewport = { width, height, dpr };
    this.stateMachine.onResize(this.viewport);
  }

  _tick(timestamp) {
    if (!this.isRunning) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), ENGINE_CONFIG.MAX_DELTA_TIME);

    this.stateMachine.update(dt);
    this.ctx.clearRect(0, 0, this.viewport.width, this.viewport.height);
    this.stateMachine.render(this.ctx, this.viewport);
    this.input.endFrame();

    this.rafId = requestAnimationFrame(this._loop);
  }
}
