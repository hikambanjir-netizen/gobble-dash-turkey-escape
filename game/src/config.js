// Gobble Dash — Turkey Escape
// config.js — one job: every tunable number, colour and stage definition.
// The game reads these and nothing else decides how it feels.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 620;

export const PALETTE = {
  skyFarm: ['#ffd9a0', '#ffbe78', '#ff9e5e'],
  skyBarn: ['#ffc98f', '#ffab63', '#f28a4b'],
  skyKitchen: ['#ffe3b3', '#ffc27d', '#e89a5a'],
  groundFarm: '#8a5a2b',
  groundTopFarm: '#c98a4b',
  groundBarn: '#7c4f26',
  groundTopBarn: '#b57a3e',
  groundKitchen: '#6b4a35',
  groundTopKitchen: '#a9714b',
  turkeyBody: '#8b5a2b',
  turkeyBelly: '#d9a05b',
  turkeyFeather: '#6b3f1d',
  turkeyFeatherTip: '#e8b04b',
  turkeyHead: '#c96f4a',
  turkeyWattle: '#d9382b',
  turkeyBeak: '#f2a541',
  farmerShirt: '#3e6b8e',
  farmerOveralls: '#5b4636',
  farmerHat: '#e8c15a',
  farmerSkin: '#e8b88a',
  knifeSteel: '#dfe6ea',
  ovenBody: '#4a4a52',
  ovenGlow: '#ff7a1a',
  cornYellow: '#ffd23e',
  cornGold: '#ffb703',
  hay: '#e8c15a',
  hayDark: '#c9a13b',
  leafOrange: '#e07b39',
  leafRed: '#c94f32',
  leafYellow: '#e8b04b',
  hudPanel: 'rgba(43, 24, 8, 0.72)',
  hudText: '#fff3d6',
  hudAccent: '#ffd23e',
  danger: '#e6392b',
  safe: '#7fc94f',
};

export const PHYSICS = {
  gravity: 2600,
  jumpVelocity: -880,
  doubleJumpVelocity: -760,
  runSpeed: 300,
  dashSpeed: 470,
  dashDrain: 34, // stamina per second while dashing
  dashRegen: 22, // stamina per second while not dashing
  maxStamina: 100,
  coyoteTime: 0.12,
  jumpBuffer: 0.14,
  stumbleSlow: 0.55, // speed multiplier right after a stumble
  stumbleTime: 0.45,
  invulnerableTime: 1.4,
};

export const GAME_RULES = {
  startLives: 3,
  startGap: 26, // metres between the turkey and the farmer
  catchGap: 0,
  escapeDistance: 1800, // metres to the forest gate
  cornScore: 10,
  goldenCornScore: 50,
  sneakBonus: 50,
  stageBonus: 200,
  distanceScorePerMetre: 1,
  hideSearchTime: 1.3,
  farmerBaseSpeed: 292,
  farmerCatchUp: 34, // extra speed when the gap is wide
  farmerSlowWhenClose: 22, // slower when nearly on the turkey (fairness)
};

// Stages grow harder from the farmyard to the kitchen.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    start: 0,
    end: 600,
    banner: 'STAGE 1 — THE FARMYARD',
    sub: 'Run! The farmer is coming for Thanksgiving dinner.',
    speed: 300,
    spawnGap: [150, 260],
    knives: 0.12,
    ovens: 0,
    hay: 0.30,
    corn: 0.55,
  },
  {
    id: 'barnyard',
    name: 'BARNYARD',
    start: 600,
    end: 1200,
    banner: 'STAGE 2 — THE BARNYARD',
    sub: 'Hay bales to hide behind. Knives in the air. Keep running!',
    speed: 335,
    spawnGap: [120, 220],
    knives: 0.30,
    ovens: 0,
    hay: 0.34,
    corn: 0.5,
  },
  {
    id: 'kitchen',
    name: 'KITCHEN',
    start: 1200,
    end: 1800,
    banner: 'STAGE 3 — THE KITCHEN',
    sub: 'The oven is hot and the carving knife is out. Almost free!',
    speed: 370,
    spawnGap: [100, 190],
    knives: 0.42,
    ovens: 0.30,
    hay: 0.16,
    corn: 0.45,
  },
];

export function stageFor(distance) {
  for (const stage of STAGES) {
    if (distance < stage.end) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexFor(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].end) return i;
  }
  return STAGES.length - 1;
}
