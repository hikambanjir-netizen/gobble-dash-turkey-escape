// Gobble Dash — Turkey Escape
// hud.js — one job: the heads-up display. Score, distance, lives, stage,
// the farmer-gap meter and every shout the player needs mid-run.

import { GAME_RULES, PALETTE, STAGES } from './config.js';

export class Hud {
  draw(ctx, game, time) {
    this.drawScorePanel(ctx, game);
    this.drawDistanceBar(ctx, game);
    this.drawLives(ctx, game);
    this.drawFarmerMeter(ctx, game, time);
    this.drawStamina(ctx, game);
    this.drawStageBanner(ctx, game, time);
    this.drawToast(ctx, game, time);
  }

  panel(ctx, x, y, w, h) {
    ctx.fillStyle = PALETTE.hudPanel;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
  }

  drawScorePanel(ctx, game) {
    this.panel(ctx, 16, 14, 250, 64);
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('SCORE', 32, 36);
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.fillText(String(game.score).padStart(5, '0'), 32, 64);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(`BEST ${game.best}`, 150, 62);
  }

  drawDistanceBar(ctx, game) {
    const x = 300;
    const y = 24;
    const w = 680;
    const h = 20;
    this.panel(ctx, x - 8, 14, w + 16, 56);
    ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    const progress = Math.min(1, game.distance / GAME_RULES.escapeDistance);
    const fill = ctx.createLinearGradient(x, y, x + w, y);
    fill.addColorStop(0, '#ffd23e');
    fill.addColorStop(1, '#7fc94f');
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(10, w * progress), h, 8);
    ctx.fill();
    // Stage ticks.
    ctx.fillStyle = PALETTE.hudText;
    for (const stage of STAGES) {
      const tx = x + (stage.start / GAME_RULES.escapeDistance) * w;
      ctx.fillRect(tx - 1, y - 4, 2, h + 8);
    }
    // A small gold triangle marks the turkey's place on the run.
    const tx = x + w * progress;
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.beginPath();
    ctx.moveTo(tx, y + 5);
    ctx.lineTo(tx - 8, y - 8);
    ctx.lineTo(tx + 8, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${Math.floor(game.distance)}m / ${GAME_RULES.escapeDistance}m  ·  ${game.stage.name}`,
      x + w / 2,
      y + 38,
    );
  }

  drawLives(ctx, game) {
    this.panel(ctx, 1014, 14, 250, 64);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('LIVES', 1030, 36);
    for (let i = 0; i < GAME_RULES.startLives; i++) {
      const hx = 1032 + i * 36;
      const hy = 56;
      const alive = i < game.lives;
      ctx.font = '24px Georgia, serif';
      ctx.fillStyle = alive ? '#ff5a4a' : 'rgba(255, 243, 214, 0.25)';
      ctx.fillText('♥', hx, hy);
    }
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(game.sound.muted ? '🔇 M' : '🔊 M', 1150, 62);
  }

  drawFarmerMeter(ctx, game, time) {
    const x = 16;
    const y = 640;
    const w = 260;
    const h = 16;
    this.panel(ctx, x - 8, y - 26, w + 16, 56);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', x, y - 8);
    const gapRatio = Math.max(0, Math.min(1, game.farmer.gap / 40));
    ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    const danger = game.farmer.gap < 8;
    const pulse = danger ? 0.6 + Math.sin(time * 10) * 0.4 : 1;
    ctx.fillStyle = danger
      ? `rgba(230, 57, 43, ${pulse})`
      : gapRatio > 0.5 ? '#7fc94f' : '#ffb703';
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(8, w * gapRatio), h, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(danger ? '⚠ HE IS RIGHT BEHIND YOU!' : `${game.farmer.gap.toFixed(0)}m behind`, x + w + 12, y + 13);
  }

  drawStamina(ctx, game) {
    const x = 16;
    const y = 692;
    const w = 180;
    const h = 10;
    ctx.fillStyle = 'rgba(43, 24, 8, 0.55)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 5);
    ctx.fill();
    ctx.fillStyle = game.turkey.dashing ? '#ffd23e' : '#9ed6ff';
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(4, w * (game.turkey.stamina / 100)), h, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('DASH  →', x + w + 10, y + 10);
  }

  drawStageBanner(ctx, game, time) {
    if (!game.stageBanner || game.stageBannerTimer <= 0) return;
    const alpha = Math.min(1, game.stageBannerTimer * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(43, 24, 8, 0.72)';
    ctx.beginPath();
    ctx.roundRect(340, 150, 600, 108, 16);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(game.stageBanner, 640, 200);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '19px Georgia, serif';
    ctx.fillText(game.stageBannerSub, 640, 234);
    ctx.restore();
  }

  drawToast(ctx, game, time) {
    if (!game.toast || game.toastTimer <= 0) return;
    const alpha = Math.min(1, game.toastTimer * 2);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillStyle = game.toastColour;
    ctx.strokeStyle = 'rgba(43, 24, 8, 0.85)';
    ctx.lineWidth = 5;
    ctx.strokeText(game.toast, 640, 300);
    ctx.fillText(game.toast, 640, 300);
    ctx.restore();
  }
}
