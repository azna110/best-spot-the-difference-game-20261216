# Twin Harbors — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/azna110/best-spot-the-difference-game-20261216/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/azna110/best-spot-the-difference-game-20261216/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

Two pictures, a handful of quiet lies. **Twin Harbors** is a spot-the-difference
game with four hand-painted scenes — every pixel drawn from code on canvas, no
images, fonts or network assets:

1. **Harbor at Dawn** — 8 differences among sailboats, a striped lighthouse and gulls
2. **Night Market** — 8 differences under lanterns, fruit stalls and one patient cat
3. **Orchard Morning** — 9 differences between apple trees, sunflowers and bees
4. **Snowy Station** — 9 differences around the last train north

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). Click a difference in either picture to ring it on both. The counter
shows how many are still hiding; quick finds build your combo multiplier,
wrong clicks cost 3 seconds and 25 points, and each scene gives you three
hints. Beat the clock in all four scenes for the Harbor Master crown.

Keyboard play is fully supported: arrow keys (or WASD) move the reticle,
**Enter** marks, **Tab** switches picture, **H** hints, **P** pauses.

## Layout

- `game/index.html` — page, HUD and overlays
- `game/src/scenes.js` — scene definitions and hidden differences
- `game/src/paint.js` — canvas painters for the four scenes
- `game/src/game.js` — timer, scoring, hints, mouse and keyboard input
- `game/src/audio.js` — synthesised WebAudio chimes
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit library in `vendor/`

Entered in the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/c/best-spot-the-difference-game-20261216-0400).
