import { THEME } from '../config/theme.js';

/**
 * Player-controlled Aperture Seeker with responsive platformer physics:
 * snappy horizontal acceleration, gravity, coyote time, jump buffering,
 * variable jump height, and axis-separated AABB platform collisions.
 */
export class Player {
  /**
   * @param {number} x
   * @param {number} y
   */
  constructor(x = 160, y = 700) {
    this.width = 28;
    this.height = 44;

    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1; // 1 = right, -1 = left

    // Responsive tuning
    this.moveSpeed = 330;
    this.groundAccel = 2800;
    this.groundDecel = 3200;
    this.airAccel = 1900;
    this.airDecel = 1100;

    this.gravity = 1650;
    this.maxFallSpeed = 900;
    this.jumpVelocity = -620;
    this.jumpCutMultiplier = 0.52;

    this.coyoteDuration = 0.1;
    this.jumpBufferDuration = 0.1;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;

    this.isGrounded = false;
    this.wasGrounded = false;
    this.squashX = 1;
    this.squashY = 1;
    this.animTime = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.isGrounded = false;
    this.wasGrounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.squashX = 1;
    this.squashY = 1;
  }

  /**
   * Update player physics and resolve collisions against solid platforms.
   * @param {number} dt
   * @param {import('../core/InputManager.js').InputManager} input
   * @param {import('../world/Platform.js').Platform[]} platforms
   * @param {{ width: number, height: number }} worldBounds
   */
  update(dt, input, platforms, worldBounds) {
    this.animTime += dt;
    this.wasGrounded = this.isGrounded;

    this._handleHorizontalInput(dt, input);
    this._handleJumpInput(dt, input);

    // Apply gravity
    this.vy = Math.min(this.maxFallSpeed, this.vy + this.gravity * dt);

    // Axis-separated AABB movement & collision
    this.x += this.vx * dt;
    this._resolveHorizontalCollisions(platforms, worldBounds);

    this.y += this.vy * dt;
    this.isGrounded = false;
    this._resolveVerticalCollisions(platforms, worldBounds);

    // Landing squash
    if (this.isGrounded && !this.wasGrounded) {
      this.squashX = 1.2;
      this.squashY = 0.82;
    }

    // Recover squash & stretch smoothly
    const recover = 1 - Math.exp(-14 * dt);
    this.squashX += (1 - this.squashX) * recover;
    this.squashY += (1 - this.squashY) * recover;
  }

  _handleHorizontalInput(dt, input) {
    let dir = 0;
    if (input.isDown('KeyA') || input.isDown('ArrowLeft')) dir -= 1;
    if (input.isDown('KeyD') || input.isDown('ArrowRight')) dir += 1;

    if (dir !== 0) {
      this.facing = dir;
      const accel = this.isGrounded ? this.groundAccel : this.airAccel;
      const targetVx = dir * this.moveSpeed;
      this.vx = this._moveToward(this.vx, targetVx, accel * dt);
    } else {
      const decel = this.isGrounded ? this.groundDecel : this.airDecel;
      this.vx = this._moveToward(this.vx, 0, decel * dt);
    }
  }

  _handleJumpInput(dt, input) {
    // Update coyote timer
    if (this.isGrounded) {
      this.coyoteTimer = this.coyoteDuration;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // Buffer jump press
    const jumpPressed =
      input.wasPressed('Space') || input.wasPressed('KeyW') || input.wasPressed('ArrowUp');
    if (jumpPressed) {
      this.jumpBufferTimer = this.jumpBufferDuration;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Execute buffered jump if within coyote window
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = this.jumpVelocity;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashX = 0.84;
      this.squashY = 1.22;
    }

    // Variable jump height: cut upward velocity if jump key is released early
    const jumpHeld =
      input.isDown('Space') || input.isDown('KeyW') || input.isDown('ArrowUp');
    if (!jumpHeld && this.vy < -120) {
      this.vy *= Math.pow(this.jumpCutMultiplier, dt * 18);
    }
  }

  _resolveHorizontalCollisions(platforms, worldBounds) {
    // Clamp to world left/right walls
    if (this.x < 0) {
      this.x = 0;
      this.vx = 0;
    } else if (this.x + this.width > worldBounds.width) {
      this.x = worldBounds.width - this.width;
      this.vx = 0;
    }

    for (const p of platforms) {
      if (!this._overlaps(p)) continue;

      if (this.vx > 0) {
        this.x = p.x - this.width;
        this.vx = 0;
      } else if (this.vx < 0) {
        this.x = p.x + p.width;
        this.vx = 0;
      }
    }
  }

  _resolveVerticalCollisions(platforms, worldBounds) {
    for (const p of platforms) {
      if (!this._overlaps(p)) continue;

      if (this.vy > 0) {
        this.y = p.y - this.height;
        this.vy = 0;
        this.isGrounded = true;
      } else if (this.vy < 0) {
        this.y = p.y + p.height;
        this.vy = 0;
      }
    }

    // Safety floor clamp at bottom of world
    if (this.y + this.height > worldBounds.height) {
      this.y = worldBounds.height - this.height;
      this.vy = 0;
      this.isGrounded = true;
    }
  }

  _overlaps(rect) {
    return (
      this.x < rect.x + rect.width &&
      this.x + this.width > rect.x &&
      this.y < rect.y + rect.height &&
      this.y + this.height > rect.y
    );
  }

  _moveToward(current, target, maxDelta) {
    if (Math.abs(target - current) <= maxDelta) return target;
    return current + Math.sign(target - current) * maxDelta;
  }

  /**
   * Render the Ceramic Aperture Seeker character.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const cx = this.x + this.width * 0.5;
    const bottomY = this.y + this.height;

    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.scale(this.squashX, this.squashY);

    // Subtle ground shadow when grounded
    if (this.isGrounded) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cloak / lower ceramic tunic
    const bodyW = this.width;
    const bodyH = this.height - 14;
    const cloakGrad = ctx.createLinearGradient(0, -bodyH, 0, 0);
    cloakGrad.addColorStop(0, THEME.colors.tealMid);
    cloakGrad.addColorStop(1, THEME.colors.tealDeep);

    ctx.fillStyle = cloakGrad;
    ctx.strokeStyle = THEME.colors.goldPrimary;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-bodyW * 0.42, -bodyH);
    ctx.lineTo(bodyW * 0.42, -bodyH);
    ctx.lineTo(bodyW * 0.52, -2);
    ctx.lineTo(-bodyW * 0.52, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central golden chest trim
    ctx.fillStyle = THEME.colors.goldPrimary;
    ctx.fillRect(-1.5, -bodyH + 4, 3, bodyH - 10);

    // Ceramic mask / head
    const headY = -this.height + 10;
    ctx.fillStyle = THEME.colors.ceramicIvory;
    ctx.strokeStyle = THEME.colors.goldBright;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, headY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing aperture visor eye (shifted toward facing direction)
    const eyeX = this.facing * 4;
    ctx.fillStyle = THEME.colors.tealDeep;
    ctx.beginPath();
    ctx.arc(eyeX, headY, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = THEME.colors.goldBright;
    ctx.beginPath();
    ctx.arc(eyeX, headY, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
