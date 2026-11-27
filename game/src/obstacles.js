// Gobble Dash — Turkey Escape
// obstacles.js — one job: everything the turkey must jump, dodge, hide
// behind or eat — fences, hay bales, ovens, carving knives and corn —
// plus the spawner that lays them out along the run.

import { GROUND_Y, PALETTE, STAGES } from './config.js';

export const OBSTACLE_KIND = {
  FENCE: 'fence',
  HAY: 'hay',
  OVEN: 'oven',
  KNIFE_SWING: 'knifeSwing',
  KNIFE_FALL: 'knifeFall',
  CORN: 'corn',
  GOLDEN_CORN: 'goldenCorn',
};

export class Obstacle {
  constructor(kind, x, opts = {}) {
    this.kind = kind;
    this.x = x; // world x in pixels
    this.passed = false;
    this.hit = false;
    this.eaten = false;
    this.seed = opts.seed ?? Math.random() * 100;
    this.swingPhase = opts.swingPhase ?? 0;
    this.fallDelay = opts.fallDelay ?? 0.9;
    this.falling = false;
    this.fallY = -40;
    this.warned = false;
    this.width = Obstacle.widthFor(kind);
    this.height = Obstacle.heightFor(kind);
  }

  static widthFor(kind) {
    switch (kind) {
      case OBSTACLE_KIND.FENCE: return 34;
      case OBSTACLE_KIND.HAY: return 92;
      case OBSTACLE_KIND.OVEN: return 120;
      case OBSTACLE_KIND.KNIFE_SWING: return 46;
      case OBSTACLE_KIND.KNIFE_FALL: return 40;
      case OBSTACLE_KIND.CORN: return 34;
      case OBSTACLE_KIND.GOLDEN_CORN: return 40;
      default: return 40;
    }
  }

  static heightFor(kind) {
    switch (kind) {
      case OBSTACLE_KIND.FENCE: return 58;
      case OBSTACLE_KIND.HAY: return 78;
      case OBSTACLE_KIND.OVEN: return 128;
      case OBSTACLE_KIND.KNIFE_SWING: return 130;
      case OBSTACLE_KIND.KNIFE_FALL: return 90;
      case OBSTACLE_KIND.CORN: return 46;
      case OBSTACLE_KIND.GOLDEN_CORN: return 52;
      default: return 50;
    }
  }

  // Screen x given the camera's world offset.
  screenX(cameraX) {
    return this.x - cameraX;
  }

  update(dt, time) {
    if (this.kind === OBSTACLE_KIND.KNIFE_SWING) {
      this.swingPhase += dt * 2.4;
    }
    if (this.kind === OBSTACLE_KIND.KNIFE_FALL) {
      this.fallDelay -= dt;
      if (this.fallDelay <= 0 && !this.falling) {
        this.falling = true;
        this.fallY = -30;
      }
      if (this.falling && this.fallY < GROUND_Y - 10) {
        this.fallY += 900 * dt;
      }
    }
  }

  // The swinging knife's blade tip position (screen space, relative to its anchor).
  // Rope length 130 from a pivot 200 above the ground: the blade sweeps low
  // enough to threaten a running turkey, which must jump it.
  swingTip() {
    const angle = Math.sin(this.swingPhase) * 0.9;
    return {
      x: Math.sin(angle) * 130,
      y: Math.cos(angle) * 130,
      angle,
    };
  }

  draw(ctx, cameraX, time) {
    const sx = this.screenX(cameraX);
    if (sx < -220 || sx > 1500) return;

    switch (this.kind) {
      case OBSTACLE_KIND.FENCE:
        this.drawFence(ctx, sx);
        break;
      case OBSTACLE_KIND.HAY:
        this.drawHay(ctx, sx);
        break;
      case OBSTACLE_KIND.OVEN:
        this.drawOven(ctx, sx, time);
        break;
      case OBSTACLE_KIND.KNIFE_SWING:
        this.drawSwingKnife(ctx, sx);
        break;
      case OBSTACLE_KIND.KNIFE_FALL:
        this.drawFallKnife(ctx, sx);
        break;
      case OBSTACLE_KIND.CORN:
        this.drawCorn(ctx, sx, false);
        break;
      case OBSTACLE_KIND.GOLDEN_CORN:
        this.drawCorn(ctx, sx, true);
        break;
      default:
        break;
    }
  }

