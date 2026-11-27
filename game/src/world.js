// Gobble Dash — Turkey Escape
// world.js — one job: the scenery. Parallax farmyard, barnyard and kitchen
// backdrops, the ground, and the forest gate the turkey escapes through.

import { GROUND_Y, PALETTE, STAGES, stageFor, stageIndexFor } from './config.js';

export class World {
  constructor() {
    this.trees = [];
    this.pumpkins = [];
    this.clouds = [];
    for (let i = 0; i < 14; i++) {
      this.trees.push({ x: i * 560 + (i % 3) * 173, size: 0.5 + (i % 3) * 0.12, hue: i % 3 });
    }
    for (let i = 0; i < 18; i++) {
      this.pumpkins.push({ x: i * 480 + (i % 5) * 131, size: 0.8 + (i % 3) * 0.25 });
    }
    for (let i = 0; i < 8; i++) {
      this.clouds.push({ x: i * 420 + (i % 4) * 173, y: 60 + (i % 4) * 46, speed: 6 + (i % 3) * 4 });
    }
  }

  // The gate stands at the very end of the run: 1800 m out.
  gateWorldX() {
    return 1800 * 22;
  }

  draw(ctx, cameraX, distance, time) {
    const stageIndex = stageIndexFor(distance);
    const stage = STAGES[stageIndex];
    const palette = this.stagePalette(stageIndex);

    this.drawSky(ctx, palette, time);
    if (stageIndex < 2) {
      this.drawClouds(ctx, cameraX, time);
      this.drawHills(ctx, cameraX, palette);
      this.drawTrees(ctx, cameraX);
      this.drawFarmhouse(ctx, cameraX, stageIndex);
      this.drawPumpkins(ctx, cameraX);
    } else {
      this.drawKitchenWall(ctx, cameraX, time);
    }
    this.drawGround(ctx, palette, cameraX);
    this.drawDistancePosts(ctx, cameraX, distance);
    if (stageIndex === 2) this.drawForestGate(ctx, cameraX, distance);
  }

  stagePalette(index) {
    if (index === 0) return { sky: PALETTE.skyFarm, ground: PALETTE.groundFarm, top: PALETTE.groundTopFarm };
    if (index === 1) return { sky: PALETTE.skyBarn, ground: PALETTE.groundBarn, top: PALETTE.groundTopBarn };
    return { sky: PALETTE.skyKitchen, ground: PALETTE.groundKitchen, top: PALETTE.groundTopKitchen };
  }

