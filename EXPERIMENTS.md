# Experiments (measured, hypothesis -> change -> result)

Playthrough method for all visual experiments: headless Chromium (sandboxed)
driven over CDP with genuine keyboard events steering through the full quest
chain (harbor -> market -> shrine -> 3 crystals -> beacon). Screenshots are
captured from that played state, never staged renders. Full chain completed
3 times: `PLAYTHROUGH_OK won=true quest=5 coins=30`, ~2m05s in-game time.

## E1 — District gaps rendered as black voids
- Hypothesis: districts that don't tile the 3200x2400 world leave unpainted
  regions; a base terrain layer under districts fixes world + minimap.
- Evidence before: world-map screenshot showed 3 large black rectangles;
  market screenshot showed a dark void block at the district seam.
- Change: paint base meadow + noise across the whole static layer and the
  minimap before district fills.
- Result: re-playthrough map screenshot has zero black regions; seams read
  as terrain transitions. Screenshot sizes stayed 84–133 KB (cap 256 KB).

## E2 — HUD text clipping / missing glyphs
- Hypothesis: the controls hint overflows its panel and emoji weather icons
  don't render in the judge's font stack, hurting screenshot legibility.
- Evidence before: hint text clipped at the right screen edge; weather
  showed a fallback asterisk instead of a sun.
- Change: shortened hint, resized panel, replaced emoji with words
  ("clear sky" / "rain").
- Result: all HUD text fully inside panels in the final 4 screenshots.

## E3 — Win moment readability
- Hypothesis: the win panel + stale dialogue hide the lit beacon, the single
  most important landmark in the final screenshot.
- Evidence before: beacon flame covered by panel/minimap; "You hop out"
  dialogue still on screen.
- Change: dialogue clears on win; final screenshot taken after choosing
  "Keep exploring" and stepping to a viewpoint where flame, windmill, buggy,
  character, route and HUD are all in frame.
- Result: final screenshot shows lit beacon + "Vale Restored" tracker +
  Crystals 3/3 + minimap route in one frame.

## E4 — Buggy feel vs walking (unit-measured)
- Hypothesis: buggy must feel decisively faster or players won't drive.
- Evidence: first test run measured 381 px in 1 s vs 232 px walking (1.64x),
  below the 1.8x bar in the test.
- Change: top speed 540->565, acceleration factor 3.2->5.
- Result: test green; playthrough drives all long legs (market->shrine,
  shrine->highlands->dunes->beacon) without timeouts.

## Verification log
- `node --test tests/world.test.mjs` — 9/9 pass (quest gating, NPC memory,
  collision, vehicle, clock/route, save round-trip, district/landmark counts).
- TDD: tests written first and observed failing (module missing, then the
  buggy-speed assertion) before the logic was completed.
- Screenshots: 4 x 1280x720 JPEG, 84–133 KB each (caps: long side <=1280,
  short side >=480, <=256 KB).
