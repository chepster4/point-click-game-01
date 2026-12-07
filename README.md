# The Lighthouse Keeper's Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/chepster4/point-click-game-01/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/chepster4/point-click-game-01/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click game for the make.fun bounty
[best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
An old lighthouse keeper on a small island must light the lamp before the
storm arrives — while his cat, Miso, offers hints and remembers being asked.

Vanilla JavaScript, one painted canvas scene (all art drawn in code, no
assets, no network), WebAudio oscillator sounds, and a story puzzle chain:
brass key → lighthouse door → lamp oil → lit lamp. About five minutes to
finish.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080).

| Input | Action |
| --- | --- |
| Click a glowing hotspot | The keeper walks over and uses it at once |
| Hover a hotspot | Tooltip says what it does; cursor turns to a pointer |
| Tab / Enter | Cycle hotspots / use the focused one |
| Click dialogue | Advance to the next line |
| M | Mute / unmute sound |
| R | Play again after the ending |

## The puzzle

1. Take the **brass key** from its hook by the cottage door.
2. Talk to **Miso the cat** — she knows where the oil is, and remembers you.
3. Unlock the **lighthouse door** with the key.
4. Take the **lamp oil** from the tool chest by the tower.
5. Pour the oil into the **lamp room**, then light the lamp — the ship
   comes home and the storm breaks.

## Layout

- `game/index.html` — canvas, dialogue box, inventory strip
- `game/src/main.js` — game loop and screen state machine
- `game/src/world.js` — scene, hotspots, items, puzzle chain
- `game/src/render.js` — all procedural painting (sky, sea, lighthouse, keeper, cat)
- `game/src/input.js` — clicks, hover, cursor, tooltip, keyboard
- `game/src/dialogue.js` — dialogue queue and NPC memory
- `game/src/inventory.js` — inventory strip (two slots: key, oil)
- `game/src/audio.js` — WebAudio oscillator sounds, no audio files
- `game/src/random.js` — seeded RNG for deterministic stars, waves, clouds
- `game/src/shots.js` — deterministic `?shot=start|play|end` staging
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's library, unchanged

## Screenshots

Real renders of the game's own code, taken in desktop Chrome at 1280×720:

- `1-start.jpg` — key and oil in hand, door open, storm coming
- `2-play.jpg` — mid-puzzle: the cat's hint, oil in hand, lamp room waiting
- `3-end.jpg` — the lamp lit, beam sweeping, ship turning home
