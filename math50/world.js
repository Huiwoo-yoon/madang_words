'use strict';
// world.js — 만들기 땅: 10000 × 10000 × 100 블록 세상 (WebGL2로 직접 그려요, 외부 라이브러리 없음)
const WORLD = 10000, H = 100, CS = 16, SEA = 40, AREA = CS * CS;
const KEY = 'math50.v1', WKEY = 'math50.world.v1';
const $ = id => document.getElementById(id);
const ri = n => Math.floor(Math.random() * (n + 1));   // 0 ~ n

// ===================== 저장 (가방은 수학 게임과 같이 써요) =====================
function loadS() {
  const s = JSON.parse(localStorage.getItem(KEY) || '{}');
  s.blocks = s.blocks || {}; s.ench = s.ench || {}; s.fuel = s.fuel || 0;
  if (!Array.isArray(s.hotbar) || s.hotbar.length !== 9) s.hotbar = Array(9).fill(null);
  return s;
}
let S = loadS();
let W = M50.guest ? { seed: M50.guest.seed, edits: {}, crops: {}, mobs: [], player: null, spawn: null, chests: {}, rules: { mode: 'survival', difficulty: 'easy' } } :
  JSON.parse(localStorage.getItem(WKEY) || 'null') ||
  { seed: 1 + Math.floor(Math.random() * 1e6), edits: {}, crops: {}, mobs: [], player: null, spawn: null };
let dirtyS = false, dirtyW = false;
const lights = new Set();   // 💡 횃불·랜턴 자리 ('x,y,z')
function saveNow() {
  if (M50.locked) return;   // 다른 세상으로 바꾸는 중: 옛 세상으로 덮어쓰지 않아요
  W.player = { x: P.x, y: P.y, z: P.z, yaw: P.yaw, pitch: P.pitch, hp: P.hp, food: P.food, sat: P.sat, exh: P.exh, air: P.air, fly: P.fly };
  W.mobs = mobs.filter(m => !MOB[m.type].hostile && (m.pet || dist2(m, P) < 80 * 80)).map(({ type, x, y, z, yaw, hp, pet }) => ({ type, x, y, z, yaw, hp, pet }));
  localStorage.setItem(KEY, JSON.stringify(S));
  if (!M50.guest) try { localStorage.setItem(WKEY, JSON.stringify(W)); } catch (e) { toast('⚠️ 저장 공간이 가득 찼어요'); }
  dirtyS = dirtyW = false;
}
addEventListener('storage', e => {   // 수학 게임 탭에서 보상을 받으면 가방을 다시 읽어요
  if (e.key === KEY && e.newValue) { const sel = S.hotbar; S = loadS(); S.hotbar = sel; renderHotbar(); }
});
const count = id => S.blocks[id] || 0;
const nameOf = id => ITEM[id] ? ITEM[id].name : id;
function give(id, n = 1) {
  if (!ITEM[id] || n <= 0) return;
  S.blocks[id] = count(id) + n; dirtyS = true;
  if (!S.hotbar.includes(id)) { const e = S.hotbar.indexOf(null); if (e >= 0) S.hotbar[e] = id; }
  toast(`+${n} ${nameOf(id)}`); renderHotbar();
}
function take(id, n = 1) {
  if (count(id) < n) return false;
  S.blocks[id] -= n; if (!S.blocks[id]) delete S.blocks[id];
  dirtyS = true; renderHotbar(); return true;
}

// ===================== 소리 =====================
let AC = null;
function tone(f, dur, { type = 'square', vol = .08, delay = 0, slide = 0 } = {}) {
  if (S.muted) return;
  AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + .02);
}
function hiss(dur, freq, vol = .1) {
  if (S.muted) return;
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  const b = AC.createBuffer(1, AC.sampleRate * dur, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(AC.destination); s.start();
}
const SFX = {
  dig: () => hiss(.08, 900, .06), break: () => hiss(.22, 600, .14), place: () => hiss(.1, 1400, .1),
  hit: () => tone(180, .12, { type: 'sawtooth', slide: 90, vol: .08 }), pop: () => tone(900, .08, { vol: .05 }),
  craft: () => { tone(988, .07); tone(1319, .15, { delay: .07 }); }, drink: () => { for (let i = 0; i < 4; i++) tone(300 + i * 120, .08, { type: 'sine', delay: i * .06, vol: .14 }); },
  till: () => hiss(.15, 400, .12),
  hurt: () => { tone(260, .14, { type: 'sawtooth', slide: 150, vol: .09 }); hiss(.08, 700, .15); },
  eat: () => { for (let i = 0; i < 3; i++) setTimeout(() => hiss(.06, 1800, .14), i * 110); tone(300, .1, { type: 'sine', slide: 150, vol: .1, delay: .36 }); },
  death: () => tone(330, .6, { type: 'sawtooth', slide: 80, vol: .09 }),
  bubble: () => tone(900, .05, { type: 'sine', slide: 1400, vol: .05 }),
  groan: () => tone(110, .7, { type: 'sawtooth', slide: 80, vol: .07 }),
};

// ===================== 블록 종류 =====================
const BDEF = [], BID = {};
function reg(key, o) {
  const d = Object.assign({ key, solid: true, opaque: true, vis: true, hard: 1, tool: null, need: 0 }, o);
  d.id = BDEF.length; BID[key] = d.id; BDEF.push(d); return d;
}
// [단단함, 알맞은 도구, 필요한 곡괭이 등급(1 나무·금, 2 돌, 3 철, 4 다이아)]
const HARD = {
  grass: [.6, 'shovel'], dirt: [.5, 'shovel'], sand: [.5, 'shovel'], gravel: [.6, 'shovel'], clay: [.6, 'shovel'], snow: [.2, 'shovel'],
  stone: [1.5, 'pick', 1], cobble: [2, 'pick', 1], sandstone: [.8, 'pick', 1], stonebrick: [1.5, 'pick', 1], bricks: [2, 'pick', 1],
  coal: [3, 'pick', 1], iron: [3, 'pick', 2], copper: [3, 'pick', 2], chest: [2.5, 'axe'], lapis: [3, 'pick', 2], gold: [3, 'pick', 3], redstone: [3, 'pick', 3], diamond: [3, 'pick', 3], emerald: [3, 'pick', 3],
  obsidian: [50, 'pick', 4], iron_block: [5, 'pick', 2], gold_block: [3, 'pick', 3], diamond_block: [5, 'pick', 3], emerald_block: [5, 'pick', 3],
  lapis_block: [3, 'pick', 2], coal_block: [5, 'pick', 1], ice: [.5, 'pick'],
  wood: [2, 'axe'], birch_log: [2, 'axe'], spruce_log: [2, 'axe'], planks: [2, 'axe'], bookshelf: [1.5, 'axe'], pumpkin: [1, 'axe'], melon: [1, 'axe'],
  crafting: [2.5, 'axe'], composter: [.6, 'axe'], loom: [2.5, 'axe'],
  leaf: [.2, 'hoe'], birch_leaf: [.2, 'hoe'], spruce_leaf: [.2, 'hoe'], hay: [.5, 'hoe'],
  glass: [.3, null], cactus: [.4, null],
  torch: [0, null], lantern: [1.5, 'pick'], jack_o_lantern: [1, 'axe'], ladder: [.4, 'axe'], bed: [.2, null], tnt: [0, null],
  smooth_stone: [2, 'pick', 1], cut_sandstone: [.8, 'pick', 1], bone_block: [2, 'pick', 1],
  furnace: [3.5, 'pick', 1], smoker: [3.5, 'pick', 1], blast: [3.5, 'pick', 1], anvil: [5, 'pick', 1], brewing: [.5, 'pick', 1], enchant: [5, 'pick', 1],
};
const CROPS = { wheat: 'wheat_seeds', carrot: 'carrot', potato: 'potato', beet: 'beet_seeds' };
const CROP_COL = { wheat: '#d8b83a', carrot: '#f08a1c', potato: '#d8b070', beet: '#a82848' };
function cropPat(kind, s) {
  const h = [2, 4, 6, 8][s], rows = [];
  for (let y = 0; y < 8; y++) {
    let r = '';
    for (let x = 0; x < 8; x++) {
      const stalk = kind === 'wheat' ? x % 2 === 1 : (x === 1 || x === 3 || x === 4 || x === 6);
      r += y >= 8 - h && stalk ? (s === 3 && kind === 'wheat' && y < 8 - h + 3 ? 'Y' : 'G') : '.';
    }
    rows.push(r);
  }
  if (s === 3 && kind !== 'wheat') { rows[6] = '.YY..YY.'; rows[7] = '.YY..YY.'; }
  return rows;
}
reg('air', { solid: false, opaque: false, vis: false, hard: -1 });
reg('bedrock', { hard: -1, it: { id: '_bedrock', base: ['#2b2b2b', '#3d3d3d', '#555555', '#1c1c1c'] } });
reg('water', { solid: false, opaque: false, liquid: true, hard: -1, it: { id: '_water', base: ['#2f5fd0', '#3466d8', '#2a56c0', '#3a70e0'] } });
reg('farmland', { hard: .6, tool: 'shovel', it: { id: '_farmland', base: DIRT_C, tex: 'farmland' } });
reg('tallgrass', { solid: false, opaque: false, cross: true, hard: 0,
  it: { id: '_tallgrass', pat: ['........', '..A.....', '..A..A..', '.aA..A..', '.A.aA.A.', '.A.A.aA.', 'aA.A.A.a', 'A.AA.A.A'], pal: { A: '#5fa83a', a: '#4a8a2c' } } });
for (const k in CROPS) for (let s = 0; s < 4; s++)
  reg(`${k}_${s}`, { solid: false, opaque: false, cross: true, hard: 0, crop: k, stage: s,
    it: { id: `_${k}${s}`, pat: cropPat(k, s), pal: { G: '#4a9a2a', Y: CROP_COL[k] } } });
for (const it of ITEMS) {
  if (it.cat !== 'block' && it.cat !== 'job' && it.place !== 'cross') continue;
  const h = HARD[it.id] || [it.place === 'cross' ? 0 : 1, null], cross = it.place === 'cross';
  reg(it.id, { it, item: true, hard: h[0], tool: h[1], need: h[2] || 0, cross, solid: !cross, opaque: !cross && it.tex !== 'glass', job: it.cat === 'job', light: !!it.light });
}
Object.assign(BDEF[BID.ladder], { solid: false, opaque: false, climb: true });   // 사다리: 지나갈 수 있고, 붙어 있으면 오르내려요
BDEF[BID.bed].opaque = false;

// ===================== 그림 모음 (아틀라스) =====================
const atlas = document.createElement('canvas'); atlas.width = atlas.height = 512;
const actx = atlas.getContext('2d');
let nTile = 0;
const UV = [];
function addTile(cv) {
  const i = nTile++, tx = i % 32, ty = Math.floor(i / 32);
  actx.drawImage(cv, tx * 16, ty * 16);
  const e = .02 / 512; UV[i] = [tx / 32 + e, ty / 32 + e, (tx + 1) / 32 - e, (ty + 1) / 32 - e];
  return i;
}
for (const d of BDEF) if (d.vis) {
  const top = addTile(paintFace(d.it, 'top')), side = addTile(paintFace(d.it, 'side')), bottom = addTile(paintFace(d.it, 'bottom'));
  d.tiles = { top, side, bottom };
}
function solidTile(cols, spots) {
  const it = { id: '_m' + cols[0] + (spots || ''), base: cols }, cv = paintFace(it, 'side');
  if (spots) { const g = cv.getContext('2d'); g.fillStyle = spots; const r = mkRnd(cols[0]); for (let k = 0; k < 5; k++) g.fillRect(Math.floor(r() * 12), Math.floor(r() * 12), 4, 3); }
  return addTile(cv);
}
const T = {
  black: solidTile(['#111111']), pig: solidTile(['#f0a0a0', '#e89090', '#f5b4b4']), snout: solidTile(['#d87878']),
  cow: solidTile(['#4a3020', '#3e281a', '#56382a'], '#e8e8e8'), horn: solidTile(['#e8e0c8']),
  chicken: solidTile(['#f5f5f5', '#ececec', '#ffffff']), beak: solidTile(['#f0a020']), wattle: solidTile(['#d42a2a']),
  wool: solidTile(['#eeeeee', '#e2e2e2', '#f6f6f6']), skin: solidTile(['#d8c0a8', '#ccb49c']),
  rabbit: solidTile(['#9a7a5a', '#8a6a4a', '#a8886a']), white: solidTile(['#ffffff']),
  // 몬스터
  zskin: solidTile(['#5a9a4a', '#4e8a40', '#64a854']), zshirt: solidTile(['#2f8a9a', '#287a8a', '#3696a6']), zpants: solidTile(['#3a3a8a', '#32327a', '#42429a']),
  bone: solidTile(['#d8d8d0', '#c8c8c0', '#e4e4dc']), creeper: solidTile(['#5ec44a', '#4aa83a', '#7ad860', '#3e9a30']), spider: solidTile(['#2e2622', '#3a302a', '#241e1a']),
  redeye: solidTile(['#e02020']), arrow: solidTile(['#8a6a3a']),
  // 같이 하는 사람 (셔츠 색이 4가지)
  pskin: solidTile(['#e8b48a', '#dca880']), phair: solidTile(['#4a3020', '#3e2818']), ppants: solidTile(['#3a4a8a', '#33427a']),
  pshirt0: solidTile(['#e04040', '#c83636']), pshirt1: solidTile(['#3a8ae0', '#3278c8']), pshirt2: solidTile(['#f0c020', '#d8ac18']), pshirt3: solidTile(['#9a4ae0', '#8640c8']),
};

// ===================== 땅 만들기 (노이즈) =====================
const SEED = W.seed;
function hashN(a, b, c, s) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1103515245) ^ Math.imul(s | 0, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
const hash2 = (x, z, s) => hashN(x, z, 0, s), hash3 = (x, y, z, s) => hashN(x, z, y, s);
const sm = t => t * t * (3 - 2 * t);
function vnoise2(x, z, s) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = sm(x - xi), zf = sm(z - zi);
  const a = hash2(xi, zi, s), b = hash2(xi + 1, zi, s), c = hash2(xi, zi + 1, s), d = hash2(xi + 1, zi + 1, s);
  return a + (b - a) * xf + (c - a) * zf + (a - b - c + d) * xf * zf;
}
function fbm2(x, z, s, oct) {
  let v = 0, amp = .5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { v += amp * vnoise2(x * f, z * f, s + i * 101); norm += amp; amp *= .5; f *= 2; }
  return v / norm;
}
function vnoise3(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash3(xi + dx, yi + dy, zi + dz, s);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf),
    l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf), zf);
}
const BIOME_KO = { plains: '초원', forest: '숲', desert: '사막', snowy: '눈 덮인 땅', mountain: '산', beach: '바닷가', ocean: '바다', frozen: '얼어붙은 바다' };
function terrain(x, z) {
  const c = fbm2(x * .0025, z * .0025, SEED, 4);
  const hill = (fbm2(x * .012, z * .012, SEED + 7, 3) - .5) * 16;
  const mt = Math.max(0, fbm2(x * .005, z * .005, SEED + 13, 4) - .56) * 160;
  const h = Math.max(4, Math.min(95, Math.floor(20 + c * 44 + hill + mt)));
  const t = fbm2(x * .002 + 333, z * .002 - 777, SEED + 21, 3), m = fbm2(x * .002 - 555, z * .002 + 999, SEED + 31, 3);
  let biome;
  if (h < SEA) biome = t < .4 ? 'frozen' : 'ocean';
  else if (h >= 70) biome = 'mountain';
  else if (t < .4) biome = 'snowy';
  else if (t > .6 && m < .5) biome = 'desert';
  else if (h <= SEA + 1) biome = 'beach';
  else if (m > .55) biome = 'forest';
  else biome = 'plains';
  return { h, biome };
}
// 나무 모양: [dx, dy, dz, 블록, 줄기인지]
function treeShape(kind, r) {
  const out = [];
  if (kind === 'spruce') {
    const th = 6 + Math.floor(r() * 4);
    for (let y = 0; y < th; y++) out.push([0, y, 0, 'spruce_log', 1]);
    for (let y = 2; y < th; y++) {   // 위로 갈수록 좁아지는 고깔 모양
      const rad = Math.min((th - y) % 2 ? 2 : 1, Math.ceil((th - y) / 2));
      for (let dx = -rad; dx <= rad; dx++) for (let dz = -rad; dz <= rad; dz++)
        if ((dx || dz) && Math.abs(dx) + Math.abs(dz) <= rad + (rad > 1 ? 1 : 0)) out.push([dx, y, dz, 'spruce_leaf', 0]);
    }
    out.push([0, th, 0, 'spruce_leaf', 0], [0, th + 1, 0, 'spruce_leaf', 0]);
    return out;
  }
  const log = kind === 'birch' ? 'birch_log' : 'wood', leaf = kind === 'birch' ? 'birch_leaf' : 'leaf';
  const th = (kind === 'birch' ? 5 : 4) + Math.floor(r() * 3);
  for (let y = 0; y < th; y++) out.push([0, y, 0, log, 1]);
  for (let y = th - 2; y <= th + 1; y++) {
    const rad = y >= th ? 1 : 2;
    for (let dx = -rad; dx <= rad; dx++) for (let dz = -rad; dz <= rad; dz++) {
      if (!dx && !dz && y < th) continue;
      if (Math.abs(dx) === rad && Math.abs(dz) === rad && (y === th + 1 || r() < .5)) continue;
      out.push([dx, y, dz, leaf, 0]);
    }
  }
  return out;
}
function genChunk(cx, cz) {
  const d = new Uint8Array(AREA * H), x0 = cx * CS, z0 = cz * CS;
  const I = (lx, y, lz) => lx + lz * CS + y * AREA;
  const B = BID, cols = [];
  for (let lz = 0; lz < CS; lz++) for (let lx = 0; lx < CS; lx++) {
    const x = x0 + lx, z = z0 + lz;
    if (x < 0 || z < 0 || x >= WORLD || z >= WORLD) { cols.push(null); continue; }
    const t = terrain(x, z), h = t.h, b = t.biome; cols.push(t);
    for (let y = 0; y <= Math.max(h, SEA); y++) {
      let id;
      if (y === 0 || (y <= 2 && hash3(x, y, z, SEED) < .5)) id = B.bedrock;
      else if (y <= h) {
        const dep = h - y, r = hash2(x, z, SEED + 3);
        if (dep === 0) id = b === 'desert' || b === 'beach' ? B.sand
          : b === 'ocean' || b === 'frozen' ? (r < .15 ? B.gravel : r < .25 ? B.clay : B.sand)
          : b === 'snowy' ? B.snow
          : b === 'mountain' ? (h > 80 ? B.snow : h < 74 && r < .5 ? B.grass : B.stone)
          : B.grass;
        else if (dep <= 3) id = b === 'desert' ? (dep <= 2 ? B.sand : B.sandstone)
          : b === 'beach' || b === 'ocean' || b === 'frozen' ? B.sand : b === 'mountain' ? B.stone : B.dirt;
        else id = B.stone;
      } else id = b === 'frozen' && y === SEA ? B.ice : B.water;
      d[I(lx, y, lz)] = id;
    }
    // 광물 (작은 덩어리로 모여 있어요)
    for (let y = 1; y < h - 3; y++) {
      const i = I(lx, y, lz); if (d[i] !== B.stone) continue;
      const r = hash3(x >> 1, y >> 1, z >> 1, SEED + 5);
      if (hash3(x, y, z, SEED + 6) > .6) continue;
      // 광물 (예전보다 5배쯤 많이)
      let ore = 0;
      if (r < .06 && y < 70) ore = B.coal;
      else if (r < .095 && y < 55) ore = B.iron;
      else if (r < .125 && y < 60) ore = B.copper;
      else if (r < .1375 && y < 30) ore = B.gold;
      else if (r < .155 && y < 28) ore = B.lapis;
      else if (r < .18 && y < 16) ore = B.redstone;
      else if (r < .1875 && y < 14) ore = B.diamond;
      else if (r < .1895 && y < 10) ore = B.obsidian;
      else if (r < .1995 && b === 'mountain') ore = B.emerald;
      else if (r > .985) ore = B.gravel;
      else if (r > .975 && y > 20) ore = B.dirt;
      if (ore) d[i] = ore;
    }
    // 동굴 (구불구불한 터널)
    const capTop = h <= SEA + 2 ? h - 5 : h;
    for (let y = 3; y <= capTop; y++) {
      const i = I(lx, y, lz); if (d[i] === B.bedrock || d[i] === B.water) continue;
      const n1 = vnoise3(x * .045, y * .07, z * .045, SEED + 41), n2 = vnoise3(x * .045, y * .07, z * .045, SEED + 59);
      if (Math.abs(n1 - .5) < .035 && Math.abs(n2 - .5) < .06) d[i] = 0;
    }
  }
  // 풀, 꽃, 선인장, 사탕수수, 호박, 수박
  for (let lz = 0; lz < CS; lz++) for (let lx = 0; lx < CS; lx++) {
    const t = cols[lx + lz * CS]; if (!t || t.h + 1 >= H) continue;
    const x = x0 + lx, z = z0 + lz, h = t.h, top = d[I(lx, h, lz)], up = I(lx, h + 1, lz);
    if (d[up] !== 0) continue;
    const r = hash2(x, z, SEED + 11), r2 = hash2(x, z, SEED + 12);
    if (top === B.grass) {
      if (t.biome === 'plains') {
        if (r < .12) d[up] = B.tallgrass; else if (r < .145) d[up] = r2 < .5 ? B.dandelion : B.poppy; else if (r < .1465) d[up] = B.pumpkin;
      } else if (t.biome === 'forest') {
        if (r < .08) d[up] = B.tallgrass; else if (r < .09) d[up] = B.mushroom; else if (r < .0915) d[up] = B.melon; else if (r < .1) d[up] = B.poppy;
      } else if (r < .05) d[up] = B.tallgrass;
    } else if (top === B.sand && t.biome === 'desert' && r < .006) {
      const ch = 1 + Math.floor(r2 * 3); for (let k = 0; k < ch && h + 1 + k < H; k++) d[I(lx, h + 1 + k, lz)] = B.cactus;
    } else if ((top === B.sand || top === B.grass) && h <= SEA + 1 && r < .08) {
      const nearWater = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => terrain(x + a, z + c).h < SEA);
      if (nearWater) { const ch = 1 + Math.floor(r2 * 3); for (let k = 0; k < ch; k++) d[I(lx, h + 1 + k, lz)] = B.sugarcane; }
    }
  }
  // 나무 (옆 칸 나무의 잎이 넘어올 수 있어서 바깥 3칸까지 살펴봐요)
  for (let z = z0 - 3; z < z0 + CS + 3; z++) for (let x = x0 - 3; x < x0 + CS + 3; x++) {
    if (x < 0 || z < 0 || x >= WORLD || z >= WORLD) continue;
    const inC = x >= x0 && x < x0 + CS && z >= z0 && z < z0 + CS;
    const t = inC ? cols[(x - x0) + (z - z0) * CS] : terrain(x, z);
    if (t.h <= SEA || t.h + 12 >= H) continue;
    const p = { forest: .035, plains: .004, snowy: .012, mountain: t.h < 74 ? .004 : 0 }[t.biome] || 0;
    if (!p || hash2(x, z, SEED + 99) >= p) continue;
    const r = mkRnd('t' + x + ',' + z + SEED);
    const kind = t.biome === 'snowy' || t.biome === 'mountain' ? 'spruce' : t.biome === 'forest' && r() < .35 ? 'birch' : 'oak';
    for (const [dx, dy, dz, key, isLog] of treeShape(kind, r)) {
      const lx = x - x0 + dx, lz = z - z0 + dz, y = t.h + 1 + dy;
      if (lx < 0 || lx >= CS || lz < 0 || lz >= CS || y >= H) continue;
      const i = I(lx, y, lz), cur = BDEF[d[i]];
      if (d[i] === 0 || cur.cross || (isLog && (cur.key === 'leaf' || cur.key === 'birch_leaf' || cur.key === 'spruce_leaf'))) d[i] = B[key];
    }
  }
  // 📦 보물 상자: 땅 위(청크 30개에 하나쯤)와 동굴 속(청크 18개에 하나쯤)
  if (hash2(cx, cz, SEED + 777) < 1 / 30) {
    const lx = Math.floor(hash2(cx, cz, SEED + 778) * 14) + 1, lz = Math.floor(hash2(cx, cz, SEED + 779) * 14) + 1, t = cols[lx + lz * CS];
    if (t && t.h > SEA && t.h + 2 < H && d[I(lx, t.h + 1, lz)] === 0 && [B.grass, B.sand, B.snow].includes(d[I(lx, t.h, lz)])) d[I(lx, t.h + 1, lz)] = B.chest;
  }
  if (hash2(cx, cz, SEED + 780) < 1 / 18) {
    const lx = Math.floor(hash2(cx, cz, SEED + 781) * 14) + 1, lz = Math.floor(hash2(cx, cz, SEED + 782) * 14) + 1, t = cols[lx + lz * CS];
    if (t) for (let y = 5; y < t.h - 5; y++) if (d[I(lx, y, lz)] === 0 && d[I(lx, y + 1, lz)] === 0 && BDEF[d[I(lx, y - 1, lz)]].solid) { d[I(lx, y, lz)] = B.chest; break; }
  }
  const e = W.edits[cx + ',' + cz];
  if (e) for (const k in e) d[+k] = e[k];
  return d;
}

