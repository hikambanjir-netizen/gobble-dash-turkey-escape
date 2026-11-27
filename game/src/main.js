// Gobble Dash — Turkey Escape
// main.js — one job: boot the game. Wire the canvas, the input and the
// frame loop; a ?shot= parameter renders one staged frame instead.

import { Game } from './game.js';
import { Input } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const input = new Input(canvas);
const game = new Game(canvas, input);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

if (shot) {
  // Screenshot mode: one deterministic frame, then stop. The shot is ready
  // as soon as this module runs.
  stageShot(game, shot);
  document.title = `Gobble Dash — shot ${shot}`;
  window.__shotReady = true;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.update(dt);
    game.draw();
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Expose the game for play-testing from the console.
window.__game = game;
