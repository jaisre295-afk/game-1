import { EVENTS, GAME_STATES } from '../config/constants.js';
import { THEME } from '../config/theme.js';

/**
 * Primary playable chamber scene.
 * Initializes the temple floor, central Aperture Seal, and player-controlled Seeker.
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

    this.time = 0;
    this.resonance = 0;
    this.chamberName = '01 // Kiln Atrium';
    this.viewport = { width: 800, height: 600 };

    this.player = {
      x: 400,
      y: 420,
      vx: 0,
      vy: 0,
      radius: 12,
      speed: 260,
      damping: 10,
    };

    this.pulses = [];
    this.sealPulseGlow = 0;
  }

  enter(params = {}, previousState) {
    if (params.reset || previousState === GAME_STATES.MENU) {
      this.reset();
    }
  }

  reset() {
    this.resonance = 0;
    this.pulses = [];
    this.sealPulseGlow = 0;

    this.player.x = this.viewport.width * 0.5;
    this.player.y = this.viewport.height * 0.72;
    this.player.vx = 0;
    this.player.vy = 0;

    this.eventBus.emit(EVENTS.CHAMBER_UPDATED, this.chamberName);
    this.eventBus.emit(EVENTS.RESONANCE_UPDATED, this.resonance);
    this.eventBus.emit(EVENTS.GAME_RESET);
  }

  onResize(viewport) {
    const prevW = this.viewport.width || viewport.width;
    const prevH = this.viewport.height || viewport.height;
    this.viewport = { width: viewport.width, height: viewport.height };
    this.backdrop.resize(viewport.width, viewport.height);

    // Keep player proportionally positioned on resize
    if (prevW > 0 && prevH > 0) {
      this.player.x = (this.player.x / prevW) * viewport.width;
      this.player.y = (this.player.y / prevH) * viewport.height;
    }
  }

  update(dt) {
    if (this.input.wasPressed('Escape')) {
      this.stateMachine.transition(GAME_STATES.PAUSED);
      return;
    }

    this.time += dt;
    this.backdrop.update(dt);
    this._updatePlayer(dt);
    this._handlePulseInput();
    this._updatePulses(dt);

    if (this.sealPulseGlow > 0) {
      this.sealPulseGlow = Math.max(0, this.sealPulseGlow - dt * 1.8);
    }
  }

  _updatePlayer(dt) {
    const move = this.input.getMovementVector();
    const targetVx = move.x * this.player.speed;
    const targetVy = move.y * this.player.speed;

    const blend = 1 - Math.exp(-this.player.damping * dt);
    this.player.vx += (targetVx - this.player.vx) * blend;
    this.player.vy += (targetVy - this.player.vy) * blend;

    this.player.x += this.player.vx * dt;
    this.player.y += this.player.vy * dt;

    // Keep within chamber bounds
    const margin = this.player.radius + 16;
    this.player.x = Math.max(margin, Math.min(this.viewport.width - margin, this.player.x));
    this.player.y = Math.max(margin + 52, Math.min(this.viewport.height - margin, this.player.y));
  }

  _handlePulseInput() {
    if (this.input.wasPressed('Space') || this.input.pointer.justClicked) {
      this.pulses.push({
        x: this.player.x,
        y: this.player.y,
        radius: this.player.radius,
        maxRadius: 150,
        speed: 240,
        hitSeal: false,
      });
      this.eventBus.emit(EVENTS.PULSE_EMITTED);
    }
  }

  _updatePulses(dt) {
    const sealX = this.viewport.width * 0.5;
    const sealY = this.viewport.height * 0.45;
    const sealRadius = 46;

    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const pulse = this.pulses[i];
      pulse.radius += pulse.speed * dt;

      if (!pulse.hitSeal) {
        const dist = Math.hypot(pulse.x - sealX, pulse.y - sealY);
        if (dist <= pulse.radius + sealRadius && dist >= pulse.radius - sealRadius - 24) {
          pulse.hitSeal = true;
          this.sealPulseGlow = 1;
          this.resonance += 1;
          this.eventBus.emit(EVENTS.RESONANCE_UPDATED, this.resonance);
        }
      }

      if (pulse.radius >= pulse.maxRadius) {
        this.pulses.splice(i, 1);
      }
    }
  }

  render(ctx, viewport) {
    const { width, height } = viewport;
    this.backdrop.render(ctx, width, height);

    this._renderChamberSeal(ctx, width * 0.5, height * 0.45);
    this._renderPulses(ctx);
    this._renderPlayer(ctx);
  }

  _renderChamberSeal(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer ceramic dais
    ctx.fillStyle = 'rgba(14, 18, 20, 0.72)';
    ctx.strokeStyle = this.sealPulseGlow > 0.05 ? THEME.colors.goldBright : THEME.colors.goldPrimary;
    ctx.lineWidth = 2 + this.sealPulseGlow * 2;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating teal inlay ring
    ctx.save();
    ctx.rotate(this.time * 0.35);
    ctx.strokeStyle = THEME.colors.tealGlow;
    ctx.lineWidth = 5;
    ctx.setLineDash([22, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner aperture core
    const coreGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
    coreGlow.addColorStop(0, THEME.colors.goldBright);
    coreGlow.addColorStop(0.5, `rgba(201, 162, 77, ${0.35 + this.sealPulseGlow * 0.45})`);
    coreGlow.addColorStop(1, 'rgba(11, 38, 43, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _renderPulses(ctx) {
    ctx.save();
    for (const pulse of this.pulses) {
      const progress = pulse.radius / pulse.maxRadius;
      ctx.globalAlpha = Math.max(0, 1 - progress);
      ctx.strokeStyle = THEME.colors.goldBright;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderPlayer(ctx) {
    const { x, y, radius } = this.player;
    ctx.save();
    ctx.translate(x, y);

    // Subtle teal aura
    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 2.4);
    aura.addColorStop(0, 'rgba(59, 178, 191, 0.45)');
    aura.addColorStop(1, 'rgba(59, 178, 191, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Ceramic-gold seeker body
    ctx.fillStyle = THEME.colors.ceramicIvory;
    ctx.strokeStyle = THEME.colors.goldBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner core dot
    ctx.fillStyle = THEME.colors.tealDeep;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