// ===================== 청크 =====================
const chunks = new Map();
const ck = (cx, cz) => cx + ',' + cz;
const inWorld = (x, z) => x >= 0 && z >= 0 && x < WORLD && z < WORLD;
function computeTop(c, lx, lz) {
  for (let y = H - 1; y >= 0; y--) if (BDEF[c.d[lx + lz * CS + y * AREA]].opaque) return y;
  return 0;
}
function getChunk(cx, cz) {
  if (cx < 0 || cz < 0 || cx * CS >= WORLD || cz * CS >= WORLD) return null;
  let c = chunks.get(ck(cx, cz));
  if (!c) {
    c = { cx, cz, d: genChunk(cx, cz), top: new Uint8Array(AREA), mesh: null, water: null, dirty: true };
    for (let lz = 0; lz < CS; lz++) for (let lx = 0; lx < CS; lx++) c.top[lx + lz * CS] = computeTop(c, lx, lz);
    chunks.set(ck(cx, cz), c);
  }
  return c;
}
function getBlock(x, y, z) {
  if (y < 0) return BID.bedrock;
  if (y >= H || !inWorld(x, z)) return 0;
  return getChunk(x >> 4, z >> 4).d[(x & 15) + (z & 15) * CS + y * AREA];
}
function topAt(x, z) { return inWorld(x, z) ? getChunk(x >> 4, z >> 4).top[(x & 15) + (z & 15) * CS] : 0; }
function setBlock(x, y, z, id) {
  if (y < 0 || y >= H || !inWorld(x, z)) return;
  const c = getChunk(x >> 4, z >> 4), lx = x & 15, lz = z & 15, i = lx + lz * CS + y * AREA;
  c.d[i] = id;
  (W.edits[ck(c.cx, c.cz)] = W.edits[ck(c.cx, c.cz)] || {})[i] = id; dirtyW = true;
  if (window.Net && Net.room && !Net.applying) Net.blockChanged(x, y, z, id);   // 같이 하는 사람들에게 알려요
  { if (BDEF[id].light) lights.add(`${x},${y},${z}`); else lights.delete(`${x},${y},${z}`); }
  c.top[lx + lz * CS] = computeTop(c, lx, lz);
  const near = [c];
  if (lx === 0) near.push(chunks.get(ck(c.cx - 1, c.cz))); if (lx === 15) near.push(chunks.get(ck(c.cx + 1, c.cz)));
  if (lz === 0) near.push(chunks.get(ck(c.cx, c.cz - 1))); if (lz === 15) near.push(chunks.get(ck(c.cx, c.cz + 1)));
  for (const n of near) if (n) { n.dirty = true; urgent.add(n); }
}
const urgent = new Set();

