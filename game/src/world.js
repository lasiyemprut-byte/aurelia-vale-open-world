// Aurelia Vale — pure world logic (no DOM). Renderer in main.js draws this state.
export const WORLD = { w: 3200, h: 2400 };

export const DISTRICTS = [
  { id: 'pinewood', name: 'Pinewood Forest', x: 0, y: 0, w: 1150, h: 950, ground: '#3e7d4e', ground2: '#356b43' },
  { id: 'highlands', name: 'Sunspire Highlands', x: 2050, y: 0, w: 1150, h: 880, ground: '#8a9a6b', ground2: '#7c8c5e' },
  { id: 'oldtown', name: 'Old Town', x: 1000, y: 600, w: 1250, h: 1000, ground: '#7fae5a', ground2: '#74a050' },
  { id: 'harbor', name: 'Harbor District', x: 0, y: 1450, w: 1200, h: 950, ground: '#c2b280', ground2: '#b3a272' },
  { id: 'market', name: 'Market Row', x: 2100, y: 800, w: 1100, h: 850, ground: '#a8b06a', ground2: '#99a25c' },
  { id: 'dunes', name: 'Ember Dunes', x: 2050, y: 1600, w: 1150, h: 800, ground: '#e0bd7f', ground2: '#d3ae6c' },
];

export const LANDMARKS = [
  { name: 'Lighthouse', x: 240, y: 2050 }, { name: 'Harbor Pier', x: 430, y: 2120 },
  { name: 'Fish Market', x: 760, y: 1850 }, { name: 'Harbor Crane', x: 980, y: 2050 },
  { name: 'Old Town Fountain', x: 1600, y: 1100 }, { name: 'Clocktower', x: 1380, y: 820 },
  { name: 'Golden Bakery', x: 1850, y: 950 }, { name: 'Stone Bridge', x: 1730, y: 1000 },
  { name: 'Pinewood Shrine', x: 520, y: 420 }, { name: 'Crystal Falls', x: 330, y: 300 },
  { name: 'Gear Garage', x: 2480, y: 1240 }, { name: 'Windmill Hill', x: 2380, y: 420 },
  { name: 'Sunspire Beacon', x: 2880, y: 200 }, { name: 'Dune Observatory', x: 2950, y: 1950 },
];

export const QUESTS = [
  { title: 'A Parcel for Bram', objective: 'Talk to Mira at the Harbor Pier' },
  { title: 'A Parcel for Bram', objective: 'Deliver the parcel to Bram in Market Row' },
  { title: 'The Locked Shrine', objective: 'Use the Brass Key on the Pinewood Shrine chest' },
  { title: 'Three Sky Crystals', objective: 'Collect Sky Crystals (lantern glow reveals them)' },
  { title: 'Light the Beacon', objective: 'Carry the crystals to the Sunspire Beacon' },
  { title: 'Vale Restored', objective: 'The beacon burns again — free roam!' },
];

