// Gobble Dash — Turkey Escape
// screens.js — one job: the title screen, the pause card and the two end
// screens (caught / escaped), with their buttons and the big readable art.

import { GAME_RULES, PALETTE } from './config.js';

function button(ctx, rect, label, opts = {}) {
  const hovered = opts.hovered ?? false;
  ctx.save();
  ctx.fillStyle = hovered ? '#ffb703' : (opts.colour ?? '#ffd23e');
  ctx.strokeStyle = '#2b1808';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2b1808';
  ctx.font = `bold ${opts.fontSize ?? 24}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
  return rect;
}

export class Screens {
  titleRects(input) {
    const start = { x: 490, y: 470, w: 300, h: 64 };
    const how = { x: 490, y: 548, w: 300, h: 48 };
    return {
      start: { ...start, hovered: input.inside(start) },
      how: { ...how, hovered: input.inside(how) },
    };
  }

  endRects(input) {
    const again = { x: 440, y: 540, w: 200, h: 60 };
    const title = { x: 660, y: 540, w: 200, h: 60 };
    return {
      again: { ...again, hovered: input.inside(again) },
      title: { ...title, hovered: input.inside(title) },
    };
  }

  drawTitle(ctx, input, time, best) {
    // Warm sky, falling leaves and the farm at dusk.
    const gradient = ctx.createLinearGradient(0, 0, 0, 720);
    gradient.addColorStop(0, '#ffbe78');
    gradient.addColorStop(0.6, '#ff9e5e');
    gradient.addColorStop(1, '#e07b39');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = 'rgba(255, 236, 180, 0.9)';
    ctx.beginPath();
    ctx.arc(1050, 130, 56, 0, Math.PI * 2);
    ctx.fill();
    // Drifting leaves.
    for (let i = 0; i < 14; i++) {
      const lx = ((i * 173 + time * (12 + i * 2)) % 1400) - 60;
      const ly = ((i * 97 + time * 26) % 760) - 20;
      ctx.fillStyle = ['#e07b39', '#c94f32', '#e8b04b'][i % 3];
      ctx.beginPath();
      ctx.ellipse(lx, ly, 10, 6, Math.sin(time + i) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ground, fence and pumpkins.
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(0, 600, 1280, 120);
    ctx.fillStyle = '#c98a4b';
    ctx.fillRect(0, 600, 1280, 12);
    ctx.fillStyle = '#7c4f26';
    for (let x = 60; x < 1280; x += 120) ctx.fillRect(x, 540, 10, 66);
    ctx.fillStyle = '#a9714b';
    ctx.fillRect(0, 556, 1280, 10);
    ctx.fillRect(0, 580, 1280, 10);
    for (let i = 0; i < 6; i++) {
      const px = 90 + i * 210;
      ctx.fillStyle = '#e07b39';
      ctx.beginPath();
      ctx.ellipse(px, 592, 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // The hero turkey, big and proud, centre-left and clear of the text.
    ctx.save();
    ctx.translate(268, 448);
    ctx.scale(2.4, 2.4);
    ctx.fillStyle = PALETTE.turkeyFeather;
    const angles = [-0.85, -0.45, 0, 0.45, 0.85];
    for (let i = 0; i < angles.length; i++) {
      ctx.save();
      ctx.translate(-26, -6);
      ctx.rotate(angles[i] - 0.5);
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
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBelly;
    ctx.beginPath();
    ctx.ellipse(8, 8, 20, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.ellipse(24, -30, 9, 16, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(30, -46, 13, 0, Math.PI * 2);
    ctx.fill();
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
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(33, -50, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(35, -50, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Title, tagline and the stakes.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2b1808';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.fillText('GOBBLE DASH', 640, 150);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 82px Georgia, serif';
    ctx.fillText('GOBBLE DASH', 640, 146);
    ctx.fillStyle = '#7a2e12';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('— A TURKEY ESCAPE —', 640, 198);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '21px Georgia, serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', 640, 250);
    ctx.fillText('Outrun him from the farmyard to the forest gate.', 640, 280);
    ctx.font = '19px Georgia, serif';
    ctx.fillText('SPACE / CLICK — jump (twice!)    ↓ — hide in the hay    → — dash', 640, 330);
    ctx.fillText('Dodge the oven. Dodge the carving knife. Eat the corn.', 640, 358);
    if (best > 0) {
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText(`BEST SCORE: ${best}`, 640, 402);
    }

    const rects = this.titleRects(input);
    button(ctx, rects.start, '▶  START THE RUN', { hovered: rects.start.hovered, fontSize: 26 });
    button(ctx, rects.how, 'HOW TO PLAY', { hovered: rects.how.hovered, colour: '#fff3d6', fontSize: 19 });
    ctx.fillStyle = 'rgba(255, 243, 214, 0.9)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('A make.fun bounty entry · GOBBLE DASH by @hikam-banjir', 640, 640);
    return rects;
  }

  drawHowTo(ctx, input) {
    ctx.fillStyle = 'rgba(43, 24, 8, 0.88)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('HOW TO PLAY', 640, 110);
    const lines = [
      ['🏃', 'You run on your own. The farmer never stops.'],
      ['⬆ / SPACE / CLICK', 'Jump — press again mid-air for a double jump.'],
      ['→ / D', 'Dash — faster, but it drains stamina.'],
      ['↓ / S', 'Crouch behind a hay bale to HIDE. The farmer searches,'],
      ['', 'loses ground, and you slip away (+50 SNEAKY).'],
      ['🌽', 'Corn is +10, golden corn +50 and pushes the farmer back.'],
      ['🔥', 'Ovens burn: one heart. Carving knives: one heart.'],
      ['♥ ♥ ♥', 'Three hearts. Lose them all — or let the farmer catch'],
      ['', 'you — and it is Thanksgiving dinner for you.'],
      ['🌲', 'Reach the forest gate at 1800m and you ESCAPE.'],
    ];
    ctx.fillStyle = '#fff3d6';
    ctx.font = '21px Georgia, serif';
    lines.forEach((line, i) => {
      ctx.fillText(`${line[0]}  ${line[1]}`, 640, 170 + i * 38);
    });
    const back = { x: 540, y: 580, w: 200, h: 56 };
    button(ctx, back, 'GOT IT!', { hovered: input.inside(back), fontSize: 22 });
    return { back: { ...back, hovered: input.inside(back) } };
  }

  drawPause(ctx, input) {
    ctx.fillStyle = 'rgba(43, 24, 8, 0.6)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText('PAUSED', 640, 300);
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Press P or click Resume to keep running.', 640, 350);
    const resume = { x: 540, y: 400, w: 200, h: 56 };
    button(ctx, resume, 'RESUME', { hovered: input.inside(resume), fontSize: 22 });
    return { resume: { ...resume, hovered: input.inside(resume) } };
  }

  drawEnd(ctx, input, result) {
    const escaped = result.escaped;
    // Confetti rain for an escape; grey drizzle for a capture.
    for (let i = 0; i < 60; i++) {
      const cx = (i * 211 + result.time * (30 + i * 3)) % 1320 - 20;
      const cy = ((i * 137 + result.time * (60 + (i % 5) * 22)) % 760) - 20;
      ctx.fillStyle = escaped
        ? ['#ffd23e', '#e07b39', '#7fc94f', '#c94f32', '#fff3d6'][i % 5]
        : 'rgba(120, 120, 120, 0.5)';
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(i + result.time);
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
    ctx.fillStyle = escaped ? 'rgba(43, 24, 8, 0.55)' : 'rgba(30, 10, 5, 0.72)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#7fc94f' : '#ff5a4a';
    ctx.font = 'bold 88px Georgia, serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 170);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '26px Georgia, serif';
    ctx.fillText(
      escaped
        ? 'You made it to the forest! No Thanksgiving dinner for you. 🦃🌲'
        : 'The farmer got you… dinner is served. Better luck next run!',
      640,
      222,
    );

    // The run's numbers, big and readable.
    ctx.fillStyle = 'rgba(43, 24, 8, 0.72)';
    ctx.beginPath();
    ctx.roundRect(390, 260, 500, 220, 16);
    ctx.fill();
    const rows = [
      ['SCORE', String(result.score)],
      ['DISTANCE', `${Math.floor(result.distance)}m / ${GAME_RULES.escapeDistance}m`],
      ['CORN EATEN', String(result.corn)],
      ['TIMES HIDDEN', String(result.hides)],
      ['BEST', String(result.best)],
    ];
    ctx.font = 'bold 22px Georgia, serif';
    rows.forEach((row, i) => {
      const y = 300 + i * 36;
      ctx.fillStyle = '#fff3d6';
      ctx.textAlign = 'left';
      ctx.fillText(row[0], 420, y);
      ctx.fillStyle = '#ffd23e';
      ctx.textAlign = 'right';
      ctx.fillText(row[1], 850, y);
    });

    const rects = this.endRects(input);
    button(ctx, rects.again, '↻  RUN AGAIN', { hovered: rects.again.hovered, fontSize: 22 });
    button(ctx, rects.title, 'TITLE SCREEN', { hovered: rects.title.hovered, colour: '#fff3d6', fontSize: 22 });
    ctx.fillStyle = 'rgba(255, 243, 214, 0.9)';
    ctx.font = '16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('or press R to run again', 640, 640);
    return rects;
  }
}
