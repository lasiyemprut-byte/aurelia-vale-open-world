# Aurelia Vale — design & build plan (Superpowers: brainstorming -> writing-plans)

## Brainstorming: approaches considered
1. **3D (vendored engine)** — impressive but no library may be fetched; hand-rolled WebGL open world risks bugs, weak HUD/minimap, screenshots hard to make information-dense. Rejected.
2. **Tile-grid RPG (32px tiles)** — easy collision/quests, but looks generic/blocky in screenshots vs polished entries. Rejected.
3. **Free-roam 2.5D canvas world, pre-rendered static layer + dynamic actors (chosen)** — painterly districts, pseudo-3D buildings (wall+roof+shadow), animated water/weather/day-night, dense HUD + minimap + route marker. Pure logic module (`world.js`) is unit-testable; renderer (`main.js`) only draws state. Screenshots can show map/character/route/landmarks/task at once — exactly what the judge scores.

Anchor study (starter "Block Dodger"): single-screen paddle game, title/play/over, flat colours, no world/quest/NPC/vehicle. Our depth must be categorically beyond it (P1): a 3200x2400 world, 5 districts, chained quests, remembering NPCs, drivable buggy, minimap+route, day/night+weather, inventory/progression, save, win state.

## World design — "Aurelia Vale"
Districts: **Harbor** (SW, docks/lighthouse/water), **Old Town** (center, fountain/clocktower/bakery), **Market Row** (E, stalls/garage), **Pinewood** (NW forest, shrine/falls), **Sunspire Highlands** (NE, beacon/windmill), **Ember Dunes** (SE, observatory/cacti). River + Stone Bridge, roads linking all districts.
Landmarks (>=10, named on signs + minimap): Lighthouse, Harbor Pier, Fish Market, Old Town Fountain, Clocktower, Golden Bakery, Gear Garage, Pinewood Shrine, Stone Bridge, Windmill Hill, Sunspire Beacon, Dune Observatory, Crystal Falls, Harbor Crane.
Quest chain (item in one area unlocks the next):
1. Mira (Harbor) gives a parcel -> 2. deliver to Bram (Market): brass key + coins + buggy unlocked at Gear Garage -> 3. unlock Pinewood Shrine chest with key: Sun Lantern -> 4. collect 3 Sky Crystals (Highlands, Dunes, Crystal Falls; lantern glow reveals them) -> 5. light Sunspire Beacon -> win screen + stats + free roam.
Side systems: coins/apples (inventory, eat to restore stamina), sprint stamina, NPC affinity + dialogue that remembers quest stage, day/night cycle with lamps, passing rain, click-to-move + click waypoint, big-map overlay (M), pause, localStorage save/continue, restart.
Controls: WASD/arrows move, Shift sprint, E talk/interact, F enter/exit buggy, mouse click move/waypoint, M map, P pause, H help.

## Plan (TDD order)
1. [ ] tests/world.test.mjs — quest chain gating, collision, vehicle, inventory, NPC memory, save round-trip, district/landmark counts. Run: FAIL (no module).
2. [ ] game/src/world.js — pure logic until tests green.
3. [ ] game/index.html + game/src/main.js — renderer/HUD/minimap/input/audio-free; serve + headless-Chrome playthrough via CDP real key events; screenshots from played state.
4. [ ] main.ts (own code, dossier via vendored lib), LICENSE (MIT), README, shots.json.
5. [ ] Experiments (>=3 measured) in EXPERIMENTS.md; kit `check`; GitHub public repo; push.
Done = tests green, check passes (or honest blocker), 4 screenshots within caps, full quest chain completed in headless playthrough.