// Buildings: x,y = top-left of footprint; renderer adds walls/roof above.
export const BUILDINGS = [
  { name: 'Fish Market', x: 680, y: 1780, w: 180, h: 110, wall: '#e8dcc0', roof: '#b5533c' },
  { name: 'Harbor Inn', x: 300, y: 1620, w: 160, h: 105, wall: '#f0e2c8', roof: '#7a4a8c' },
  { name: 'Sail Loft', x: 880, y: 1620, w: 140, h: 95, wall: '#dfe6ea', roof: '#3c6e91' },
  { name: 'Clocktower', x: 1330, y: 760, w: 95, h: 95, wall: '#e6d7b8', roof: '#44546e', tower: true },
  { name: 'Golden Bakery', x: 1780, y: 900, w: 150, h: 100, wall: '#f6e3b4', roof: '#c47b2d' },
  { name: 'Town Hall', x: 1480, y: 1280, w: 210, h: 120, wall: '#ece0cc', roof: '#8c3b3b' },
  { name: 'Old Town Cottage', x: 1150, y: 1050, w: 120, h: 85, wall: '#f2e8d5', roof: '#5d8a4a' },
  { name: 'Old Town Cottage', x: 1950, y: 1250, w: 120, h: 85, wall: '#e9dcc4', roof: '#96613a' },
  { name: 'Gear Garage', x: 2380, y: 1150, w: 200, h: 120, wall: '#cfd4d8', roof: '#37424e' },
  { name: 'Market Hall', x: 2720, y: 980, w: 190, h: 115, wall: '#f0dcba', roof: '#a03d63' },
  { name: 'Spice House', x: 2280, y: 1420, w: 130, h: 90, wall: '#f4e0c0', roof: '#d2691e' },
  { name: 'Shrine Lodge', x: 640, y: 520, w: 130, h: 90, wall: '#e2d5bd', roof: '#4a6741' },
  { name: 'Observatory', x: 2860, y: 1860, w: 160, h: 110, wall: '#e8e4da', roof: '#2e4a6b', tower: true },
  { name: 'Dune Hut', x: 2400, y: 1950, w: 115, h: 80, wall: '#eed9ae', roof: '#b07a3f' },
];
export const STALLS = [
  { x: 2580, y: 1330, c: '#c0392b' }, { x: 2720, y: 1330, c: '#2874a6' }, { x: 2860, y: 1330, c: '#b7950b' },
  { x: 2580, y: 1470, c: '#1e8449' }, { x: 2860, y: 1470, c: '#7d3c98' }, { x: 760, y: 1980, c: '#2874a6' },
];
export const ROADS = [
  [[430, 2050], [760, 1900], [1200, 1500], [1600, 1150], [1730, 1000], [2200, 1050], [2480, 1240], [2720, 1330]],
  [[1600, 1150], [1400, 850], [900, 600], [540, 460]],
  [[2200, 1050], [2400, 650], [2620, 380], [2880, 240]],
  [[2720, 1450], [2800, 1750], [2920, 1920]],
  [[1200, 1500], [900, 1750], [700, 1900]],
];
export const RIVER = { x: 1685, y: 0, w: 90, h: 1620, bridgeY: 955, bridgeH: 95 };
export const SEA = { x: 0, y: 2180, w: 1500, h: 220 };

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function scatter(seed, n, area, avoid) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    const x = area.x + r() * area.w, y = area.y + r() * area.h;
    if (avoid.some(a => x > a.x - 40 && x < a.x + a.w + 40 && y > a.y - 40 && y < a.y + a.h + 40)) continue;
    if (x > RIVER.x - 50 && x < RIVER.x + RIVER.w + 50 && y < RIVER.h) continue;
    if (y > SEA.y - 30 && x < SEA.w) continue;
    out.push({ x, y, s: 0.75 + r() * 0.7, v: r() });
  }
  return out;
}
export const TREES = [
  ...scatter(11, 150, DISTRICTS[0], BUILDINGS).map(t => ({ ...t, kind: 'pine' })),
  ...scatter(22, 45, DISTRICTS[2], BUILDINGS).map(t => ({ ...t, kind: 'oak' })),
  ...scatter(33, 26, DISTRICTS[1], BUILDINGS).map(t => ({ ...t, kind: 'pine' })),
  ...scatter(44, 16, DISTRICTS[3], BUILDINGS).map(t => ({ ...t, kind: 'palm' })),
  ...scatter(55, 20, DISTRICTS[5], BUILDINGS).map(t => ({ ...t, kind: 'cactus' })),
  ...scatter(66, 22, DISTRICTS[4], BUILDINGS).map(t => ({ ...t, kind: 'oak' })),
];
export const ROCKS = scatter(77, 60, DISTRICTS[1], BUILDINGS);
export const LAMPS = ROADS.flatMap(seg => seg.filter((_, i) => i % 1 === 0).map(p => ({ x: p[0] + 46, y: p[1] - 30 })));

