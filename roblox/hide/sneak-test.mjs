// node hide/sneak-test.mjs — 내가 숨기 놀이의 규칙을 화면 없이 확인
import assert from 'node:assert';
import { cellOf, pathTo, DT, AI_TOP } from './hide.js?v=015fdb33';
import { Sneak, seekerOf, HEAD } from './sneak.js?v=015fdb33';
import { Wallet, BAG, SNEAK, about, power } from './economy.js?v=015fdb33';
const run = (g, s) => { for (let i = 0; i < s / DT && !g.over; i++) g.step(); }, mk = (n = 1, { i = 0, trick = 0, ups = {}, lv = {}, head = true } = {}) => { const g = new Sneak(i, power(ups), Math.random, trick, n, lv); if (head) { run(g, HEAD + 0.1); g.events = []; } return g; };
// 둘만 있는 빈터: 술래는 (0,0)에서 오른쪽을 본다
const field = (n, x, o) => { const g = mk(n, o); g.map = { ...g.map, solids: [], props: [] }; g.hiders = [g.hiders[0]]; Object.assign(g.hiders[0], { x: 0, z: 0, a: 0, path: [], wait: 1e9, alert: 0, chase: 0 }); Object.assign(g.me, { x, z: 0, y: 0 }); g.still = 0; return g; };
{ // 술래 30단계: 갈수록 세지고, 걷는 나보다는 느리다. 세는 동안 나는 움직이고 술래는 가만히 있다
  for (let n = 2; n <= AI_TOP; n++) { const a = seekerOf(n - 1), b = seekerOf(n); assert(b.men >= a.men && b.walk > a.walk && b.run > a.run && b.see > a.see && b.react < a.react && b.mem > a.mem && b.time > a.time && b.run < 7); } assert.deepEqual([1, 30].map((n) => seekerOf(n).men), [1, 4]);
  const g = mk(30, { head: false }), at = JSON.stringify(g.hiders.map((h) => [h.x, h.z])); g.me.ctl = { x: 1, z: 0 }; run(g, 2); assert(g.me.x > 1); g.me.ctl = { x: 0, z: 0 }; run(g, HEAD - 2.1); assert.equal(JSON.stringify(g.hiders.map((h) => [h.x, h.z])), at); assert.equal(g.left, g.full); assert.equal(g.grab(), null); }
{ // 보면 알아채고 쫓아와서 잡는다. 등 뒤와 먼 곳은 못 본다. 벽 너머도 못 본다
  let g = field(1, 5); run(g, 10); assert.equal(g.over, 'lose'); assert(g.events.some((e) => e.type === 'spot') && g.events.some((e) => e.type === 'caught')); assert.equal(g.sum.clear, 0);
  g = field(1, -5); assert(!g.spies(g.hiders[0])); g = field(1, 9); assert(!g.spies(g.hiders[0])); g = field(30, 9); assert(g.spies(g.hiders[0])); g.map.solids = [{ x: 4, z: 0, hx: 0.4, hz: 3, h: 3 }]; assert(!g.spies(g.hiders[0])); }
{ // 덤불 속에 가만히 있거나 변장하고 가만히 있으면 안 보인다. 움직이면 들킨다. 지붕 위로 가도 결국 잡힌다
  let g = field(1, 4); g.map.props = [{ k: 'soft', x: 4, z: 0 }]; assert(g.bush && !g.safe && g.spies(g.hiders[0])); g.still = 1; assert(g.safe && !g.spies(g.hiders[0])); g.me.x = 3.5; g.hiders[0].x = 2.2; assert(g.spies(g.hiders[0])); g = field(1, 5, { trick: 26 }); assert(g.spies(g.hiders[0])); g.still = 1; assert(!g.spies(g.hiders[0]));
  g = field(1, 1.5); Object.assign(g.me, { y: 3 }); g.map.solids = [{ x: 3, z: 0, hx: 1.3, hz: 1.3, h: 3 }]; g.hiders[0].chase = 9; g.hiders[0].x = -2; run(g, 12); assert.equal(g.over, 'lose'); }
{ // 버티면 10초마다 상금의 절반과 AI 덤, 끝까지 숨으면 끝까지 숨기 상금. 이긴 단계가 남는다
  const g = mk(11); g.hiders = []; run(g, 200); assert.equal(g.over, 'win'); assert.deepEqual([g.sum.stay, g.sum.ai, g.sum.clear], [350, 350, 500]); assert.equal(g.events.filter((e) => e.type === 'stay').length, 7); const m = {}, w = new Wallet({ getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }, () => 5); w.hidden(11); w.hidden(4); assert.deepEqual([w.read().hid, w.read().ai], [11, 0]); }
{ // 숨을 때 쓰는 아이템 11가지. 나머지는 까닭을 말하고 안 써진다
  assert.equal(BAG.filter((t) => t.id in SNEAK).length, Object.keys(SNEAK).length); for (const t of BAG) { const g = mk(1); g.hiders.forEach((h) => { h.wait = 1e9; h.a = Math.PI; }); Object.assign(g.me, { x: 20, z: 20 }); const r = g.useItem(t.id); t.id in SNEAK ? assert.equal(r, true, t.id) : assert.equal(typeof r, 'string', t.id); assert(!about(t, 0, true).includes('#')); }
  let g = field(1, 4); g.useItem('ice'); run(g, 9); assert.equal(g.hiders[0].v, 0); assert(!g.over); assert(g.left < g.full - 8); run(g, 9); assert.equal(g.over, 'lose'); g = field(1, 4); g.useItem('feather'); run(g, 3.8); assert.equal(g.hiders[0].x, 0); for (let i = 0; i < 50; i += 7) { g = mk(30, { i }); g.useItem('warp'); assert(g.away(g.nearest) > 8); assert(g.useHint() && g.hint.h.soft); g.xray = 0; assert(g.useXray()); } }
{ // 술래는 벽을 뚫지 않고, 모든 맵에서 판이 끝난다. 좋은 덤불에 숨으면 낮은 단계는 거의 이기고 높은 단계는 어렵다
  const rate = (n) => { let win = 0; for (let i = 0; i < 50; i++) { const g = new Sneak(i, power(), Math.random, 0, n), m = g.map; g.useHint(); const s = g.hint?.h || m.spots[0]; g.hint = null; const path = [...pathTo(m, g.stand(), cellOf(m, s.x, s.z)), s];
    while (!g.over) { while (path.length && Math.hypot(path[0].x - g.me.x, path[0].z - g.me.z) < 0.3) path.shift(); const p = path[0], l = p && Math.hypot(p.x - g.me.x, p.z - g.me.z); g.me.ctl = p ? { x: (p.x - g.me.x) / l, z: (p.z - g.me.z) / l } : { x: 0, z: 0 }; g.step(); for (const h of g.hiders) assert(!m.solids.some((q) => Math.abs(h.x - q.x) < q.hx - 0.1 && Math.abs(h.z - q.z) < q.hz - 0.1), `맵 ${i}`); } win += g.over === 'win'; } return win / 50; }, a = rate(1), b = rate(30);
  console.log(`덤불에 숨어서 이긴 비율: 1단계 ${a * 100}%, 30단계 ${b * 100}%`); assert(a > 0.75 && b < 0.7 && a > b); }
console.log('내가 숨기 모두 통과');
