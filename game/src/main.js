// Aurelia Vale — renderer, HUD, input. All game rules live in world.js.
import { createGame, stepGame, interact, eatApple, serialize, deserialize, districtAt,
  WORLD, DISTRICTS, LANDMARKS, QUESTS, BUILDINGS, STALLS, ROADS, RIVER, SEA, TREES, ROCKS, LAMPS } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let W = 1280, H = 720, DPR = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * DPR; canvas.height = H * DPR;
}
addEventListener('resize', resize); resize();

let g = createGame(1);
let screen = 'title'; // title | play | win
let showMap = false, paused = false, clickTarget = null, waypoint = null;
let particles = [], saveT = 0, audio = null;
const keys = new Set();
const saved = (() => { try { return localStorage.getItem('aurelia-vale-save'); } catch { return null; } })();
window.__game = () => ({ x: g.player.x, y: g.player.y, quest: g.quest, driving: g.driving, won: g.won,
  coins: g.coins, crystals: g.inventory.crystals, route: g.route, screen,
  buggy: { x: g.buggy.x, y: g.buggy.y, unlocked: g.buggy.unlocked },
  npcs: Object.fromEntries(g.npcs.map(n => [n.id, { x: n.x, y: n.y }])) });

function beep(f, d = 0.12, type = 'sine', vol = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), gn = audio.createGain();
    o.type = type; o.frequency.value = f;
    gn.gain.setValueAtTime(vol, audio.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d);
    o.connect(gn).connect(audio.destination); o.start(); o.stop(audio.currentTime + d);
  } catch { /* sound is optional */ }
}

// ---------- deterministic decoration noise ----------
function hash(x, y) { let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }

