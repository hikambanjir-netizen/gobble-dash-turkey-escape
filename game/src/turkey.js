// Gobble Dash — Turkey Escape
// turkey.js — one job: the player. Physics (run, jump, double jump, hide,
// dash, stumble) and the hand-drawn turkey that shows all of it.

import { GROUND_Y, PALETTE, PHYSICS } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 300;
    this.y = GROUND_Y;
    this.vy = 0;
    this.width = 64;
    this.height = 72;
    this.onGround = true;
    this.jumps = 0;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.hiding = false;
    this.hidden = false; // fully tucked behind a hay bale
    this.hideTimer = 0;
    this.dashing = false;
    this.stamina = PHYSICS.maxStamina;
    this.stumble = 0;
    this.invulnerable = 0;
    this.runCycle = 0;
    this.wingFlap = 0;
    this.facing = 1;
  }

  get feetY() {
    return this.y;
  }

  get topY() {
    return this.y - (this.hiding ? 44 : this.height);
  }

  update(dt, input, speed) {
    this.runCycle += dt * (this.dashing ? 16 : 11);
    if (this.invulnerable > 0) this.invulnerable -= dt;
    if (this.stumble > 0) this.stumble -= dt;
    if (this.coyote > 0) this.coyote -= dt;
    if (this.jumpBuffer > 0) this.jumpBuffer -= dt;

    // Dash: hold Right / D to sprint, it drains stamina and refills at rest.
    const wantDash = input.dashHeld() && this.stamina > 1 && this.onGround;
    this.dashing = wantDash;
    if (wantDash) {
      this.stamina = Math.max(0, this.stamina - PHYSICS.dashDrain * dt);
    } else {
      this.stamina = Math.min(PHYSICS.maxStamina, this.stamina + PHYSICS.dashRegen * dt);
    }

    // Hide: hold Down / S to crouch. Full cover only counts behind a hay bale,
    // decided by the game; here we just track the crouch.
    this.hiding = input.hideHeld() && this.onGround;
    if (this.hiding) this.hideTimer += dt;
    else this.hideTimer = 0;

    // Jump with coyote time + input buffering, plus a double jump mid-air.
    if (input.jumpPressed()) this.jumpBuffer = PHYSICS.jumpBuffer;
    if (this.jumpBuffer > 0) {
      if (this.onGround || this.coyote > 0) {
        this.vy = PHYSICS.jumpVelocity;
        this.onGround = false;
        this.coyote = 0;
        this.jumpBuffer = 0;
        this.jumps = 1;
        this.wingFlap = 1;
        return 'jump';
      }
      if (this.jumps < 2) {
        this.vy = PHYSICS.doubleJumpVelocity;
        this.jumps = 2;
        this.jumpBuffer = 0;
        this.wingFlap = 1;
        return 'double';
      }
    }

    if (!this.onGround) {
      this.vy += PHYSICS.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.jumps = 0;
      }
    } else {
      this.coyote = PHYSICS.coyoteTime;
    }

    if (this.wingFlap > 0) this.wingFlap -= dt * 2.2;
    return null;
  }

  stumbleBack() {
    this.stumble = PHYSICS.stumbleTime;
  }

  hurt() {
    this.invulnerable = PHYSICS.invulnerableTime;
    this.stumble = PHYSICS.stumbleTime;
  }

  // Current forward speed, with stumble and dash applied.
  currentSpeed(baseSpeed) {
    let speed = baseSpeed;
    if (this.dashing) speed = PHYSICS.dashSpeed;
    if (this.stumble > 0) speed *= PHYSICS.stumbleSlow;
    return speed;
  }

  draw(ctx) {
    const blink = this.invulnerable > 0 && Math.floor(this.invulnerable * 14) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;

    const legSwing = Math.sin(this.runCycle) * (this.onGround ? 10 : 3);
    const bob = this.onGround ? Math.abs(Math.sin(this.runCycle)) * 3 : 0;
    const bodyY = this.y - 34 - bob;
    const squash = this.hiding ? 0.62 : 1;

    ctx.save();
    ctx.translate(this.x, bodyY);
    ctx.scale(1, squash);

    // Tail feathers: a fanned comic plume.
    const featherAngles = [-0.85, -0.45, 0, 0.45, 0.85];
    for (let i = 0; i < featherAngles.length; i++) {
      const angle = featherAngles[i];
      ctx.save();
      ctx.translate(-26, -6);
      ctx.rotate(angle - 0.5);
      ctx.fillStyle = i % 2 === 0 ? PALETTE.turkeyFeather : PALETTE.turkeyBody;
      ctx.beginPath();
      ctx.ellipse(-14, 0, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyFeatherTip;
      ctx.beginPath();
      ctx.ellipse(-32, 0, 7, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Legs: two scrawny orange stilts, mid-stride.
    ctx.strokeStyle = '#f2a541';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 26);
    ctx.lineTo(-6 + legSwing, 40);
    ctx.moveTo(8, 26);
    ctx.lineTo(8 - legSwing, 40);
    ctx.stroke();

    // Body: a plump brown oval with a lighter belly.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBelly;
    ctx.beginPath();
    ctx.ellipse(8, 8, 20, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing: flaps hard on a jump, tucked while running.
    const flap = this.wingFlap > 0 ? -0.9 * this.wingFlap : Math.sin(this.runCycle) * 0.12;
    ctx.save();
    ctx.translate(-4, -4);
    ctx.rotate(flap);
    ctx.fillStyle = PALETTE.turkeyFeather;
    ctx.beginPath();
    ctx.ellipse(-10, 2, 18, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck and head, always looking where the turkey is running: right.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.ellipse(24, -30, 9, 16, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(30, -46, 13, 0, Math.PI * 2);
    ctx.fill();

    // Beak, wattle and a wide worried eye.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(40, -48);
    ctx.lineTo(54, -44);
    ctx.lineTo(40, -40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(34, -34, 4, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(33, -50, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(35, -50, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.globalAlpha = 1;

    // Shadow on the ground, shrinking with height.
    const heightAbove = Math.max(0, GROUND_Y - this.y);
    const shadowScale = Math.max(0.4, 1 - heightAbove / 500);
    ctx.fillStyle = 'rgba(40, 20, 5, 0.28)';
    ctx.beginPath();
    ctx.ellipse(this.x, GROUND_Y + 8, 34 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