  drawFence(ctx, sx) {
    ctx.fillStyle = '#7c4f26';
    ctx.fillRect(sx - 4, GROUND_Y - 58, 8, 58);
    ctx.fillRect(sx + 26, GROUND_Y - 58, 8, 58);
    ctx.fillStyle = '#a9714b';
    ctx.fillRect(sx - 12, GROUND_Y - 56, 58, 9);
    ctx.fillRect(sx - 12, GROUND_Y - 34, 58, 9);
    ctx.fillStyle = '#c98a4b';
    ctx.fillRect(sx - 12, GROUND_Y - 56, 58, 3);
  }

  drawHay(ctx, sx) {
    // A round hay bale: the turkey's hiding spot. Drawn big and readable.
    ctx.fillStyle = PALETTE.hayDark;
    ctx.beginPath();
    ctx.ellipse(sx + 46, GROUND_Y - 34, 48, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(sx + 46, GROUND_Y - 36, 44, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(sx + 46, GROUND_Y - 36, 12 + Math.abs(i) * 8, 0.3 * i, Math.PI - 0.3 * i);
      ctx.stroke();
    }
    // A little "HIDE HERE" hint while the turkey is near.
    ctx.fillStyle = 'rgba(43, 24, 8, 0.8)';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE  ↓', sx + 46, GROUND_Y - 88);
  }

  drawOven(ctx, sx, time) {
    const flicker = 0.75 + Math.sin(time * 9 + this.seed) * 0.25;
    // Heat glow on the ground in front of the oven.
    ctx.fillStyle = `rgba(255, 122, 26, ${0.22 * flicker})`;
    ctx.beginPath();
    ctx.ellipse(sx + 60, GROUND_Y + 6, 90, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Oven body.
    ctx.fillStyle = PALETTE.ovenBody;
    ctx.beginPath();
    ctx.roundRect(sx, GROUND_Y - 128, 120, 128, 10);
    ctx.fill();
    ctx.fillStyle = '#33333a';
    ctx.fillRect(sx + 8, GROUND_Y - 120, 104, 8);
    // Glowing oven window: the danger.
    ctx.fillStyle = `rgba(255, ${Math.floor(110 + 60 * flicker)}, 26, 1)`;
    ctx.beginPath();
    ctx.roundRect(sx + 22, GROUND_Y - 96, 76, 52, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.roundRect(sx + 30, GROUND_Y - 88, 60, 10, 4);
    ctx.fill();
    // Knobs and a warning sign.
    ctx.fillStyle = '#dfe6ea';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(sx + 34 + i * 26, GROUND_Y - 26, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e6392b';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', sx + 60, GROUND_Y - 142);
    // Rising heat shimmer.
    ctx.strokeStyle = `rgba(255, 180, 90, ${0.5 * flicker})`;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const hx = sx + 30 + i * 30;
      const wave = Math.sin(time * 6 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(hx, GROUND_Y - 132);
      ctx.quadraticCurveTo(hx + wave, GROUND_Y - 152, hx - wave, GROUND_Y - 170);
      ctx.stroke();
    }
  }

  drawSwingKnife(ctx, sx) {
    // A carving knife on a rope, swinging over the path. Time the jump!
    const tip = this.swingTip();
    const pivotX = sx + 23;
    const pivotY = GROUND_Y - 200;
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX + tip.x, pivotY + tip.y);
    ctx.stroke();
    ctx.save();
    ctx.translate(pivotX + tip.x, pivotY + tip.y);
    ctx.rotate(tip.angle + Math.PI / 2);
    ctx.fillStyle = PALETTE.knifeSteel;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(10, 26);
    ctx.lineTo(0, 38);
    ctx.lineTo(-10, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5b4636';
    ctx.fillRect(-6, -48, 12, 16);
    ctx.restore();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFallKnife(ctx, sx) {
    // A falling carving knife: a shadow warns where it will land.
    if (!this.falling) {
      const pulse = 0.5 + Math.sin(this.fallDelay * 14) * 0.4;
      ctx.fillStyle = `rgba(230, 57, 43, ${pulse})`;
      ctx.beginPath();
      ctx.ellipse(sx + 20, GROUND_Y + 6, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e6392b';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', sx + 20, GROUND_Y - 96);
      ctx.save();
      ctx.translate(sx + 20, -60);
      ctx.fillStyle = PALETTE.knifeSteel;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(9, 46);
      ctx.lineTo(0, 56);
      ctx.lineTo(-9, 46);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      const y = Math.min(this.fallY, GROUND_Y - 8);
      ctx.save();
      ctx.translate(sx + 20, y);
      ctx.fillStyle = PALETTE.knifeSteel;
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.lineTo(10, 14);
      ctx.lineTo(0, 26);
      ctx.lineTo(-10, 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5b4636';
      ctx.fillRect(-6, -62, 12, 18);
      ctx.restore();
    }
  }

  drawCorn(ctx, sx, golden) {
    // Corn hangs at jump height: a hop collects it, a run collects it too.
    const y = GROUND_Y - 92;
    ctx.save();
    ctx.translate(sx + 17, y);
    // Sparkle for golden corn.
    if (golden) {
      ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = golden ? PALETTE.cornGold : PALETTE.cornYellow;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = golden ? '#ff8c00' : '#e8a91c';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 6, 0, 2, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7fc94f';
    ctx.beginPath();
    ctx.ellipse(0, 22, 10, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Lays out one stage's obstacles along the run, in world pixels.
export class ObstacleSpawner {
  constructor(seed = 1234) {
    this.seed = seed;
  }

  build(stage, startX, endX, rng) {
    const obstacles = [];
    let x = startX + 420;
    const gapRange = stage.spawnGap;
    while (x < endX) {
      const roll = rng.next();
      const gap = rng.range(gapRange[0], gapRange[1]);
      if (roll < stage.ovens && stage.ovens > 0) {
        obstacles.push(new Obstacle(OBSTACLE_KIND.OVEN, x, { seed: rng.range(0, 10) }));
        x += 200 + gap;
      } else if (roll < stage.ovens + stage.knives) {
        if (rng.chance(0.55)) {
          obstacles.push(new Obstacle(OBSTACLE_KIND.KNIFE_SWING, x, { swingPhase: rng.range(0, 6) }));
        } else {
          obstacles.push(new Obstacle(OBSTACLE_KIND.KNIFE_FALL, x, { fallDelay: rng.range(0.7, 1.4) }));
        }
        x += 150 + gap;
      } else if (roll < stage.ovens + stage.knives + stage.hay) {
        obstacles.push(new Obstacle(OBSTACLE_KIND.HAY, x, { seed: rng.range(0, 10) }));
        x += 190 + gap;
      } else if (roll < stage.ovens + stage.knives + stage.hay + 0.18) {
        obstacles.push(new Obstacle(OBSTACLE_KIND.FENCE, x, { seed: rng.range(0, 10) }));
        x += 150 + gap;
      } else {
        // Corn trail: three cobs to hop through.
        for (let i = 0; i < 3; i++) {
          obstacles.push(new Obstacle(
            rng.chance(0.12) ? OBSTACLE_KIND.GOLDEN_CORN : OBSTACLE_KIND.CORN,
            x + i * 70,
            { seed: rng.range(0, 10) },
          ));
        }
        x += 260 + gap;
      }
    }
    return obstacles;
  }
}
