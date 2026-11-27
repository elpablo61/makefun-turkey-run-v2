# Turkey Run — The Great Thanksgiving Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/elpablo61/makefun-turkey-run-v2/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![entries](https://make.fun/badge/turkey-run-game-01/elpablo61/makefun-turkey-run-v2/entries.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/elpablo61/makefun-turkey-run-v2/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Tom the turkey is on the Thanksgiving menu. Outrun Farmer Hank, dodge the
falling carving knives, keep out of the glowing ovens — and reach the gate.
Three stages, one escape: **Farmyard at Dawn → Orchard & Garden → The
Kitchen**. A complete, original 2D canvas game that plays offline from its
own static files, with no network requests and no external libraries.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no install.

| Control | What it does |
| --- | --- |
| WASD / Arrow keys, or click | Run (click-to-move: Tom runs to the spot) |
| Shift | Sprint (drains stamina, refills at rest) |
| Space | Flap-dash — a short burst with brief invulnerability (1.1 s cooldown) |
| P / Esc | Pause |
| M | Sound on / off |
| Enter / R | Start / run again |

## The game

- **Farmer Hank chases, searches and corners.** He patrols waypoints, gets
  suspicious when he sees or hears you (watch the vision cone and the
  suspicion meter), chases on a full alert, then searches your last known
  position and the hiding spots. Pin yourself against a wall and he speeds
  up — a narrow escape is still possible with a well-timed flap-dash.
- **Hide.** Duck into a haystack or bush and Hank loses you — unless he
  walks right up to it.
- **Dangers grow stage by stage.** Carving knives fall from the sky in the
  farmyard and orchard (watch the shadow telegraph), slide across the
  kitchen floor, and the kitchen ovens burn: stand in one and the heat
  meter fills until it costs a life.
- **Score.** Corn +100, golden feather +500, pumpkin pie +1 life, stage
  clear +1000 plus a time bonus, escape +2000. HUD shows score, distance
  to the gate in metres, lives (hearts), stamina and the current alert.
- **Sound.** Every effect is synthesised with WebAudio — gobbles, alert
  stings, pickup blips, the caught sting and the escape fanfare. No audio
  files.
- **Screens.** Title screen, pause, and end screens for both outcomes —
  CAUGHT and ESCAPED — each with a restart.

## Layout

```
main.ts                 entrypoint: copies game/ + screenshots/ to /output,
                        writes /output/dossier.json via vendor/makefun-game.ts
game/index.html         the page (loads the scripts below, in order)
game/style.css          page frame around the canvas
game/input.js           keyboard + mouse input, click-to-move, buttons
game/audio.js           WebAudio synth: gobble, stings, blips, fanfare
game/levels.js          math helpers + the 3 stage definitions (farmyard,
                        orchard, kitchen) with layouts and difficulty
game/turkey.js          Tom: movement, sprint, flap-dash, hiding
game/farmer.js          Hank: patrol / suspicious / chase / search AI,
                        vision cone, cornered boost
game/hazards.js         falling + sliding knives, ovens, pickups
game/render.js          all canvas art: stages, characters, HUD, screens
game/shots.js           deterministic staged scenes (?shot=title|gameplay|
                        caught|escaped) used only for the screenshots
game/main.js            state machine, game loop, collisions, scoring
screenshots/            4 real renders of this game's own code
vendor/makefun-game.ts  the kit's dossier library, copied unchanged
```

## Screenshots

Taken headless from this game's own code (`?shot=` scenes): title,
gameplay mid-chase, caught, escaped. The first by name is the cover.

## License

MIT — see `LICENSE`.