const NPC_DEFS = [
  { id: 'mira', name: 'Mira the Fisher', x: 480, y: 1960, c: '#2e86ab', home: [480, 1960], r: 90 },
  { id: 'bram', name: 'Bram the Merchant', x: 2650, y: 1400, c: '#a03d63', home: [2650, 1400], r: 110 },
  { id: 'sella', name: 'Sella the Mechanic', x: 2480, y: 1330, c: '#e67e22', home: [2480, 1330], r: 80 },
  { id: 'wren', name: 'Wren of the Shrine', x: 580, y: 500, c: '#4a6741', home: [580, 500], r: 90 },
  { id: 'pip', name: 'Pip', x: 1620, y: 1200, c: '#f1c40f', home: [1600, 1150], r: 160 },
  { id: 'orin', name: 'Orin the Astronomer', x: 2920, y: 2020, c: '#2e4a6b', home: [2920, 2020], r: 80 },
  { id: 'tomas', name: 'Keeper Tomas', x: 300, y: 1980, c: '#c0392b', home: [300, 1980], r: 70 },
  { id: 'ada', name: 'Ada the Baker', x: 1860, y: 1060, c: '#c47b2d', home: [1860, 1060], r: 80 },
];

export function createGame(seed = 1) {
  const r = rng(seed * 999 + 5);
  const g = {
    seed, time: 0, clock: 0.34, weather: 'clear', weatherT: 50,
    player: { x: 430, y: 2030, dir: 1, moving: false, stamina: 100, speedNow: 0 },
    buggy: { x: 2480, y: 1310, angle: -0.4, unlocked: false, vx: 0, vy: 0 },
    driving: false, quest: 0, coins: 0, won: false, startedAt: 0,
    inventory: { parcel: 0, key: 0, lantern: 0, crystals: 0, apples: 2 },
    chest: { x: 520, y: 450, opened: false },
    beacon: { x: 2880, y: 215, lit: false },
    crystals: [
      { x: 2620, y: 330, got: false, where: 'Sunspire Highlands' },
      { x: 2520, y: 2120, got: false, where: 'Ember Dunes' },
      { x: 360, y: 360, got: false, where: 'Crystal Falls' },
    ],
    npcs: NPC_DEFS.map(d => ({ ...d, affinity: 0, tx: d.x, ty: d.y, wait: r() * 3, phase: r() * 6.28 })),
    pickups: [
      ...scatter(seed + 100, 26, { x: 150, y: 150, w: 2900, h: 2050 }, BUILDINGS).map(p => ({ ...p, kind: 'coin', got: false })),
      ...scatter(seed + 200, 12, { x: 150, y: 150, w: 2900, h: 2050 }, BUILDINGS).map(p => ({ ...p, kind: 'apple', got: false })),
    ],
    solids: [
      { x: 1560, y: 1060, w: 80, h: 80 }, // fountain (first solid, used by tests)
      ...BUILDINGS.map(b => ({ x: b.x, y: b.y + 18, w: b.w, h: b.h - 18 })),
      ...STALLS.map(s => ({ x: s.x, y: s.y, w: 90, h: 55 })),
      { x: 205, y: 1985, w: 70, h: 70 }, // lighthouse base
      { x: RIVER.x, y: 0, w: RIVER.w, h: RIVER.bridgeY },
      { x: RIVER.x, y: RIVER.bridgeY + RIVER.bridgeH, w: RIVER.w, h: RIVER.h - RIVER.bridgeY - RIVER.bridgeH },
      { x: SEA.x, y: SEA.y + 55, w: SEA.w, h: SEA.h },
    ],
    dialogue: null, toast: null, events: [], route: null, discovered: ['Harbor District'],
  };
  updateRoute(g);
  return g;
}

export function districtAt(x, y) {
  return DISTRICTS.find(d => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h)?.name || 'Aurelia Vale';
}

