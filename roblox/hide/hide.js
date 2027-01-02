// 숨바꼭질 규칙: 맵 50개, 숨는 자리, 찾기, 같이 찾는 친구. 화면과 무관해서 node로도 돌릴 수 있다.
// 맵의 물건 자리는 늘 같고(맵 번호로 만든다), 숨는 사람들의 자리만 판마다 새로 뽑는다.
import { power, ITEMS } from './economy.js?v=077846d4';
export const DT = 1 / 60, COUNT = 4; // COUNT: 눈 감고 세는 시간(초)
export const THEMES = ['play', 'forest', 'farm', 'beach', 'desert', 'snow', 'candy', 'castle', 'ghost', 'space'];
const LAYOUTS = ['field', 'town', 'ring', 'rooms', 'maze']; // 흩어진 곳, 마을, 동그라미, 방, 미로
// 줄 = 한 바퀴(뒤로 갈수록 넓고 숨는 사람이 많다), 칸 = THEMES 순서
const NAMES = [
  ['동네 놀이터', '숲속 마을', '동그란 농장', '모래성 방', '선인장 미로', '눈밭', '사탕 마을', '성 앞 광장', '유령의 방', '우주 기지 미로'],
  ['장난감 마을', '버섯 동그라미', '헛간 방', '바닷가 미로', '넓은 사막', '이글루 마을', '도넛 광장', '성안의 방', '무덤 미로', '달 표면'],
  ['빙글빙글 공원', '나무 울타리 방', '옥수수 미로', '조개 해변', '오아시스 마을', '눈사람 동그라미', '과자 집 방', '성벽 미로', '안개 낀 묘지', '우주인 마을'],
  ['블록 놀이방', '깊은 숲 미로', '호박밭', '파라솔 마을', '피라미드 광장', '얼음 궁전 방', '초콜릿 미로', '왕의 정원', '유령 마을', '별빛 동그라미'],
  ['울타리 미로', '커다란 숲', '농부 마을', '섬 한 바퀴', '사막 신전', '눈보라 미로', '젤리 벌판', '기사 마을', '마녀의 원', '우주선 안'],
];
export const MAPS = Array.from({ length: 50 }, (_, i) => { const k = i % 10, j = Math.floor(i / 10); return { name: NAMES[j][k], theme: THEMES[k], layout: LAYOUTS[(k + j) % 5], S: 22 + j * 3, hiders: 5 + Math.floor(i / 7) }; });
// 물건 크기 [x 너비, z 너비, 높이]. soft(덤불 같은 것)는 부딪히지 않고 안에 숨을 수 있다
export const SIZE = { big: [6, 6, 5], mid: [3.2, 2.2, 2.4], tall: [1, 1, 6], low: [2.4, 1.4, 1], soft: [2.6, 2.6, 1.75] }, WALL = 3, THICK = 0.8;

const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const over = (s, x, z, r) => Math.abs(x - s.x) < s.hx + r && Math.abs(z - s.z) < s.hz + r;

