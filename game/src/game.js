// Gobble Dash — Turkey Escape
// game.js — one job: the game itself. States (title / how-to / playing /
// paused / caught / escaped), the update loop, collisions, scoring, stage
// progression and the farmer-gap rules that decide a run.

import { GAME_RULES, GROUND_Y, PHYSICS, STAGES, stageFor, stageIndexFor } from './config.js';
import { makeRng } from './random.js';
import { Turkey } from './turkey.js';
import { Farmer, FARMER_STATE } from './farmer.js';
import { ObstacleSpawner, OBSTACLE_KIND } from './obstacles.js';
import { World } from './world.js';
import { Hud } from './hud.js';
import { Screens } from './screens.js';
import { SoundBoard } from './audio.js';

export const GAME_STATE = {
  TITLE: 'title',
  HOWTO: 'howto',
  PLAYING: 'playing',
  PAUSED: 'paused',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
};

const PX_PER_METRE = 22;

export class Game {
  constructor(canvas, input) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.sound = new SoundBoard();
    this.world = new World();
    this.hud = new Hud();
    this.screens = new Screens();
    this.spawner = new ObstacleSpawner();
    this.state = GAME_STATE.TITLE;
    this.time = 0;
    this.cameraX = 0;
    this.best = 0;
    this.resetRun(20261127);
    this.endResult = null;
    this.titleRects = null;
    this.howRects = null;
    this.pauseRects = null;
    this.endRects = null;
  }

  resetRun(seed) {
    this.rng = makeRng(seed);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.distance = 0;
    this.score = 0;
    this.lives = GAME_RULES.startLives;
    this.corn = 0;
    this.hides = 0;
    this.stageIndex = 0;
    this.stage = STAGES[0];
    this.stageBanner = STAGES[0].banner;
    this.stageBannerSub = STAGES[0].sub;
    this.stageBannerTimer = 2.6;
    this.toast = '';
    this.toastTimer = 0;
    this.toastColour = '#ffd23e';
    this.obstacles = [];
    this.spawnedTo = 0;
    this.cornered = false;
    this.runTime = 0;
    this.hideGrace = 0;
    this.spawnAhead();
  }

  // Keep obstacles generated a screen and a half ahead of the turkey.
  spawnAhead() {
    const horizon = this.cameraX + 2600;
    while (this.spawnedTo < horizon) {
      const stageIndex = stageIndexFor(this.distance + (this.spawnedTo - this.cameraX) / PX_PER_METRE);
      const stage = STAGES[stageIndex];
      const startX = this.spawnedTo;
      const endX = Math.min(horizon, (stage.end * PX_PER_METRE));
      const batch = this.spawner.build(stage, startX, Math.max(endX, startX + 400), this.rng);
      this.obstacles.push(...batch);
      this.spawnedTo = Math.max(this.spawnedTo + 1, endX);
      if (this.spawnedTo >= 1800 * PX_PER_METRE) break;
    }
    // Drop anything far behind the camera.
    this.obstacles = this.obstacles.filter((o) => o.x > this.cameraX - 400);
  }

  showToast(text, colour = '#ffd23e', seconds = 1.4) {
    this.toast = text;
    this.toastColour = colour;
    this.toastTimer = seconds;
  }

  startRun() {
    this.resetRun((Math.random() * 1e9) | 0);
    this.state = GAME_STATE.PLAYING;
    this.sound.unlock();
    this.sound.startMusic();
    this.sound.gobble(true);
  }

  backToTitle() {
    this.state = GAME_STATE.TITLE;
    this.sound.stopMusic();
    this.resetRun(20261127);
  }

  endRun(escaped) {
    this.state = escaped ? GAME_STATE.ESCAPED : GAME_STATE.CAUGHT;
    this.sound.stopMusic();
    if (escaped) this.sound.winJingle();
    else this.sound.loseSting();
    this.best = Math.max(this.best, this.score);
    this.endResult = {
      escaped,
      score: this.score,
      distance: this.distance,
      corn: this.corn,
      hides: this.hides,
      best: this.best,
      time: this.time,
    };
  }

  hurtTurkey(reason) {
    if (this.turkey.invulnerable > 0 || this.state !== GAME_STATE.PLAYING) return;
    this.lives -= 1;
    this.turkey.hurt();
    this.sound.thud();
    this.showToast(reason, '#ff5a4a', 1.2);
    if (this.lives <= 0) {
      this.showToast('NO LIVES LEFT!', '#ff5a4a', 1.2);
      this.endRun(false);
    }
  }

  update(dt) {
    this.time += dt;
    if (this.toastTimer > 0) this.toastTimer -= dt;
    if (this.stageBannerTimer > 0) this.stageBannerTimer -= dt;
    if (this.hideGrace > 0) this.hideGrace -= dt;

    switch (this.state) {
      case GAME_STATE.TITLE:
        this.updateTitle(dt);
        break;
      case GAME_STATE.HOWTO:
        this.updateHowTo();
        break;
      case GAME_STATE.PLAYING:
        this.updatePlaying(dt);
        break;
      case GAME_STATE.PAUSED:
        this.updatePaused();
        break;
      case GAME_STATE.CAUGHT:
      case GAME_STATE.ESCAPED:
        this.updateEnd();
        break;
      default:
        break;
    }
  }

  updateTitle() {
    const rects = this.titleRects;
    if (this.input.pressed('Space', 'Enter')) {
      this.startRun();
      return;
    }
    if (this.input.pressed('KeyM')) this.sound.toggleMute();
    if (rects && this.input.clickedInside(rects.start)) {
      this.startRun();
      return;
    }
    if (rects && this.input.clickedInside(rects.how)) {
      this.state = GAME_STATE.HOWTO;
      return;
    }
    if (this.input.mouse.clicked) this.sound.unlock();
  }

  updateHowTo() {
    if (this.howRects && this.input.clickedInside(this.howRects.back)) {
      this.state = GAME_STATE.TITLE;
      return;
    }
    if (this.input.pressed('Escape', 'Space', 'Enter')) this.state = GAME_STATE.TITLE;
  }

  updatePaused() {
    if (this.input.pressed('KeyP', 'Escape')) {
      this.state = GAME_STATE.PLAYING;
      return;
    }
    if (this.pauseRects && this.input.clickedInside(this.pauseRects.resume)) {
      this.state = GAME_STATE.PLAYING;
    }
  }

  updateEnd() {
    if (this.input.restartPressed()) {
      this.startRun();
      return;
    }
    if (this.endRects && this.input.clickedInside(this.endRects.again)) {
      this.startRun();
      return;
    }
    if (this.endRects && this.input.clickedInside(this.endRects.title)) {
      this.backToTitle();
    }
  }

  updatePlaying(dt) {
    this.runTime += dt;
    if (this.input.pressed('KeyP', 'Escape')) {
      this.state = GAME_STATE.PAUSED;
      return;
    }
    if (this.input.pressed('KeyM')) this.sound.toggleMute();

    const turkey = this.turkey;
    const jumpEvent = turkey.update(dt, this.input, this.stage.speed);
    if (jumpEvent === 'jump') this.sound.jump();
    if (jumpEvent === 'double') this.sound.doubleJump();

    // While the turkey is tucked behind a hay bale the run freezes: the
    // turkey is hiding, not running. The farmer searches and loses ground,
    // but the moment he gives up, the turkey must run again.
    const speed = turkey.hidden ? 0 : turkey.currentSpeed(this.stage.speed);
    this.cameraX += speed * dt;
    this.distance = this.cameraX / PX_PER_METRE;

    // Stage progression: new banner, bonus, and a cornered beat at the gate.
    const nextStageIndex = stageIndexFor(this.distance);
    if (nextStageIndex !== this.stageIndex) {
      this.stageIndex = nextStageIndex;
      this.stage = STAGES[nextStageIndex];
      this.stageBanner = this.stage.banner;
      this.stageBannerSub = this.stage.sub;
      this.stageBannerTimer = 2.8;
      this.score += GAME_RULES.stageBonus;
      this.sound.stageClear();
      this.showToast(`STAGE CLEAR! +${GAME_RULES.stageBonus}`, '#7fc94f', 1.6);
      this.farmer.corner();
      this.cornered = true;
      setTimeout(() => {
        this.farmer.uncorner();
        this.cornered = false;
      }, 900);
    }

    // Escape: the forest gate at 1800m.
    if (this.distance >= GAME_RULES.escapeDistance) {
      this.score += Math.floor(this.distance) * GAME_RULES.distanceScorePerMetre;
      this.endRun(true);
      return;
    }

    // The farmer closes the gap; dashing and hiding open it again.
    const gapChange = this.farmer.update(dt, speed, turkey.hidden, this.stage.speed, this.distance);
    this.farmer.gap = Math.max(0, this.farmer.gap + gapChange);
    if (this.farmer.gap < 6 && this.farmer.state !== FARMER_STATE.SEARCH) {
      if (!this.farmer.spotted) {
        this.farmer.spot();
        this.sound.spotted();
        this.showToast('SPOTTED! DASH! →', '#ff5a4a', 1.0);
      }
    } else {
      this.farmer.spotted = false;
    }
    if (this.farmer.gap <= GAME_RULES.catchGap) {
      this.showToast('THE FARMER GOT YOU!', '#ff5a4a', 1.2);
      this.endRun(false);
      return;
    }

    this.spawnAhead();
    this.updateObstacles(dt);
    this.score += Math.floor(speed * dt * 0.02);
  }

  updateObstacles(dt) {
    const turkey = this.turkey;
    const tx0 = turkey.x - 26;
    const tx1 = turkey.x + 30;
    const ty0 = turkey.topY;
    const ty1 = turkey.y;

    // Hiding: crouched and overlapping a hay bale while the farmer is close.
    let nearHay = null;
    for (const obstacle of this.obstacles) {
      if (obstacle.kind !== OBSTACLE_KIND.HAY || obstacle.hit) continue;
      const sx = obstacle.screenX(this.cameraX);
      if (sx > turkey.x - 120 && sx < turkey.x + 40) nearHay = obstacle;
    }
    const wasHidden = turkey.hidden;
    turkey.hidden = Boolean(nearHay) && turkey.hiding;
    if (turkey.hidden && !wasHidden && this.hideGrace <= 0) {
      this.hides += 1;
      this.hideGrace = 1.5;
      this.score += GAME_RULES.sneakBonus;
      this.farmer.startSearch();
      this.sound.sneak();
      this.showToast(`SNEAKY! +${GAME_RULES.sneakBonus}`, '#7fc94f', 1.2);
    }
    if (turkey.hidden) {
      // While hidden the farmer cannot see the turkey: he loses ground.
      this.farmer.gap = Math.min(40, this.farmer.gap + 3.5 * dt);
    }

    for (const obstacle of this.obstacles) {
      obstacle.update(dt, this.time);
      const sx = obstacle.screenX(this.cameraX);
      if (sx < -260 || sx > 1500) continue;
      const ox0 = sx;
      const ox1 = sx + obstacle.width;
      const overlapsX = tx1 > ox0 + 6 && tx0 < ox1 - 6;

      switch (obstacle.kind) {
        case OBSTACLE_KIND.CORN:
        case OBSTACLE_KIND.GOLDEN_CORN: {
          const golden = obstacle.kind === OBSTACLE_KIND.GOLDEN_CORN;
          const cy = GROUND_Y - 92;
          if (!obstacle.eaten && overlapsX && ty0 < cy + 24 && ty1 > cy - 24) {
            obstacle.eaten = true;
            this.corn += 1;
            const points = golden ? GAME_RULES.goldenCornScore : GAME_RULES.cornScore;
            this.score += points;
            if (golden) {
              this.farmer.gap = Math.min(40, this.farmer.gap + 2);
              this.sound.goldenPeck();
              this.showToast(`GOLDEN CORN! +${points}`, '#ffd23e', 0.9);
            } else {
              this.sound.peck();
            }
          }
          break;
        }
        case OBSTACLE_KIND.FENCE: {
          const oy0 = GROUND_Y - obstacle.height;
          if (!obstacle.hit && overlapsX && ty1 > oy0 + 8 && turkey.onGround) {
            obstacle.hit = true;
            turkey.stumbleBack();
            this.farmer.gap = Math.max(0, this.farmer.gap - 3);
            this.sound.thud();
            this.showToast('STUMBLED ON THE FENCE!', '#ffb703', 1.0);
          } else if (!obstacle.passed && sx + obstacle.width < turkey.x - 30) {
            obstacle.passed = true;
          }
          break;
        }
        case OBSTACLE_KIND.HAY: {
          // A hay bale is solid while the turkey runs into it standing up.
          const oy0 = GROUND_Y - obstacle.height;
          if (!turkey.hiding && !obstacle.hit && overlapsX && ty1 > oy0 + 10 && turkey.onGround) {
            obstacle.hit = true;
            turkey.stumbleBack();
            this.farmer.gap = Math.max(0, this.farmer.gap - 2);
            this.sound.thud();
            this.showToast('BONK! THE HAY BALE!', '#ffb703', 1.0);
          }
          break;
        }
        case OBSTACLE_KIND.OVEN: {
          const oy0 = GROUND_Y - obstacle.height;
          const inHeat = overlapsX && ty1 > oy0 + 18;
          if (inHeat && turkey.invulnerable <= 0) {
            this.hurtTurkey('BURNED BY THE OVEN!');
            this.sound.ovenSizzle();
            // Knock the turkey back over the oven so one hit is one heart.
            turkey.y = GROUND_Y - 130;
            turkey.vy = -520;
            turkey.onGround = false;
          }
          break;
        }
        case OBSTACLE_KIND.KNIFE_SWING: {
          const tip = obstacle.swingTip();
          const tipX = sx + 23 + tip.x;
          const tipY = GROUND_Y - 200 + tip.y;
          const dx = tipX - turkey.x;
          const dy = tipY - (turkey.y - 36);
          if (!obstacle.hit && dx * dx + dy * dy < 42 * 42 && turkey.invulnerable <= 0) {
            obstacle.hit = true;
            this.sound.knifeWhoosh();
            this.hurtTurkey('SLICED BY THE CARVING KNIFE!');
          }
          break;
        }
        case OBSTACLE_KIND.KNIFE_FALL: {
          if (obstacle.falling) {
            const knifeY = Math.min(obstacle.fallY, GROUND_Y - 8);
            const dx = (sx + 20) - turkey.x;
            const dy = knifeY - (turkey.y - 36);
            if (!obstacle.hit && Math.abs(dx) < 34 && Math.abs(dy) < 52 && turkey.invulnerable <= 0) {
              obstacle.hit = true;
              this.sound.knifeWhoosh();
              this.hurtTurkey('A KNIFE FELL ON YOU!');
            }
          }
          break;
        }
        default:
          break;
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 1280, 720);
    switch (this.state) {
      case GAME_STATE.TITLE:
        this.titleRects = this.screens.drawTitle(ctx, this.input, this.time, this.best);
        break;
      case GAME_STATE.HOWTO:
        this.howRects = this.screens.drawHowTo(ctx, this.input);
        break;
      case GAME_STATE.PAUSED:
        this.drawPlay(ctx);
        this.pauseRects = this.screens.drawPause(ctx, this.input);
        break;
      case GAME_STATE.CAUGHT:
      case GAME_STATE.ESCAPED:
        this.drawPlay(ctx);
        this.endRects = this.screens.drawEnd(ctx, this.input, this.endResult);
        break;
      case GAME_STATE.PLAYING:
      default:
        this.drawPlay(ctx);
        break;
    }
  }

  drawPlay(ctx) {
    this.world.draw(ctx, this.cameraX, this.distance, this.time);
    for (const obstacle of this.obstacles) {
      if (obstacle.eaten) continue;
      obstacle.draw(ctx, this.cameraX, this.time);
    }
    this.farmer.draw(ctx);
    this.turkey.draw(ctx);
    if (this.state === GAME_STATE.PLAYING || this.state === GAME_STATE.PAUSED) {
      this.hud.draw(ctx, this, this.time);
    }
  }
}