// ===================== WebGL =====================
const canvas = $('c'), gl = canvas.getContext('webgl2', { antialias: false });
if (!gl) { $('loading').textContent = '이 브라우저는 3D(WebGL2)를 지원하지 않아요 😢'; throw new Error('no webgl2'); }
function shader(type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
const prog = gl.createProgram();
gl.attachShader(prog, shader(gl.VERTEX_SHADER, `#version 300 es
in vec3 aPos; in vec2 aUV; in float aSh;
uniform mat4 uMVP; uniform vec3 uCam;
out vec2 vUV; out float vSh; out float vDist; out vec3 vPos;
void main() { gl_Position = uMVP * vec4(aPos, 1.0); vUV = aUV; vSh = aSh; vDist = length(aPos - uCam); vPos = aPos; }`));
gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;
in vec2 vUV; in float vSh; in float vDist;
uniform sampler2D uTex; uniform vec3 uFog; uniform vec2 uFogR; uniform float uAlpha; uniform float uLight;
uniform vec4 uLights[16]; uniform int uNL; in vec3 vPos;
out vec4 o;
void main() {
  vec4 c = texture(uTex, vUV); if (c.a < 0.5) discard;
  float f = clamp((vDist - uFogR.x) / (uFogR.y - uFogR.x), 0.0, 1.0);
  float lit = uLight;
  for (int i = 0; i < 16; i++) { if (i >= uNL) break; lit = max(lit, clamp(1.0 - distance(vPos, uLights[i].xyz) / 11.0, 0.0, 1.0) * 1.05); }
  o = vec4(mix(c.rgb * vSh * lit, uFog, f), uAlpha);
}`));
gl.linkProgram(prog); gl.useProgram(prog);
const aPos = gl.getAttribLocation(prog, 'aPos'), aUV = gl.getAttribLocation(prog, 'aUV'), aSh = gl.getAttribLocation(prog, 'aSh');
const U = n => gl.getUniformLocation(prog, n);
const uMVP = U('uMVP'), uCam = U('uCam'), uFog = U('uFog'), uFogR = U('uFogR'), uAlpha = U('uAlpha'), uLight = U('uLight'), uLights = U('uLights'), uNL = U('uNL');
const lightBuf = new Float32Array(64);
let caveDark = 1;   // 동굴 속에 있으면 어두워져요 (1 = 밝음)
[aPos, aUV, aSh].forEach(a => gl.enableVertexAttribArray(a));
const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
function upload(old, arr) {
  if (old) gl.deleteBuffer(old.buf);
  if (!arr.length) return null;
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
  return { buf, n: arr.length / 6 };
}
function drawBuf(o, mode = gl.TRIANGLES) {
  gl.bindBuffer(gl.ARRAY_BUFFER, o.buf);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0);
  gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 24, 12);
  gl.vertexAttribPointer(aSh, 1, gl.FLOAT, false, 24, 20);
  gl.drawArrays(mode, 0, o.n);
}
const dyn = { buf: gl.createBuffer(), n: 0 };
function drawDyn(arr, mode) {
  if (!arr.length) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, dyn.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW);
  dyn.n = arr.length / 6; drawBuf(dyn, mode);
}

// ===================== 메시 만들기 =====================
const FACES = [
  { n: [1, 0, 0], c: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], s: .8, f: 'side' },
  { n: [-1, 0, 0], c: [[0, 0, 1], [0, 0, 0], [0, 1, 0], [0, 1, 1]], s: .8, f: 'side' },
  { n: [0, 0, 1], c: [[1, 0, 1], [0, 0, 1], [0, 1, 1], [1, 1, 1]], s: .68, f: 'side' },
  { n: [0, 0, -1], c: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], s: .68, f: 'side' },
  { n: [0, 1, 0], c: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], s: 1, f: 'top' },
  { n: [0, -1, 0], c: [[0, 0, 1], [1, 0, 1], [1, 0, 0], [0, 0, 0]], s: .55, f: 'bottom' },
];
const QI = [0, 1, 2, 0, 2, 3];
function quad(arr, p, t, sh) {
  const [u0, v0, u1, v1] = UV[t], uv = [u0, v1, u1, v1, u1, v0, u0, v0];
  for (const k of QI) arr.push(p[k][0], p[k][1], p[k][2], uv[k * 2], uv[k * 2 + 1], sh);
}
function pushCross(arr, x, y, z, t, sh) {
  quad(arr, [[x + .15, y, z + .15], [x + .85, y, z + .85], [x + .85, y + 1, z + .85], [x + .15, y + 1, z + .15]], t, sh);
  quad(arr, [[x + .85, y, z + .15], [x + .15, y, z + .85], [x + .15, y + 1, z + .85], [x + .85, y + 1, z + .15]], t, sh);
}
function buildMesh(c) {
  const op = [], wa = [], d = c.d, x0 = c.cx * CS, z0 = c.cz * CS;
  for (let y = 0; y < H; y++) for (let lz = 0; lz < CS; lz++) for (let lx = 0; lx < CS; lx++) {
    const id = d[lx + lz * CS + y * AREA]; if (!id) continue;
    const def = BDEF[id], wx = x0 + lx, wz = z0 + lz;
    if (def.cross) { pushCross(op, wx, y, wz, def.tiles.side, y > c.top[lx + lz * CS] ? 1 : .55); continue; }
    let yTop = 1;
    if (def.liquid && !(y + 1 < H && BDEF[d[lx + lz * CS + (y + 1) * AREA]].liquid)) yTop = .875;
    for (const F of FACES) {
      const nx = lx + F.n[0], ny = y + F.n[1], nz = lz + F.n[2];
      if (ny < 0) continue;
      const nid = ny >= H ? 0 : nx >= 0 && nx < CS && nz >= 0 && nz < CS ? d[nx + nz * CS + ny * AREA] : getBlock(wx + F.n[0], ny, wz + F.n[2]);
      const nd = BDEF[nid];
      if (def.liquid ? nd.liquid || nd.opaque : nd.opaque || nid === id) continue;
      const nTop = nx >= 0 && nx < CS && nz >= 0 && nz < CS ? c.top[nx + nz * CS] : topAt(wx + F.n[0], wz + F.n[2]);
      const lit = ny > nTop ? 1 : .5;
      const p = F.c.map(([a, b, e]) => [wx + a, y + (b ? yTop : 0), wz + e]);
      quad(def.liquid ? wa : op, p, def.tiles[F.f], F.s * lit);
    }
  }
  c.mesh = upload(c.mesh, op); c.water = upload(c.water, wa); c.dirty = false;
}

// ===================== 행렬 =====================
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function persp(f, a, n, fa) { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; }
function lookAt(e, c, u) {
  const z = norm(sub(e, c)), x = norm(cross3(u, z)), y = cross3(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
}
function mul(a, b) {
  const o = new Array(16);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; }
  return o;
}

// ===================== 몸 움직임 (충돌) =====================
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
function solidAt(x, y, z) { if (!inWorld(x, z)) return true; return BDEF[getBlock(x, y, z)].solid; }
function collides(px, py, pz, hw, hh) {
  for (let x = Math.floor(px - hw + 1e-4); x <= Math.floor(px + hw - 1e-4); x++)
    for (let y = Math.floor(py + 1e-4); y <= Math.floor(py + hh - 1e-4); y++)
      for (let z = Math.floor(pz - hw + 1e-4); z <= Math.floor(pz + hw - 1e-4); z++)
        if (solidAt(x, y, z)) return true;
  return false;
}
function moveEntity(e, dx, dy, dz, hw, hh) {
  let blocked = false;
  const oy = e.y;
  e.y += dy;
  if (collides(e.x, e.y, e.z, hw, hh)) {
    // 바로 닿은 블록 면에 딱 붙여요. 안 되면 원래 높이로 돌아가요
    const snap = dy < 0 ? Math.floor(e.y + 1e-4) + 1 : Math.floor(e.y + hh) - hh - 1e-3;
    e.y = (dy < 0 ? snap <= oy + 1e-6 : snap >= oy - 1e-6) && !collides(e.x, snap, e.z, hw, hh) ? snap : oy;
    if (dy < 0) e.ground = true;
    e.vy = 0;
  } else if (dy < 0) e.ground = false;
  e.x += dx; if (collides(e.x, e.y, e.z, hw, hh)) { e.x -= dx; blocked = true; }
  e.z += dz; if (collides(e.x, e.y, e.z, hw, hh)) { e.z -= dz; blocked = true; }
  return blocked;
}
const liquidAt = (x, y, z) => BDEF[getBlock(Math.floor(x), Math.floor(y), Math.floor(z))].liquid;

// ===================== 플레이어 =====================
const P = { x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: 0, ground: false };
function findSpawn() {
  for (let r = 0; r < 3000; r += 8) for (let a = 0; a < 8; a++) {
    const x = Math.round(5000 + Math.cos(a * Math.PI / 4) * r), z = Math.round(5000 + Math.sin(a * Math.PI / 4) * r);
    const t = terrain(x, z);
    if (t.h > SEA + 1 && (t.biome === 'plains' || t.biome === 'forest')) return { x: x + .5, z: z + .5 };   // 나무가 있는 풀밭에서 시작
  }
  return { x: 5000.5, z: 5000.5 };
}
function toSpawn() {
  W.spawn = W.spawn || findSpawn();
  P.vy = 0;
  // 나무 밑이 아닌, 하늘이 보이는 자리를 골라요
  for (let r = 0; r < 24; r++) for (let k = 0; k < 8; k++) {
    const x = Math.floor(W.spawn.x) + Math.round(Math.cos(k * .785) * r), z = Math.floor(W.spawn.z) + Math.round(Math.sin(k * .785) * r);
    const top = topAt(x, z), ground = BDEF[getBlock(x, top, z)].key;
    if (top >= SEA && (ground === 'grass' || ground === 'sand' || ground === 'snow')) { P.x = x + .5; P.z = z + .5; P.y = top + 1; return; }
  }
  P.x = W.spawn.x; P.z = W.spawn.z; P.y = topAt(Math.floor(P.x), Math.floor(P.z)) + 1;
}
if (W.player) Object.assign(P, W.player); else toSpawn();
// ===================== 생존: 체력 · 배고픔 · 게임 모드 · 시간 =====================
// 마인크래프트처럼: 하트 10개(20), 고기 10개(20). 달리기·점프·캐기·때리기를 하면 배가 고파져요.
// 배가 거의 부르면(18 이상) 하트가 차고, 배고픔이 0이면 하트가 줄어요. 높은 데서 떨어지거나, 물속에서 숨이 차거나, 선인장에 닿으면 다쳐요.
if (typeof P.hp !== 'number') Object.assign(P, { hp: 20, food: 20, sat: 5, exh: 0, air: 15, fly: false });
W.rules = Object.assign({ mode: 'survival', time: 1000, weather: 'clear', difficulty: 'normal', spawnpoint: null,
  advance_time: true, natural_health_regeneration: true, fall_damage: true, drowning_damage: true, spawn_mobs: true, keep_inventory: true }, W.rules || {});
const RULES = W.rules;
const MODE_KO = { survival: '서바이벌', creative: '크리에이티브', adventure: '모험', spectator: '관전자' };
const survivalLike = () => RULES.mode === 'survival' || RULES.mode === 'adventure';
const creative = () => RULES.mode === 'creative';
// 음식: [배고픔, 포만감] (마인크래프트 값)
const FOOD = { apple: [4, 2.4], bread: [5, 6], baked_potato: [5, 6], cooked_pork: [8, 12.8], steak: [8, 12.8], cooked_chicken: [6, 7.2], cooked_mutton: [6, 9.6],
  pork: [3, 1.8], beef: [3, 1.8], chicken: [2, 1.2], mutton: [2, 1.2], cookie: [2, .4], cake: [14, 2.8], pumpkin_pie: [8, 4.8], melon_slice: [2, 1.2],
  golden_apple: [4, 9.6], golden_carrot: [6, 14.4], carrot: [3, 3.6], potato: [1, .6], beetroot: [1, 1.2], rotten_flesh: [4, .8], mushroom_stew: [6, 7.2], beetroot_soup: [6, 7.2] };
const effx = {};   // 명령어 /effect 로 걸린 효과: 이름 → { until, amp }
const hasEff = (k) => effx[k] && effx[k].until > performance.now();
let dead = false, safeUntil = 0, fallTop = P.y, regenT = 0, starveT = 0, cactusT = 0, airT = 0, lastVitals = '';
function exhaust(n) { if (survivalLike()) P.exh += n * (hasEff('hunger') ? 2 : 1); }
const ARMOR_SLOTS = ['helmet', 'chestplate', 'leggings', 'boots'];
function armorPoints() { // 부위마다 가방에 있는 가장 좋은 갑옷
  let pts = 0;
  for (const slot of ARMOR_SLOTS) pts += Math.max(0, ...ITEMS.filter((i) => i.armor && i.armor.slot === slot && count(i.id) > 0).map((i) => i.armor.pts));
  return pts;
}
function hurt(n, why) {
  if (!survivalLike() || dead || n <= 0) return;
  if (['zombie', 'skeleton', 'creeper', 'spider', 'pvp', 'tnt'].includes(why)) n *= 1 - Math.min(20, armorPoints()) * .04;
  if (why !== 'kill' && performance.now() < safeUntil) return;
  if (hasEff('resistance') && why !== 'kill') n = Math.max(0, n * (1 - .2 * Math.min(5, effx.resistance.amp + 1)));
  safeUntil = performance.now() + 500;
  P.hp = Math.max(0, P.hp - n); exhaust(.1);
  $('hurtFx').classList.remove('on'); void $('hurtFx').offsetWidth; $('hurtFx').classList.add('on'); setTimeout(() => $('hurtFx').classList.remove('on'), 120);
  SFX.hurt(); drawVitals();
  if (P.hp <= 0) die(why);
}
const DEATH_KO = { tnt: 'TNT가 터졌어요', pvp: '다른 사람에게 당했어요', zombie: '좀비에게 당했어요', skeleton: '스켈레톤의 화살에 맞았어요', creeper: '크리퍼가 터졌어요', spider: '거미에게 당했어요', fall: '높은 곳에서 떨어졌어요', drown: '물에 빠졌어요', cactus: '선인장에 찔렸어요', starve: '굶주렸어요', void: '세상 밖으로 떨어졌어요', kill: '명령어로 쓰러졌어요', magic: '마법에 다쳤어요' };
function die(why) {
  dead = true; mining = false; SFX.death();
  $('deadWhy').textContent = DEATH_KO[why] || '쓰러졌어요';
  $('dead').classList.remove('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}
function respawn() {
  Object.assign(P, { hp: 20, food: 20, sat: 5, exh: 0, air: 15, vy: 0 });
  for (const k in effx) delete effx[k];
  if (RULES.spawnpoint) { P.x = RULES.spawnpoint.x; P.y = RULES.spawnpoint.y; P.z = RULES.spawnpoint.z; } else toSpawn();
  fallTop = P.y; dead = false; $('dead').classList.add('hidden'); drawVitals(); dirtyW = true; enterPlay();
}
function eatFood(id) {
  const f = FOOD[id];
  if (!f || !survivalLike()) return false;
  if (P.food >= 20 && id !== 'golden_apple') { toast('배가 불러요'); return true; }
  take(id); SFX.eat();
  if (id === 'mushroom_stew' || id === 'beetroot_soup') give('bowl', 1);   // 그릇은 돌려받아요
  P.food = Math.min(20, P.food + f[0]); P.sat = Math.min(P.food, P.sat + f[1]);
  if (id === 'golden_apple') effx.regeneration = { until: performance.now() + 5000, amp: 1 };
  if (id === 'rotten_flesh' && Math.random() < .8) { effx.hunger = { until: performance.now() + 30000, amp: 0 }; toast('🤢 배탈이 났어요 (30초 동안 빨리 배고파요)'); }
  toast(`😋 ${nameOf(id)} 냠냠! 배고픔 +${f[0] / 2}`); drawVitals(); return true;
}
// 하트·고기 그림 (8×8 픽셀)
function pixURL(rows, pal) {
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return `url(${c.toDataURL()})`;
}
const V_HEART = ['.kk...kk.', 'krrk.krrk', 'kwrrrrrrk', 'krrrrrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....'];
const V_MEAT = ['....kkk..', '...kmmmk.', '..kmmwmmk', '..kmmmmmk', '..kmmmmmk', '...kmmmk.', '..kbkkk..', '.kbbk....', 'kbbk.....'];
const VIC = { h: pixURL(V_HEART, { k: '#3a0808', r: '#e02424', w: '#ff9a9a' }), he: pixURL(V_HEART, { k: '#1a0606', r: '#3a1414', w: '#3a1414' }),
  m: pixURL(V_MEAT, { k: '#3a1a08', m: '#c46a2a', w: '#f0a060', b: '#f4ecd8' }), me: pixURL(V_MEAT, { k: '#1a1008', m: '#3a2a1a', w: '#3a2a1a', b: '#4a4a4a' }) };
function vrow(v, full, empty) {
  let h = '';
  for (let i = 0; i < 10; i++) { const f = Math.max(0, Math.min(2, v - i * 2)); h += `<i style="background-image:${empty}">${f ? `<b style="background-image:${full};width:${f * 50}%"></b>` : ''}</i>`; }
  return h;
}
function drawVitals() {
  const show = survivalLike(), sig = [show, Math.ceil(P.hp), P.food, Math.ceil(P.air), RULES.mode].join();
  if (sig === lastVitals) return; lastVitals = sig;
  $('vitals').classList.toggle('hidden', !show);
  $('hearts').innerHTML = vrow(Math.ceil(P.hp), VIC.h, VIC.he); $('hearts').classList.toggle('low', P.hp <= 4);
  $('foodRow').innerHTML = vrow(P.food, VIC.m, VIC.me); $('foodRow').classList.toggle('low', P.food <= 6);
  $('air').textContent = show && P.air < 15 ? '🫧'.repeat(Math.max(0, Math.ceil(P.air / 1.5))) : '';
  $('modeTag').textContent = RULES.mode === 'survival' ? '' : `🎮 ${MODE_KO[RULES.mode]} 모드`;
}
// 시간: 하루 24000틱 (1초에 20틱 → 20분에 하루). 밝기는 0.2(밤) ~ 1(낮)
function daylight() {
  const t = ((RULES.time % 24000) + 24000) % 24000;
  let l = t < 12000 ? 1 : t < 13800 ? 1 - (t - 12000) / 1800 * .8 : t < 22200 ? .2 : .2 + (t - 22200) / 1800 * .8;
  if (RULES.weather !== 'clear') l *= RULES.weather === 'thunder' ? .55 : .75;
  return hasEff('night_vision') ? 1 : l;
}
// 생존 규칙 한 프레임
function survive(dt, moved, sprinting) {
  if (!survivalLike() || dead) return;
  const now = performance.now();
  // 숨: 머리가 물에 잠기면 15초, 다 되면 1초에 하트 1개
  const eye = eyePos(), under = liquidAt(eye[0], eye[1], eye[2]) && !hasEff('water_breathing');
  if (under) { P.air = Math.max(0, P.air - dt); if (P.air === 0) { airT += dt; if (airT >= 1) { airT = 0; if (RULES.drowning_damage) hurt(2, 'drown'); } } if (Math.random() < dt * 2) SFX.bubble(); }
  else P.air = Math.min(15, P.air + dt * 5);
  // 선인장
  cactusT -= dt;
  if (cactusT <= 0 && [[.35, 0], [-.35, 0], [0, .35], [0, -.35]].some(([a, b]) => getBlock(Math.floor(P.x + a), Math.floor(P.y + .5), Math.floor(P.z + b)) === BID.cactus)) { cactusT = .5; hurt(1, 'cactus'); }
  // 배고픔: 포만감부터 줄고, 그다음 배고픔
  if (sprinting) exhaust(.1 * moved);
  if (RULES.difficulty === 'peaceful') { P.food = 20; if (P.hp < 20 && (regenT += dt) >= 1) { regenT = 0; P.hp++; } }
  while (P.exh >= 4) { P.exh -= 4; if (P.sat > 0) P.sat = Math.max(0, P.sat - 1); else if (RULES.difficulty !== 'peaceful') P.food = Math.max(0, P.food - 1); }
  if (RULES.natural_health_regeneration && P.hp < 20 && P.food >= 18) {
    regenT += dt;
    if (regenT >= (P.food === 20 && P.sat > 0 ? .5 : 4)) { regenT = 0; P.hp = Math.min(20, P.hp + 1); exhaust(6); }
  } else if (RULES.difficulty !== 'peaceful') regenT = 0;
  if (P.food === 0) { // 굶으면: 쉬움은 하트 5개까지, 보통은 반 칸까지, 어려움은 끝까지
    starveT += dt;
    if (starveT >= 4) { starveT = 0; const floor = { easy: 10, normal: 1, hard: 0 }[RULES.difficulty] ?? 1; if (P.hp > floor) hurt(1, 'starve'); }
  } else starveT = 0;
  if (hasEff('regeneration') && (effx.regeneration.t = (effx.regeneration.t || 0) + dt) >= 2.5 / (effx.regeneration.amp + 1)) { effx.regeneration.t = 0; P.hp = Math.min(20, P.hp + 1); }
  if (hasEff('saturation')) { P.food = 20; P.sat = 20; }
  drawVitals();
}
let sel = 0;
const keys = {};
const eff = { speed: 0, jump: 0 };
const held = () => { const id = S.hotbar[sel]; return id && count(id) > 0 ? id : null; };
// 비어 있는 단축 칸은 가진 아이템으로 채워요 (도구 → 블록 → 나머지)
(function fillHotbar() {
  const order = id => { const it = ITEM[id]; return (it.cat === 'tool' ? 0 : BID[id] !== undefined ? 1 : 2) * 10 - it.tier; };
  const own = Object.keys(S.blocks).filter(id => ITEM[id] && S.blocks[id] > 0 && !S.hotbar.includes(id)).sort((a, b) => order(a) - order(b));
  for (let i = 0; i < 9 && own.length; i++) if (!S.hotbar[i]) S.hotbar[i] = own.shift();
})();

// ===================== 동물 =====================
// 몸 부분: [그림, x, 바닥y, z, 너비, 높이, 길이] (z가 앞쪽)
const MOB = {
  pig: { name: '돼지', hp: 10, speed: 1, parts: [['pig', 0, .35, 0, .9, .55, 1.2], ['pig', 0, .45, .78, .55, .55, .5], ['snout', 0, .52, 1.06, .3, .2, .08],
    ...[[-.28, -.42], [.28, -.42], [-.28, .42], [.28, .42]].map(([x, z]) => ['pig', x, 0, z, .22, .35, .22])],
    drops: () => [['pork', 1 + ri(2)]] },
  cow: { name: '소', hp: 10, speed: .9, parts: [['cow', 0, .6, 0, .95, .75, 1.4], ['cow', 0, .95, .88, .55, .55, .45], ['horn', -.22, 1.45, .9, .08, .14, .08], ['horn', .22, 1.45, .9, .08, .14, .08],
    ...[[-.3, -.5], [.3, -.5], [-.3, .5], [.3, .5]].map(([x, z]) => ['cow', x, 0, z, .25, .6, .25])],
    drops: () => [['beef', 1 + ri(2)], ['leather', ri(2)]] },
  sheep: { name: '양', hp: 8, speed: .9, parts: [['wool', 0, .55, 0, .85, .7, 1.2], ['skin', 0, .9, .75, .45, .5, .45],
    ...[[-.25, -.4], [.25, -.4], [-.25, .4], [.25, .4]].map(([x, z]) => ['skin', x, 0, z, .2, .55, .2])],
    drops: () => [['mutton', 1 + ri(1)], ['wool_white', 1]] },
  chicken: { name: '닭', hp: 4, speed: .8, parts: [['chicken', 0, .3, 0, .4, .4, .5], ['chicken', 0, .55, .3, .25, .35, .22], ['beak', 0, .7, .45, .12, .08, .1], ['wattle', 0, .6, .43, .06, .1, .04],
    ['beak', -.1, 0, 0, .06, .3, .06], ['beak', .1, 0, 0, .06, .3, .06]],
    drops: () => [['chicken', 1], ['feather', ri(2)], ['egg', ri(1)]] },
  rabbit: { name: '토끼', hp: 3, speed: 1.6, parts: [['rabbit', 0, .12, 0, .35, .3, .45], ['rabbit', 0, .3, .28, .28, .28, .28], ['rabbit', -.07, .58, .28, .06, .22, .04], ['rabbit', .07, .58, .28, .06, .22, .04],
    ['white', 0, .18, -.25, .14, .14, .06], ...[[-.12, -.15], [.12, -.15], [-.12, .15], [.12, .15]].map(([x, z]) => ['rabbit', x, 0, z, .1, .12, .14])],
    drops: () => [['leather', ri(1)]] },
  // ----- 몬스터 (난이도 '쉬움'부터, 밤의 땅 위와 어두운 동굴에 나와요) -----
  zombie: { name: '좀비', hp: 20, speed: 1.6, hostile: true, HW: .3, parts: [['zshirt', 0, .75, 0, .5, .75, .28], ['zskin', 0, 1.5, 0, .5, .5, .5],
    ['zpants', -.13, 0, 0, .24, .75, .24], ['zpants', .13, 0, 0, .24, .75, .24], ['zskin', -.37, 1.25, .3, .2, .2, .65], ['zskin', .37, 1.25, .3, .2, .2, .65]],
    drops: () => [['rotten_flesh', ri(2)]] },
  skeleton: { name: '스켈레톤', hp: 20, speed: 1.6, hostile: true, HW: .3, parts: [['bone', 0, .75, 0, .4, .75, .2], ['bone', 0, 1.5, 0, .45, .45, .45],
    ['bone', -.1, 0, 0, .12, .75, .12], ['bone', .1, 0, 0, .12, .75, .12], ['bone', -.27, 1.3, .25, .12, .12, .55], ['arrow', .3, 1.05, .45, .06, .7, .06]],
    drops: () => [['bone', ri(2)], ['arrow', ri(2)]] },
  creeper: { name: '크리퍼', hp: 20, speed: 1.4, hostile: true, HW: .3, parts: [['creeper', 0, .45, 0, .45, .85, .3], ['creeper', 0, 1.3, 0, .5, .5, .5],
    ...[[-.13, -.18], [.13, -.18], [-.13, .18], [.13, .18]].map(([x, z]) => ['creeper', x, 0, z, .22, .45, .22]), ['black', 0, 1.36, .255, .16, .14, .02]],
    drops: () => [['gunpowder', ri(2)]] },
  spider: { name: '거미', hp: 16, speed: 2.4, hostile: true, HW: .55, parts: [['spider', 0, .25, -.35, .8, .55, .8], ['spider', 0, .28, .3, .55, .45, .5],
    ...[-.4, -.15, .1, .35].flatMap((z) => [['spider', -.75, .3, z - .3, .8, .08, .08], ['spider', .75, .3, z - .3, .8, .08, .08]]),
    ['redeye', -.12, .48, .555, .08, .06, .02], ['redeye', .12, .48, .555, .08, .06, .02]],
    drops: () => [['string', ri(2)]] },
};
for (let c = 0; c < 4; c++) MOB['player' + c] = { name: '사람', hp: 20, speed: 0, noSpawn: true, HW: .3, drops: () => [],   // 같이 하는 사람 모습 (몹으로 부를 수 없어요)
  parts: [[`pshirt${c}`, 0, .75, 0, .5, .75, .26], ['pskin', 0, 1.5, 0, .48, .48, .48], ['phair', 0, 1.86, -.02, .5, .14, .52],
    ['ppants', -.13, 0, 0, .24, .75, .24], ['ppants', .13, 0, 0, .24, .75, .24], ['pskin', -.36, .78, 0, .2, .72, .2], ['pskin', .36, .78, 0, .2, .72, .2]] };
for (const k in MOB) {   // 눈과 크기
  const m = MOB[k], head = m.parts[1];
  m.parts.push(['black', head[1] - head[4] * .25, head[2] + head[5] * .55, head[3] + head[6] / 2 + .005, .08, .08, .02],
    ['black', head[1] + head[4] * .25, head[2] + head[5] * .55, head[3] + head[6] / 2 + .005, .08, .08, .02]);
  m.hh = Math.max(...m.parts.map(p => p[2] + p[5])); m.hw = m.HW || Math.max(...m.parts.slice(0, 1).map(p => Math.max(p[4], p[6]))) * .4;
}
let mobSeq = 0;
let mobs = (W.mobs || []).filter(m => MOB[m.type]).map(m => ({ ...m, id: ++mobSeq, vy: 0, t: 0, walk: false, kx: 0, kz: 0, hurt: 0, panic: 0 }));
function spawnMob(type, x, y, z, pet) {
  if (isGuest()) { Net.send({ k: 'spawn', type, x, y, z, pet: !!pet }); return { type, x, y, z }; } // 손님: 세상 주인에게 부탁해요
  const m = { id: ++mobSeq, type, x, y, z, yaw: Math.random() * 6.28, hp: MOB[type].hp, pet: !!pet, vy: 0, t: 0, walk: false, kx: 0, kz: 0, hurt: 0, panic: 0 };
  mobs.push(m); return m;
}
const loadedAt = (x, z) => chunks.has(ck(Math.floor(x) >> 4, Math.floor(z) >> 4));
function updateMobs(dt) {
  if (RULES.difficulty === 'peaceful' && mobs.some((m) => MOB[m.type].hostile)) mobs = mobs.filter((m) => !MOB[m.type].hostile); // 평화로움: 몬스터가 사라져요
  for (const m of mobs) {
    if (!loadedAt(m.x, m.z) && !nearAny(m, 80)) continue;
    const def = MOB[m.type];
    if (def.hostile) { hostileAI(m, def, dt); continue; }
    m.t -= dt; m.hurt = Math.max(0, m.hurt - dt); m.panic = Math.max(0, m.panic - dt);
    if (m.t <= 0) { m.t = 2 + Math.random() * 4; m.walk = Math.random() < .55; if (m.walk) m.yaw = Math.random() * 6.28; }
    if (m.panic > 0 && Math.random() < dt * 2) m.yaw += (Math.random() - .5) * 2;
    const sp = (m.walk || m.panic > 0 ? 1.1 : 0) * def.speed * (m.panic > 0 ? 2 : 1);
    const water = liquidAt(m.x, m.y + .3, m.z);
    m.vy = water ? Math.min(m.vy + 12 * dt, 2) : Math.max(m.vy - 28 * dt, m.type === 'chicken' ? -3 : -30);
    const dx = (-Math.sin(m.yaw) * sp + m.kx) * dt, dz = (Math.cos(m.yaw) * sp + m.kz) * dt;
    m.kx *= Math.pow(.02, dt); m.kz *= Math.pow(.02, dt);
    if (moveEntity(m, dx, m.vy * dt, dz, def.hw, def.hh) && m.ground) m.vy = 7.5;
    if (m.y < -10) m.dead = true;
  }
  if (mobs.some(m => m.dead)) mobs = mobs.filter(m => !m.dead);
}
let spawnTimer = 0;
function naturalSpawn(dt) {
  if (!RULES.spawn_mobs) return;
  spawnTimer -= dt; if (spawnTimer > 0) return; spawnTimer = 4;
  mobs = mobs.filter(m => m.pet || nearAny(m, 110));
  const all = everyone(), C = all[Math.floor(Math.random() * all.length)];
  if (mobs.filter(m => !MOB[m.type].hostile && (m.x - C.x) ** 2 + (m.z - C.z) ** 2 < 64 * 64).length >= 10) return;
  const a = Math.random() * 6.28, r = 20 + Math.random() * 24, x = Math.floor(C.x + Math.cos(a) * r), z = Math.floor(C.z + Math.sin(a) * r);
  if (!inWorld(x, z) || (C === all[0] && !loadedAt(x, z))) return;
  const y = topAt(x, z), ground = getBlock(x, y, z), biome = terrain(x, z).biome;
  let type;
  if (ground === BID.grass && (biome === 'plains' || biome === 'forest' || biome === 'mountain')) type = ['pig', 'cow', 'sheep', 'chicken'][ri(3)];
  else if ((ground === BID.snow || ground === BID.sand) && (biome === 'snowy' || biome === 'desert')) type = 'rabbit';
  if (!type) return;
  for (let k = 0, n = 2 + ri(1); k < n; k++) {
    const sx = x + Math.random() * 3 - 1.5, sz = z + Math.random() * 3 - 1.5;
    if (!collides(sx, y + 1, sz, .3, 1)) spawnMob(type, sx, y + 1, sz, false);
  }
}
// ----- 함께하기 (multi.js의 Net): 손님은 세상 주인의 몹을 보여 주기만 하고, 주인이 모든 몹을 움직여요 -----
const NET = () => window.Net && Net.room ? Net : null;
const isGuest = () => !!(window.Net && Net.guest);
// 몬스터가 노릴 수 있는 사람들: 나(서바이벌·살아 있음) + 같이 하는 사람들
function players() {
  const list = [];
  if (survivalLike() && !dead) list.push({ local: true, x: P.x, y: P.y, z: P.z });
  const n = NET(); if (n) for (const p of n.peers()) if (p.s) list.push(p);
  return list;
}
function everyone() { const n = NET(); return [{ x: P.x, y: P.y, z: P.z }].concat(n ? n.peers() : []); } // 몹 생기기·사라지기 기준
const nearAny = (m, r) => everyone().some((p) => (p.x - m.x) ** 2 + (p.z - m.z) ** 2 < r * r);
// 다른 사람을 다치게 하기 (나면 바로, 같이 하는 사람이면 메시지로)
function strike(T, dmg, why, fx, fz, power) {
  if (T.local) { if (why === 'creeper') safeUntil = 0; hurt(dmg, why); knockPlayer(fx, fz, power); }
  else NET() && NET().send({ k: 'hurt', to: T.id, dmg, why, fx, fz, p: power });
}

// ----- 몬스터가 하는 일 -----
// 피해 (쉬움·보통·어려움), 하트 반 칸 = 1
const HOSTILE_DMG = { zombie: [2, 3, 4.5], spider: [2, 2, 3], skeleton: [2, 3, 4], creeper: [12, 20, 28] };
const dIdx = () => ({ easy: 0, normal: 1, hard: 2 })[RULES.difficulty] ?? 1;
let arrows = [], hostileT = 0, groanT = 3;
function knockPlayer(fromX, fromZ, power) {
  const dx = P.x - fromX, dz = P.z - fromZ, l = Math.hypot(dx, dz) || 1;
  P.kx = dx / l * power; P.kz = dz / l * power; P.vy = Math.max(P.vy, 4.5); P.ground = false;
}
function hostileAI(m, def, dt) {
  let T = null, best = Infinity;
  for (const p of players()) { const d2 = (p.x - m.x) ** 2 + (p.z - m.z) ** 2; if (d2 < best) { best = d2; T = p; } }
  const dx = T ? T.x - m.x : 0, dz = T ? T.z - m.z : 0, dist = Math.hypot(dx, dz) || .01, dy = T ? T.y - m.y : 0;
  const sky = m.y >= topAt(Math.floor(m.x), Math.floor(m.z)), dayOut = daylight() > .6 && sky;
  const chase = !!T && dist < 16 && Math.abs(dy) < 8 && !(m.type === 'spider' && dayOut); // 거미는 낮에는 얌전해요
  m.t -= dt; m.hurt = Math.max(0, m.hurt - dt); m.atk = Math.max(0, (m.atk || 0) - dt);
  let sp = 0;
  if (chase) {
    m.yaw = Math.atan2(-dx, dz);
    if (m.type === 'skeleton') { // 거리를 두고 활을 쏴요
      sp = dist > 10 ? def.speed : dist < 5 ? -def.speed * .7 : 0;
      if (m.atk <= 0 && dist < 15) {
        const o = [m.x, m.y + 1.5, m.z], to = [T.x - o[0], T.y + 1.4 - o[1], T.z - o[2]], L = Math.hypot(...to), hit = raycast(o, to.map((v) => v / L), L);
        if (!hit) { shootArrow(m, T); m.atk = [2.5, 2, 1.4][dIdx()]; }
      }
    } else if (m.type === 'creeper') { // 가까이 오면 쉬익… 1.5초 뒤 쾅!
      if (dist < 2.6 || m.fuse > 0) {
        if (!m.fuse) hiss(1.4, 3000, .12);
        m.fuse = (m.fuse || 0) + dt;
        if (dist > 5) m.fuse = 0; else if (m.fuse >= 1.5) return explode(m);
      } else sp = def.speed;
    } else { // 좀비·거미: 붙어서 때려요
      sp = def.speed * (dist < 1.1 ? 0 : 1);
      if (dist < 1.4 && Math.abs(dy) < 1.6 && m.atk <= 0) { m.atk = 1; SFX.hit(); strike(T, HOSTILE_DMG[m.type][dIdx()], m.type, m.x, m.z, 6); }
    }
  } else {
    m.fuse = 0;
    if (m.t <= 0) { m.t = 2 + Math.random() * 4; m.walk = Math.random() < .5; if (m.walk) m.yaw = Math.random() * 6.28; }
    sp = m.walk ? def.speed * .5 : 0;
  }
  // 햇빛 아래의 크리퍼·거미는 하나씩 사라져요 (낮에는 몬스터가 줄어요)
  if (dayOut && (m.type === 'creeper' || m.type === 'spider') && !chase && Math.random() < dt * .1) { m.dead = true; return; }
  // 좀비·스켈레톤은 햇빛에 타요
  if (dayOut && (m.type === 'zombie' || m.type === 'skeleton') && !liquidAt(m.x, m.y + .5, m.z)) {
    m.burn = (m.burn || 0) + dt;
    if (m.burn >= 1) { m.burn = 0; m.hp -= 2; m.hurt = .2; if (m.hp <= 0) { m.dead = true; return; } }
  }
  if (m.type === 'zombie' && chase && (groanT -= dt) <= 0) { groanT = 5 + Math.random() * 6; if (dist < 12) SFX.groan(); }
  const water = liquidAt(m.x, m.y + .3, m.z);
  m.vy = water ? Math.min(m.vy + 12 * dt, 2) : Math.max(m.vy - 28 * dt, -30);
  const mx = (-Math.sin(m.yaw) * sp + m.kx) * dt, mz = (Math.cos(m.yaw) * sp + m.kz) * dt;
  m.kx *= Math.pow(.02, dt); m.kz *= Math.pow(.02, dt);
  m.walk = sp !== 0;
  if (moveEntity(m, mx, m.vy * dt, mz, def.hw, def.hh) && m.ground) m.vy = 7.5;
  if (m.y < -10) m.dead = true;
}
function shootArrow(m, T) {
  const sx = m.x, sy = m.y + 1.5, sz = m.z, tx = T.x - sx, ty = T.y + 1.3 - sy, tz = T.z - sz;
  const d = Math.hypot(tx, tz), t = d / 18 || .1, err = [.12, .07, .03][dIdx()];
  arrows.push({ x: sx, y: sy, z: sz, vx: tx / t + (Math.random() - .5) * err * 18, vy: ty / t + 5 * t, vz: tz / t + (Math.random() - .5) * err * 18, life: 4, dmg: HOSTILE_DMG.skeleton[dIdx()] });
  tone(500, .1, { type: 'triangle', slide: 250, vol: .06 });
}
function updateArrows(dt) {
  for (const a of arrows) {
    for (let k = 0; k < 3 && a.life > 0; k++) {
      a.vy -= 10 * dt / 3;
      a.x += a.vx * dt / 3; a.y += a.vy * dt / 3; a.z += a.vz * dt / 3;
      if (solidAt(Math.floor(a.x), Math.floor(a.y), Math.floor(a.z))) { a.life = 0; hiss(.05, 900, .08); }
      else for (const T of players()) if (Math.abs(a.x - T.x) < .45 && Math.abs(a.z - T.z) < .45 && a.y > T.y && a.y < T.y + 1.9) {
        a.life = 0; strike(T, a.dmg, 'skeleton', a.x - a.vx, a.z - a.vz, 3); break;
      }
    }
    a.life -= dt;
  }
  arrows = arrows.filter((a) => a.life > 0);
}
function explode(m) {
  m.dead = true;
  explodeAt(m.x, m.y + .5, m.z, 2.6, HOSTILE_DMG.creeper[dIdx()], 'creeper');
  if (Math.hypot(P.x - m.x, P.z - m.z) < 24) toast('💥 쾅! 크리퍼가 터졌어요');
}
// 폭발: 둘레 블록을 부수고 (옆의 TNT는 따라 터져요) 가까운 사람·몹을 다치게 해요
function explodeAt(ex, ey, ez, R, maxDmg, why) {
  hiss(.8, 180, .4); tone(70, .6, { type: 'sine', slide: 30, vol: .3 });
  const cx = Math.floor(ex), cy = Math.floor(ey), cz = Math.floor(ez), r = Math.ceil(R);
  for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y++) for (let z = cz - r; z <= cz + r; z++) {
    if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 > R * R + Math.random() * 2) continue;
    const id = getBlock(x, y, z);
    if (id === BID.tnt) { igniteTNT(x, y, z, .5 + Math.random()); continue; }
    if (id && id !== BID.bedrock && !BDEF[id].liquid) { setBlock(x, y, z, 0); delete W.crops[`${x},${y},${z}`]; }
  }
  const reach = R * 2;
  for (const T of players()) {
    const d = Math.hypot(T.x - ex, T.y - ey, T.z - ez);
    if (d < reach) strike(T, Math.round(maxDmg * (1 - d / reach)), why, ex, ez, 10 * (1 - d / reach));
  }
  if (!isGuest()) for (const o of mobs) { const d = Math.hypot(o.x - ex, o.y - ey, o.z - ez); if (d < reach) { o.hp -= maxDmg * (1 - d / reach); o.hurt = .3; if (o.hp <= 0) o.dead = true; } }
}
// 🧨 TNT: 부싯돌과 부시로 불을 붙이면 4초 뒤 쾅 (크리퍼보다 세요)
let fuses = [];
function igniteTNT(x, y, z, t) {
  if (fuses.some((f) => f.x === x && f.y === y && f.z === z)) return;
  fuses.push({ x, y, z, t }); hiss(t, 2500, .1);
  if (t > 1) toast('🧨 치이익… 도망가요!');
}
function updateFuses(dt) {
  for (const f of fuses) {
    f.t -= dt;
    if (f.t <= 0) { f.done = true; if (getBlock(f.x, f.y, f.z) === BID.tnt) { setBlock(f.x, f.y, f.z, 0); explodeAt(f.x + .5, f.y + .5, f.z + .5, 3.5, [16, 24, 32][dIdx()], 'tnt'); } }
  }
  fuses = fuses.filter((f) => !f.done);
}
// 🏹 활: 화살이 있으면 쏴요 (몹·다른 사람을 맞혀요)
let myArrows = [];
function shootBow() {
  if (attackCD > 0) return;
  if (!creative() && !take('arrow')) return toast('🏹 화살이 없어요 (부싯돌 + 막대기 + 깃털로 만들어요)');
  attackCD = .6;
  const e = eyePos(), d = lookDir();
  myArrows.push({ x: e[0], y: e[1], z: e[2], vx: d[0] * 30, vy: d[1] * 30, vz: d[2] * 30, life: 3 });
  tone(500, .1, { type: 'triangle', slide: 250, vol: .08 }); exhaust(.1);
}
function updateMyArrows(dt) {
  for (const a of myArrows) {
    for (let k = 0; k < 4 && a.life > 0; k++) {
      a.vy -= 12 * dt / 4; a.x += a.vx * dt / 4; a.y += a.vy * dt / 4; a.z += a.vz * dt / 4;
      if (solidAt(Math.floor(a.x), Math.floor(a.y), Math.floor(a.z))) { a.life = 0; hiss(.05, 900, .08); break; }
      const m = mobs.find((o) => Math.abs(o.x - a.x) < MOB[o.type].hw + .1 && Math.abs(o.z - a.z) < MOB[o.type].hw + .1 && a.y > o.y && a.y < o.y + MOB[o.type].hh);
      if (m) {
        a.life = 0; SFX.hit(); m.hurt = .3;
        const dmg = Math.round(Math.min(9, 2 + Math.hypot(a.vx, a.vy, a.vz) / 6)), l = Math.hypot(a.vx, a.vz) || 1;
        if (isGuest()) Net.send({ k: 'hitmob', id: m.id, dmg, dx: a.vx / l, dz: a.vz / l });
        else { m.hp -= dmg; m.panic = 4; m.kx = a.vx / l * 4; m.kz = a.vz / l * 4; if (m.hp <= 0) { m.dead = true; MOB[m.type].drops().forEach(([id, n]) => give(id, n)); } }
        break;
      }
      const n = NET(), p = n && n.peers().find((q) => Math.abs(q.x - a.x) < .4 && Math.abs(q.z - a.z) < .4 && a.y > q.y && a.y < q.y + 1.9);
      if (p) { a.life = 0; if (RULES.pvp !== false) Net.send({ k: 'hurt', to: p.id, dmg: 5, why: 'pvp', fx: a.x - a.vx, fz: a.z - a.vz, p: 3 }); break; }
    }
    a.life -= dt;
  }
  myArrows = myArrows.filter((a) => a.life > 0);
}
// 🪣 양동이: 물을 뜨고 붓기
function useBucket(id) {
  const o = eyePos(), d = lookDir();
  if (id === 'bucket') {
    const w = raycast(o, d, 5, true);
    if (!w || !BDEF[w.id].liquid) return toast('🪣 물을 바라보고 오른쪽 클릭하면 떠요');
    setBlock(w.x, w.y, w.z, 0); take('bucket'); give('water_bucket', 1); SFX.drink(); return;
  }
  const hit = target && target.block ? target : null;
  if (!hit) return;
  const [x, y, z] = placeAt(hit);
  if (getBlock(x, y, z) !== 0) return;
  setBlock(x, y, z, BID.water); take('water_bucket'); give('bucket', 1); hiss(.3, 1200, .12);
}
// ✂️ 가위: 양털 깎기 (양마다 1분에 한 번)
function shear(m) {
  if (m.type !== 'sheep') return;
  if (m.shorn && Date.now() - m.shorn < 60000) return toast('🐑 털이 아직 안 자랐어요');
  m.shorn = Date.now(); give('wool_white', 1 + ri(2)); SFX.pop();
}
// 🛏️ 침대: 밤에 자면 아침이 되고, 다시 살아날 자리가 돼요
function sleep(hit) {
  RULES.spawnpoint = { x: hit.x + .5, y: hit.y + 1, z: hit.z + .5 }; dirtyW = true;
  const t = RULES.time, night = (t >= 12500 && t < 23500) || RULES.weather === 'thunder';
  if (!night) return toast('🛏️ 다시 살아날 자리를 정했어요. 잠은 밤에만 잘 수 있어요');
  if (isGuest()) return toast('🛏️ 다시 살아날 자리를 정했어요. 밤을 넘기는 것은 세상 주인이 자야 해요');
  if (mobs.some((m) => MOB[m.type].hostile && Math.hypot(m.x - hit.x, m.z - hit.z) < 8)) return toast('😨 근처에 몬스터가 있어서 잘 수 없어요');
  $('hurtFx').style.background = '#000'; $('hurtFx').classList.add('on');
  setTimeout(() => { RULES.time = 0; RULES.weather = 'clear'; $('hurtFx').classList.remove('on'); setTimeout(() => { $('hurtFx').style.background = ''; }, 500); toast('☀️ 좋은 아침이에요!'); }, 1200);
}
// 💡 빛: 횃불·랜턴·잭오랜턴 둘레는 밝고, 몬스터가 생기지 않아요
function rebuildLights() {
  lights.clear();
  for (const k in W.edits) {
    const [cx, cz] = k.split(',').map(Number), e = W.edits[k];
    for (const i in e) if (BDEF[e[i]] && BDEF[e[i]].light) { const n = +i; lights.add(`${cx * CS + (n & 15)},${Math.floor(n / AREA)},${cz * CS + ((n >> 4) & 15)}`); }
  }
}
rebuildLights();
const litNear = (x, y, z, r = 8) => { for (const k of lights) { const [a, b, c] = k.split(',').map(Number); if ((a - x) ** 2 + (b - y) ** 2 + (c - z) ** 2 < r * r) return true; } return false; };
// 몬스터 생기기: 밤의 땅 위, 또는 언제든 어두운 동굴 속 (내 둘레 14~32블록)
function hostileSpawn(dt) {
  if (RULES.difficulty === 'peaceful' || !RULES.spawn_mobs) return;
  hostileT -= dt; if (hostileT > 0) return; hostileT = 1.2;
  mobs = mobs.filter((m) => !MOB[m.type].hostile || nearAny(m, 72)); // 너무 멀어지면 사라져요
  const day = daylight() > .5;
  const all = everyone(), cap = Math.ceil(({ easy: 4, normal: 7, hard: 10 }[RULES.difficulty] || 7) * Math.min(2, all.length) * (day ? .4 : 1)); // 낮에는 훨씬 적게
  if (mobs.filter((m) => MOB[m.type].hostile).length >= cap) return;
  const C = all[Math.floor(Math.random() * all.length)];
  const a = Math.random() * 6.28, r = 14 + Math.random() * 18, x = Math.floor(C.x + Math.cos(a) * r), z = Math.floor(C.z + Math.sin(a) * r);
  if (!inWorld(x, z) || (C === all[0] && !loadedAt(x, z))) return;
  const top = topAt(x, z), ground = BDEF[getBlock(x, top, z)];
  let y = -1;
  if (!day && ground.solid && !/leaf/.test(ground.key) && getBlock(x, top + 1, z) === 0) y = top + 1;   // 밤: 땅 위
  else for (let k = 0; k < 12; k++) { // 그늘: 위가 막힌 어두운 동굴 속 (낮에도)
    const yy = Math.floor(C.y) + ri(16) - 8;
    if (yy > 2 && yy < top - 6 && getBlock(x, yy, z) === 0 && getBlock(x, yy + 1, z) === 0 && BDEF[getBlock(x, yy - 1, z)].solid) { y = yy; break; }
  }
  if (y < 0 || litNear(x, y, z)) return;   // 횃불 둘레에는 안 생겨요
  const k = Math.random(), type = k < .35 ? 'zombie' : k < .65 ? 'skeleton' : k < .85 ? 'creeper' : 'spider';
  spawnMob(type, x + .5, y, z + .5, false);
}
function boxQuads(arr, x, y, z, sx, sy, sz, tile) {
  for (const F of FACES) quad(arr, F.c.map(([a, b, e]) => [x - sx / 2 + a * sx, y + b * sy, z - sz / 2 + e * sz]), tile, F.s);
}
function mobBoxes(m, arr) {
  const def = MOB[m.type], cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), bright = m.hurt > 0 || (m.fuse > 0 && Math.floor(m.fuse * 8) % 2) ? 1.9 : 1;
  const bob = m.walk || m.panic > 0 ? Math.abs(Math.sin(performance.now() / 120)) * .04 : 0;
  for (const [tile, px, py, pz, sx, sy, sz] of def.parts) {
    const pt = (a, b, e) => { const lx = px - sx / 2 + a * sx, lz = pz - sz / 2 + e * sz; return [m.x + lx * cs - lz * sn, m.y + py + b * sy + bob, m.z + lx * sn + lz * cs]; };
    for (const F of FACES) quad(arr, F.c.map(([a, b, e]) => pt(a, b, e)), T[tile], F.s * bright);
  }
}

// ===================== 도구 · 부수기 · 얻는 아이템 =====================
const EFFECT_KO = { speed: '신속', slowness: '구속', jump_boost: '점프 강화', regeneration: '재생', saturation: '포화', night_vision: '야간 투시', slow_falling: '느린 낙하',
  haste: '성급함', water_breathing: '수중 호흡', hunger: '허기', resistance: '저항', levitation: '공중 부양', instant_health: '즉시 회복', instant_damage: '즉시 피해', invisibility: '투명' };
const PICK_NAME = { 1: '나무', 2: '돌', 3: '철', 4: '다이아몬드' };
function toolOf(id) { return id && ITEM[id] && ITEM[id].tool; }
function canHarvest(def, id) { if (!def.need) return true; const t = toolOf(id); return !!t && t.type === 'pick' && t.lvl >= def.need; }
function breakTime(def, id) {
  if (id === 'shears' && /leaf|wool/.test(def.key)) return .1;
  if (creative()) return def.key === 'bedrock' ? .05 : .12;   // 크리에이티브: 거의 바로 (기반암도)
  if (def.hard < 0) return Infinity;
  if (def.hard === 0) return .05;
  const t = toolOf(id); let speed = 1;
  if (t && t.type === def.tool) { speed = t.speed; const e = S.ench[id] || 0; if (e) speed += e * e + 1; }
  if (hasEff('haste')) speed *= 1 + .2 * (effx.haste.amp + 1);
  return def.hard * (canHarvest(def, id) ? 1.5 : 5) / speed;   // 손으로는 느리고, 맞는 도구는 빨라요
}
function dropsOf(def, id) {
  if (!canHarvest(def, id)) return null;
  const R = Math.random();
  if (def.crop) {
    const seed = CROPS[def.crop];
    if (def.stage < 3) return [[seed, 1]];
    return { wheat: [['wheat', 1], ['wheat_seeds', 1 + ri(2)]], carrot: [['carrot', 2 + ri(2)]], potato: [['potato', 2 + ri(2)]], beet: [['beetroot', 1], ['beet_seeds', 1 + ri(1)]] }[def.crop];
  }
  switch (def.key) {
    case 'grass': case 'farmland': return [['dirt', 1]].concat(R < .01 ? [['bone', 1]] : []);
    case 'dirt': return [['dirt', 1]].concat(R < .01 ? [['bone', 1]] : []);
    case 'stone': return [['cobble', 1]];
    case 'gravel': return R < .12 ? [['flint', 1]] : [['gravel', 1]];
    case 'tallgrass': return R < .12 ? [['wheat_seeds', 1]] : R < .14 ? [['beet_seeds', 1]] : [];
    case 'leaf': case 'birch_leaf': case 'spruce_leaf': if (id === 'shears') return [[def.key, 1]];   // 가위로 자르면 잎 블록 그대로
    if (def.key === 'birch_leaf') return R < .06 ? [['birch_sapling', 1]] : R < .1 ? [['stick', 1]] : [];
    if (def.key === 'spruce_leaf') return R < .08 ? [['stick', 1]] : [];
    return R < .06 ? [['sapling', 1]] : R < .1 ? [['apple', 1]] : R < .14 ? [['stick', 1]] : [];
    case 'melon': return [['melon_slice', 3 + ri(4)]];
    case 'ice': case 'bedrock': case 'water': return [];
  }
  return def.item ? [[def.key, 1]] : [];
}
function breakBlock(x, y, z) {
  const id = getBlock(x, y, z), def = BDEF[id], drops = creative() ? [] : dropsOf(def, held());
  exhaust(.005);
  setBlock(x, y, z, 0); delete W.crops[`${x},${y},${z}`];
  if (drops === null) toast(`${nameOf(def.key)}은(는) ${PICK_NAME[def.need]} 곡괭이 이상이 있어야 얻을 수 있어요`);
  else drops.forEach(([d, n]) => give(d, n));
  // 위에 붙어 있던 풀, 꽃, 농작물, 사탕수수, 선인장도 같이 떨어져요
  for (let yy = y + 1; yy < H; yy++) {
    const a = getBlock(x, yy, z), ad = BDEF[a];
    if (!(ad.cross || a === BID.cactus)) break;
    (dropsOf(ad, null) || []).forEach(([d, n]) => give(d, n));
    setBlock(x, yy, z, 0); delete W.crops[`${x},${yy},${z}`];
  }
  SFX.break();
}

// ===================== 농사 · 나무 자라기 =====================
const CROP_MS = 40000;   // 40초마다 한 단계 (4단계면 다 자라요)
function growTree(x, y, z, kind) {
  setBlock(x, y, z, 0);
  const r = mkRnd('g' + x + y + z + Date.now());
  for (const [dx, dy, dz, key, isLog] of treeShape(kind, r)) {
    const cur = BDEF[getBlock(x + dx, y + dy, z + dz)];
    if (cur.key === 'air' || cur.cross || (isLog && /leaf/.test(cur.key))) setBlock(x + dx, y + dy, z + dz, BID[key]);
  }
}
function updateCrops() {
  if (isGuest()) return;   // 농작물은 세상 주인이 키워요
  const now = Date.now();
  for (const k in W.crops) {
    const c = W.crops[k], [x, y, z] = k.split(',').map(Number);
    if (!loadedAt(x, z)) continue;
    const cur = BDEF[getBlock(x, y, z)];
    if (c.type === 'tree') {
      if (cur.key !== 'sapling' && cur.key !== 'birch_sapling') { delete W.crops[k]; continue; }
      if (now - c.t > 90000) { delete W.crops[k]; growTree(x, y, z, c.kind); }
      continue;
    }
    if (cur.crop !== c.type) { delete W.crops[k]; continue; }
    const s = Math.min(3, Math.floor((now - c.t) / CROP_MS));
    if (s !== cur.stage) setBlock(x, y, z, BID[`${c.type}_${s}`]);
    if (s === 3) delete W.crops[k];
  }
  dirtyW = true;
}

// ===================== 바라보는 곳 찾기 =====================
function eyePos() { return [P.x, P.y + 1.62, P.z]; }
function lookDir() { const cp = Math.cos(P.pitch); return [-Math.sin(P.yaw) * cp, Math.sin(P.pitch), -Math.cos(P.yaw) * cp]; }
function raycast(o, d, max, liquid) {
  let x = Math.floor(o[0]), y = Math.floor(o[1]), z = Math.floor(o[2]);
  const st = d.map(Math.sign), td = d.map(v => v ? Math.abs(1 / v) : Infinity);
  const tm = [0, 1, 2].map(i => d[i] > 0 ? (Math.floor(o[i]) + 1 - o[i]) / d[i] : d[i] < 0 ? (o[i] - Math.floor(o[i])) / -d[i] : Infinity);
  let face = [0, 0, 0], t = 0;
  for (let i = 0; i < 200; i++) {
    const id = loadedAt(x, z) ? getBlock(x, y, z) : 0;
    if (id && BDEF[id].vis && (liquid || !BDEF[id].liquid)) return { x, y, z, id, face, t };
    const a = tm[0] < tm[1] ? (tm[0] < tm[2] ? 0 : 2) : (tm[1] < tm[2] ? 1 : 2);
    t = tm[a]; if (t > max) break;
    if (a === 0) x += st[0]; else if (a === 1) y += st[1]; else z += st[2];
    tm[a] += td[a]; face = [0, 0, 0]; face[a] = -st[a];
  }
  return null;
}
function rayBox(o, d, mn, mx) {
  let t0 = 0, t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) { if (o[i] < mn[i] || o[i] > mx[i]) return null; continue; }
    let a = (mn[i] - o[i]) / d[i], b = (mx[i] - o[i]) / d[i]; if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return null;
  }
  return t0;
}
let target = null;
function findTarget() {
  const o = eyePos(), d = lookDir(), b = raycast(o, d, 5);
  let best = b ? { block: true, ...b } : null;
  for (const m of mobs) {
    const def = MOB[m.type], t = rayBox(o, d, [m.x - def.hw, m.y, m.z - def.hw], [m.x + def.hw, m.y + def.hh, m.z + def.hw]);
    if (t !== null && t < 4 && (!best || t < best.t)) best = { mob: m, t };
  }
  const n = NET();
  if (n) for (const p of n.peers()) {
    const t = rayBox(o, d, [p.x - .3, p.y, p.z - .3], [p.x + .3, p.y + 1.8, p.z + .3]);
    if (t !== null && t < 4 && (!best || t < best.t)) best = { peer: p, t };
  }
  target = best;
}

// ===================== 공격 · 사용 =====================
let mining = false, mineKey = null, mineProg = 0, digTick = 0, attackCD = 0;
function attack(m) {
  if (attackCD > 0 || RULES.mode === 'spectator') return; attackCD = .3; exhaust(.1);
  const t = toolOf(held()), dmg = t ? t.dmg : 1, d = lookDir();
  if (isGuest()) { m.hurt = .3; SFX.hit(); return Net.send({ k: 'hitmob', id: m.id, dmg, dx: d[0], dz: d[2] }); }
  m.hp -= dmg; m.hurt = .3; m.panic = 4; m.kx = d[0] * 6; m.kz = d[2] * 6; m.vy = 5; SFX.hit();
  if (m.hp <= 0) {
    m.dead = true; mobs = mobs.filter(x => !x.dead);
    MOB[m.type].drops().forEach(([id, n]) => give(id, n));
  }
}
function placeAt(hit) {
  const def = BDEF[hit.id];
  return def.key === 'tallgrass' ? [hit.x, hit.y, hit.z] : [hit.x + hit.face[0], hit.y + hit.face[1], hit.z + hit.face[2]];
}
function useItem() {
  const hit = target && target.block ? target : null;
  if (RULES.mode !== 'spectator') {
    const hid = held();
    if (target && target.mob && hid === 'shears') return shear(target.mob);
    if (hid === 'bow') return shootBow();
    if (hid === 'bucket' || hid === 'water_bucket') return useBucket(hid);
    if (hit && hit.id === BID.tnt && hid === 'flint_and_steel') return igniteTNT(hit.x, hit.y, hit.z, 4);
    if (hit && hit.id === BID.bed && !keys.ShiftLeft) return sleep(hit);
  }
  if (hit && hit.id === BID.chest && !keys.ShiftLeft) return openChest(hit);
  if (hit && BDEF[hit.id].job && !keys.ShiftLeft) return openStation(BDEF[hit.id].key);
  const id = held(), it = id && ITEM[id];
  if (!it) { if (S.hotbar[sel]) toast(`${nameOf(S.hotbar[sel])}이(가) 가방에 없어요`); return; }
  if (RULES.mode === 'spectator') return;
  if (FOOD[id] && survivalLike() && !(it.plant && hit && hit.id === BID.farmland) && (P.food < 20 || id === 'golden_apple' || !hit)) return eatFood(id);
  if (it.effect) {
    take(id); eff[it.effect] = performance.now() + 90000; SFX.drink();
    return toast(it.effect === 'speed' ? '💨 90초 동안 빨라져요!' : '🦘 90초 동안 높이 뛰어요!');
  }
  if (!hit) return;
  const above = getBlock(hit.x, hit.y + 1, hit.z);
  if (it.mob) {
    const [x, y, z] = placeAt(hit); take(id); spawnMob(it.mob, x + .5, y, z + .5, true); SFX.pop();
    return toast(`${MOB[it.mob].name}가 나타났어요!`);
  }
  if (it.tool && it.tool.type === 'hoe' && (hit.id === BID.grass || hit.id === BID.dirt) && above === 0) {
    setBlock(hit.x, hit.y, hit.z, BID.farmland); SFX.till(); return;
  }
  if (id === 'bone_meal') return boneMeal(hit);
  if (it.plant) {
    if (hit.id !== BID.farmland || above !== 0) return toast('🌱 괭이로 만든 밭(오른쪽 클릭) 위에 심어요');
    take(id); setBlock(hit.x, hit.y + 1, hit.z, BID[`${it.plant}_0`]);
    W.crops[`${hit.x},${hit.y + 1},${hit.z}`] = { type: it.plant, t: Date.now() }; SFX.place(); return;
  }
  if (BID[id] === undefined) {
    if (it.cat === 'food') return toast(FOOD[id] ? '배가 불러요' : '🍖 이건 그냥은 못 먹어요. 요리 재료예요');
    return;
  }
  const [x, y, z] = placeAt(hit), nd = BDEF[BID[id]];
  if (y < 0 || y >= H || !inWorld(x, z)) return;
  const cur = BDEF[getBlock(x, y, z)];
  if (!(cur.key === 'air' || cur.liquid || cur.key === 'tallgrass')) return;
  const below = BDEF[getBlock(x, y - 1, z)].key;
  if (nd.cross && nd.light) {
    if (!(BDEF[getBlock(x, y - 1, z)].solid || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => BDEF[getBlock(x + a, y, z + c)].solid))) return toast(`${it.name}은(는) 바닥이나 벽에 붙여요`);
  } else if (nd.cross) {
    const ok = id === 'sugarcane' ? ['grass', 'dirt', 'sand', 'sugarcane'].includes(below)
      : id === 'mushroom' ? BDEF[BID[below]].solid : ['grass', 'dirt', 'farmland'].includes(below);
    if (!ok) return toast(`${it.name}은(는) ${id === 'sugarcane' ? '모래나 흙' : '흙이나 잔디'} 위에 심어요`);
  }
  if (id === 'cactus' && !['sand', 'cactus'].includes(below)) return toast('선인장은 모래 위에 심어요');
  if (RULES.mode === 'adventure') return toast('⛔ 모험 모드에서는 블록을 놓을 수 없어요');
  if (nd.solid) {
    const hitsBox = (bx, by, bz, hw, hh) => x + 1 > bx - hw && x < bx + hw && y + 1 > by && y < by + hh && z + 1 > bz - hw && z < bz + hw;
    if (hitsBox(P.x, P.y, P.z, .3, 1.8) || mobs.some(m => hitsBox(m.x, m.y, m.z, MOB[m.type].hw, MOB[m.type].hh))) return;
  }
  if (!creative()) take(id);   // 크리에이티브에서는 줄지 않아요
  if (id === 'chest') (W.chests = W.chests || {})[`${x},${y},${z}`] = 'placed';   // 내가 놓은 상자는 빈 상자
  setBlock(x, y, z, BID[id]); SFX.place();
  if (it.tree) W.crops[`${x},${y},${z}`] = { type: 'tree', kind: it.tree, t: Date.now() };
}
function boneMeal(hit) {
  const def = BDEF[hit.id];
  if (def.crop) { if (def.stage === 3) return; take('bone_meal'); setBlock(hit.x, hit.y, hit.z, BID[`${def.crop}_3`]); delete W.crops[`${hit.x},${hit.y},${hit.z}`]; }
  else if (def.key === 'sapling' || def.key === 'birch_sapling') { take('bone_meal'); delete W.crops[`${hit.x},${hit.y},${hit.z}`]; growTree(hit.x, hit.y, hit.z, def.it.tree); }
  else if (def.key === 'grass') {
    take('bone_meal');
    for (let k = 0; k < 14; k++) {
      const x = hit.x + ri(6) - 3, z = hit.z + ri(6) - 3, y = topAt(x, z);
      if (getBlock(x, y, z) === BID.grass && getBlock(x, y + 1, z) === 0) setBlock(x, y + 1, z, [BID.tallgrass, BID.tallgrass, BID.dandelion, BID.poppy][ri(3)]);
    }
  } else return;
  SFX.pop(); toast('✨ 쑥쑥 자랐어요!');
}

// ===================== 제작법 · 직업 블록 =====================
const RC = (out, n, inp, extra) => Object.assign({ out, n, in: inp }, extra);
const HAND = [RC('torch', 4, { coal: 1, stick: 1 }), RC('torch', 4, { charcoal: 1, stick: 1 }), RC('planks', 4, { wood: 1 }), RC('planks', 4, { birch_log: 1 }), RC('planks', 4, { spruce_log: 1 }), RC('stick', 4, { planks: 2 }),
  RC('crafting', 1, { planks: 4 }), RC('bone_meal', 3, { bone: 1 }), RC('sugar', 1, { sugarcane: 1 })];
const TOOL_INPUT = { wood: 'planks', stone: 'cobble', iron: 'iron_ingot', gold: 'gold_ingot', diamond: 'diamond' };
const TOOL_COST = { pick: 3, axe: 3, hoe: 2, shovel: 1, sword: 2 }, TOOL_STICK = { pick: 2, axe: 2, hoe: 2, shovel: 2, sword: 1 };
const CRAFT = [...HAND,
  ...ITEMS.filter(i => i.cat === 'tool').map(i => { const [m, t] = i.id.split('_'); return RC(i.id, 1, { [TOOL_INPUT[m]]: TOOL_COST[t], stick: TOOL_STICK[t] }); }),
  RC('furnace', 1, { cobble: 8 }), RC('smoker', 1, { furnace: 1, wood: 4 }), RC('blast', 1, { furnace: 1, iron_ingot: 5, stone: 3 }),
  RC('anvil', 1, { iron_block: 3, iron_ingot: 4 }), RC('brewing', 1, { cobble: 3, gold_ingot: 1 }), RC('enchant', 1, { book: 1, diamond: 2, obsidian: 4 }),
  RC('composter', 1, { planks: 7 }), RC('loom', 1, { string: 2, planks: 2 }),
  RC('bread', 1, { wheat: 3 }), RC('cookie', 8, { wheat: 2, sugar: 1 }), RC('cake', 1, { wheat: 3, sugar: 2, egg: 1 }), RC('pumpkin_pie', 1, { pumpkin: 1, sugar: 1, egg: 1 }),
  RC('golden_apple', 1, { apple: 1, gold_ingot: 8 }), RC('golden_carrot', 1, { carrot: 1, gold_ingot: 4 }),
  RC('paper', 3, { sugarcane: 3 }), RC('book', 1, { paper: 3, leather: 1 }), RC('bookshelf', 1, { planks: 6, book: 3 }),
  RC('dye_red', 1, { poppy: 1 }), RC('dye_yellow', 1, { dandelion: 1 }), RC('dye_blue', 1, { lapis: 1 }),
  RC('sandstone', 1, { sand: 4 }), RC('stonebrick', 4, { stone: 4 }), RC('hay', 1, { wheat: 9 }), RC('wool_white', 1, { string: 4 }), RC('melon', 1, { melon_slice: 9 }),
  RC('iron_block', 1, { iron_ingot: 9 }), RC('gold_block', 1, { gold_ingot: 9 }), RC('diamond_block', 1, { diamond: 9 }), RC('emerald_block', 1, { emerald: 9 }),
  RC('lapis_block', 1, { lapis: 9 }), RC('coal_block', 1, { coal: 9 }), RC('arrow', 4, { flint: 1, stick: 1, feather: 1 }),
  // ── 마인크래프트 자바 에디션 제작법 더하기 ──
  RC('ladder', 3, { stick: 7 }), RC('iron_nugget', 9, { iron_ingot: 1 }), RC('iron_ingot', 1, { iron_nugget: 9 }), RC('lantern', 1, { iron_nugget: 8, torch: 1 }),
  RC('jack_o_lantern', 1, { pumpkin: 1, torch: 1 }), RC('chest', 1, { planks: 8 }), RC('bowl', 4, { planks: 3 }),
  RC('mushroom_stew', 1, { bowl: 1, mushroom: 2 }), RC('beetroot_soup', 1, { bowl: 1, beetroot: 6 }),
  RC('tnt', 1, { gunpowder: 5, sand: 4 }), RC('flint_and_steel', 1, { iron_ingot: 1, flint: 1 }), RC('bucket', 1, { iron_ingot: 3 }),
  RC('shears', 1, { iron_ingot: 2 }), RC('bow', 1, { stick: 3, string: 3 }),
  ...['wool_white', 'wool_red', 'wool_blue', 'wool_yellow', 'wool_green', 'wool_black'].map((w) => RC('bed', 1, { [w]: 3, planks: 3 })),
  ...[['dye_red', 'wool_red'], ['dye_yellow', 'wool_yellow'], ['dye_blue', 'wool_blue'], ['dye_green', 'wool_green']].map(([d, w]) => RC(w, 1, { wool_white: 1, [d]: 1 })),
  RC('cut_sandstone', 4, { sandstone: 4 }), RC('bone_block', 1, { bone_meal: 9 }), RC('bone_meal', 9, { bone_block: 1 }),
  ...[['leather', 'leather'], ['golden', 'gold_ingot'], ['iron', 'iron_ingot'], ['diamond', 'diamond']].flatMap(([m, mat]) =>
    [['helmet', 5], ['chestplate', 8], ['leggings', 7], ['boots', 4]].map(([slot, n]) => RC(`${m}_${slot}`, 1, { [mat]: n }))),
];
const SMELT = [['stone', 'smooth_stone'], ['iron', 'iron_ingot'], ['gold', 'gold_ingot'], ['copper', 'copper_ingot'], ['sand', 'glass'], ['clay', 'bricks'], ['cobble', 'stone'],
  ['pork', 'cooked_pork'], ['beef', 'steak'], ['chicken', 'cooked_chicken'], ['mutton', 'cooked_mutton'], ['potato', 'baked_potato'],
  ['wood', 'charcoal'], ['birch_log', 'charcoal'], ['spruce_log', 'charcoal'], ['cactus', 'dye_green']];
const FOOD_IN = ['pork', 'beef', 'chicken', 'mutton', 'potato'], ORE_IN = ['iron', 'gold', 'copper'];
const FUEL = { coal: 8, charcoal: 8, coal_block: 80, planks: 2, wood: 2, birch_log: 2, spruce_log: 2, stick: 1 };
const STATIONS = {
  hand: { title: '🎒 손으로 만들기', recipes: HAND },
  crafting: { note: '목수의 제작대: 도구, 블록, 요리, 직업 블록을 만들어요', recipes: CRAFT },
  furnace: { note: '요리사의 화로: 연료를 넣고 굽거나 녹여요', recipes: SMELT.map(([a, b]) => RC(b, 1, { [a]: 1 }, { fuel: 1 })) },
  smoker: { note: '정육점 주인 보너스: 고기와 감자가 2배로 구워져요!', recipes: SMELT.filter(([a]) => FOOD_IN.includes(a)).map(([a, b]) => RC(b, 2, { [a]: 1 }, { fuel: 1 })) },
  blast: { note: '대장장이 보너스: 철·금·구리 광석에서 주괴가 2개씩 나와요!', recipes: SMELT.filter(([a]) => ORE_IN.includes(a)).map(([a, b]) => RC(b, 2, { [a]: 1 }, { fuel: 1 })) },
  anvil: { note: '무기 장인 보너스: 검과 화살을 싸게 만들어요', recipes: [RC('wood_sword', 1, { planks: 1, stick: 1 }), RC('stone_sword', 1, { cobble: 1, stick: 1 }),
    RC('iron_sword', 1, { iron_ingot: 1, stick: 1 }), RC('diamond_sword', 1, { diamond: 1, stick: 1 }), RC('arrow', 8, { flint: 1, stick: 1, feather: 1 }),
    RC('iron_ingot', 9, { iron_block: 1 }), RC('gold_ingot', 9, { gold_block: 1 })] },
  brewing: { note: '약초꾼의 양조대: 마시면 90초 동안 힘이 생겨요', recipes: [RC('potion_speed', 1, { sugar: 2, glass: 1 }), RC('potion_jump', 1, { golden_carrot: 1, glass: 1 })] },
  composter: { note: '농부의 퇴비통: 식물 3개로 뼛가루를 만들어요 (뼛가루 = 작물이 바로 자라요)',
    recipes: ['wheat_seeds', 'beet_seeds', 'leaf', 'birch_leaf', 'spruce_leaf', 'apple', 'potato', 'carrot', 'melon_slice', 'sapling', 'wheat', 'beetroot'].map(id => RC('bone_meal', 1, { [id]: 3 })) },
  loom: { note: '양치기의 베틀: 흰 양털을 물들여요', recipes: [RC('wool_red', 1, { wool_white: 1, dye_red: 1 }), RC('wool_yellow', 1, { wool_white: 1, dye_yellow: 1 }),
    RC('wool_blue', 1, { wool_white: 1, dye_blue: 1 }), RC('wool_green', 1, { wool_white: 1, dye_green: 1 }), RC('wool_black', 1, { wool_white: 1, coal: 1 }), RC('string', 4, { wool_white: 1 })] },
  enchant: { note: '마법사의 마법 부여대: 청금석으로 도구의 "효율"을 올려요 (더 빨리 캐요)', special: 'enchant' },
};
let panel = null;   // 열린 창 이름
const icon = id => `<img src="${itemIcon(id)}">`;
function maxTimes(r) {
  let m = 64;
  for (const k in r.in) m = Math.min(m, Math.floor(count(k) / r.in[k]));
  if (r.fuel) m = Math.min(m, S.fuel);
  return m;
}
function craft(r, times) {
  times = Math.min(times, maxTimes(r)); if (times <= 0) return;
  for (const k in r.in) take(k, r.in[k] * times);
  if (r.fuel) S.fuel -= times;
  give(r.out, r.n * times); SFX.craft();
}
function recipeHTML(r, i) {
  const can = maxTimes(r);
  const ins = Object.entries(r.in).map(([k, n]) => `<span class="chip ${count(k) < n ? 'short' : ''}">${icon(k)}${nameOf(k)} ${count(k)}/${n}</span>`).join('');
  return `<div class="rec ${can ? '' : 'no'}"><div class="out">${icon(r.out)}${nameOf(r.out)} ×${r.n}</div>${ins}${r.fuel ? '<span class="chip">🔥 1</span>' : ''}
    <div class="btns"><button data-r="${i}" data-t="1" ${can ? '' : 'disabled'}>만들기</button><button data-r="${i}" data-t="64" ${can > 1 ? '' : 'disabled'}>최대 ${can > 1 ? can : ''}</button></div></div>`;
}
function stationBody(name) {
  const st = STATIONS[name];
  if (st.special === 'enchant') {
    const tools = ITEMS.filter(i => i.cat === 'tool' && count(i.id) > 0);
    return `<div class="note">${st.note}</div><div class="chip">${icon('lapis')} 청금석 ${count('lapis')}개</div><div class="recipes">` +
      (tools.length ? tools.map(t => { const lv = S.ench[t.id] || 0, cost = 2 * (lv + 1);
        return `<div class="rec"><div class="out">${icon(t.id)}${t.name} ${'★'.repeat(lv) || '(효율 없음)'}</div>
          <div class="btns">${lv >= 5 ? '<b>최고 단계!</b>' : `<button data-ench="${t.id}" ${count('lapis') >= cost ? '' : 'disabled'}>효율 +1 (청금석 ${cost})</button>`}</div></div>`; }).join('')
        : '<p>마법을 걸 도구가 없어요. 수학 게임이나 제작대에서 도구를 얻어 오세요!</p>') + '</div>';
  }
  const list = st.recipes.map((r, i) => [r, i]).sort((a, b) => (maxTimes(b[0]) > 0) - (maxTimes(a[0]) > 0));
  let h = st.note ? `<div class="note">${st.note}</div>` : '';
  if (st.recipes.some(r => r.fuel)) {
    h += `<div class="row"><b>🔥 연료: ${S.fuel}번 구울 수 있어요</b>` + Object.entries(FUEL).filter(([k]) => count(k) > 0)
      .map(([k, v]) => `<button data-fuel="${k}">${icon(k).replace('<img', '<img style="width:20px;height:20px;vertical-align:middle"')} ${nameOf(k)} 넣기 (+${v})</button>`).join('') + '</div>';
  }
  return h + '<div class="recipes">' + list.map(([r, i]) => recipeHTML(r, i)).join('') + '</div>';
}
function openPanel(name, title, body) {
  panel = name; mining = false; releaseAll();
  $('pTitle').textContent = title; $('pBody').innerHTML = body;
  $('panel').classList.remove('hidden'); $('menu').classList.add('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}
function openStation(name) {
  const it = ITEM[name];
  openPanel(name, name === 'hand' ? STATIONS.hand.title : `${it.name} · ${it.job}`, stationBody(name));
}
function refreshPanel() {
  if (!panel || panel === 'chest') return;
  if (panel === 'worlds') return openWorlds();
  if (panel === 'together') return Net.openPanel();
  const scroll = $('pBody').parentElement.scrollTop;
  $('pBody').innerHTML = panel === 'inv' ? invBody() : stationBody(panel);
  $('pBody').parentElement.scrollTop = scroll;
}
function closePanel(relock) {
  panel = null; $('panel').classList.add('hidden');
  if (relock) enterPlay(); else $('menu').classList.remove('hidden');
}
$('pBody').addEventListener('click', e => {
  const b = e.target.closest('button'); const cell = e.target.closest('[data-item]'); const slot = e.target.closest('[data-slot]');
  if (slot) { sel = +slot.dataset.slot; renderHotbar(); return refreshPanel(); }
  if (cell) {
    const id = cell.dataset.item, old = S.hotbar.indexOf(id);
    if (old >= 0) S.hotbar[old] = S.hotbar[sel];
    S.hotbar[sel] = id; dirtyS = true; renderHotbar(); return refreshPanel();
  }
  if (!b) return;
  if (b.dataset.shared) return showShared();
  if (b.dataset.loot) return takeLoot();
  if (b.dataset.w) return worldAction(b.dataset.w, b.dataset.id);
  if (b.dataset.net) return Net.action(b.dataset.net, b.dataset.id);
  if (b.dataset.take) return takeShared(b.dataset.take, +b.dataset.n);
  if (b.dataset.r !== undefined) { const st = STATIONS[panel === 'inv' ? 'hand' : panel]; craft(st.recipes[+b.dataset.r], +b.dataset.t); }
  if (b.dataset.fuel) { const k = b.dataset.fuel; if (take(k)) { S.fuel += FUEL[k]; dirtyS = true; SFX.pop(); } }
  if (b.dataset.ench) { const id = b.dataset.ench, lv = S.ench[id] || 0; if (take('lapis', 2 * (lv + 1))) { S.ench[id] = lv + 1; dirtyS = true; SFX.drink(); toast(`✨ ${nameOf(id)} 효율 ${lv + 1}단계!`); } }
  refreshPanel();
});
$('pClose').addEventListener('click', () => closePanel(true));

// ===================== 📦 보물 상자 =====================
// 땅 위와 동굴 속에 가끔 있어요. 처음 열 때 안의 물건이 정해져요 (자리마다 늘 같아요). 동굴 상자가 더 좋아요.
const LOOT_COMMON = [['bread', 1, 3], ['apple', 1, 3], ['coal', 2, 8], ['iron_ingot', 1, 4], ['copper_ingot', 2, 6], ['wheat', 2, 6], ['string', 1, 4], ['bone', 1, 4],
  ['rotten_flesh', 1, 4], ['gunpowder', 1, 3], ['arrow', 2, 8], ['cooked_pork', 1, 3], ['carrot', 1, 4], ['potato', 1, 4], ['wheat_seeds', 2, 5], ['book', 1, 2], ['stick', 2, 6]];
const LOOT_GOOD = [['diamond', 1, 3], ['gold_ingot', 2, 5], ['golden_apple', 1, 1], ['emerald', 1, 4], ['iron_pick', 1, 1], ['iron_sword', 1, 1], ['diamond_pick', 1, 1],
  ['diamond_sword', 1, 1], ['obsidian', 1, 3], ['potion_speed', 1, 1], ['potion_jump', 1, 1], ['egg_cow', 1, 1], ['egg_pig', 1, 1], ['lapis', 3, 8], ['iron_block', 1, 1],
  ['golden_carrot', 1, 3], ['cake', 1, 1]];
let chestOpen = null;
function rollLoot(key, cave) {
  const r = mkRnd('chest' + key + SEED), got = {};
  for (let i = 0, n = 4 + Math.floor(r() * 5); i < n; i++) {
    const pool = r() < (cave ? .4 : .25) ? LOOT_GOOD : LOOT_COMMON, [id, a, b] = pool[Math.floor(r() * pool.length)];
    if (ITEM[id]) got[id] = (got[id] || 0) + a + Math.floor(r() * (b - a + 1));
  }
  return got;
}
function showChest(key, loot) { // 상자 안 보여 주기 (손님은 주인이 알려 준 내용으로)
  chestOpen = { key, loot };
  SFX.pop();
  openPanel('chest', '📦 보물 상자', `<div class="grid">${Object.entries(loot).map(([id, n]) => `<div class="cell" title="${nameOf(id)}">${icon(id)}<b>${n}</b><div>${nameOf(id)}</div></div>`).join('')}</div>
    <div class="row"><button class="go" data-loot="1">🎒 모두 가방에 넣기</button></div>`);
}
function openChest(hit) {
  const key = `${hit.x},${hit.y},${hit.z}`;
  W.chests = W.chests || {};
  if (W.chests[key]) { SFX.pop(); return toast('📦 빈 상자예요'); }
  if (isGuest()) return Net.send({ k: 'chest', key, cave: hit.y < topAt(hit.x, hit.z) - 3 });
  const loot = rollLoot(key, hit.y < topAt(hit.x, hit.z) - 3);
  chestOpen = { key, loot };
  SFX.pop();
  openPanel('chest', '📦 보물 상자', `<div class="grid">${Object.entries(loot).map(([id, n]) => `<div class="cell" title="${nameOf(id)}">${icon(id)}<b>${n}</b><div>${nameOf(id)}</div></div>`).join('')}</div>
    <div class="row"><button class="go" data-loot="1">🎒 모두 가방에 넣기</button></div>`);
}
function takeLoot() {
  if (!chestOpen) return;
  Object.entries(chestOpen.loot).forEach(([id, n]) => give(id, n));
  W.chests[chestOpen.key] = 'empty'; dirtyW = true;
  if (isGuest()) Net.send({ k: 'chestTaken', key: chestOpen.key });
  chestOpen = null;
  SFX.craft(); closePanel(true);
}

// ===================== 🌍 세상 고르기 · 새 세상 만들기 =====================
// 세상마다 땅·위치·규칙이 따로 저장돼요. 가방(아이템)은 수학 게임과 같이 써서 모든 세상이 같아요.
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function openWorlds() {
  if (window.Net && Net.room) return toast('🌐 같이하기 중에는 세상을 바꿀 수 없어요. 같이하기를 먼저 끝내요');
  const meta = M50.worlds(), when = (t) => t ? new Date(t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  const list = meta.worlds.map((w) => `<div class="rec ${w.id === meta.active ? '' : ''}">
    <div class="out">${w.id === meta.active ? '▶ ' : ''}${esc(w.name)}</div>
    <span style="font-size:13px">씨앗 ${esc(w.seed ?? SEED)} · ${when(w.t)}${w.id === meta.active ? ' · <b>지금 여기</b>' : ''}</span>
    <span class="btns">${w.id === meta.active ? '' : `<button class="go" data-w="go" data-id="${w.id}">들어가기</button>`}
      <button data-w="rename" data-id="${w.id}">이름 바꾸기</button>${w.id === meta.active ? '' : `<button data-w="del" data-id="${w.id}">🗑 지우기</button>`}</span></div>`).join('');
  const full = meta.worlds.length >= M50.MAX_WORLDS;
  openPanel('worlds', '🌍 세상 고르기', `<div class="recipes">${list}</div>
    <h2 style="margin-top:16px">➕ 새 세상 만들기 ${full ? `<small style="font-size:13px">(세상은 ${M50.MAX_WORLDS}개까지예요)</small>` : ''}</h2>
    <div class="row">이름 <input id="wName" maxlength="20" placeholder="새로운 세상" style="font:inherit;padding:6px;width:180px">
      씨앗 <input id="wSeed" maxlength="20" placeholder="비우면 아무거나" style="font:inherit;padding:6px;width:150px"></div>
    <div class="row">게임 모드 <select id="wMode" style="font:inherit;padding:6px"><option value="survival">서바이벌</option><option value="creative">크리에이티브</option><option value="adventure">모험</option></select>
      난이도 <select id="wDiff" style="font:inherit;padding:6px"><option value="peaceful">평화로움</option><option value="easy" selected>쉬움</option><option value="normal">보통</option><option value="hard">어려움</option></select>
      <button class="go" data-w="new" ${full ? 'disabled' : ''}>🌱 새 세상 만들기</button></div>
    <p style="font-size:13px">지금 세상은 저장되고 언제든 다시 들어올 수 있어요. 가방은 모든 세상이 같이 써요.</p>`);
}
// 씨앗: 숫자면 그대로, 글자면 숫자로 바꿔요 (마인크래프트처럼)
function seedOf(t) {
  t = String(t || '').trim();
  if (!t) return 1 + Math.floor(Math.random() * 1e6);
  if (/^-?\d+$/.test(t)) return Math.abs(parseInt(t, 10)) % 2147483647 || 1;
  let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h) % 2147483647 || 1;
}
async function worldAction(act, id) {
  try {
    if (act === 'go') { saveNow(); toast('🌍 세상을 바꾸는 중…'); await M50.switchTo(id); }
    else if (act === 'new') {
      const name = $('wName').value.trim() || '새로운 세상';
      saveNow(); toast('🌱 새 세상을 만드는 중…');
      await M50.create({ name, seed: seedOf($('wSeed').value), mode: $('wMode').value, difficulty: $('wDiff').value });
    } else if (act === 'rename') {
      const w = M50.worlds().worlds.find((x) => x.id === id), name = prompt('새 이름 (20자까지)', w ? w.name : '');
      if (name && name.trim()) { await M50.rename(id, name.trim().slice(0, 20)); showWorldName(); openWorlds(); }
    } else if (act === 'del') {
      const w = M50.worlds().worlds.find((x) => x.id === id);
      if (w && confirm(`'${w.name}' 세상을 지울까요? 이 세상에 지은 것이 모두 사라지고 되돌릴 수 없어요. (가방은 그대로예요)`)) { await M50.remove(id); openWorlds(); }
    }
  } catch (e) { toast('⚠️ ' + e.message); }
}
function showWorldName() { const m = M50.worlds(), w = m.worlds.find((x) => x.id === m.active); $('worldName').textContent = w ? w.name : ''; }
$('saveWorld').onclick = async () => {
  saveNow();
  try { await M50.push(); toast('💾 저장했어요! 다음에 이 자리에서 이어서 해요'); } catch (e) { toast('⚠️ 계정에 저장하지 못했어요 (이 컴퓨터에는 저장됐어요)'); }
};
$('worlds').onclick = openWorlds;
$('together').onclick = () => window.Net && Net.openPanel();
showWorldName();

// ===================== 가방 (E) =====================
function invBody() {
  const bar = S.hotbar.map((id, i) => `<div class="slot ${i === sel ? 'sel' : ''} ${id && !count(id) ? 'empty' : ''}" data-slot="${i}">${id ? icon(id) + `<b>${count(id) || ''}</b>` : ''}</div>`).join('');
  const own = CAT_INFO.map(([cat, title]) => {
    const list = ITEMS.filter(i => i.cat === cat && count(i.id) > 0);
    return list.length ? `<div class="cat">${title}</div>` + list.map(i => `<div class="cell" data-item="${i.id}" title="${i.name}">${icon(i.id)}<b>${count(i.id)}</b><div>${i.name}</div></div>`).join('') : '';
  }).join('');
  return `<div class="invwrap"><div><b>단축 칸</b> (칸을 고르고 아래 아이템을 누르면 들어가요)<div id="invbar">${bar}</div>
    <div class="grid">${own || '<p>가방이 비었어요. 수학 문제를 풀거나 블록을 캐 보세요!</p>'}</div>
    <div class="note" style="margin-top:10px">📦 블록 마당 가방의 블록(끝말잇기·타자연습에서 모은 것)을 이 땅으로 가져올 수 있어요. 한 번 가져오면 되돌릴 수 없어요.
      <div id="shared"><button data-shared="load">📦 블록 마당 블록 보기</button></div></div></div>
    <div><b>🎒 손으로 만들기</b> (제작대가 있으면 더 많이 만들 수 있어요)<div class="recipes">${STATIONS.hand.recipes.map((r, i) => recipeHTML(r, i)).join('')}</div></div></div>`;
}
function openInv() { openPanel('inv', '🎒 가방', invBody()); }
// 📦 블록 마당 공용 가방 → 만들기 땅 (한 방향만. m50store.js)
async function showShared() {
  const box = $('shared'); if (!box) return;
  box.textContent = '불러오는 중…';
  try {
    const list = await M50.sharedBlocks();
    box.innerHTML = list.length ? list.map((x) => `<div class="rec">${icon(x.to)} <b>${x.name}</b> ${x.n}개
      <span class="btns"><button data-take="${x.from}" data-n="1">1개</button><button data-take="${x.from}" data-n="10">10개</button><button data-take="${x.from}" data-n="${x.n}">전부</button></span></div>`).join('')
      : '가져올 수 있는 블록이 없어요. (잔디·흙·나무·돌·광석·유리·제작대·화로 같은 블록만 옮길 수 있어요)';
  } catch (e) { box.textContent = '불러오지 못했어요: ' + e.message; }
}
async function takeShared(from, n) {
  try {
    const k = await M50.takeShared(from, n);
    if (k) { give(M50.BRIDGE[from][0], k); saveNow(); SFX.pop(); }
  } catch (e) { toast('가져오지 못했어요: ' + e.message); }
  showShared();
}

// ===================== 화면 표시 =====================
function renderHotbar() {
  $('hotbar').innerHTML = S.hotbar.map((id, i) => {
    const n = id ? count(id) : 0, ench = id && S.ench[id] ? `<small>${'★'.repeat(S.ench[id])}</small>` : '';
    return `<div class="slot ${i === sel ? 'sel' : ''} ${id && !n ? 'empty' : ''}" title="${id ? nameOf(id) : ''}">${id ? icon(id) : ''}${ench}${n > 1 ? `<b>${n}</b>` : ''}</div>`;
  }).join('');
}
function toast(msg) {
  const d = document.createElement('div'); d.textContent = msg; $('toasts').appendChild(d);
  setTimeout(() => d.remove(), 3000);
  while ($('toasts').children.length > 5) $('toasts').firstChild.remove();
}
let infoTimer = 0, fps = 0, frames = 0;
function renderInfo(dt) {
  frames++; infoTimer += dt; if (infoTimer < .25) return;
  fps = Math.round(frames / infoTimer); frames = 0; infoTimer = 0;
  const x = Math.floor(P.x), z = Math.floor(P.z), b = inWorld(x, z) ? terrain(x, z).biome : 'ocean';
  const h = held();
  const ap = armorPoints();
  $('info').innerHTML = `📍 ${x}, ${Math.floor(P.y)}, ${z} · ${BIOME_KO[b]}${ap ? ` · 🛡️ ${ap}` : ''}<br>✋ ${h ? nameOf(h) : '맨손'}${h && S.ench[h] ? ' ★' + S.ench[h] : ''}<br><span style="opacity:.7">${fps} fps</span>`;
  const now = performance.now(), ef = [];
  if (eff.speed > now) ef.push(`💨 신속 ${Math.ceil((eff.speed - now) / 1000)}초`);
  if (eff.jump > now) ef.push(`🦘 도약 ${Math.ceil((eff.jump - now) / 1000)}초`);
  for (const k in effx) if (hasEff(k)) ef.push(`✨ ${EFFECT_KO[k] || k}${effx[k].amp ? ' ' + (effx[k].amp + 1) : ''} ${effx[k].until === Infinity ? '∞' : Math.ceil((effx[k].until - now) / 1000) + '초'}`);
  const t = Math.floor(RULES.time), hh = Math.floor((t / 1000 + 6) % 24), mm = Math.floor((t % 1000) * .06);
  ef.push(`${t >= 12500 && t < 23000 ? '🌙' : '☀️'} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}${RULES.weather === 'rain' ? ' 🌧' : RULES.weather === 'thunder' ? ' ⛈' : ''}`);
  $('effects').innerHTML = ef.join('<br>');
}

// ===================== 입력 =====================
let R = 5;   // 보이는 거리 (청크)
$('rdVal').textContent = R;
$('rdDown').onclick = () => { R = Math.max(2, R - 1); $('rdVal').textContent = R; };
$('rdUp').onclick = () => { R = Math.min(10, R + 1); $('rdVal').textContent = R; };
$('mute').textContent = S.muted ? '🔇' : '🔊';
$('mute').onclick = () => { S.muted = !S.muted; dirtyS = true; $('mute').textContent = S.muted ? '🔇' : '🔊'; };
// 마우스 잠금(포인터 락)이 안 되는 곳(앱 미리보기 창 등)에서는 "끌어서 둘러보기"로 바꿔요
let dragMode = false;
let chatOpen = false;   // 채팅·명령어 창 (cheats.js)
const playing = () => !panel && !chatOpen && !dead && (document.pointerLockElement === canvas || dragMode);
function enterPlay() {
  if (dragMode) { $('menu').classList.add('hidden'); return; }
  try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(startDragMode); } catch (e) { startDragMode(); }
}
function startDragMode() {
  if (dragMode) return;
  dragMode = true; $('menu').classList.add('hidden');
  toast('🖱️ 마우스를 누른 채 끌거나 화살표 키로 둘러보세요 (Esc = 메뉴)');
}
document.addEventListener('pointerlockerror', startDragMode);
$('play').onclick = enterPlay;
$('toMath').onclick = () => { saveNow(); M50.go('index.html'); };
$('saveQuit').onclick = () => { saveNow(); M50.go('../index.html'); };   // 💾 저장하고 끝내기: 지금 자리를 기억해요
$('deadQuit').onclick = () => { respawn(); saveNow(); M50.go('../index.html'); };
$('respawn').onclick = respawn;
// Esc 메뉴의 난이도 버튼
const DIFF_NOTE = { peaceful: '☮️ 몬스터가 없고, 배고프지 않고, 하트가 저절로 차요', easy: '🧟 밤의 땅 위와 어두운 동굴에 몬스터가 조금 나와요. 몬스터가 약해요',
  normal: '🧟 마인크래프트 기본 난이도예요', hard: '💀 몬스터가 많고 세요. 굶으면 쓰러질 수도 있어요' };
function drawDiff() {
  document.querySelectorAll('[data-diff]').forEach((b) => b.classList.toggle('go', b.dataset.diff === RULES.difficulty));
  $('diffNote').textContent = DIFF_NOTE[RULES.difficulty];
}
document.querySelectorAll('[data-diff]').forEach((b) => b.onclick = () => { if (isGuest()) return toast('난이도는 세상 주인이 정해요'); RULES.difficulty = b.dataset.diff; dirtyW = true; drawDiff(); SFX.pop(); });
drawDiff();
$('toSpawn').onclick = () => { toSpawn(); enterPlay(); };
canvas.addEventListener('click', () => { if (!playing() && !panel) enterPlay(); });
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === canvas) $('menu').classList.add('hidden');
  else { mining = false; releaseAll(); if (!panel && !dragMode && !chatOpen && !dead) $('menu').classList.remove('hidden'); }
});
document.addEventListener('mousemove', e => {
  if (panel) return;
  if (document.pointerLockElement === canvas) {
    P.yaw -= e.movementX * .0022; P.pitch = Math.max(-1.55, Math.min(1.55, P.pitch - e.movementY * .0022));
  } else if (dragMode && e.buttons) {
    P.yaw -= e.movementX * .006; P.pitch = Math.max(-1.55, Math.min(1.55, P.pitch - e.movementY * .006));
  }
});
canvas.addEventListener('mousedown', e => {
  if (!playing()) return;
  if (e.button === 0) { if (target && target.mob) attack(target.mob); else if (target && target.peer) Net.pvp(target.peer); else mining = true; }
  if (e.button === 2) useItem();
});
addEventListener('mouseup', e => { if (e.button === 0) { mining = false; mineProg = 0; mineKey = null; } });
canvas.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { if (!playing()) return; sel = (sel + (e.deltaY > 0 ? 1 : 8)) % 9; renderHotbar(); });
addEventListener('keydown', e => {
  if (chatOpen || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;   // 글자 칸에 쓰는 중   // 채팅 창이 키를 받아요 (cheats.js)
  if ((e.code === 'KeyT' || e.code === 'Slash') && playing()) { e.preventDefault(); openChat(e.code === 'Slash' ? '/' : ''); return; }
  if (e.code === 'KeyE') { if (panel) closePanel(true); else if (playing()) openInv(); return; }
  if (e.code === 'Escape') {
    if (panel) closePanel(false);
    else if (dragMode && !$('menu').classList.contains('hidden')) enterPlay();
    else if (dragMode) { mining = false; $('menu').classList.remove('hidden'); }
    return;
  }
  if (!playing() || !$('menu').classList.contains('hidden')) return;
  keys[e.code] = true;
  if (/^Digit[1-9]$/.test(e.code)) { sel = +e.code.slice(5) - 1; renderHotbar(); }
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  if (e.code === 'Space' && !e.repeat && (creative() || RULES.mode === 'spectator')) { // 스페이스 두 번: 날기 켜고 끄기
    if (now0() - lastSpace < 300) { P.fly = RULES.mode === 'spectator' || !P.fly; P.vy = 0; toast(P.fly ? '🕊️ 날기 (스페이스 위 · 시프트 아래)' : '날기 끝'); }
    lastSpace = now0();
  }
});
// 키에서 손을 떼면 멈춰요. 한글 입력기가 켜져 있으면 손을 뗄 때 알림이 이상하게 오는 일이 있어서 (키 이름 'ㅈ', 'Process' …),
// 그럴 때는 움직이는 키를 모두 놓은 것으로 쳐요.
const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const JAMO_KEY = { 'ㅈ': 'KeyW', 'ㅉ': 'KeyW', 'ㅁ': 'KeyA', 'ㄴ': 'KeyS', 'ㅇ': 'KeyD', w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD' };
const releaseAll = () => { for (const k in keys) keys[k] = false; };
addEventListener('keyup', e => {
  keys[e.code] = false;
  const j = JAMO_KEY[(e.key || '').toLowerCase()]; if (j) keys[j] = false;
  if (!e.code || e.keyCode === 229 || e.key === 'Process' || e.isComposing) MOVE_KEYS.forEach((c) => { keys[c] = false; });
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { releaseAll(); mining = false; } });
let lastSpace = 0; const now0 = () => performance.now();
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mining = false; });
addEventListener('beforeunload', saveNow);
setInterval(() => { if (dirtyS || dirtyW) saveNow(); }, 5000);
setInterval(() => { dirtyW = true; }, 60000);   // 1분마다 동물 위치도 저장해요

// ===================== 매 프레임 =====================
function update(dt) {
  const now = performance.now();
  attackCD = Math.max(0, attackCD - dt);
  if (!$('menu').classList.contains('hidden')) { releaseAll(); if (NET()) simWorld(dt); return; }
  if (panel || chatOpen) releaseAll();   // 창이 열려 있으면 걷지 않아요   // 메뉴가 열려 있으면 멈춰요 (같이하기 중에는 세상은 계속 돌아가요)
  // 화살표 키로도 둘러볼 수 있어요
  if (keys.ArrowLeft) P.yaw += 2.2 * dt; if (keys.ArrowRight) P.yaw -= 2.2 * dt;
  if (keys.ArrowUp) P.pitch = Math.min(1.55, P.pitch + 1.6 * dt); if (keys.ArrowDown) P.pitch = Math.max(-1.55, P.pitch - 1.6 * dt);
  // 걷기
  if (dead) return;
  if (RULES.advance_time) RULES.time = (RULES.time + dt * 20) % 24000;
  const hungry = survivalLike() && P.food <= 6;
  const run = (keys.ShiftLeft || keys.ShiftRight) && !hungry && !P.fly, speed = (P.fly ? (keys.ControlLeft ? 21 : 10.9) : run ? 5.6 : 4.3) * (eff.speed > now ? 1.4 : 1) * (hasEff('slowness') ? .7 : 1);
  let fx = 0, fz = 0;
  if (keys.KeyW) fz += 1; if (keys.KeyS) fz -= 1; if (keys.KeyA) fx -= 1; if (keys.KeyD) fx += 1;
  const len = Math.hypot(fx, fz) || 1, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  let vx = (fz * -sy + fx * cy) / len * speed, vz = (fz * -cy + fx * -sy) / len * speed;
  vx += P.kx || 0; vz += P.kz || 0; P.kx = (P.kx || 0) * Math.pow(.01, dt); P.kz = (P.kz || 0) * Math.pow(.01, dt);   // 맞으면 밀려나요
  const water = liquidAt(P.x, P.y + .4, P.z), ox = P.x, oz = P.z, wasGround = P.ground;
  const onLadder = !P.fly && [P.y + .1, P.y + 1].some((yy) => BDEF[getBlock(Math.floor(P.x), Math.floor(yy), Math.floor(P.z))].climb);
  if (onLadder) { // 사다리: W·스페이스 오르기, 시프트 붙잡고 멈추기, 가만히 있으면 천천히 내려가요
    P.vy = keys.Space || keys.KeyW ? 3 : keys.ShiftLeft || keys.ShiftRight ? 0 : -2;
  } else if (P.fly) { // 날기 (크리에이티브·관전자): 스페이스 위, 시프트 아래
    P.vy = (keys.Space ? 8 : 0) - (keys.ShiftLeft || keys.ShiftRight ? 8 : 0);
  } else if (water) {
    vx *= .6; vz *= .6;
    P.vy = keys.Space ? Math.min(P.vy + 22 * dt, 3.2) : Math.max(P.vy - 8 * dt, -2.5);
  } else {
    P.vy = Math.max(P.vy - 28 * dt, -40);
    if (hasEff('slow_falling')) P.vy = Math.max(P.vy, -2);
    if (hasEff('levitation')) P.vy = 1 + effx.levitation.amp;
    if (keys.Space && P.ground) { P.vy = 8.4 * (eff.jump > now ? 1.35 : 1); P.ground = false; exhaust(run ? .2 : .05); }
  }
  if (RULES.mode === 'spectator') { P.x += vx * dt; P.y += P.vy * dt; P.z += vz * dt; } // 관전자: 벽을 뚫고 다녀요
  else if (collides(P.x, P.y, P.z, .3, 1.8)) P.y += Math.min(1, 6 * dt);   // 블록 안에 끼면 위로 빠져나와요
  else moveEntity(P, vx * dt, P.vy * dt, vz * dt, .3, 1.8);
  // 떨어진 높이 (물에 떨어지거나 날 때는 안 다쳐요)
  if (P.fly || water || onLadder || hasEff('slow_falling')) fallTop = P.y;
  else if (!P.ground) fallTop = Math.max(fallTop, P.y);
  if (P.ground && !wasGround && !P.fly) { const drop = fallTop - P.y; if (drop > 3.5 && RULES.fall_damage) hurt(Math.floor(drop - 3), 'fall'); }
  if (P.ground) { fallTop = P.y; if (P.fly && RULES.mode !== 'spectator') P.fly = false; }
  survive(dt, Math.hypot(P.x - ox, P.z - oz), run && (fx || fz));
  P.x = Math.max(.31, Math.min(WORLD - .31, P.x)); P.z = Math.max(.31, Math.min(WORLD - .31, P.z));
  if (P.y < -20) { if (survivalLike()) { P.hp = 0; die('void'); return; } toast('😵 떨어졌어요! 처음 자리로 돌아가요'); toSpawn(); }
  findTarget();
  // 부수기 (꾹 누르고 있기)
  $('mine').style.display = 'none';
  if (mining && target && target.block && (RULES.mode === 'adventure' || RULES.mode === 'spectator')) { mining = false; toast(`⛔ ${MODE_KO[RULES.mode]} 모드에서는 블록을 부술 수 없어요`); }
  if (mining && target && target.block) {
    const k = target.x + ',' + target.y + ',' + target.z, def = BDEF[target.id];
    if (k !== mineKey) { mineKey = k; mineProg = 0; }
    const t = breakTime(def, held());
    if (t === Infinity) { $('mine').style.display = 'block'; $('mineBar').style.width = '0'; }
    else {
      mineProg += dt / t; digTick -= dt; if (digTick <= 0) { SFX.dig(); digTick = .25; }
      $('mine').style.display = 'block'; $('mineBar').style.width = Math.min(100, mineProg * 100) + '%';
      if (mineProg >= 1) { breakBlock(target.x, target.y, target.z); mineProg = 0; mineKey = null; }
    }
  } else if (!mining) { mineProg = 0; mineKey = null; }
  simWorld(dt);
  if (mobs.some((m) => m.dead)) mobs = mobs.filter((m) => !m.dead);
}
// 몹·화살 (손님은 주인이 보낸 것을 보여 주기만 해요)
function simWorld(dt) {
  if (isGuest()) Net.guestMobs(dt);
  else { updateMobs(dt); naturalSpawn(dt); hostileSpawn(dt); updateArrows(dt); }
  updateFuses(dt); updateMyArrows(dt);
}
let neededList = [], lastPC = '';
function scheduleChunks() {
  const pcx = Math.floor(P.x) >> 4, pcz = Math.floor(P.z) >> 4, key = pcx + ',' + pcz + ',' + R;
  if (key !== lastPC) {
    lastPC = key; neededList = [];
    for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++)
      if (dx * dx + dz * dz <= R * R + 1) neededList.push([pcx + dx, pcz + dz, dx * dx + dz * dz]);
    neededList.sort((a, b) => a[2] - b[2]);
    for (const [k, c] of chunks) if (Math.max(Math.abs(c.cx - pcx), Math.abs(c.cz - pcz)) > R + 2) {
      if (c.mesh) gl.deleteBuffer(c.mesh.buf); if (c.water) gl.deleteBuffer(c.water.buf); chunks.delete(k); urgent.delete(c);
    }
  }
  for (const c of urgent) if (chunks.has(ck(c.cx, c.cz))) buildMesh(c);
  urgent.clear();
  const until = performance.now() + 7;
  for (const [cx, cz] of neededList) {
    if (performance.now() > until) break;
    const c = getChunk(cx, cz); if (c && c.dirty) buildMesh(c);
  }
}
function render() {
  const w = canvas.clientWidth * devicePixelRatio, h = canvas.clientHeight * devicePixelRatio;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h);
  const eye = eyePos(), d = lookDir(), under = liquidAt(eye[0], eye[1], eye[2]);
  const ex = Math.floor(eye[0]), ez = Math.floor(eye[2]), deep = eye[1] < topAt(ex, ez) - 3 && !hasEff('night_vision');
  caveDark += ((deep ? .22 : 1) - caveDark) * .05;
  const L = Math.max(.12, daylight() * caveDark), rain = RULES.weather !== 'clear';
  // 가까운 빛 16개
  const near = [];
  for (const k of lights) { const [a, b, c] = k.split(',').map(Number), d2 = (a - eye[0]) ** 2 + (b - eye[1]) ** 2 + (c - eye[2]) ** 2; if (d2 < 48 * 48) near.push([d2, a, b, c]); }
  near.sort((p, q) => p[0] - q[0]);
  const nl = Math.min(16, near.length);
  for (let i = 0; i < nl; i++) lightBuf.set([near[i][1] + .5, near[i][2] + .6, near[i][3] + .5, 1], i * 4);
  gl.uniform4fv(uLights, lightBuf); gl.uniform1i(uNL, nl);
  const day = rain ? [.55, .6, .66] : [.557, .773, 1], night = [.02, .03, .08];
  const fog = under ? [.12 * L, .25 * L, .6 * L] : day.map((v, i) => night[i] + (v - night[i]) * Math.max(0, L - .2) / .8);
  gl.uniform1f(uLight, L);
  gl.clearColor(fog[0], fog[1], fog[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const mvp = mul(persp(70 * Math.PI / 180, w / h, .05, 1000), lookAt(eye, [eye[0] + d[0], eye[1] + d[1], eye[2] + d[2]], [0, 1, 0]));
  gl.uniformMatrix4fv(uMVP, false, mvp); gl.uniform3fv(uCam, eye); gl.uniform3fv(uFog, fog);
  gl.uniform2f(uFogR, under ? 1 : R * 16 * .6, under ? 20 : R * 16 - 4); gl.uniform1f(uAlpha, 1);
  const vis = [];
  for (const c of chunks.values()) {
    const cxm = c.cx * 16 + 8 - eye[0], czm = c.cz * 16 + 8 - eye[2];
    if (cxm * d[0] + czm * d[2] < -24 && cxm * cxm + czm * czm > 24 * 24) continue;   // 등 뒤는 안 그려요
    vis.push(c); if (c.mesh) drawBuf(c.mesh);
  }
  const ent = []; for (const m of mobs) if (dist2(m, P) < (R * 16) ** 2) mobBoxes(m, ent);
  if (window.Net) Net.draw(ent, mvp, w, h);
  for (const a of myArrows) Math.abs(a.vx) > Math.abs(a.vz) ? boxQuads(ent, a.x, a.y, a.z, .5, .07, .07, T.arrow) : boxQuads(ent, a.x, a.y, a.z, .07, .07, .5, T.arrow);
  for (const a of arrows) Math.abs(a.vx) > Math.abs(a.vz) ? boxQuads(ent, a.x, a.y, a.z, .5, .07, .07, T.arrow) : boxQuads(ent, a.x, a.y, a.z, .07, .07, .5, T.arrow);
  drawDyn(ent, gl.TRIANGLES);
  if (target && target.block) {   // 바라보는 블록 테두리
    const { x, y, z } = target, e = .003, [u0, v0] = UV[T.black], L = [];
    const c = [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1], [0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]].map(([a, b, f]) => [x + a * (1 + 2 * e) - e, y + b * (1 + 2 * e) - e, z + f * (1 + 2 * e) - e]);
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) L.push(...c[a], u0, v0, 1, ...c[b], u0, v0, 1);
    drawDyn(L, gl.LINES);
  }
  gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(uAlpha, .72);
  for (const c of vis) if (c.water) drawBuf(c.water);
  gl.depthMask(true); gl.disable(gl.BLEND);
}
let last = performance.now(), cropTimer = 0, started = false;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  scheduleChunks();
  const here = chunks.get(ck(Math.floor(P.x) >> 4, Math.floor(P.z) >> 4));
  if (!started && here && !here.dirty) { started = true; $('loading').remove(); }
  if (started) { update(dt); cropTimer -= dt; if (cropTimer <= 0) { cropTimer = 1; updateCrops(); } }
  if (window.Net) Net.tick(dt);   // 같이하기: 메뉴가 열려 있어도 주고받아요
  render(); renderInfo(dt);
  requestAnimationFrame(frame);
}
renderHotbar();
drawVitals();
requestAnimationFrame(frame);