// ---------- static world layer ----------
const staticLayer = document.createElement('canvas');
staticLayer.width = WORLD.w; staticLayer.height = WORLD.h;
(function paintStatic() {
  const c = staticLayer.getContext('2d');
  c.fillStyle = '#6f9e52'; c.fillRect(0, 0, WORLD.w, WORLD.h);
  for (let i = 0; i < 5200; i++) {
    c.fillStyle = hash(i, 5) > 0.5 ? 'rgba(60,110,55,0.35)' : 'rgba(255,255,240,0.08)';
    c.fillRect(hash(i, 6) * WORLD.w, hash(7, i) * WORLD.h, 6 + hash(i, 8) * 10, 3 + hash(i, 9) * 5);
  }
  for (const d of DISTRICTS) {
    c.fillStyle = d.ground; c.fillRect(d.x, d.y, d.w, d.h);
    for (let i = 0; i < 2600; i++) {
      const x = d.x + hash(i, d.x) * d.w, y = d.y + hash(d.y, i) * d.h;
      c.fillStyle = hash(i, 9) > 0.5 ? d.ground2 : 'rgba(255,255,240,0.10)';
      c.fillRect(x, y, 5 + hash(i, 3) * 9, 3 + hash(i, 4) * 5);
    }
  }
  // flower meadows + dune ripples + snow caps
  for (let i = 0; i < 700; i++) {
    const x = 1000 + hash(i, 21) * 2200, y = 500 + hash(22, i) * 1400;
    c.fillStyle = ['#f7d154', '#ef8fb5', '#ffffff', '#c39bd3'][i % 4];
    c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(160,110,50,0.35)'; c.lineWidth = 3;
  for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(2150 + hash(i, 31) * 950, 1700 + hash(32, i) * 620, 40 + hash(i, 33) * 70, 0.2, 2.4); c.stroke(); }
  c.fillStyle = 'rgba(240,246,250,0.85)';
  for (const [x, y, r] of [[2600, 120, 130], [2950, 90, 110], [2300, 200, 90]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.45, 0, 0, 7); c.fill(); }
  // plazas
  for (const [x, y, r] of [[1600, 1100, 150], [2650, 1400, 170], [700, 1920, 150], [520, 460, 95]]) {
    c.fillStyle = '#d9c9a3'; c.beginPath(); c.ellipse(x, y, r, r * 0.72, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(120,95,60,0.4)'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(120,95,60,0.18)';
    for (let rr = r * 0.3; rr < r; rr += r * 0.23) { c.beginPath(); c.ellipse(x, y, rr, rr * 0.72, 0, 0, 7); c.stroke(); }
  }
  // roads
  c.lineCap = c.lineJoin = 'round';
  for (const seg of ROADS) {
    for (const [wdt, col] of [[52, '#b39b6d'], [42, '#cbb27f']]) {
      c.strokeStyle = col; c.lineWidth = wdt; c.beginPath();
      seg.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    }
    c.strokeStyle = 'rgba(255,248,220,0.55)'; c.lineWidth = 3; c.setLineDash([16, 20]); c.beginPath();
    seg.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.setLineDash([]);
  }
  // river + sea + shores
  const water = (x, y, w, h) => {
    const gr = c.createLinearGradient(x, y, x, y + h);
    gr.addColorStop(0, '#3d8bc2'); gr.addColorStop(1, '#1f5f8b');
    c.fillStyle = gr; c.fillRect(x, y, w, h);
  };
  c.fillStyle = '#e6d3a1'; c.fillRect(RIVER.x - 14, 0, RIVER.w + 28, RIVER.h);
  water(RIVER.x, 0, RIVER.w, RIVER.h);
  c.fillStyle = '#ecd9a8'; c.fillRect(0, SEA.y - 12, SEA.w, 30);
  water(SEA.x, SEA.y, SEA.w, SEA.h);
  c.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 130; i++) c.fillRect(hash(i, 41) * SEA.w, SEA.y + 14 + hash(42, i) * 180, 16 + hash(i, 43) * 26, 2.5);
  for (let i = 0; i < 90; i++) c.fillRect(RIVER.x + 8 + hash(i, 44) * 70, hash(45, i) * RIVER.h, 12, 2.5);
  // crystal falls pond
  c.fillStyle = '#57a8cf'; c.beginPath(); c.ellipse(360, 385, 95, 52, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 7; i++) c.fillRect(300 + i * 18, 300, 7, 62);
  // stone bridge
  c.fillStyle = '#9a8f7d'; c.fillRect(RIVER.x - 34, RIVER.bridgeY, RIVER.w + 68, RIVER.bridgeH);
  c.fillStyle = '#b5a98f'; c.fillRect(RIVER.x - 34, RIVER.bridgeY + 12, RIVER.w + 68, RIVER.bridgeH - 24);
  c.fillStyle = '#7d7260';
  for (let x = RIVER.x - 30; x < RIVER.x + RIVER.w + 30; x += 26) { c.fillRect(x, RIVER.bridgeY, 20, 10); c.fillRect(x, RIVER.bridgeY + RIVER.bridgeH - 10, 20, 10); }
  // pier + boats
  c.fillStyle = '#8a6844'; c.fillRect(360, 2140, 150, 90);
  c.fillStyle = '#75552f'; for (let x = 366; x < 505; x += 22) c.fillRect(x, 2140, 4, 90);
  for (const [x, y, col] of [[250, 2260, '#c0392b'], [620, 2290, '#2874a6'], [980, 2250, '#1e8449']]) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 52, y); c.lineTo(x + 52, y); c.lineTo(x + 34, y + 26); c.lineTo(x - 34, y + 26); c.closePath(); c.fill();
    c.strokeStyle = '#5d4037'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 78); c.stroke();
    c.fillStyle = '#fdf6e3'; c.beginPath(); c.moveTo(x + 3, y - 76); c.lineTo(x + 3, y - 8); c.lineTo(x + 44, y - 8); c.closePath(); c.fill();
  }
  // fountain
  c.fillStyle = '#a8b6bd'; c.beginPath(); c.ellipse(1600, 1100, 62, 46, 0, 0, 7); c.fill();
  c.fillStyle = '#57a8cf'; c.beginPath(); c.ellipse(1600, 1096, 50, 36, 0, 0, 7); c.fill();
  c.fillStyle = '#8d9aa1'; c.fillRect(1592, 1046, 16, 52);
  // shrine
  c.fillStyle = '#6b7f5e'; c.fillRect(462, 392, 116, 16);
  c.fillStyle = '#54684a'; c.fillRect(474, 368, 14, 34); c.fillRect(552, 368, 14, 34);
  c.fillStyle = '#3f5540'; c.beginPath(); c.moveTo(448, 372); c.lineTo(520, 330); c.lineTo(592, 372); c.closePath(); c.fill();
  // beacon tower base (flame drawn dynamic)
  c.fillStyle = '#7d7260'; c.beginPath(); c.ellipse(2880, 232, 74, 30, 0, 0, 7); c.fill();
  c.fillStyle = '#968a72'; c.fillRect(2852, 150, 56, 82);
  c.fillStyle = '#6e6250'; c.fillRect(2842, 138, 76, 16);
  // lighthouse
  c.fillStyle = '#f4f1e8'; c.beginPath(); c.moveTo(212, 2060); c.lineTo(226, 1900); c.lineTo(254, 1900); c.lineTo(268, 2060); c.closePath(); c.fill();
  c.fillStyle = '#c0392b';
  c.beginPath(); c.moveTo(219, 1986); c.lineTo(261, 1986); c.lineTo(264, 2022); c.lineTo(216, 2022); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(224, 1924); c.lineTo(256, 1924); c.lineTo(258, 1954); c.lineTo(222, 1954); c.closePath(); c.fill();
  c.fillStyle = '#37424e'; c.fillRect(222, 1872, 36, 30);
  c.fillStyle = '#f7d154'; c.fillRect(230, 1878, 20, 18);
  c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(216, 1874); c.lineTo(240, 1846); c.lineTo(264, 1874); c.closePath(); c.fill();
  // harbor crane
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 13;
  c.beginPath(); c.moveTo(980, 2060); c.lineTo(980, 1900); c.lineTo(1100, 1930); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(1086, 1928); c.lineTo(1086, 2010); c.stroke();
  c.fillStyle = '#a9743c'; c.fillRect(1058, 2010, 56, 44);
  // windmill base (blades dynamic)
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(2346, 452); c.lineTo(2364, 330); c.lineTo(2396, 330); c.lineTo(2414, 452); c.closePath(); c.fill();
  c.fillStyle = '#96613a'; c.beginPath(); c.moveTo(2356, 334); c.lineTo(2380, 300); c.lineTo(2404, 334); c.closePath(); c.fill();
  // buildings + stalls
  for (const b of BUILDINGS) drawBuilding(c, b);
  for (const s of STALLS) {
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(s.x + 5, s.y + 44, 92, 14);
    c.fillStyle = '#8a6844'; c.fillRect(s.x, s.y + 26, 92, 30);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fdf6e3' : s.c; c.fillRect(s.x - 4 + i * 17, s.y, 17, 30); }
    c.fillStyle = '#f7d154'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(s.x + 12 + i * 18, s.y + 38, 6, 0, 7); c.fill(); }
  }
  // rocks
  for (const r of ROCKS) {
    c.fillStyle = '#8d9299'; c.beginPath(); c.ellipse(r.x, r.y, 20 * r.s, 13 * r.s, 0, 0, 7); c.fill();
    c.fillStyle = '#a7adb3'; c.beginPath(); c.ellipse(r.x - 5, r.y - 5, 13 * r.s, 8 * r.s, 0, 0, 7); c.fill();
  }
  // landmark signs
  c.font = 'bold 17px Georgia, serif'; c.textAlign = 'center';
  for (const l of LANDMARKS) {
    const wdt = c.measureText(l.name).width + 18;
    c.fillStyle = 'rgba(46,32,18,0.82)';
    c.beginPath(); c.roundRect(l.x - wdt / 2, l.y + 34, wdt, 24, 6); c.fill();
    c.fillStyle = '#ffe9b0'; c.fillText(l.name, l.x, l.y + 51);
  }
})();

