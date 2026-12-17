/**
 * Tracks keyboard and pointer input normalized to the game canvas.
 */
export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.keysJustPressed = new Set();
    this.pointer = {
      x: 0,
      y: 0,
      isDown: false,
      justClicked: false,
    };

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  _handleKeyDown(e) {
    const code = e.code;
    if (!this.keysDown.has(code)) {
      this.keysJustPressed.add(code);
    }
    this.keysDown.add(code);
  }

  _handleKeyUp(e) {
    this.keysDown.delete(e.code);
  }

  _updatePointerCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = e.clientX - rect.left;
    this.pointer.y = e.clientY - rect.top;
  }

  _handlePointerMove(e) {
    this._updatePointerCoords(e);
  }

  _handlePointerDown(e) {
    this._updatePointerCoords(e);
    this.pointer.isDown = true;
    this.pointer.justClicked = true;
  }

  _handlePointerUp() {
    this.pointer.isDown = false;
  }

  /**
   * Returns true while the key is held down.
   * @param {string} code - KeyboardEvent.code (e.g. 'KeyW', 'ArrowUp', 'Space')
   * @returns {boolean}
   */
  isDown(code) {
    return this.keysDown.has(code);
  }

  /**
   * Returns true only on the frame the key was pressed.
   * @param {string} code
   * @returns {boolean}
   */
  wasPressed(code) {
    return this.keysJustPressed.has(code);
  }

  /**
   * Returns normalized 2D movement vector from WASD / Arrow keys.
   * @returns {{ x: number, y: number }}
   */
  getMovementVector() {
    let x = 0;
    let y = 0;

    if (this.isDown('KeyW') || this.isDown('ArrowUp')) y -= 1;
    if (this.isDown('KeyS') || this.isDown('ArrowDown')) y += 1;
    if (this.isDown('KeyA') || this.isDown('ArrowLeft')) x -= 1;
    if (this.isDown('KeyD') || this.isDown('ArrowRight')) x += 1;

    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.SQRT2;
      x *= inv;
      y *= inv;
    }

    return { x, y };
  }

  /**
   * Clears per-frame edge-triggered input flags. Call at the end of each frame.
   */
  endFrame() {
    this.keysJustPressed.clear();
    this.pointer.justClicked = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
  }
}