const made = new Map();
export function buildMap(i) {
  if (made.has(i)) return made.get(i);
  const M = MAPS[i], S = M.S, rnd = seeded(i * 977 + 13), props = [], walls = [], pick = (a) => a[Math.floor(rnd() * a.length)];
  // 물건을 놓는다. 다른 것과 붙거나 출발하는 가운데를 막으면 놓지 않는다
  const put = (k, x, z) => {
    const turn = Math.floor(rnd() * 4), [w, d, h] = SIZE[k], hx = (turn % 2 ? d : w) / 2, hz = (turn % 2 ? w : d) / 2;
    if (Math.max(Math.abs(x) + hx, Math.abs(z) + hz) > S - 0.6 || Math.hypot(Math.max(0, Math.abs(x) - hx), Math.max(0, Math.abs(z) - hz)) < 4) return false;
    if ([...props, ...walls].some((p) => Math.abs(x - p.x) < hx + p.hx + 1.6 && Math.abs(z - p.z) < hz + p.hz + 1.6)) return false;
    props.push({ k, x, z, hx, hz, h, turn, v: Math.floor(rnd() * 97) }); return true;
  };
  const wall = (x, z, hx, hz) => { if (Math.max(hx, hz) > 0.5) walls.push({ x, z, hx, hz, h: WALL }); };
  const scatter = (n, kinds) => { for (let t = 0; t < n; t++) put(pick(kinds), (rnd() * 2 - 1) * S, (rnd() * 2 - 1) * S); };
  const make = {
    field() { scatter(16, ['big', 'big', 'mid']); scatter(S * 1.2, ['soft']); scatter(S * 9, ['mid', 'tall', 'tall', 'low', 'soft', 'soft']); },
    town() { const n = Math.floor(S / 11), g = S / (n + 0.35); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) put(rnd() < 0.72 ? 'big' : 'mid', a * g, b * g); scatter(S * 2, ['soft']); scatter(S * 7, ['mid', 'low', 'soft', 'soft', 'tall']); },
    ring() { for (let r = 8, k = 0; r < S - 1; r += 6.5, k++) { const n = Math.floor(r * 0.95), kinds = [['mid', 'soft', 'low'], ['big', 'soft', 'tall', 'soft'], ['tall', 'mid', 'soft']][k % 3]; for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2 + k * 0.4; put(kinds[q % kinds.length], Math.cos(a) * r, Math.sin(a) * r); } } scatter(S * 2, ['soft', 'low']); },
    rooms() {
      const n = 2 * Math.floor(S / 11) + 1, g = (2 * S) / n;
      for (let a = 1; a < n; a++) for (let b = 0; b < n; b++) for (const flip of [0, 1]) { // 벽마다 문이 하나. 가끔은 벽이 없다
        if (rnd() < 0.18) continue; const at = a * g - S, from = b * g - S, door = from + 1 + rnd() * (g - 5);
        for (const [p, q] of [[from, door], [door + 3, from + g]]) flip ? wall((p + q) / 2, at, (q - p) / 2, THICK / 2) : wall(at, (p + q) / 2, THICK / 2, (q - p) / 2);
      }
      scatter(S * 1.5, ['soft']); scatter(S * 9, ['mid', 'low', 'soft', 'soft', 'tall']);
    },
    maze() {
      const n = 2 * Math.floor(S / 5.2) + 1, g = (2 * S) / n, seen = new Set(['0,0']), open = new Set(), path = [[0, 0]], D = [[1, 0], [-1, 0], [0, 1], [0, -1]], edge = (a, b, x, z) => `${Math.min(a, a + x)},${Math.min(b, b + z)},${x ? 'x' : 'z'}`;
      while (path.length) { const [a, b] = path.at(-1), go = D.filter(([x, z]) => a + x >= 0 && b + z >= 0 && a + x < n && b + z < n && !seen.has(`${a + x},${b + z}`)); if (!go.length) { path.pop(); continue; } const [x, z] = pick(go); open.add(edge(a, b, x, z)); seen.add(`${a + x},${b + z}`); path.push([a + x, b + z]); }
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (const x of [1, 0]) { // 길을 조금 더 터서 막다른 길만 있지 않게
        if ((x ? a : b) === n - 1 || open.has(`${a},${b},${x ? 'x' : 'z'}`) || rnd() < 0.3) continue;
        x ? wall((a + 1) * g - S, (b + 0.5) * g - S, THICK / 2, g / 2 + THICK / 2) : wall((a + 0.5) * g - S, (b + 1) * g - S, g / 2 + THICK / 2, THICK / 2);
      }
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (rnd() < 0.42) { const x = (a + 0.5) * g - S, z = (b + 0.5) * g - S; if (Math.hypot(x, z) > 5) props.push({ k: 'soft', x: x + (rnd() - 0.5) * 0.8, z: z + (rnd() - 0.5) * 0.8, hx: 1.3, hz: 1.3, h: SIZE.soft[2], turn: Math.floor(rnd() * 4), v: Math.floor(rnd() * 97) }); }
    },
  };
  make[M.layout]();
  const solids = [...props.filter((p) => p.k !== 'soft'), ...walls], W = 2 * S + 1, free = new Uint8Array(W * W), reach = new Uint8Array(W * W);
  // 걸을 수 있는 칸(1m). 가운데에서 걸어서 갈 수 있는 칸만 쓴다
  for (let x = -S + 1; x < S; x++) for (let z = -S + 1; z < S; z++) free[(x + S) * W + z + S] = solids.some((s) => over(s, x, z, 0.5)) ? 0 : 1;
  const todo = [S * W + S]; reach[todo[0]] = 1; for (let q = 0; q < todo.length; q++) for (const d of [1, -1, W, -W]) { const c = todo[q] + d; if (free[c] && !reach[c]) { reach[c] = 1; todo.push(c); } }
  const map = { ...M, i, props, walls, solids, W, reach, cells: todo };
  const ok = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < S - 0.6 && !solids.some((s) => over(s, x, z, 0.45)) && cellOf(map, x, z) >= 0;
  map.spots = []; // 숨을 자리: 덤불 속, 물건과 벽 뒤
  for (const p of props) if (p.k === 'soft') { if (ok(p.x, p.z)) map.spots.push({ x: p.x, z: p.z, a: rnd() * 6.28, soft: true }); }
  for (const p of solids) if (p.h > 2) for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const sx = p.x + x * (p.hx + 0.75) + z * (rnd() - 0.5) * p.hx, sz = p.z + z * (p.hz + 0.75) + x * (rnd() - 0.5) * p.hz; if (ok(sx, sz)) map.spots.push({ x: sx, z: sz, a: Math.atan2(z, x), soft: false });
  }
  made.set(i, map); return map;
}
// 가장 가까운, 걸어서 갈 수 있는 칸. 없으면 -1
export function cellOf(m, x, z) {
  let best = -1, near = 2.3; const S = m.S;
  for (let a = Math.floor(x) - 1; a <= Math.floor(x) + 2; a++) for (let b = Math.floor(z) - 1; b <= Math.floor(z) + 2; b++) { if (Math.abs(a) > S || Math.abs(b) > S) continue; const c = (a + S) * m.W + b + S, d = Math.hypot(a - x, b - z); if (m.reach[c] && d < near) { near = d; best = c; } }
  return best;
}
export const cellAt = (m, c) => ({ x: Math.floor(c / m.W) - m.S, z: (c % m.W) - m.S });
// 칸을 따라가는 가장 짧은 길. 모서리를 가로지르지 않는다
export function pathTo(m, from, to) {
  const W = m.W, back = new Int32Array(W * W).fill(-1), q = [to], out = []; back[to] = to;
  for (let i = 0; i < q.length && back[from] < 0; i++) for (let a = -1; a <= 1; a++) for (let b = -W; b <= W; b += W) { const c = q[i] + a + b; if (m.reach[c] && back[c] < 0 && (!b || !a || (m.reach[q[i] + a] && m.reach[q[i] + b]))) { back[c] = q[i]; q.push(c); } }
  if (back[from] < 0) return out; for (let c = from; c !== to; ) { c = back[c]; out.push(cellAt(m, c)); } return out;
}
// 상자에 선이 닿는 곳 (0~1). 안 닿으면 1
export function hit(s, a, b) {
  let t0 = 0, t1 = 1;
  for (const [p, q, lo, hi] of [[a.x, b.x, s.x - s.hx, s.x + s.hx], [a.z, b.z, s.z - s.hz, s.z + s.hz], [a.y, b.y, 0, s.h]]) { const d = q - p; if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return 1; continue; } const u = (lo - p) / d, v = (hi - p) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
  return t0 <= t1 ? t0 : 1;
}
// 벽에 막히지 않고 보이는지 (가슴 높이로)
const sees = (m, a, b) => !m.solids.some((s) => hit(s, { x: a.x, y: 1.3, z: a.z }, { x: b.x, y: 1.3, z: b.z }) < 1);
export function hidePlaces(m, rand) {
  const left = m.spots.filter((s) => Math.hypot(s.x, s.z) > 9), out = [];
  for (let far = 6; out.length < m.hiders && far >= 0; far -= 1.5) for (let t = 0; t < 400 && out.length < m.hiders && left.length; t++) {
    const soft = rand() < 0.5, i = Math.floor(rand() * left.length), s = left[i]; if (soft !== s.soft && t < 300) continue;
    if (out.every((o) => Math.hypot(o.x - s.x, o.z - s.z) > far)) { out.push(s); left.splice(i, 1); }
  }
  return out;
}