function updateRoute(g) {
  const npc = id => g.npcs.find(n => n.id === id);
  const targets = [
    () => ({ x: npc('mira').x, y: npc('mira').y, label: 'Mira — Harbor Pier' }),
    () => ({ x: npc('bram').x, y: npc('bram').y, label: 'Bram — Market Row' }),
    () => ({ x: g.chest.x, y: g.chest.y, label: 'Pinewood Shrine chest' }),
    () => { const c = g.crystals.filter(c => !c.got).sort((a, b) =>
      Math.hypot(a.x - g.player.x, a.y - g.player.y) - Math.hypot(b.x - g.player.x, b.y - g.player.y))[0];
      return c ? { x: c.x, y: c.y, label: 'Sky Crystal — ' + c.where } : { x: g.beacon.x, y: g.beacon.y, label: 'Sunspire Beacon' }; },
    () => ({ x: g.beacon.x, y: g.beacon.y, label: 'Sunspire Beacon' }),
    () => ({ x: g.beacon.x, y: g.beacon.y, label: 'Beacon lit!' }),
  ];
  g.route = targets[Math.min(g.quest, 5)]();
}

function say(g, name, text) { g.dialogue = { name, text, until: g.time + 6 }; }
function toast(g, text) { g.toast = { text, until: g.time + 4 }; g.events.push({ type: 'toast', text }); }

function npcTalk(g, n) {
  n.affinity++;
  const q = g.quest;
  const lines = {
    mira: q === 0 ? "You made it to Aurelia Vale! Take this parcel to Bram in Market Row — east, over the Stone Bridge. He'll pay you well."
      : q === 1 ? "Bram's stall is in Market Row, past the fountain and over the bridge. Follow the gold route marker!"
      : "The harbor smells of salt and adventure. Tomas swears the beacon will burn again — thanks to you, maybe.",
    bram: q === 1 ? "Mira's parcel! Splendid. Here's 30 coins and my old Brass Key — and tell Sella the buggy at Gear Garage is yours now."
      : q < 1 ? "Fine wares! But I'm expecting a parcel from Mira at the harbor first..."
      : "That Brass Key opens the old Pinewood Shrine chest, north-west. Mind the pines!",
    sella: g.buggy.unlocked ? "Your buggy's tuned and ready — press F beside her to drive. She loves the highland road!"
      : "That buggy? Bram's, technically. Do him a favour and she might be yours.",
    wren: q >= 3 ? "The Sun Lantern chose you. Its glow wakes the Sky Crystals — highlands, dunes, and our own Crystal Falls."
      : "The shrine chest has slept locked for years. Only a brass key will wake it.",
    pip: "I counted fourteen landmarks in the Vale! The minimap shows them all. Press M for the big map!",
    orin: "Three Sky Crystals, one beacon. The stars have been waiting, traveller.",
    tomas: g.won ? "The beacon burns! Ships will find Aurelia Vale again. You did that."
      : "My lighthouse guides ships, but the Sunspire Beacon guided the whole Vale — once.",
    ada: "Fresh rolls! Apples restore your stamina — press Q to eat one. Sprint with Shift!",
  };
  say(g, n.name, lines[n.id] || 'Lovely day in the Vale!');
  if (n.id === 'mira' && q === 0) {
    g.inventory.parcel = 1; g.quest = 1; toast(g, 'Quest updated: deliver the parcel to Bram');
    g.events.push({ type: 'quest' });
  } else if (n.id === 'bram' && q === 1) {
    g.inventory.parcel = 0; g.inventory.key = 1; g.coins += 30; g.buggy.unlocked = true; g.quest = 2;
    toast(g, '+30 coins · Brass Key · Buggy unlocked at Gear Garage!'); g.events.push({ type: 'quest' });
  }
  updateRoute(g);
}

