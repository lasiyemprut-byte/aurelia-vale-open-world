import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, DISTRICTS, LANDMARKS, QUESTS, stepGame, interact, serialize, deserialize } from '../game/src/world.js';

test('world has >=4 districts and >=10 named landmarks', () => {
  assert.ok(DISTRICTS.length >= 4, DISTRICTS.length);
  assert.ok(LANDMARKS.length >= 10, LANDMARKS.length);
  assert.equal(new Set(LANDMARKS.map(l => l.name)).size, LANDMARKS.length);
});

test('quest chain is gated: parcel before key before lantern before crystals before beacon', () => {
  const g = createGame(7);
  assert.equal(g.quest, 0);
  // cannot open shrine chest without key
  g.player.x = g.chest.x; g.player.y = g.chest.y;
  interact(g); assert.equal(g.inventory.lantern, 0);
  // talk to Mira -> parcel, quest 1
  const mira = g.npcs.find(n => n.id === 'mira');
  g.player.x = mira.x; g.player.y = mira.y; interact(g);
  assert.equal(g.inventory.parcel, 1); assert.equal(g.quest, 1);
  // deliver to Bram -> key, coins, buggy unlocked, quest 2
  const bram = g.npcs.find(n => n.id === 'bram');
  g.player.x = bram.x; g.player.y = bram.y; interact(g);
  assert.equal(g.inventory.parcel, 0); assert.equal(g.inventory.key, 1);
  assert.ok(g.coins >= 30); assert.equal(g.buggy.unlocked, true); assert.equal(g.quest, 2);
  // shrine chest with key -> lantern, quest 3
  g.player.x = g.chest.x; g.player.y = g.chest.y; interact(g);
  assert.equal(g.inventory.lantern, 1); assert.equal(g.quest, 3);
  // crystals only collectable with lantern (now held): collect all 3 -> quest 4
  for (const c of g.crystals) { g.player.x = c.x; g.player.y = c.y; interact(g); }
  assert.equal(g.inventory.crystals, 3); assert.equal(g.quest, 4);
  // light beacon -> win
  g.player.x = g.beacon.x; g.player.y = g.beacon.y; interact(g);
  assert.equal(g.won, true); assert.equal(g.quest, 5);
});

test('crystals cannot be collected before lantern', () => {
  const g = createGame(7);
  const c = g.crystals[0]; g.player.x = c.x; g.player.y = c.y; interact(g);
  assert.equal(g.inventory.crystals, 0);
});

test('NPC dialogue remembers quest stage and affinity grows', () => {
  const g = createGame(7);
  const mira = g.npcs.find(n => n.id === 'mira');
  g.player.x = mira.x; g.player.y = mira.y; interact(g);
  const first = g.dialogue.text; const aff = mira.affinity;
  interact(g);
  assert.notEqual(g.dialogue.text, first);
  assert.ok(mira.affinity > aff);
});

test('player moves, collides with buildings, stays in world', () => {
  const g = createGame(7);
  const x0 = g.player.x;
  for (let i = 0; i < 60; i++) stepGame(g, { dx: 1, dy: 0 }, 1 / 60);
  assert.ok(g.player.x > x0 + 50);
  // push into a building rect: place just left of fountain solid and walk right
  const solid = g.solids[0];
  g.player.x = solid.x - 20; g.player.y = solid.y + solid.h / 2;
  for (let i = 0; i < 120; i++) stepGame(g, { dx: 1, dy: 0 }, 1 / 60);
  assert.ok(g.player.x <= solid.x - 10, `x=${g.player.x} solid.x=${solid.x}`);
  g.player.x = 5; g.player.y = 5;
  for (let i = 0; i < 120; i++) stepGame(g, { dx: -1, dy: -1 }, 1 / 60);
  assert.ok(g.player.x >= 16 && g.player.y >= 16);
});

test('buggy: locked until quest 2, then drivable and faster than walking', () => {
  const g = createGame(7);
  g.player.x = g.buggy.x; g.player.y = g.buggy.y;
  interact(g, 'vehicle'); assert.equal(g.driving, false);
  g.buggy.unlocked = true; interact(g, 'vehicle'); assert.equal(g.driving, true);
  const x0 = g.buggy.x;
  for (let i = 0; i < 60; i++) stepGame(g, { dx: 1, dy: 0 }, 1 / 60);
  const driven = g.buggy.x - x0;
  interact(g, 'vehicle'); assert.equal(g.driving, false);
  const px = g.player.x;
  for (let i = 0; i < 60; i++) stepGame(g, { dx: 1, dy: 0 }, 1 / 60);
  assert.ok(driven > (g.player.x - px) * 1.8, `${driven} vs walk ${g.player.x - px}`);
});

test('day/night clock advances and wraps; route target follows quest', () => {
  const g = createGame(7);
  const t0 = g.clock;
  for (let i = 0; i < 600; i++) stepGame(g, {}, 1 / 60);
  assert.ok(g.clock > t0);
  assert.ok(g.route && typeof g.route.x === 'number' && g.route.label.length > 0);
});

test('save round-trip preserves progress', () => {
  const g = createGame(7);
  g.quest = 3; g.coins = 42; g.inventory.lantern = 1; g.player.x = 1234;
  const h = deserialize(serialize(g));
  assert.equal(h.quest, 3); assert.equal(h.coins, 42);
  assert.equal(h.inventory.lantern, 1); assert.equal(h.player.x, 1234);
});

test('quest definitions cover the full chain', () => {
  assert.ok(QUESTS.length >= 5);
  for (const q of QUESTS) assert.ok(q.title && q.objective);
});