function drawBuilding(c, b) {
  const wallH = b.tower ? 120 : 58;
  c.fillStyle = 'rgba(0,0,0,0.20)';
  c.beginPath(); c.ellipse(b.x + b.w / 2 + 12, b.y + b.h + 8, b.w * 0.56, 15, 0, 0, 7); c.fill();
  c.fillStyle = b.wall; c.fillRect(b.x, b.y + b.h - wallH, b.w, wallH);
  c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(b.x, b.y + b.h - 10, b.w, 10);
  // roof: trapezoid rising above footprint
  const ry = b.y + b.h - wallH;
  c.fillStyle = b.roof;
  c.beginPath();
  c.moveTo(b.x - 10, ry + 6); c.lineTo(b.x + 18, ry - (b.tower ? 62 : 46));
  c.lineTo(b.x + b.w - 18, ry - (b.tower ? 62 : 46)); c.lineTo(b.x + b.w + 10, ry + 6);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.16)';
  c.beginPath(); c.moveTo(b.x - 10, ry + 6); c.lineTo(b.x + 18, ry - (b.tower ? 62 : 46));
  c.lineTo(b.x + b.w / 2, ry - (b.tower ? 62 : 46)); c.lineTo(b.x + b.w / 2, ry + 6); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 2;
  for (let x = b.x + 16; x < b.x + b.w - 8; x += 22) { c.beginPath(); c.moveTo(x, ry - 34); c.lineTo(x - 6, ry + 4); c.stroke(); }
  // door + windows
  c.fillStyle = '#5d4037'; c.beginPath(); c.roundRect(b.x + b.w / 2 - 13, b.y + b.h - 42, 26, 42, 10); c.fill();
  c.fillStyle = '#f7d154'; c.beginPath(); c.arc(b.x + b.w / 2 + 7, b.y + b.h - 21, 2.6, 0, 7); c.fill();
  for (const wx of [b.x + 18, b.x + b.w - 40]) {
    c.fillStyle = '#bfe3f2'; c.fillRect(wx, b.y + b.h - wallH + 16, 22, 26);
    c.strokeStyle = '#7a5c3e'; c.lineWidth = 3; c.strokeRect(wx, b.y + b.h - wallH + 16, 22, 26);
    c.beginPath(); c.moveTo(wx + 11, b.y + b.h - wallH + 16); c.lineTo(wx + 11, b.y + b.h - wallH + 42); c.stroke();
  }
  if (b.name === 'Clocktower') {
    c.fillStyle = '#fdf6e3'; c.beginPath(); c.arc(b.x + b.w / 2, ry - 78, 24, 0, 7); c.fill();
    c.strokeStyle = '#37424e'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(b.x + b.w / 2, ry - 78); c.lineTo(b.x + b.w / 2, ry - 94);
    c.moveTo(b.x + b.w / 2, ry - 78); c.lineTo(b.x + b.w / 2 + 13, ry - 72); c.stroke();
  }
  if (b.name === 'Observatory') {
    c.fillStyle = '#dfe6ea'; c.beginPath(); c.arc(b.x + b.w / 2, ry - 40, 42, Math.PI, 0); c.fill();
    c.fillStyle = '#37424e'; c.save(); c.translate(b.x + b.w / 2 + 18, ry - 62); c.rotate(-0.6); c.fillRect(0, -7, 66, 14); c.restore();
  }
  c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center';
  const wdt = c.measureText(b.name).width + 16;
  c.fillStyle = 'rgba(46,32,18,0.78)';
  c.beginPath(); c.roundRect(b.x + b.w / 2 - wdt / 2, b.y + b.h + 4, wdt, 21, 5); c.fill();
  c.fillStyle = '#ffe9b0'; c.fillText(b.name, b.x + b.w / 2, b.y + b.h + 19);
}

// ---------- actors ----------
function drawPerson(c, x, y, color, moving, t, opts = {}) {
  const bob = moving ? Math.abs(Math.sin(t * 11)) * 4 : Math.sin(t * 2 + x) * 1.2;
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(x, y + 16, 15, 6, 0, 0, 7); c.fill();
  const swing = moving ? Math.sin(t * 11) * 8 : 0;
  c.strokeStyle = '#3d2f2f'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 4, y + 4); c.lineTo(x - 4 + swing, y + 16);
  c.moveTo(x + 5, y + 4); c.lineTo(x + 5 - swing, y + 16); c.stroke();
  c.fillStyle = color;
  c.beginPath(); c.roundRect(x - 12, y - 22 - bob, 24, 30, 9); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(x - 12, y - 6 - bob, 24, 5); // belt/sash
  c.strokeStyle = color; c.lineWidth = 6;
  c.beginPath(); c.moveTo(x - 12, y - 16 - bob); c.lineTo(x - 17, y - 2 - bob + swing * 0.6);
  c.moveTo(x + 12, y - 16 - bob); c.lineTo(x + 17, y - 2 - bob - swing * 0.6); c.stroke();
  c.fillStyle = '#f2c79b'; c.beginPath(); c.arc(x, y - 32 - bob, 11, 0, 7); c.fill();
  c.fillStyle = opts.hat || '#5d4037';
  c.beginPath(); c.ellipse(x, y - 40 - bob, 14, 5, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(x, y - 40 - bob, 9, Math.PI, 0); c.fill();
  c.fillStyle = '#2b2b2b';
  c.beginPath(); c.arc(x - 4, y - 32 - bob, 1.7, 0, 7); c.arc(x + 4, y - 32 - bob, 1.7, 0, 7); c.fill();
  if (opts.scarf) { c.fillStyle = opts.scarf; c.fillRect(x - 10, y - 24 - bob, 20, 6); }
}
function drawBuggy(c, b, t) {
  c.save(); c.translate(b.x, b.y); c.rotate(b.angle);
  c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(3, 16, 46, 17, 0, 0, 7); c.fill();
  for (const [wx, wy] of [[-28, -19], [28, -19], [-28, 19], [28, 19]]) {
    c.fillStyle = '#22262b'; c.beginPath(); c.arc(wx, wy, 11, 0, 7); c.fill();
    c.fillStyle = '#cfd4d8'; c.beginPath(); c.arc(wx, wy, 4.5, 0, 7); c.fill();
  }
  c.fillStyle = '#d35450'; c.beginPath(); c.roundRect(-42, -20, 84, 40, 13); c.fill();
  c.fillStyle = '#b03a37'; c.beginPath(); c.roundRect(18, -17, 26, 34, 9); c.fill(); // hood
  c.fillStyle = '#f7d154'; c.beginPath(); c.arc(43, -11, 4.5, 0, 7); c.arc(43, 11, 4.5, 0, 7); c.fill();
  c.fillStyle = '#37424e'; c.beginPath(); c.roundRect(-26, -16, 40, 32, 8); c.fill(); // cabin
  c.fillStyle = '#bfe3f2'; c.beginPath(); c.roundRect(-22, -13, 32, 26, 6); c.fill();
  c.fillStyle = '#2e7d6b'; c.beginPath(); c.arc(-6, 0, 9, 0, 7); c.fill(); // driver cloak
  c.fillStyle = '#f2c79b'; c.beginPath(); c.arc(-6, 0, 6, 0, 7); c.fill();
  c.strokeStyle = '#22262b'; c.lineWidth = 4; c.beginPath(); c.arc(10, 0, 7, 0, 7); c.stroke();
  c.restore();
}
function drawTree(c, t) {
  const s = t.s;
  c.fillStyle = 'rgba(0,0,0,0.20)'; c.beginPath(); c.ellipse(t.x + 8 * s, t.y + 6, 26 * s, 9 * s, 0, 0, 7); c.fill();
  if (t.kind === 'cactus') {
    c.strokeStyle = '#3e7d4e'; c.lineCap = 'round'; c.lineWidth = 13 * s;
    c.beginPath(); c.moveTo(t.x, t.y); c.lineTo(t.x, t.y - 52 * s); c.stroke();
    c.lineWidth = 9 * s;
    c.beginPath(); c.moveTo(t.x, t.y - 30 * s); c.lineTo(t.x - 17 * s, t.y - 30 * s); c.lineTo(t.x - 17 * s, t.y - 46 * s);
    c.moveTo(t.x, t.y - 38 * s); c.lineTo(t.x + 17 * s, t.y - 38 * s); c.lineTo(t.x + 17 * s, t.y - 56 * s); c.stroke();
    c.fillStyle = '#ef8fb5'; c.beginPath(); c.arc(t.x, t.y - 56 * s, 5 * s, 0, 7); c.fill();
    return;
  }
  c.fillStyle = '#6b4a2f'; c.fillRect(t.x - 4 * s, t.y - 18 * s, 8 * s, 20 * s);
  if (t.kind === 'pine') {
    for (let i = 0; i < 3; i++) {
      const wdt = (46 - i * 11) * s, yy = t.y - 14 * s - i * 26 * s;
      c.fillStyle = ['#2c5f3a', '#35704a', '#3f8357'][i];
      c.beginPath(); c.moveTo(t.x - wdt / 2, yy); c.lineTo(t.x, yy - 40 * s); c.lineTo(t.x + wdt / 2, yy); c.closePath(); c.fill();
    }
  } else if (t.kind === 'palm') {
    c.strokeStyle = '#8a6844'; c.lineWidth = 7 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(t.x, t.y); c.quadraticCurveTo(t.x + 8 * s, t.y - 34 * s, t.x + 16 * s, t.y - 58 * s); c.stroke();
    c.strokeStyle = '#3f9e57'; c.lineWidth = 6 * s;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + t.v;
      c.beginPath(); c.moveTo(t.x + 16 * s, t.y - 58 * s);
      c.quadraticCurveTo(t.x + 16 * s + Math.cos(a) * 30 * s, t.y - 58 * s + Math.sin(a) * 12 * s - 12 * s,
        t.x + 16 * s + Math.cos(a) * 46 * s, t.y - 58 * s + Math.sin(a) * 20 * s + 8 * s); c.stroke();
    }
  } else {
    for (const [ox, oy, r, col] of [[0, -46, 30, '#4a8f3f'], [-20, -32, 21, '#57a34a'], [20, -32, 21, '#417f38'], [0, -62, 20, '#63b356']]) {
      c.fillStyle = col; c.beginPath(); c.arc(t.x + ox * s, t.y + oy * s, r * s, 0, 7); c.fill();
    }
    c.fillStyle = '#e74c3c';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(t.x + (hash(t.x, i) - 0.5) * 44 * s, t.y - (30 + hash(i, t.y) * 34) * s, 3.4 * s, 0, 7); c.fill(); }
  }
}