export function interact(g, kind = 'use') {
  if (kind === 'vehicle') {
    if (g.driving) { g.driving = false; g.player.x = g.buggy.x + 44; g.player.y = g.buggy.y + 10; say(g, 'Buggy', 'You hop out.'); }
    else if (Math.hypot(g.player.x - g.buggy.x, g.player.y - g.buggy.y) < 85) {
      if (!g.buggy.unlocked) { say(g, 'Gear Garage', 'Locked. Sella says Bram decides who drives her.'); return; }
      g.driving = true; say(g, 'Buggy', 'Engine purring! WASD to drive, F to hop out.');
    }
    return;
  }
  if (g.driving) return;
  const near = (x, y, d) => Math.hypot(g.player.x - x, g.player.y - y) < d;
  if (near(g.chest.x, g.chest.y, 75) && !g.chest.opened) {
    if (!g.inventory.key) { say(g, 'Pinewood Shrine', 'A heavy chest, locked with a brass lock. You need a Brass Key.'); return; }
    g.chest.opened = true; g.inventory.lantern = 1; if (g.quest === 2) g.quest = 3;
    toast(g, 'You found the Sun Lantern! Sky Crystals now glow.'); g.events.push({ type: 'quest' }); updateRoute(g); return;
  }
  for (const c of g.crystals) if (!c.got && near(c.x, c.y, 70)) {
    if (!g.inventory.lantern) { say(g, 'Sky Crystal', 'A dull stone... something must wake it. A lantern, perhaps?'); return; }
    c.got = true; g.inventory.crystals++;
    toast(g, `Sky Crystal ${g.inventory.crystals}/3 collected!`); g.events.push({ type: 'crystal' });
    if (g.inventory.crystals >= 3 && g.quest === 3) { g.quest = 4; toast(g, 'All crystals! Carry them to the Sunspire Beacon.'); }
    updateRoute(g); return;
  }
  if (near(g.beacon.x, g.beacon.y, 95) && !g.beacon.lit) {
    if (g.inventory.crystals < 3) { say(g, 'Sunspire Beacon', `Three sockets wait for Sky Crystals. You carry ${g.inventory.crystals}.`); return; }
    g.beacon.lit = true; g.won = true; g.quest = 5;
    toast(g, 'THE BEACON BURNS AGAIN!'); g.events.push({ type: 'win' }); updateRoute(g); return;
  }
  const n = g.npcs.filter(n => near(n.x, n.y, 78)).sort((a, b) =>
    Math.hypot(a.x - g.player.x, a.y - g.player.y) - Math.hypot(b.x - g.player.x, b.y - g.player.y))[0];
  if (n) npcTalk(g, n);
}

function collide(g, p, r) {
  p.x = Math.max(16, Math.min(WORLD.w - 16, p.x));
  p.y = Math.max(16, Math.min(WORLD.h - 16, p.y));
  for (const s of g.solids) {
    const cx = Math.max(s.x, Math.min(p.x, s.x + s.w)), cy = Math.max(s.y, Math.min(p.y, s.y + s.h));
    const dx = p.x - cx, dy = p.y - cy, d2 = dx * dx + dy * dy;
    if (d2 < r * r) {
      if (d2 === 0) { p.x = s.x - r; continue; }
      const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.y = cy + dy / d * r;
    }
  }
}