  drawSky(ctx, palette, time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    gradient.addColorStop(0, palette.sky[0]);
    gradient.addColorStop(0.6, palette.sky[1]);
    gradient.addColorStop(1, palette.sky[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, GROUND_Y + 4);
    // A low autumn sun.
    ctx.fillStyle = 'rgba(255, 236, 180, 0.9)';
    ctx.beginPath();
    ctx.arc(1080, 120, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 236, 180, 0.35)';
    ctx.beginPath();
    ctx.arc(1080, 120, 78, 0, Math.PI * 2);
    ctx.fill();
  }

  drawClouds(ctx, cameraX, time) {
    ctx.fillStyle = 'rgba(255, 244, 224, 0.9)';
    for (const cloud of this.clouds) {
      const cx = ((cloud.x - cameraX * 0.15 - time * cloud.speed) % 1600 + 1600) % 1600 - 160;
      ctx.beginPath();
      ctx.ellipse(cx, cloud.y, 70, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44, cloud.y + 6, 52, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 48, cloud.y + 8, 44, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawHills(ctx, cameraX) {
    ctx.fillStyle = '#d98a4b';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= 1280; x += 40) {
      const wx = x + cameraX * 0.3;
      ctx.lineTo(x, GROUND_Y - 90 - Math.sin(wx / 260) * 46);
    }
    ctx.lineTo(1280, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c97a3e';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= 1280; x += 40) {
      const wx = x + cameraX * 0.5;
      ctx.lineTo(x, GROUND_Y - 46 - Math.sin(wx / 190 + 2) * 26);
    }
    ctx.lineTo(1280, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  drawTrees(ctx, cameraX) {
    // Small, sparse trees kept high in the background: the gameplay band
    // (turkey, fences, corn) must never hide behind a trunk or canopy.
    for (const tree of this.trees) {
      const sx = tree.x - cameraX * 0.55;
      const wrapped = ((sx % 5600) + 5600) % 5600 - 300;
      const size = tree.size;
      const colours = [PALETTE.leafOrange, PALETTE.leafRed, PALETTE.leafYellow];
      ctx.fillStyle = '#6b4a2f';
      ctx.fillRect(wrapped - 6 * size, GROUND_Y - 92 * size, 12 * size, 92 * size);
      ctx.fillStyle = colours[tree.hue];
      ctx.beginPath();
      ctx.arc(wrapped, GROUND_Y - 118 * size, 46 * size, 0, Math.PI * 2);
      ctx.arc(wrapped - 34 * size, GROUND_Y - 96 * size, 30 * size, 0, Math.PI * 2);
      ctx.arc(wrapped + 34 * size, GROUND_Y - 96 * size, 30 * size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFarmhouse(ctx, cameraX, stageIndex) {
    // A red barn sits far back in the farmyard; a brick house in the barnyard.
    const bx = 900 - cameraX * 0.4;
    const wrapped = ((bx % 5200) + 5200) % 5200 - 600;
    if (wrapped < -400 || wrapped > 1400) return;
    const barn = stageIndex === 0;
    ctx.fillStyle = barn ? '#a83c2a' : '#8a5a3c';
    ctx.fillRect(wrapped, GROUND_Y - 190, 260, 190);
    ctx.fillStyle = barn ? '#7c2a1e' : '#6b4630';
    ctx.beginPath();
    ctx.moveTo(wrapped - 16, GROUND_Y - 190);
    ctx.lineTo(wrapped + 130, GROUND_Y - 260);
    ctx.lineTo(wrapped + 276, GROUND_Y - 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(wrapped + 100, GROUND_Y - 110, 60, 110);
    ctx.fillStyle = '#ffd9a0';
    ctx.fillRect(wrapped + 30, GROUND_Y - 160, 34, 34);
    ctx.fillRect(wrapped + 196, GROUND_Y - 160, 34, 34);
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 3;
    ctx.strokeRect(wrapped + 30, GROUND_Y - 160, 34, 34);
    ctx.strokeRect(wrapped + 196, GROUND_Y - 160, 34, 34);
  }

  drawPumpkins(ctx, cameraX) {
    for (const pumpkin of this.pumpkins) {
      const sx = pumpkin.x - cameraX * 0.8;
      const wrapped = ((sx % 3600) + 3600) % 3600 - 200;
      const s = pumpkin.size;
      ctx.fillStyle = '#e07b39';
      ctx.beginPath();
      ctx.ellipse(wrapped, GROUND_Y - 14 * s, 26 * s, 18 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c96a2e';
      ctx.beginPath();
      ctx.ellipse(wrapped, GROUND_Y - 14 * s, 8 * s, 18 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5b8a3c';
      ctx.fillRect(wrapped - 2, GROUND_Y - 36 * s, 5, 10 * s);
    }
  }

  drawKitchenWall(ctx, cameraX, time) {
    // Inside: warm tiles, a window, hanging pans and a shelf of jars.
    ctx.fillStyle = '#f2d7b6';
    ctx.fillRect(0, 0, 1280, GROUND_Y);
    ctx.strokeStyle = 'rgba(180, 130, 80, 0.35)';
    ctx.lineWidth = 2;
    for (let y = 0; y < GROUND_Y; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1280, y);
      ctx.stroke();
    }
    for (let x = 0; x < 1280; x += 56) {
      const offset = ((x - cameraX * 0.2) % 112 + 112) % 112;
      ctx.beginPath();
      ctx.moveTo(offset, 0);
      ctx.lineTo(offset, GROUND_Y);
      ctx.stroke();
    }
    // Window with the farm outside — freedom, just past the glass.
    const wx = 880 - cameraX * 0.25;
    const wrapped = ((wx % 2400) + 2400) % 2400 - 300;
    ctx.fillStyle = '#ffe3b3';
    ctx.fillRect(wrapped, 90, 220, 170);
    ctx.fillStyle = '#7fc94f';
    ctx.fillRect(wrapped, 200, 220, 60);
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.arc(wrapped + 60, 210, 22, 0, Math.PI * 2);
    ctx.arc(wrapped + 160, 216, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 8;
    ctx.strokeRect(wrapped, 90, 220, 170);
    ctx.beginPath();
    ctx.moveTo(wrapped + 110, 90);
    ctx.lineTo(wrapped + 110, 260);
    ctx.moveTo(wrapped, 175);
    ctx.lineTo(wrapped + 220, 175);
    ctx.stroke();
    // Hanging pans.
    ctx.strokeStyle = '#4a4a52';
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const px = 120 + i * 90;
      ctx.beginPath();
      ctx.arc(px, 330, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, 304);
      ctx.lineTo(px, 280);
      ctx.stroke();
    }
  }

  drawGround(ctx, palette, cameraX) {
    ctx.fillStyle = palette.ground;
    ctx.fillRect(0, GROUND_Y, 1280, 100);
    ctx.fillStyle = palette.top;
    ctx.fillRect(0, GROUND_Y, 1280, 14);
    // Dirt speckles scrolling past.
    ctx.fillStyle = 'rgba(60, 30, 10, 0.35)';
    for (let i = 0; i < 24; i++) {
      const wx = i * 173 + 41;
      const sx = ((wx - cameraX) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.ellipse(sx, GROUND_Y + 34 + (i % 5) * 12, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawDistancePosts(ctx, cameraX, distance) {
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    for (const stage of STAGES) {
      const postX = stage.start * 22 - cameraX;
      if (postX < -40 || postX > 1320 || stage.start === 0) continue;
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(postX - 3, GROUND_Y - 84, 6, 84);
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = '#2b1808';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(postX - 52, GROUND_Y - 118, 104, 30, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2b1808';
      ctx.fillText(`${stage.start}m`, postX, GROUND_Y - 97);
    }
  }

  drawForestGate(ctx, cameraX, distance) {
    const gateX = this.gateWorldX() - cameraX;
    if (gateX < -200 || gateX > 1500) return;
    // Two posts, a garland, and green forest light beyond.
    ctx.fillStyle = 'rgba(127, 201, 79, 0.35)';
    ctx.fillRect(gateX - 30, 120, 260, GROUND_Y - 120);
    ctx.fillStyle = '#5b4636';
    ctx.fillRect(gateX - 12, GROUND_Y - 260, 20, 260);
    ctx.fillRect(gateX + 200, GROUND_Y - 260, 20, 260);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(gateX - 20, GROUND_Y - 268, 248, 18);
    ctx.fillStyle = '#7fc94f';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(gateX + 10 + i * 26, GROUND_Y - 250, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e6392b';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(gateX + 24 + i * 44, GROUND_Y - 246, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2b1808';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM →', gateX + 100, GROUND_Y - 290);
  }
}
