// Gobble Dash — Turkey Escape
// farmer.js — one job: the pursuer. A small state machine (chase, search,
// cornered) decides how fast he closes the gap, and the drawing shows it.

import { GROUND_Y, PALETTE } from './config.js';

export const FARMER_STATE = {
  CHASE: 'chase',
  SEARCH: 'search',
  CORNERED: 'cornered',
};

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = 26; // metres behind the turkey
    this.state = FARMER_STATE.CHASE;
    this.stateTimer = 0;
    this.searches = 0;
    this.walkCycle = 0;
    this.angry = 0;
    this.shout = '';
    this.shoutTimer = 0;
  }

  get x() {
    // Visual position: the true gap is in metres, but the farmer is drawn
    // on a compressed scale so he stays on screen while he chases.
    return 300 - this.gap * 7 - 60;
  }

  // speed: the turkey's forward speed in px/s. Returns metres gained/lost.
  update(dt, turkeySpeedPx, turkeyHidden, stageSpeed, distance) {
    this.walkCycle += dt * 11;
    if (this.angry > 0) this.angry -= dt;
    if (this.shoutTimer > 0) this.shoutTimer -= dt;

    if (this.state === FARMER_STATE.SEARCH) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = FARMER_STATE.CHASE;
        this.shout = 'WHERE ARE YOU, BIRD?!';
        this.shoutTimer = 1.1;
      }
      // Searching costs him ground: the gap grows while he looks around.
      return 2.2 * dt;
    }

    // Chase: he runs a touch slower than the turkey's cruise speed, but
    // speeds up when the gap is wide and eases off when he is nearly on it,
    // so a careless player is caught and a good one stays just ahead.
    let farmerSpeed = stageSpeed * 0.97;
    if (this.gap > 18) farmerSpeed += 34;
    if (this.gap > 30) farmerSpeed += 26;
    if (this.gap < 7) farmerSpeed -= 22;
    if (this.state === FARMER_STATE.CORNERED) farmerSpeed += 60;

    const closing = (turkeySpeedPx - farmerSpeed) / 22; // metres per second
    return closing * dt;
  }

  // The turkey vanished behind a hay bale: stop and search.
  startSearch() {
    if (this.state !== FARMER_STATE.SEARCH) {
      this.state = FARMER_STATE.SEARCH;
      this.stateTimer = 1.3;
      this.searches += 1;
      this.shout = 'HUH?';
      this.shoutTimer = 1.0;
    }
  }

  // Stage transitions: he corners the turkey at a fence line for a beat.
  corner() {
    this.state = FARMER_STATE.CORNERED;
    this.stateTimer = 0.9;
    this.angry = 1.2;
    this.shout = 'GOTCHA NOW!';
    this.shoutTimer = 1.0;
  }

  uncorner() {
    if (this.state === FARMER_STATE.CORNERED) this.state = FARMER_STATE.CHASE;
  }

  spot() {
    this.angry = 1.0;
    this.shout = 'SPOTTED!';
    this.shoutTimer = 0.9;
  }

  draw(ctx) {
    const x = this.x;
    if (x < -160) return; // off-screen left: he is too far behind to see
    const y = GROUND_Y;
    const stride = Math.sin(this.walkCycle) * 12;
    const searching = this.state === FARMER_STATE.SEARCH;
    const lean = searching ? 0 : 0.18;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean * 0.3);

    // Legs: heavy boots stomping.
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -58);
    ctx.lineTo(-8 + stride, 0);
    ctx.moveTo(8, -58);
    ctx.lineTo(8 - stride, 0);
    ctx.stroke();

    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-20, -108, 40, 54);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-22, -108, 44, 26);
    // Overall straps.
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-14, -108, 7, 26);
    ctx.fillRect(7, -108, 7, 26);

    // Arms: one pumping, one gripping the carving knife when close.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-20, -96);
    ctx.lineTo(-34, -72 + stride * 0.5);
    ctx.stroke();
    const armSwing = searching ? -0.9 : 0.5;
    ctx.save();
    ctx.translate(20, -96);
    ctx.rotate(armSwing);
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, 18);
    ctx.stroke();
    // The carving knife, glinting.
    ctx.strokeStyle = PALETTE.knifeSteel;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(16, 18);
    ctx.lineTo(38, 34);
    ctx.stroke();
    ctx.fillStyle = '#5b4636';
    ctx.fillRect(12, 14, 8, 8);
    ctx.restore();

    // Head, moustache and straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -124, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(-10, -116, 20, 5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-6, -126, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -126, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(-5, -126, 1.4, 0, Math.PI * 2);
    ctx.arc(7, -126, 1.4, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -138, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-15, -156, 30, 18);
    ctx.fillStyle = '#c94f32';
    ctx.fillRect(-15, -142, 30, 5);

    // "?" while searching, "!" while angry.
    if (searching) {
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 34, -168);
    } else if (this.angry > 0) {
      ctx.fillStyle = '#e6392b';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 34, -168);
    }

    ctx.restore();

    // Shout bubble.
    if (this.shoutTimer > 0 && this.shout) {
      ctx.save();
      ctx.font = 'bold 20px Georgia, serif';
      const w = ctx.measureText(this.shout).width + 24;
      const bx = Math.min(Math.max(x - w / 2, 8), 1280 - w - 8);
      ctx.fillStyle = 'rgba(255, 243, 214, 0.95)';
      ctx.strokeStyle = '#2b1808';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, y - 220, w, 34, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2b1808';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.shout, bx + w / 2, y - 202);
      ctx.restore();
    }

    // Shadow.
    ctx.fillStyle = 'rgba(40, 20, 5, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 8, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
