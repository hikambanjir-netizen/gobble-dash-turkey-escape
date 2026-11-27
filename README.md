# Gobble Dash — Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/hikambanjir-netizen/gobble-dash-turkey-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/hikambanjir-netizen/gobble-dash-turkey-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming — and so is the farmer. **Gobble Dash** is a complete,
original turkey escape game: you are the turkey, and dinner is not an option.

Run from the farmyard, through the barnyard, into the kitchen, and out the
forest gate at 1800m. The farmer chases you the whole way. Dodge the oven,
dodge the carving knife, jump the fences, hide in the hay bales, and eat the
corn on the way out.

Entry for the [make.fun bounty "Make the best turkey escape game"](https://make.fun/bounty/turkey-run-game-01)
($250 USDC, top 20 paid).

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No build step, no network request, no install.

| Key | Action |
| --- | --- |
| `Space` / `↑` / `W` / click | Jump — press again mid-air for a double jump |
| `→` / `D` | Dash (drains stamina, refills at rest) |
| `↓` / `S` | Crouch — hide behind a hay bale while the farmer searches |
| `P` | Pause |
| `M` | Mute |
| `R` | Run again |

- **The farmer** chases, searches when you vanish into the hay, and corners
  you at every stage gate. If the gap hits zero, you are dinner.
- **Hazards:** fences (jump them), the kitchen **oven** (one heart),
  swinging and falling **carving knives** (one heart).
- **Pickups:** corn +10, golden corn +50 (and pushes the farmer back).
  A clean hide is **SNEAKY +50**.
- **Lives:** 3 hearts. Reach the forest gate at 1800m and you **ESCAPE**.

## Stages

1. **Farmyard** (0–600m) — fences, hay bales, corn.
2. **Barnyard** (600–1200m) — knives join the chase.
3. **Kitchen** (1200–1800m) — ovens, swinging knives, falling knives.

Each stage is faster and denser than the last. Clearing a stage pays +200.

## Screenshots

The game ships its own screenshots under `screenshots/` (title, farmyard run,
kitchen chase, escaped). They are real renders of the game's own code — take
fresh ones with `node shots.js` after `node serve.ts` (see `shots.json`).

## Sound

All sound is synthesised live with WebAudio — gobbles, jumps, knife whooshes,
oven sizzles, a banjo-ish running riff, and a win jingle. No audio files.

## Structure

```
game/
  index.html          page shell + canvas
  src/
    config.js         tuning, palette, stage definitions
    random.js         seeded RNG (deterministic screenshots)
    audio.js          WebAudio synth: gobbles, whooshes, jingles
    input.js          keyboard + mouse, edge-triggered presses
    turkey.js         the player: run, jump, hide, dash, stumble
    farmer.js         the pursuer: chase / search / cornered AI
    obstacles.js      fences, hay bales, ovens, knives, corn + spawner
    world.js          parallax farmyard / barnyard / kitchen scenery
    hud.js            score, distance, lives, farmer-gap meter
    screens.js        title, how-to, pause, caught / escaped screens
    game.js           states, loop, collisions, scoring, stages
    shots.js          deterministic ?shot= staging for screenshots
    main.js           boot + frame loop
main.ts               hands the game in (copies game/ + screenshots/, writes dossier.json)
vendor/makefun-game.ts  the kit's dossier library, unchanged
```

## License

MIT — see [LICENSE](LICENSE).

---

Built for the make.fun bounty — [enter the bounty or follow the results here](https://make.fun/bounty/turkey-run-game-01?ref=dfkzjsa3).