// 숨는 사람 AI 1~30단계. see(m) 안에서 술래를 react(초) 동안 보면 speed(m/초)로 도망치고 rest(초) 쉰다. 1단계는 가만히 있고, 10단계부터는 sneak(초)마다 몰래 자리를 옮긴다
export const AI_TOP = 30;
export const aiOf = (n) => { const k = (n - 1) / (AI_TOP - 1); return { n, see: n < 2 ? 0 : 4 + 10 * k, react: 1.3 - 1.15 * k, speed: 2.5 + 4.1 * k, rest: 12 - 10 * k, quiet: 1 + 1.5 * k, sneak: n < 10 ? 0 : 30 - 0.75 * (n - 10), bonus: 0.1 * (n - 1) }; };
export const REACH = 3, WALK = 7, SHOWN = 8; // SHOWN: 같이 걷는 친구 수. 그 뒤로 산 친구는 모두를 더 빠르게 한다
export class Hide {
  constructor(i, P = power(), rand = Math.random, trick = 0, ai = 1, lv = {}) { // trick: 입은 변장에 속는 거리(m), ai: AI 단계, lv: 아이템 레벨(0부터)
    this.trick = trick; this.ai = aiOf(ai); this.lv = lv;
    const m = (this.map = buildMap(i)); this.P = P; this.rand = rand; this.t = 0; this.count = COUNT; this.left = this.full = 60 + 10 * m.hiders + P.time; this.events = []; this.over = null; this.xray = 0; this.hint = null; this.combo = 0; this.comboT = 0; this.cool = 0; this.play = 0; this.fx = {}; this.trail = []; // play: 실제로 찾은 시간, fx: 쓰고 있는 아이템의 남은 시간, trail: 발자국
    this.me = { x: 0, z: 0, y: 0, vy: 0, a: 0, p: -0.25, v: 0, air: false, ctl: { x: 0, z: 0 } };
    this.hiders = hidePlaces(m, rand).map((s) => ({ ...s, found: 0, by: '', laugh: 0, next: 5 + rand() * 12, path: [], v: 0, tired: 0, alert: 0, move: this.ai.sneak * (0.5 + rand()) }));
    const n = Math.min(SHOWN, P.friend); this.run = 3 * P.ffast * (1 + (P.friend > SHOWN ? (P.friend - SHOWN) / (P.friend - SHOWN + 10) : 0));
    this.friends = Array.from({ length: n }, (_, k) => { const c = this.start(k), at = cellAt(m, c); return { ...at, a: 0, v: 0, path: [], wait: 0.5 + k * 0.3 }; }); this.seen = new Set();
    const far = m.cells.filter((c) => { const p = cellAt(m, c); return Math.hypot(p.x, p.z) > 4; }); // 코인은 출발하는 자리에서 떨어진 곳에
    this.coins = Array.from({ length: Math.round(8 + P.coins) }, () => cellAt(m, far[Math.floor(rand() * far.length)]));
    this.sum = { mine: 0, friend: 0, prize: 0, combo: 0, ai: 0, help: 0, coin: 0, clear: 0 };
  }
  start(k) { const a = (k / SHOWN) * 6.28; return cellOf(this.map, Math.cos(a) * 2.5, Math.sin(a) * 2.5); }
  get hidden() { return this.hiders.filter((h) => !h.found); }
  on() { return !this.count && !this.over; }
  jump() { if (this.on() && !this.me.air) { this.me.vy = 8 * this.P.jump * (this.fx.spring ? 1.6 : 1); this.me.air = true; this.events.push({ type: 'jump' }); } }
  // 앞에 있는(아주 가까우면 어느 쪽이든) 숨은 사람을 잡는다
  grab() {
    if (!this.on() || this.cool > 0) return null; this.cool = 0.3; const me = this.me, far = REACH * this.P.arm * (this.fx.glove ? 2 : 1);
    const near = this.hidden.map((h) => ({ h, d: Math.hypot(h.x - me.x, h.z - me.z) })).filter(({ h, d }) => d < far && me.y < 3 && (d < 1.7 || ((h.x - me.x) * Math.cos(me.a) + (h.z - me.z) * Math.sin(me.a)) / d > 0.35) && (this.fx.ghost || sees(this.map, me, h))).sort((a, b) => a.d - b.d)[0];
    if (!near) { this.events.push({ type: 'miss' }); return null; }
    this.take(near.h); return near.h;
  }
  // 내가 잡았다: 연속 덤과 두 배 딱지를 더한다
  take(h) {
    this.combo = this.comboT > 0 ? this.combo + 1 : 1; this.comboT = this.P.chain; const smart = Math.round(this.P.prize * this.ai.bonus), extra = Math.round(this.P.prize * this.P.combo * (this.combo - 1)) + (this.fx.double ? this.P.prize : 0); this.sum.mine++; this.sum.combo += extra; this.sum.ai += smart; this.left += this.P.extra;
    this.find(h, 'me', this.P.prize, extra + smart);
  }
  find(h, by, pay, extra = 0) {
    h.found = 0.001; h.by = by; this.sum[by === 'me' ? 'prize' : 'help'] += pay; this.events.push({ type: 'found', by, pay, extra, combo: this.combo, x: h.x, z: h.z }); if (this.hint?.h === h) this.hint = null;
    if (!this.hidden.length) { this.sum.clear = this.P.clear; this.events.push({ type: 'clear', pay: this.P.clear }); this.over = 'win'; }
  }
  useXray() { if (!this.on() || this.xray > 0) return false; this.xray = this.P.xlong * this.power('xray'); return true; }
  stand(o = this.me) { const far = (c) => { const p = cellAt(this.map, c); return Math.hypot(p.x - o.x, p.z - o.z); }; return this.map.cells.reduce((a, b) => (far(b) < far(a) ? b : a)); } // 나와 가장 가까운 빈 칸 (지붕 위나 벽 속에 있어도)
  power(id) { return ITEMS.find((t) => t.id === id).at(this.lv[id] || 0); } // 아이템 레벨에 따른 숫자
  away(h) { return Math.hypot(h.x - this.me.x, h.z - this.me.z); }
  get nearest() { return this.hidden.sort((a, b) => this.away(a) - this.away(b))[0]; }
  // 가방 아이템을 쓴다. 썼으면 true, 지금 쓸 수 없으면 까닭
  useItem(id) {
    if (!this.on()) return '지금은 쓸 수 없어요'; const me = this.me, { time } = ITEMS.find((t) => t.id === id), v = this.power(id), pick = (list) => list[Math.floor(this.rand() * list.length)];
    if (this.fx[id]) return '벌써 쓰고 있어요!'; if (id === 'pizza' && !this.friends.length) return '같이 찾아주는 친구가 없어요';
    if (id === 'sand') this.left += v;
    if (id === 'feather') { for (const h of this.hidden) h.laugh = v; this.events.push({ type: 'giggle', d: 0 }); }
    if (id === 'net') { const got = this.hidden.filter((h) => { const d = this.away(h); return d < v && (d < 1.7 || ((h.x - me.x) * Math.cos(me.a) + (h.z - me.z) * Math.sin(me.a)) / d > 0.35) && sees(this.map, me, h); }); if (!got.length) return '앞에 보이는 사람이 없어요'; got.forEach((h) => this.take(h)); }
    if (id === 'boomerang') { const h = this.nearest; if (this.away(h) > v) return '너무 멀어요! 조금 더 가까이 가요'; this.take(h); }
    if (id === 'warp') { const h = this.nearest; if (this.away(h) < 7) return '벌써 아주 가까이 있어요!'; const at = pick(this.map.cells.map((c) => cellAt(this.map, c)).filter((p) => { const d = Math.hypot(p.x - h.x, p.z - h.z); return d > 3.5 && d < 6.5; })); if (!at) return '갈 자리가 없어요'; Object.assign(me, at, { y: 0, vy: 0, air: false }); this.xray = Math.max(this.xray, v); }
    if (id === 'rain') { const at = this.map.cells.map((c) => cellAt(this.map, c)).filter((p) => { const d = this.away(p); return d > 2 && d < 10; }); for (let i = 0; i < 12; i++) this.coins.push({ ...pick(at), k: v }); }
    if (id === 'robot') { if (this.friends.filter((f) => f.robot).length > 3) return '로봇은 한 판에 4대까지예요'; this.friends.push({ ...cellAt(this.map, this.stand()), a: 0, v: 0, path: [], wait: 0.5, robot: v }); }
    if (time) this.fx[id] = v; return true;
  }
  // 가장 가까운 숨은 사람이 이 동그라미 안 어딘가에 있다
  useHint() {
    if (!this.on() || this.hint) return false; const h = this.nearest, r = this.P.near, a = this.rand() * 6.28, q = this.rand() * r * 0.8, dx = Math.cos(a) * q, dz = Math.sin(a) * q;
    this.hint = { h, r, dx, dz, x: h.x + dx, z: h.z + dz, t: this.P.hlong * this.power('hint') }; return true;
  }
  // 아이템 시간이 흐르고 내가 걷는다
  tick() {
    for (const k in this.fx) if ((this.fx[k] -= DT) <= 0) { delete this.fx[k]; if (k === 'ghost' && this.map.solids.some((s) => this.me.y < s.h - 0.25 && over(s, this.me.x, this.me.z, 0.45))) Object.assign(this.me, cellAt(this.map, this.stand())); } // 벽 속에서 끝나면 가까운 빈 곳으로
    for (const k of ['xray', 'comboT', 'cool']) this[k] = Math.max(0, this[k] - DT); if (!this.comboT) this.combo = 0; if (this.hint && (this.hint.t -= DT) <= 0) this.hint = null;
    this.walk();
  }
  pick() {
    if (this.fx.magnet) for (const c of this.coins) { const d = this.away(c), v = Math.min(d, 16 * DT); if (d < 15 && d > 0) { c.x += ((this.me.x - c.x) / d) * v; c.z += ((this.me.z - c.z) / d) * v; } }
    this.coins = this.coins.filter((c) => { if (this.me.y > 1.5 || Math.hypot(c.x - this.me.x, c.z - this.me.z) > 1.3) return true; const pay = Math.round(this.P.coin * (c.k || 1)); this.sum.coin += pay; this.events.push({ type: 'coin', pay, x: c.x, z: c.z }); return false; });
  }
  step() {
    this.t += DT; for (const h of this.hiders) if (h.found) h.found += DT;
    if (this.count) { this.count = Math.max(0, this.count - DT); if (!this.count) this.events.push({ type: 'go' }); return; }
    if (this.over) return; this.play += DT;
    this.tick();
    for (const h of this.hidden) this.think(h); if (this.hint) { const { h, dx, dz } = this.hint; this.hint.x = h.x + dx; this.hint.z = h.z + dz; } // 도망치면 빛기둥도 따라간다
    for (const h of this.hidden) { h.laugh = Math.max(0, h.laugh - DT); const d = Math.hypot(h.x - this.me.x, h.z - this.me.z); if ((h.next -= DT * this.P.giggle * (d < this.trick ? 3 : 1) / this.ai.quiet) <= 0) { h.next = 9 + this.rand() * 10; h.laugh = 1.4; this.events.push({ type: 'giggle', d }); } }
    this.pick();
    this.friends.forEach((f) => this.help(f)); if (this.over) return;
    if (this.fx.steps) { if (!this.trail.length || Math.floor(this.t * 3) !== Math.floor((this.t - DT) * 3)) { const m = this.map, h = this.nearest; this.trail = pathTo(m, this.stand(), cellOf(m, h.x, h.z)); } } else this.trail = [];
    if (!this.fx.ice && (this.left -= DT) <= 0) { this.left = 0; this.over = 'lose'; this.events.push({ type: 'late' }); }
  }
  walk() {
    const me = this.me, { S } = this.map, solids = this.fx.ghost ? [] : this.map.solids, fast = WALK * this.P.speed * (this.fx.boots ? 2 : 1), k = Math.min(1, Math.hypot(me.ctl.x, me.ctl.z)), n = Math.hypot(me.ctl.x, me.ctl.z) || 1, v = fast * k * DT; me.v = k * fast;
    for (const [ax, h, d] of [['x', 'hx', (me.ctl.x / n) * v], ['z', 'hz', (me.ctl.z / n) * v]]) {
      me[ax] = Math.max(-S + 0.6, Math.min(S - 0.6, me[ax] + d)); if (!d) continue;
      for (const s of solids) if (me.y < s.h - 0.25 && over(s, me.x, me.z, 0.45)) me[ax] = s[ax] - Math.sign(d) * (s[h] + 0.451);
    }
    let floor = 0; for (const s of solids) if (s.h > floor && s.h <= me.y + 0.25 && over(s, me.x, me.z, 0.45)) floor = s.h;
    if (me.air || me.y > floor) { me.air = true; me.vy -= 22 * DT; me.y += me.vy * DT; if (me.y <= floor && me.vy <= 0) { me.y = floor; me.vy = 0; me.air = false; } }
  }
  // 길(path)을 따라 걷는다
  march(h, speed) { h.v = speed; let v = speed * DT; while (v > 0 && h.path.length) { const p = h.path[0], d = Math.hypot(p.x - h.x, p.z - h.z); if (d > 0.01) h.a = Math.atan2(p.z - h.z, p.x - h.x); if (d <= v) { h.x = p.x; h.z = p.z; v -= d; h.path.shift(); } else { h.x += ((p.x - h.x) / d) * v; h.z += ((p.z - h.z) / d) * v; v = 0; } } }
  // 숨은 사람: 술래를 알아채면 도망친다. 변장에는 잘 속는다
  think(h) {
    const A = this.ai, m = this.map;
    if (h.path.length) { h.laugh = 0; this.march(h, h.v); if (!h.path.length) { h.v = 0; h.a = h.goal.a; h.tired = A.rest; } return; }
    if (!A.see) return; h.tired = Math.max(0, h.tired - DT); const d = this.away(h);
    h.alert = !h.tired && d < A.see * Math.max(0.4, 1 - this.trick / 40) && sees(m, h, this.me) ? h.alert + DT : 0;
    if (h.alert > A.react) { h.alert = 0; if (this.escape(h, true)) this.events.push({ type: 'flee', d }); else h.tired = 1; } else if (A.sneak && (h.move -= DT) <= 0) { h.move = A.sneak * (0.7 + this.rand() * 0.6); if (d > 8) this.escape(h, false); }
  }
  // 비어 있는 다른 자리로 간다. scared면 술래와 멀어지는 쪽으로 뛰고, 아니면 살금살금
  escape(h, scared) {
    const m = this.map, me = this.away(h), D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), from = cellOf(m, h.x, h.z); if (from < 0) return false;
    const spots = m.spots.filter((s) => { const d = D(s, h); return d > 5 && d < 24 && (!scared || this.away(s) > me + 3) && this.hidden.every((o) => o === h || D(o.path.length ? o.goal : o, s) > 3); });
    for (let i = 0; i < 6 && spots.length; i++) { const s = spots.splice(Math.floor(this.rand() * spots.length), 1)[0], path = pathTo(m, from, cellOf(m, s.x, s.z)); if (!path.length || path.length > 45 || (scared && path.slice(0, 6).some((p) => this.away(p) < me - 1))) continue; h.goal = s; h.path = [...path, { x: s.x, z: s.z }]; h.v = this.ai.speed * (scared ? 1 : 0.5); return true; }
    return false;
  }
  // 친구: 안 가 본 숨을 자리를 돌아다니다가, 가까이에서 숨은 사람이 보이면 잡는다
  help(f) {
    const m = this.map, h = this.hidden.find((h) => Math.hypot(h.x - f.x, h.z - f.z) < 2.2 * this.P.feye && sees(m, f, h)); f.v = 0;
    if (h) { f.a = Math.atan2(h.z - f.z, h.x - f.x); f.wait = 1.2; f.path = []; this.sum.friend++; this.find(h, 'friend', Math.round(this.P.prize * this.P.fpay)); return; }
    if ((f.wait -= DT * (this.fx.pizza ? 3 : 1)) > 0) return;
    if (!f.path.length) {
      let left = m.spots.map((_, i) => i).filter((i) => !this.seen.has(i)); if (!left.length) { this.seen.clear(); left = m.spots.map((_, i) => i); }
      const d = (i) => Math.hypot(m.spots[i].x - f.x, m.spots[i].z - f.z), go = Array.from({ length: 4 }, () => left[Math.floor(this.rand() * left.length)]).sort((a, b) => d(a) - d(b))[0]; this.seen.add(go); // 아무 데나 넷 중 가까운 곳
      f.path = pathTo(m, cellOf(m, f.x, f.z), cellOf(m, m.spots[go].x, m.spots[go].z)); f.wait = 0.4; return;
    }
    let v = this.run * DT * (this.fx.pizza ? 3 : 1) * (f.robot || 1); f.v = this.run; while (v > 0 && f.path.length) { const p = f.path[0], d = Math.hypot(p.x - f.x, p.z - f.z); if (d > 0.01) f.a = Math.atan2(p.z - f.z, p.x - f.x); if (d <= v) { f.x = p.x; f.z = p.z; v -= d; f.path.shift(); } else { f.x += ((p.x - f.x) / d) * v; f.z += ((p.z - f.z) / d) * v; v = 0; } }
    if (!f.path.length) f.wait = 0.7;
  }
}
