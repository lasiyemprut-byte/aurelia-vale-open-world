[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/lasiyemprut-byte/aurelia-vale-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/lasiyemprut-byte/aurelia-vale-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

# Aurelia Vale — an open-world adventure

A complete, original open-world game in plain HTML5 canvas: no libraries, no
network requests, no build step. Open `game/index.html` in a desktop browser
(or run `node serve.ts` and visit http://localhost:8080) and explore.

## The world

Aurelia Vale is a 3200×2400 hand-built valley with six districts — Harbor,
Old Town, Market Row, Pinewood Forest, the Sunspire Highlands and the Ember
Dunes — linked by roads, a river and the Stone Bridge. Fourteen named
landmarks (Lighthouse, Clocktower, Pinewood Shrine, Windmill Hill, Dune
Observatory, Crystal Falls, Sunspire Beacon, …) are signed in the world and
marked on the minimap and world map.

## The quest chain

1. **A Parcel for Bram** — Mira at the Harbor Pier sends you east.
2. Deliver it in Market Row: earn 30 coins, the **Brass Key**, and the
   **buggy** at Gear Garage (drive it with `F`).
3. **The Locked Shrine** — unlock the Pinewood Shrine chest for the
   **Sun Lantern**, whose glow wakes the Sky Crystals.
4. **Three Sky Crystals** — Highlands, Ember Dunes and Crystal Falls.
5. **Light the Beacon** — carry them to the Sunspire Beacon and restore
   the Vale. Then keep roaming: coins, apples, townsfolk and weather remain.

Eight townsfolk wander their districts, remember your quest stage and how
often you've spoken (♥ affinity), and change their dialogue as you progress.
A full day/night cycle (lamps and the lantern glow at night), passing rain,
a quest tracker with a live gold route marker, an inventory bar, stamina,
click-to-walk, minimap waypoints and automatic localStorage saving round it out.

## Controls

| Input | Action |
|---|---|
| WASD / arrow keys | Move (also drives the buggy) |
| Shift | Sprint (stamina) |
| E | Talk / use (chest, crystals, beacon) |
| F | Enter / exit the buggy |
| Q | Eat an apple (restore stamina) |
| M | World map |
| P | Pause · H help |
| Mouse click | Walk there (click minimap = waypoint) |

## Code

- `game/src/world.js` — pure game logic (world data, quest chain, NPC memory,
  vehicle, collision, save format). No DOM; unit-tested.
- `game/src/main.js` — canvas renderer (pre-rendered static world layer +
  y-sorted actors/trees), HUD, minimap, input, sound bleeps.
- `tests/world.test.mjs` — `node --test tests/world.test.mjs`
- `main.ts` — Node 22 entry program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `PLAN.md` / `EXPERIMENTS.md` — design, plan and measured experiments.

MIT licensed. Built for the make.fun best-open-world-game bounty.