// ---------- minimap ----------
const mini = document.createElement('canvas'); mini.width = 320; mini.height = 240;
(function paintMini() {
  const c = mini.getContext('2d'), sx = 320 / WORLD.w, sy = 240 / WORLD.h;
  c.fillStyle = '#6f9e52'; c.fillRect(0, 0, 320, 240);
  for (const d of DISTRICTS) { c.fillStyle = d.ground; c.fillRect(d.x * sx, d.y * sy, d.w * sx, d.h * sy); }
  c.fillStyle = '#3d8bc2'; c.fillRect(RIVER.x * sx, 0, RIVER.w * sx, RIVER.h * sy);
  c.fillRect(0, SEA.y * sy, SEA.w * sx, SEA.h * sy);
  c.strokeStyle = '#e8d9ae'; c.lineWidth = 2.4; c.lineCap = 'round';
  for (const seg of ROADS) { c.beginPath(); seg.forEach((p, i) => i ? c.lineTo(p[0] * sx, p[1] * sy) : c.moveTo(p[0] * sx, p[1] * sy)); c.stroke(); }
  c.fillStyle = 'rgba(46,32,18,0.9)';
  for (const b of BUILDINGS) c.fillRect(b.x * sx, b.y * sy, Math.max(3, b.w * sx), Math.max(3, b.h * sy));
})();

