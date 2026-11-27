// Gobble Dash — Turkey Escape
// shots.js — one job: stage deterministic screenshots. A ?shot= URL
// parameter puts the game into a fixed, seeded scene and renders one
// frame of it, so the screenshots are real renders of the game's own code.
//
//   ?shot=title    — the title screen
//   ?shot=farm     — mid-run in the farmyard, jumping a fence, farmer behind
//   ?shot=kitchen  — mid-run in the kitchen: oven, swinging knife, SPOTTED!
//   ?shot=escaped  — the ESCAPED end screen with the run's numbers
//
// The staged scenes are built from the same classes the game plays with;
// nothing here is drawn only for a screenshot.

import { GAME_STATE } from './game.js';
import { Obstacle, OBSTACLE_KIND } from './obstacles.js';
import { GROUND_Y, STAGES } from './config.js';

export function stageShot(game, name) {
  const seed = 7;
  switch (name) {
    case 'title':
      game.state = GAME_STATE.TITLE;
      game.time = 1.6;
      game.best = 1250;
      break;
    case 'farm': {
      game.resetRun(seed);
      game.state = GAME_STATE.PLAYING;
      game.time = 12.5;
      game.distance = 214;
      game.cameraX = 214 * 22;
      game.score = 480;
      game.lives = 3;
      game.corn = 12;
      game.farmer.gap = 14;
      game.stageBannerTimer = 0;
      // The turkey mid-jump over a fence, corn ahead, farmer closing in.
      game.turkey.y = GROUND_Y - 96;
      game.turkey.vy = -320;
      game.turkey.onGround = false;
      game.turkey.wingFlap = 0.8;
      game.obstacles = [
        new Obstacle(OBSTACLE_KIND.FENCE, game.cameraX + 300 - 17),
        new Obstacle(OBSTACLE_KIND.CORN, game.cameraX + 560),
        new Obstacle(OBSTACLE_KIND.CORN, game.cameraX + 630),
        new Obstacle(OBSTACLE_KIND.GOLDEN_CORN, game.cameraX + 700),
        new Obstacle(OBSTACLE_KIND.HAY, game.cameraX + 900),
        new Obstacle(OBSTACLE_KIND.FENCE, game.cameraX + 1120),
      ];
      game.spawnedTo = game.cameraX + 2600;
      break;
    }
    case 'kitchen': {
      game.resetRun(seed);
      game.state = GAME_STATE.PLAYING;
      game.time = 34.2;
      game.distance = 1340;
      game.cameraX = 1340 * 22;
      game.score = 2310;
      game.lives = 2;
      game.corn = 38;
      game.hides = 3;
      game.stageIndex = 2;
      game.stage = STAGES[2];
      // Kitchen stage, oven ahead, knife swinging, farmer right behind.
      game.stageBanner = 'STAGE 3 — THE KITCHEN';
      game.stageBannerSub = 'The oven is hot and the carving knife is out. Almost free!';
      game.stageBannerTimer = 1.8;
      game.farmer.gap = 5.5;
      game.farmer.angry = 1;
      game.farmer.shout = 'SPOTTED!';
      game.farmer.shoutTimer = 0.9;
      game.turkey.y = GROUND_Y;
      game.turkey.onGround = true;
      game.turkey.dashing = true;
      game.turkey.stamina = 42;
      game.toast = 'SPOTTED! DASH! →';
      game.toastColour = '#ff5a4a';
      game.toastTimer = 1.0;
      const swing = new Obstacle(OBSTACLE_KIND.KNIFE_SWING, game.cameraX + 760);
      swing.swingPhase = 0.15;
      game.obstacles = [
        new Obstacle(OBSTACLE_KIND.OVEN, game.cameraX + 520),
        swing,
        new Obstacle(OBSTACLE_KIND.CORN, game.cameraX + 980),
        new Obstacle(OBSTACLE_KIND.GOLDEN_CORN, game.cameraX + 1050),
        new Obstacle(OBSTACLE_KIND.KNIFE_FALL, game.cameraX + 1150),
      ];
      game.spawnedTo = game.cameraX + 2600;
      break;
    }
    case 'escaped': {
      game.resetRun(seed);
      game.state = GAME_STATE.ESCAPED;
      game.time = 4.5;
      game.distance = 1800;
      game.cameraX = 1800 * 22;
      game.score = 4890;
      game.corn = 47;
      game.hides = 4;
      game.lives = 2;
      game.best = 4890;
      game.endResult = {
        escaped: true,
        score: 4890,
        distance: 1800,
        corn: 47,
        hides: 4,
        best: 4890,
        time: 4.5,
      };
      game.obstacles = [];
      break;
    }
    default:
      game.state = GAME_STATE.TITLE;
      break;
  }
  game.draw();
  return true;
}