export function stepGame(g, input = {}, dt = 1 / 60) {
  g.time += dt;
  g.clock = (g.clock + dt / 300) % 1; // full day = 5 minutes
  g.weatherT -= dt;
  if (g.weatherT <= 0) { g.weather = g.weather === 'rain' ? 'clear' : (Math.sin(g.time * 12.9898) > 0.25 ? 'rain' : 'clear'); g.weatherT = 45 + (g.time % 30); }
  const dx = input.dx || 0, dy = input.dy || 0;
  const len = Math.hypot(dx, dy) || 1;
  if (g.driving) {
    const sp = 565;
    g.buggy.vx += (dx / len * sp * (dx || dy ? 1 : 0) - g.buggy.vx) * Math.min(1, dt * 5);
    g.buggy.vy += (dy / len * sp * (dx || dy ? 1 : 0) - g.buggy.vy) * Math.min(1, dt * 5);
    g.buggy.x += g.buggy.vx * dt; g.buggy.y += g.buggy.vy * dt;
    if (Math.hypot(g.buggy.vx, g.buggy.vy) > 30) g.buggy.angle = Math.atan2(g.buggy.vy, g.buggy.vx);
    collide(g, g.buggy, 30);
    g.player.x = g.buggy.x; g.player.y = g.buggy.y; g.player.speedNow = Math.hypot(g.buggy.vx, g.buggy.vy);
    g.player.moving = g.player.speedNow > 30;
  } else {
    const sprint = input.sprint && g.player.stamina > 1 && (dx || dy);
    const sp = sprint ? 345 : 232;
    g.player.stamina = Math.max(0, Math.min(100, g.player.stamina + (sprint ? -26 : 15) * dt));
    if (dx || dy) {
      g.player.x += dx / len * sp * dt; g.player.y += dy / len * sp * dt;
      if (dx) g.player.dir = Math.sign(dx);
      g.player.moving = true; g.player.speedNow = sp;
    } else { g.player.moving = false; g.player.speedNow = 0; }
    collide(g, g.player, 15);
  }
  for (const n of g.npcs) {
    n.wait -= dt;
    if (n.wait <= 0) {
      const a = Math.sin(g.time * 1.7 + n.phase * 9) * 6.28;
      n.tx = n.home[0] + Math.cos(a) * n.r * 0.7; n.ty = n.home[1] + Math.sin(a) * n.r * 0.55;
      n.wait = 4 + (n.phase % 3);
    }
    const ddx = n.tx - n.x, ddy = n.ty - n.y, d = Math.hypot(ddx, ddy);
    if (d > 4) { n.x += ddx / d * 42 * dt; n.y += ddy / d * 42 * dt; n.moving = true; } else n.moving = false;
  }
  if (!g.driving) for (const p of g.pickups) {
    if (!p.got && Math.hypot(p.x - g.player.x, p.y - g.player.y) < 34) {
      p.got = true;
      if (p.kind === 'coin') { g.coins += 5; g.events.push({ type: 'coin', x: p.x, y: p.y }); }
      else { g.inventory.apples++; g.events.push({ type: 'apple', x: p.x, y: p.y }); }
    }
  }
  const dist = districtAt(g.player.x, g.player.y);
  if (!g.discovered.includes(dist)) { g.discovered.push(dist); toast(g, 'Discovered: ' + dist); }
  if (g.quest === 1 || g.quest === 3) updateRoute(g); // moving NPC / nearest crystal
  if (g.dialogue && g.time > g.dialogue.until) g.dialogue = null;
  if (g.toast && g.time > g.toast.until) g.toast = null;
  return g;
}

export function eatApple(g) {
  if (g.inventory.apples > 0 && g.player.stamina < 100) {
    g.inventory.apples--; g.player.stamina = 100; toast(g, 'Crunch! Stamina restored.'); return true;
  }
  return false;
}

export function serialize(g) {
  return JSON.stringify({
    quest: g.quest, coins: g.coins, won: g.won, clock: g.clock,
    player: { x: g.player.x, y: g.player.y }, buggy: { x: g.buggy.x, y: g.buggy.y, unlocked: g.buggy.unlocked },
    inventory: g.inventory, chestOpened: g.chest.opened, beaconLit: g.beacon.lit,
    crystals: g.crystals.map(c => c.got), pickups: g.pickups.map(p => p.got),
    affinity: g.npcs.map(n => n.affinity), discovered: g.discovered, time: g.time,
  });
}
export function deserialize(json) {
  const s = JSON.parse(json), g = createGame(1);
  g.quest = s.quest; g.coins = s.coins; g.won = s.won; g.clock = s.clock; g.time = s.time || 0;
  g.player.x = s.player.x; g.player.y = s.player.y;
  g.buggy.x = s.buggy.x; g.buggy.y = s.buggy.y; g.buggy.unlocked = s.buggy.unlocked;
  g.inventory = { ...g.inventory, ...s.inventory };
  g.chest.opened = s.chestOpened; g.beacon.lit = s.beaconLit;
  s.crystals.forEach((v, i) => g.crystals[i].got = v);
  s.pickups.forEach((v, i) => { if (g.pickups[i]) g.pickups[i].got = v; });
  s.affinity.forEach((v, i) => { if (g.npcs[i]) g.npcs[i].affinity = v; });
  g.discovered = s.discovered || g.discovered;
  updateRoute(g);
  return g;
}