function panel(c, x, y, w, h, alpha = 0.82) {
  c.fillStyle = `rgba(24,30,42,${alpha})`;
  c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
  c.strokeStyle = 'rgba(247,209,84,0.55)'; c.lineWidth = 1.6; c.stroke();
}
function label(c, text, x, y, size = 15, col = '#fdf6e3', align = 'left', bold = true) {
  c.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`; c.textAlign = align;
  c.fillStyle = 'rgba(0,0,0,0.65)'; c.fillText(text, x + 1.5, y + 1.5);
  c.fillStyle = col; c.fillText(text, x, y);
}

function drawMinimap(c, x, y, w, h, big = false) {
  panel(c, x - 6, y - 6, w + 12, h + 12, 0.9);
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 8); c.clip();
  c.drawImage(mini, x, y, w, h);
  const px = vx => x + vx / WORLD.w * w, py = vy => y + vy / WORLD.h * h;
  // route
  if (g.route) {
    c.strokeStyle = '#ffd93b'; c.lineWidth = big ? 3.4 : 2.4; c.setLineDash([7, 6]);
    c.lineDashOffset = -g.time * 26;
    c.beginPath(); c.moveTo(px(g.player.x), py(g.player.y)); c.lineTo(px(g.route.x), py(g.route.y)); c.stroke();
    c.setLineDash([]);
    const bob = Math.sin(g.time * 5) * 3;
    c.fillStyle = '#ffd93b'; c.strokeStyle = '#7a5a00'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(px(g.route.x), py(g.route.y) - 8 + bob, big ? 8 : 6, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(px(g.route.x) - 5, py(g.route.y) - 3 + bob);
    c.lineTo(px(g.route.x) + 5, py(g.route.y) - 3 + bob); c.lineTo(px(g.route.x), py(g.route.y) + 5 + bob); c.closePath(); c.fill();
  }
  for (const l of LANDMARKS) {
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(px(l.x), py(l.y), big ? 3.4 : 2.2, 0, 7); c.fill();
    if (big) label(c, l.name, px(l.x) + (l.x > 2550 ? -7 : 7), py(l.y) + 4, 13, '#fff8dc', l.x > 2550 ? 'right' : 'left');
  }
  for (const n of g.npcs) { c.fillStyle = '#7fd4ff'; c.beginPath(); c.arc(px(n.x), py(n.y), big ? 4 : 2.8, 0, 7); c.fill(); }
  c.fillStyle = '#ff5a4e'; c.strokeStyle = '#fff'; c.lineWidth = 2;
  c.beginPath(); c.arc(px(g.buggy.x), py(g.buggy.y), big ? 6 : 4.4, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#ffffff'; c.strokeStyle = '#1c6e4a'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(px(g.player.x), py(g.player.y), big ? 7.5 : 5.4, 0, 7); c.fill(); c.stroke();
  if (big) for (const d of DISTRICTS)
    label(c, d.name.toUpperCase(), px(d.x + d.w / 2), py(d.y + 46), 17, 'rgba(255,248,220,0.95)', 'center');
  c.restore();
  if (!big) label(c, 'AURELIA VALE  ·  M = map', x + w / 2, y + h + 22, 12.5, '#ffe9b0', 'center');
}

function darkness() {
  const sun = Math.sin((g.clock - 0.25) * Math.PI * 2); // 1 at noon-ish
  return Math.max(0, Math.min(0.52, (0.25 - sun) * 0.75));
}
function clockLabel() {
  const hh = Math.floor(g.clock * 24), mm = Math.floor((g.clock * 24 - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const camX = Math.max(0, Math.min(WORLD.w - W, g.player.x - W / 2));
  const camY = Math.max(0, Math.min(WORLD.h - H, g.player.y - H / 2));
  ctx.fillStyle = '#2c5f3a'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(-camX, -camY);
  ctx.drawImage(staticLayer, 0, 0);
  const t = g.time;
  // animated water sparkles
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = hash(i, 61) * SEA.w, y = SEA.y + 16 + hash(62, i) * 180 + Math.sin(t * 1.6 + i) * 3;
    if (x > camX - 40 && x < camX + W + 40 && y > camY - 20 && y < camY + H + 20) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22 + hash(i, 63) * 22, y); ctx.stroke();
    }
  }
  // fountain spray
  ctx.strokeStyle = 'rgba(190,230,250,0.85)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + t * 0.4;
    ctx.beginPath(); ctx.moveTo(1600, 1052);
    ctx.quadraticCurveTo(1600 + Math.cos(a) * 26, 1022, 1600 + Math.cos(a) * 44, 1092 + Math.sin(a) * 12); ctx.stroke();
  }
  // windmill blades
  ctx.save(); ctx.translate(2380, 322); ctx.rotate(t * 0.55);
  ctx.fillStyle = '#fdf6e3'; ctx.strokeStyle = '#96613a'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -16); ctx.lineTo(13, -78); ctx.lineTo(-4, -78); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  // chest
  ctx.fillStyle = g.chest.opened ? '#7a5c3e' : '#8a5a2b';
  ctx.beginPath(); ctx.roundRect(g.chest.x - 24, g.chest.y - 14, 48, 32, 6); ctx.fill();
  ctx.fillStyle = '#f7d154'; ctx.fillRect(g.chest.x - 5, g.chest.y - 6, 10, 14);
  if (!g.chest.opened) { ctx.fillStyle = '#ffd93b'; ctx.font = 'bold 26px Georgia'; ctx.textAlign = 'center'; ctx.fillText('?', g.chest.x, g.chest.y - 26 + Math.sin(t * 4) * 3); }
  // crystals
  for (const cr of g.crystals) {
    if (cr.got) continue;
    const glow = g.inventory.lantern ? 0.75 + Math.sin(t * 4) * 0.25 : 0.16;
    const gr = ctx.createRadialGradient(cr.x, cr.y - 22, 2, cr.x, cr.y - 22, 74);
    gr.addColorStop(0, `rgba(140,230,255,${0.55 * glow})`); gr.addColorStop(1, 'rgba(140,230,255,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cr.x, cr.y - 22, 74, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(cr.x, cr.y - 24 + Math.sin(t * 2.4 + cr.x) * 5);
    ctx.fillStyle = g.inventory.lantern ? '#8ce6ff' : '#7d8b94';
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(15, -4); ctx.lineTo(6, 24); ctx.lineTo(-6, 24); ctx.lineTo(-15, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(7, -4); ctx.lineTo(0, 18); ctx.lineTo(-7, -4); ctx.closePath(); ctx.fill();
    ctx.restore();
    label(ctx, 'Sky Crystal', cr.x, cr.y + 26, 14, '#c9f2ff', 'center');
  }
  // beacon flame / beam
  if (g.beacon.lit) {
    const fl = 1 + Math.sin(t * 9) * 0.14;
    const gr = ctx.createRadialGradient(2880, 118, 4, 2880, 118, 190);
    gr.addColorStop(0, 'rgba(255,210,90,0.85)'); gr.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(2880, 118, 190, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath(); ctx.moveTo(2858, 140); ctx.quadraticCurveTo(2862, 92 * fl, 2880, 58 * fl);
    ctx.quadraticCurveTo(2898, 92 * fl, 2902, 140); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath(); ctx.moveTo(2868, 140); ctx.quadraticCurveTo(2872, 106, 2880, 84);
    ctx.quadraticCurveTo(2888, 106, 2892, 140); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(2880, 118); ctx.rotate(Math.sin(t * 0.35) * 0.7);
    const beam = ctx.createLinearGradient(0, 0, 720, 0);
    beam.addColorStop(0, 'rgba(255,230,150,0.40)'); beam.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(720, -64); ctx.lineTo(720, 64); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#5d5342'; ctx.beginPath(); ctx.ellipse(2880, 136, 30, 10, 0, 0, 7); ctx.fill();
    label(ctx, `Beacon · crystals ${g.inventory.crystals}/3`, 2880, 104, 15, '#ffe9b0', 'center');
  }
  // pickups
  for (const p of g.pickups) {
    if (p.got || p.x < camX - 30 || p.x > camX + W + 30 || p.y < camY - 30 || p.y > camY + H + 30) continue;
    const bob = Math.sin(t * 3.4 + p.x) * 3;
    if (p.kind === 'coin') {
      ctx.fillStyle = '#f7d154'; ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y - 8 + bob, 8, 10, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b8860b'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center'; ctx.fillText('c', p.x, p.y - 4 + bob);
    } else {
      ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.arc(p.x, p.y - 8 + bob, 8.5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 15 + bob); ctx.quadraticCurveTo(p.x + 3, p.y - 21 + bob, p.x + 7, p.y - 20 + bob); ctx.stroke();
      ctx.fillStyle = '#4a8f3f'; ctx.beginPath(); ctx.ellipse(p.x + 6, p.y - 17 + bob, 5, 3, 0.6, 0, 7); ctx.fill();
    }
  }
  // route dotted line in world + marker
  if (g.route && screen === 'play') {
    ctx.strokeStyle = 'rgba(255,217,59,0.85)'; ctx.lineWidth = 4; ctx.setLineDash([4, 15]);
    ctx.lineCap = 'round'; ctx.lineDashOffset = -t * 60;
    ctx.beginPath(); ctx.moveTo(g.player.x, g.player.y); ctx.lineTo(g.route.x, g.route.y); ctx.stroke();
    ctx.setLineDash([]);
    const bob = Math.sin(t * 5) * 5;
    ctx.fillStyle = '#ffd93b'; ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(g.route.x, g.route.y - 66 + bob, 15, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(g.route.x - 9, g.route.y - 56 + bob); ctx.lineTo(g.route.x + 9, g.route.y - 56 + bob);
    ctx.lineTo(g.route.x, g.route.y - 38 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a5a00'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('!', g.route.x, g.route.y - 59 + bob);
  }
  if (waypoint) {
    ctx.strokeStyle = '#7fd4ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(waypoint.x, waypoint.y, 14 + Math.sin(t * 5) * 3, 0, 7); ctx.stroke();
    label(ctx, 'waypoint', waypoint.x, waypoint.y - 24, 13, '#bfe9ff', 'center');
  }
  // actors + trees sorted by y
  const drawables = [];
  for (const tr of TREES)
    if (tr.x > camX - 90 && tr.x < camX + W + 90 && tr.y > camY - 60 && tr.y < camY + H + 130)
      drawables.push({ y: tr.y, f: () => drawTree(ctx, tr) });
  for (const n of g.npcs) drawables.push({ y: n.y, f: () => {
    drawPerson(ctx, n.x, n.y, n.c, n.moving, t + n.phase, { hat: '#37424e' });
    label(ctx, n.name, n.x, n.y - 58, 13.5, '#ffffff', 'center');
    const questNpc = (g.quest === 0 && n.id === 'mira') || (g.quest === 1 && n.id === 'bram');
    if (questNpc) {
      ctx.fillStyle = '#ffd93b'; ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(n.x + 20, n.y - 66 + Math.sin(t * 5) * 3, 10, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a5a00'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('!', n.x + 20, n.y - 61 + Math.sin(t * 5) * 3);
    }
    if (n.affinity > 0) label(ctx, '♥'.repeat(Math.min(5, n.affinity)), n.x, n.y + 32, 12, '#ff9db0', 'center');
  } });
  drawables.push({ y: g.buggy.y, f: () => {
    drawBuggy(ctx, g.buggy, t);
    label(ctx, g.buggy.unlocked ? 'Your Buggy · F' : 'Buggy (locked)', g.buggy.x, g.buggy.y - 44, 13.5, '#ffe9b0', 'center');
  } });
  if (!g.driving) drawables.push({ y: g.player.y, f: () => {
    if (g.inventory.lantern) {
      const gr = ctx.createRadialGradient(g.player.x, g.player.y - 16, 4, g.player.x, g.player.y - 16, 120);
      gr.addColorStop(0, 'rgba(255,214,110,0.5)'); gr.addColorStop(1, 'rgba(255,214,110,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(g.player.x, g.player.y - 16, 120, 0, 7); ctx.fill();
    }
    drawPerson(ctx, g.player.x, g.player.y, '#2e7d6b', g.player.moving, t, { hat: '#8a5a2b', scarf: '#f7d154' });
    label(ctx, 'You', g.player.x, g.player.y - 58, 13.5, '#d8ffe9', 'center');
    if (g.inventory.parcel) { ctx.fillStyle = '#c9a06a'; ctx.fillRect(g.player.x + 13, g.player.y - 26, 17, 14);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2; ctx.strokeRect(g.player.x + 13, g.player.y - 26, 17, 14); }
  } });
  drawables.sort((a, b) => a.y - b.y).forEach(d => d.f());
  // particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // day/night + weather + vignette
  const dark = darkness();
  if (dark > 0.01) { ctx.fillStyle = `rgba(12,18,52,${dark})`; ctx.fillRect(0, 0, W, H); }
  const sunset = Math.max(0, 1 - Math.abs(g.clock - 0.74) * 9);
  if (sunset > 0) { ctx.fillStyle = `rgba(255,130,50,${sunset * 0.14})`; ctx.fillRect(0, 0, W, H); }
  if (dark > 0.12) { // lamp glows
    ctx.save(); ctx.translate(-camX, -camY);
    for (const l of LAMPS) {
      if (l.x < camX - 90 || l.x > camX + W + 90 || l.y < camY - 90 || l.y > camY + H + 90) continue;
      const gr = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, 78);
      gr.addColorStop(0, `rgba(255,214,110,${dark * 0.95})`); gr.addColorStop(1, 'rgba(255,214,110,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(l.x, l.y, 78, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(l.x, l.y, 4.5, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  if (g.weather === 'rain' && screen === 'play') {
    ctx.strokeStyle = 'rgba(180,215,245,0.55)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = (hash(i, 71) * (W + 200) + t * 260) % (W + 200) - 100;
      const y = (hash(72, i) * H + t * 620) % H;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 17);
    }
    ctx.stroke();
  }
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,12,24,0.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

  if (screen === 'title') return drawTitle();
  drawHUD();
  if (showMap) {
    ctx.fillStyle = 'rgba(10,14,24,0.72)'; ctx.fillRect(0, 0, W, H);
    const mw = Math.min(W - 90, (H - 130) * 4 / 3), mh = mw * 0.75;
    label(ctx, 'AURELIA VALE — WORLD MAP', W / 2, 44, 27, '#ffe9b0', 'center');
    drawMinimap(ctx, (W - mw) / 2, 62, mw, mh, true);
    label(ctx, 'Gold route = current quest · red = buggy · blue = townsfolk · M to close', W / 2, 62 + mh + 36, 16, '#fdf6e3', 'center');
  }
  if (screen === 'win') drawWin();
  if (paused) {
    ctx.fillStyle = 'rgba(10,14,24,0.6)'; ctx.fillRect(0, 0, W, H);
    label(ctx, 'PAUSED', W / 2, H / 2, 44, '#ffe9b0', 'center');
    label(ctx, 'P to resume', W / 2, H / 2 + 36, 18, '#fdf6e3', 'center');
  }
}

function drawHUD() {
  // quest tracker
  const q = QUESTS[g.quest];
  panel(ctx, 16, 16, 392, 104);
  label(ctx, `✦ ${q.title}`, 32, 46, 20, '#ffd93b');
  label(ctx, q.objective, 32, 72, 15.5, '#fdf6e3', 'left', false);
  const dist = g.route ? Math.round(Math.hypot(g.route.x - g.player.x, g.route.y - g.player.y) / 10) : 0;
  label(ctx, g.route ? `Route: ${g.route.label} · ${dist} m` : '', 32, 96, 14.5, '#9fe8c0', 'left', false);
  label(ctx, `${districtAt(g.player.x, g.player.y)} · ${clockLabel()} · ${g.weather === 'rain' ? 'rain' : 'clear sky'} · discovered ${g.discovered.length}/6`,
    16, 142, 14.5, '#ffe9b0');
  // minimap
  drawMinimap(ctx, W - 252, 16, 236, 177);
  // inventory bar
  const inv = g.inventory;
  panel(ctx, 16, H - 76, 470, 60);
  const items = [
    ['●', '#f7d154', `${g.coins} coins`],
    ['▣', inv.parcel ? '#e8b06a' : '#5a6472', inv.parcel ? 'Parcel' : 'Parcel —'],
    ['⚿', inv.key ? '#ffd93b' : '#5a6472', inv.key ? 'Brass Key' : 'Key —'],
    ['✦', inv.lantern ? '#ffe27a' : '#5a6472', inv.lantern ? 'Sun Lantern' : 'Lantern —'],
    ['◆', inv.crystals ? '#8ce6ff' : '#5a6472', `Crystals ${inv.crystals}/3`],
    ['●', '#e74c3c', `Apples ${inv.apples} (Q)`],
  ];
  items.forEach(([icon, col, txt], i) => {
    const x = 30 + i * 78;
    label(ctx, icon, x + 12, H - 44, 21, col, 'center');
    label(ctx, txt, x + 12, H - 24, 11.5, '#fdf6e3', 'center', false);
  });
  // stamina
  ctx.fillStyle = 'rgba(24,30,42,0.82)'; ctx.beginPath(); ctx.roundRect(16, H - 96, 190, 13, 6); ctx.fill();
  ctx.fillStyle = g.player.stamina > 25 ? '#57c46a' : '#e74c3c';
  ctx.beginPath(); ctx.roundRect(18, H - 94, 186 * g.player.stamina / 100, 9, 4); ctx.fill();
  label(ctx, g.driving ? 'DRIVING' : 'stamina', 214, H - 85, 12.5, '#fdf6e3', 'left', false);
  // controls hint
  panel(ctx, W - 372, H - 52, 356, 36, 0.66);
  label(ctx, 'WASD move · E talk/use · F buggy · M map · click = walk', W - 194, H - 29, 13, '#e8e2d0', 'center', false);
  // interact prompt
  const prompt = interactPrompt();
  if (prompt && !g.dialogue) {
    const wdt = ctx.measureText(prompt).width + 90;
    panel(ctx, W / 2 - wdt / 2, H - 128, wdt, 38, 0.88);
    label(ctx, prompt, W / 2, H - 103, 17, '#ffd93b', 'center');
  }
  if (g.toast) {
    ctx.font = 'bold 19px Georgia, serif';
    const wdt = ctx.measureText(g.toast.text).width + 44;
    panel(ctx, W / 2 - wdt / 2, 128, wdt, 42, 0.9);
    label(ctx, g.toast.text, W / 2, 156, 19, '#ffe27a', 'center');
  }
  if (g.dialogue) {
    panel(ctx, W / 2 - 360, H - 196, 720, 104, 0.92);
    label(ctx, g.dialogue.name, W / 2 - 336, H - 162, 18, '#ffd93b');
    wrapText(g.dialogue.text, W / 2 - 336, H - 134, 672, 17, 23);
  }
}
function wrapText(text, x, y, maxW, size, lh) {
  ctx.font = `${size}px Georgia, serif`; ctx.textAlign = 'left'; ctx.fillStyle = '#fdf6e3';
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  ctx.fillText(line, x, yy);
}
function interactPrompt() {
  if (g.driving) return 'F — hop out of the buggy';
  const near = (x, y, d) => Math.hypot(g.player.x - x, g.player.y - y) < d;
  if (near(g.buggy.x, g.buggy.y, 85)) return g.buggy.unlocked ? 'F — drive the buggy' : 'F — buggy (locked)';
  if (near(g.chest.x, g.chest.y, 75) && !g.chest.opened) return g.inventory.key ? 'E — unlock the shrine chest' : 'E — locked chest';
  for (const c of g.crystals) if (!c.got && near(c.x, c.y, 70)) return 'E — take the Sky Crystal';
  if (near(g.beacon.x, g.beacon.y, 95) && !g.beacon.lit) return 'E — light the Sunspire Beacon';
  const n = g.npcs.find(n => near(n.x, n.y, 78));
  if (n) return `E — talk to ${n.name}`;
  return null;
}

function drawTitle() {
  ctx.fillStyle = 'rgba(10,16,30,0.44)'; ctx.fillRect(0, 0, W, H);
  label(ctx, 'AURELIA VALE', W / 2, 128, 74, '#ffe9b0', 'center');
  label(ctx, 'an open-world adventure · five districts · one dark beacon', W / 2, 166, 21, '#fdf6e3', 'center', false);
  panel(ctx, W / 2 - 330, 196, 660, 252, 0.88);
  const lines = [
    'Explore Harbor, Old Town, Market Row, Pinewood,',
    'the Sunspire Highlands and the Ember Dunes.',
    'Run Mira\u2019s parcel, earn the Brass Key and the buggy,',
    'wake the Sun Lantern, gather 3 Sky Crystals,',
    'and light the Sunspire Beacon again.',
    '',
    'WASD / arrows — move        Shift — sprint',
    'E — talk & use        F — drive buggy        Q — eat apple',
    'M — world map        Mouse click — walk there',
  ];
  lines.forEach((s, i) => label(ctx, s, W / 2, 234 + i * 25, 17.5, i < 5 ? '#fdf6e3' : '#9fe8c0', 'center', false));
  drawButton(W / 2 - 150, 478, 300, 58, saved ? '▶  CONTINUE  (Enter)' : '▶  START EXPLORING  (Enter)');
  if (saved) drawButton(W / 2 - 150, 548, 300, 44, 'New game (N)');
  drawMinimap(ctx, W - 252, 16, 236, 177);
}
function drawButton(x, y, w, h, text) {
  ctx.fillStyle = '#2e7d6b'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 2.4; ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 7, 19, '#ffffff', 'center');
}
function drawWin() {
  ctx.fillStyle = 'rgba(10,16,30,0.42)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 320, H / 2 - 170, 640, 320, 0.92);
  label(ctx, '✦ THE BEACON BURNS AGAIN ✦', W / 2, H / 2 - 112, 34, '#ffd93b', 'center');
  const mins = Math.floor(g.time / 60), secs = Math.floor(g.time % 60);
  const rows = [
    `Quest chain complete — parcel → key → lantern → crystals → beacon`,
    `Coins gathered: ${g.coins}      Districts discovered: ${g.discovered.length}/6`,
    `Townsfolk befriended: ${g.npcs.filter(n => n.affinity > 0).length}/8      Time: ${mins}m ${secs}s`,
    '', 'Ships will find Aurelia Vale again, thanks to you.',
  ];
  rows.forEach((s, i) => label(ctx, s, W / 2, H / 2 - 62 + i * 30, 17.5, '#fdf6e3', 'center', false));
  drawButton(W / 2 - 170, H / 2 + 84, 340, 52, 'Keep exploring (Enter)');
}

// ---------- input ----------
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (screen === 'title') {
    if (k === 'enter') start(saved ? deserialize(saved) : createGame(1));
    if (k === 'n') start(createGame(1));
    return;
  }
  if (screen === 'win' && k === 'enter') { screen = 'play'; return; }
  if (k === 'e') doInteract('use');
  if (k === 'f') doInteract('vehicle');
  if (k === 'q') eatApple(g);
  if (k === 'm') showMap = !showMap;
  if (k === 'p') paused = !paused;
  if (k === 'h') { g.dialogue = { name: 'Help', text: 'Follow the gold route marker. E talks and uses, F drives the buggy, M opens the world map, Q eats an apple, Shift sprints. Progress saves automatically.', until: g.time + 7 }; }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', e => {
  const mx = e.clientX, my = e.clientY;
  if (screen === 'title') {
    if (mx > W / 2 - 150 && mx < W / 2 + 150 && my > 478 && my < 536) start(saved ? deserialize(saved) : createGame(1));
    else if (saved && mx > W / 2 - 150 && mx < W / 2 + 150 && my > 548 && my < 592) start(createGame(1));
    return;
  }
  if (screen === 'win') { screen = 'play'; return; }
  // click minimap -> waypoint; click world -> walk there
  if (mx > W - 252 && mx < W - 16 && my > 16 && my < 193) {
    waypoint = { x: (mx - (W - 252)) / 236 * WORLD.w, y: (my - 16) / 177 * WORLD.h };
    clickTarget = waypoint; return;
  }
  const camX = Math.max(0, Math.min(WORLD.w - W, g.player.x - W / 2));
  const camY = Math.max(0, Math.min(WORLD.h - H, g.player.y - H / 2));
  clickTarget = { x: mx + camX, y: my + camY }; waypoint = null;
});
function start(game) {
  g = game; screen = 'play'; clickTarget = null;
  status.textContent = 'Exploring Aurelia Vale. ' + QUESTS[g.quest].objective;
  beep(660, 0.15); setTimeout(() => beep(880, 0.18), 130);
  save();
}
function doInteract(kind) {
  const before = g.quest;
  interact(g, kind);
  if (g.quest !== before) { beep(784, 0.16); setTimeout(() => beep(1047, 0.22), 140); save(); }
  else beep(520, 0.08);
  if (g.won && screen === 'play') {
    screen = 'win'; g.dialogue = null;
    for (let i = 0; i < 90; i++) particles.push({
      x: g.beacon.x + (hash(i, 81) - 0.5) * 500, y: g.beacon.y - 160 - hash(82, i) * 220,
      vx: (hash(i, 83) - 0.5) * 130, vy: 30 + hash(84, i) * 90, life: 1.6, r: 3.4,
      col: ['#ffd93b', '#ff8fb5', '#8ce6ff', '#9fe8c0'][i % 4] });
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.3, 'triangle', 0.07), i * 170));
  }
  if (g.dialogue) status.textContent = `${g.dialogue.name}: ${g.dialogue.text}`;
}
function save() { try { localStorage.setItem('aurelia-vale-save', serialize(g)); } catch { /* private mode */ } }

let last = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  acc += Math.min(0.1, (now - last) / 1000); last = now;
  const dt = 1 / 60;
  while (acc >= dt) {
    acc -= dt;
    if (screen !== 'title' && !paused) {
      let dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
      let dy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
      if (!dx && !dy && clickTarget) {
        const ddx = clickTarget.x - g.player.x, ddy = clickTarget.y - g.player.y;
        if (Math.hypot(ddx, ddy) < 16) clickTarget = null;
        else { dx = ddx; dy = ddy; }
      } else if (dx || dy) clickTarget = null;
      stepGame(g, { dx, dy, sprint: keys.has('shift') }, dt);
      for (const ev of g.events.splice(0)) {
        if (ev.type === 'coin') { beep(1180, 0.09); burst(ev.x, ev.y, '#ffd93b'); }
        if (ev.type === 'apple') { beep(740, 0.09); burst(ev.x, ev.y, '#ff8f8f'); }
        if (ev.type === 'crystal') beep(1568, 0.25, 'triangle', 0.07);
        if (ev.type === 'toast') status.textContent = ev.text;
      }
      saveT += dt; if (saveT > 6) { saveT = 0; save(); }
    } else if (screen === 'title') {
      // gentle ambient world behind the title
      g.player.x = 620 + Math.sin(now / 9000) * 130;
      g.player.y = 1900 + Math.cos(now / 11000) * 60;
      stepGame(g, {}, dt);
    }
    for (const p of particles) { p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; p.vy = (p.vy || 0) + 60 * dt; p.life -= dt * 0.55; }
    particles = particles.filter(p => p.life > 0);
  }
  render();
}
function burst(x, y, col) {
  for (let i = 0; i < 9; i++) particles.push({
    x, y: y - 8, vx: (hash(i, x) - 0.5) * 150, vy: -40 - hash(y, i) * 90, life: 0.8, r: 2.8, col });
}
requestAnimationFrame(frame);
