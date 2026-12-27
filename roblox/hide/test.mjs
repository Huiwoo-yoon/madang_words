// node hide/test.mjs — 숨바꼭질 규칙과 상점을 화면 없이 확인
import assert from 'node:assert';
import { MAPS, Hide, buildMap, hidePlaces, cellOf, pathTo, DT, SHOWN } from './hide.js?v=e97a4d0e';
import { Wallet, UPS, LEVELS, TOOLS, ITEMS, ALBA, DISGUISES, trickOf, albaRate, power } from './economy.js?v=e97a4d0e';
import { Wallet as Purse } from '../economy.js?v=e97a4d0e';

const shelf = () => { const m = {}; return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
const lvl = (o) => power(o), run = (g, s) => { for (let i = 0; i < s / DT; i++) g.step(); }, near = (g, h) => { Object.assign(g.me, { x: h.x + 0.3, z: h.z, y: 0 }); g.cool = 0; };
{ // 맵 50개: 이름도 모양도 모두 다르고, 숨을 자리가 넉넉하고, 어디든 걸어갈 수 있다
  assert.equal(MAPS.length, 50); assert.equal(new Set(MAPS.map((m) => m.name)).size, 50); assert.equal(new Set(MAPS.map((m) => m.theme + m.layout)).size, 50); const shapes = new Set();
  MAPS.forEach((M, i) => {
    const m = buildMap(i); shapes.add(JSON.stringify([m.props, m.walls])); assert(m.spots.length >= M.hiders * 3, `${M.name} 자리 ${m.spots.length}`); assert(m.solids.length > 12, M.name);
    for (const s of m.spots) { assert(!m.solids.some((o) => Math.abs(s.x - o.x) < o.hx + 0.4 && Math.abs(s.z - o.z) < o.hz + 0.4), M.name); const c = cellOf(m, s.x, s.z); assert(c >= 0 && (c === m.cells[0] || pathTo(m, m.cells[0], c).length), M.name); }
    const a = hidePlaces(m, Math.random), b = hidePlaces(m, Math.random); assert.equal(a.length, M.hiders); assert.equal(new Set(a).size, M.hiders); assert.notDeepEqual(a, b, M.name); // 판마다 자리가 바뀐다
    const g = new Hide(i); run(g, 4.1); for (const h of g.hiders) { near(g, h); assert(g.grab(), `${M.name} 못 잡음`); } assert.equal(g.over, 'win'); // 모두 잡을 수 있다
  });
  assert.equal(shapes.size, 50); }
{ // 상금: 처음 100원, 최대 1,000,000원, 그 위로는 안 오르고 안 사진다
  assert.equal(lvl().prize, 100); assert.equal(lvl({ prize: 100 }).prize, 1000000); assert.equal(lvl({ prize: 1e9 }).prize, 1000000); const w = new Wallet(shelf(), () => 5); w.earn(1e20); assert.equal(w.offer('ups', 'prize', 100).n, 100); for (let i = 0; i < 30; i++) assert(w.buy('ups', 'prize')); assert.equal(w.offer('ups', 'prize', 100).n, 70); assert(w.buy('ups', 'prize', 100)); assert.equal(w.read().ups.prize, 100); const c = w.read().coins; assert(!w.buy('ups', 'prize')); assert.equal(w.read().coins, c);
  const g = new Hide(0, power(w.read().ups)); run(g, 4.1); near(g, g.hiders[0]); g.grab(); assert.equal(g.sum.prize, 1000000); assert.equal(g.events.find((e) => e.type === 'found').pay, 1000000); }
{ // 업그레이드 20가지와 알바 5가지, X-ray, 힌트, 속도, 친구: 끝없이 사지고 단계마다 달라진다
  assert.equal(UPS.length, 20); assert.equal(ALBA.length, 5); assert.equal(new Set(LEVELS.map((u) => u.id)).size, LEVELS.length); const w = new Wallet(shelf(), () => 5); w.earn(1e200);
  for (const u of LEVELS) if (!u.top) { for (let i = 0; i < 4; i++) assert(w.buy('ups', u.id, 100)); assert.equal(w.read().ups[u.id], 400); for (const L of [0, 1, 50, 5000]) { assert.notEqual(u.at(L), u.at(L + 1), u.id); assert.equal(typeof u.show(u.at(L)), 'string'); } }
  ALBA.forEach((_, i) => { const r = albaRate(w.read().alba); assert(w.buy('alba', i, 100)); assert(albaRate(w.read().alba) > r || !w.read().alba[0]); }); for (const t of ITEMS) { assert(w.buy('items', t.id, 100)); assert.equal(w.read().items[t.id], 103); }
  const p = new Wallet(shelf(), () => 5); assert(!p.buy('items', 'xray')); p.earn(200); assert(p.buy('items', 'xray')); assert.equal(p.read().coins, 0); for (let i = 0; i < 4; i++) assert(p.use('xray')); assert(!p.use('xray')); // 돈이 모자라거나 다 쓰면 안 된다
  const s = shelf(); s.m['ppung.hide'] = '깨짐'; assert.equal(new Wallet(s).read().ups.speed, 0); }
{ // 알바는 시간이 지나면 벌고, 돈은 다른 게임과 같은 지갑. 환생하면 돈이 없어지고 값이 싸진다. 산 것은 남는다
  let t = 1000; const s = shelf(), w = new Wallet(s, () => t), p = new Purse(s, () => t); w.earn(1000); assert.equal(p.read().coins, 1000); assert(w.buy('alba', 0)); assert.equal(w.read().coins, 720); t += 10000; w.tick(); assert.equal(w.read().coins, 740); t += 1e9; w.tick(); assert.equal(w.read().coins, 740 + 7200);
  w.earn(1e12); p.exchangeAll(); assert(p.reborn()); assert.equal(w.read().coins, 0); assert.equal(w.read().rebirth, 1); assert.equal(w.read().alba[0], 1); assert.equal(w.offer('items', 'xray', 1).price, 160); assert.equal(w.offer('ups', 'speed', 1).price, 240);
  t += 1000; p.tick(); w.tick(); assert.equal(w.read().coins, 2); w.record(3, 40); w.record(3, 50); assert.equal(w.read().won[3], 40); }
{ // 업그레이드 하나하나가 놀이에서 정말 듣는다
  const mk = (o, i = 0) => { const g = new Hide(i, lvl(o)); run(g, 4.1); g.events = []; return g; }, base = lvl(), go = (o) => { const g = mk(o); g.map.solids; g.me.ctl = { x: 1, z: 0 }; run(g, 0.3); return g.me.x; };
  assert(go({ speed: 20 }) > go({}) * 1.5); { const top = (o) => { const g = mk(o); g.jump(); let y = 0; for (let i = 0; i < 90; i++) { g.step(); y = Math.max(y, g.me.y); } return y; }; assert(top({}) > 1.2 && top({}) < 2); assert(top({ jump: 50 }) > 3.5); }
  const reach = (o) => { const g = mk(o), h = g.hiders.find((h) => !g.map.solids.some((s) => Math.abs(h.x - 4 - s.x) < s.hx + 4.5 && Math.abs(h.z - s.z) < s.hz + 0.1)); if (!h) return reach(o); Object.assign(g.me, { x: h.x - 4, z: h.z, a: 0 }); return !!g.grab(); }; assert(!reach({})); assert(reach({ arm: 30 }));
  let g = mk({ xlong: 10 }); assert(g.useXray()); assert(!g.useXray()); assert.equal(g.xray, 10); run(g, 9.9); assert(g.xray > 0); run(g, 0.2); assert.equal(g.xray, 0); assert(g.useXray());
  g = mk({ near: 90, hlong: 5 }); assert(g.useHint()); assert(!g.useHint()); assert(g.hint.r < 3 && base.near === 7); assert.equal(g.hint.t, 15); assert(Math.hypot(g.hint.h.x - g.hint.x, g.hint.h.z - g.hint.z) < g.hint.r); near(g, g.hint.h); g.grab(); assert.equal(g.hint, null);
  assert.equal(mk({ time: 10 }).full - mk({}).full, 20); g = mk({ extra: 10 }); const left = g.left; near(g, g.hiders[0]); g.grab(); assert.equal(g.left - left, 3); assert.equal(mk({ coins: 30 }).coins.length, 38); assert.equal(mk({}).coins.length, 8);
  g = mk({ coin: 2 }); Object.assign(g.me, g.coins[0]); g.step(); assert(g.sum.coin >= 20); g = mk({ combo: 2 }); for (const h of g.hiders) { near(g, h); g.grab(); } assert.equal(g.sum.combo, 20 * (1 + 2 + 3 + 4)); assert.equal(g.sum.clear, 500); g = mk({}); near(g, g.hiders[0]); g.grab(); g.left = 99; run(g, 13); near(g, g.hiders[1]); g.grab(); assert.equal(g.sum.combo, 0); g = mk({ chain: 10, clear: 10 }); near(g, g.hiders[0]); g.grab(); run(g, 13); near(g, g.hiders[1]); g.grab(); assert.equal(g.sum.combo, 10); assert.equal(g.P.clear, 2000);
  const laughs = (o) => { const g = mk(o); g.left = 1e9; run(g, 100); return g.events.filter((e) => e.type === 'giggle').length; }; assert(laughs({ giggle: 90 }) > laughs({}) * 1.8); }
{ // 헛손질, 벽 너머로는 못 잡는다, 시간이 끝나면 진다
  const g = new Hide(4); run(g, 4.1); assert.equal(g.grab(), null); g.left = 0.01; run(g, 0.1); assert.equal(g.over, 'lose'); assert(!g.useXray() && !g.useHint());
  const w = buildMap(4).walls[0], q = new Hide(4); run(q, 4.1); const flip = w.hx < w.hz; Object.assign(q.hiders[0], { x: w.x + (flip ? 1.1 : 0), z: w.z + (flip ? 0 : 1.1) }); Object.assign(q.me, { x: w.x - (flip ? 1.1 : 0), z: w.z - (flip ? 0 : 1.1), a: flip ? 0 : Math.PI / 2 }); q.hiders = [q.hiders[0]]; q.cool = 0; assert.equal(q.grab(), null); }
{ // 막 뛰어다녀도 벽을 뚫거나 밖으로 나가지 않는다
  for (const i of [1, 3, 4, 46, 49]) { const g = new Hide(i, lvl({ speed: 1e6, jump: 1e6 })); run(g, 4.1); g.left = 1e9; for (let k = 0; k < 3000; k++) { if (k % 40 === 0) { const a = Math.random() * 6.28; g.me.ctl = { x: Math.cos(a), z: Math.sin(a) }; if (k % 80 === 0) g.jump(); } g.step(); const { x, y, z } = g.me; assert(Math.max(Math.abs(x), Math.abs(z)) <= g.map.S); assert(y >= 0 && !g.map.solids.some((s) => y < s.h - 0.26 && Math.abs(x - s.x) < s.hx + 0.4 && Math.abs(z - s.z) < s.hz + 0.4), `맵 ${i}`); } } }
{ // 친구: 수만큼 나오고(8명까지), 정말 찾아 주고, 많거나 안경·롤러스케이트가 있으면 더 빨리 찾는다. 상금은 절반부터
  assert.equal(new Hide(0, lvl({ friend: 3 })).friends.length, 3); assert.equal(new Hide(0, lvl({ friend: 1e6 })).friends.length, SHOWN); let some = 0, fast = 0;
  for (let i = 0; i < 50; i++) { const g = new Hide(i, lvl({ friend: 3 })); while (!g.over) g.step(); some += g.sum.friend / g.hiders.length; assert.equal(g.sum.help, 50 * g.sum.friend); const h = new Hide(i, lvl({ friend: 30, ffast: 30, feye: 30, fpay: 1e9 })); while (!h.over) h.step(); fast += h.sum.friend / h.hiders.length; assert.equal(h.sum.help, 100 * h.sum.friend); }
  console.log(`친구 3명이 찾은 비율 ${(some * 2).toFixed(0)}%, 많이 키우면 ${(fast * 2).toFixed(0)}%`); assert(some > 5 && some < 45); assert(fast > some); }
{ // 변장: 사면 입고, 다시 누르면 벗고, 다시 입을 때는 공짜. 환생해도 남는다. 가까이 숨은 사람이 더 자주 웃는다
  const w = new Wallet(shelf(), () => 5); assert(!w.dress('bush')); assert.equal(w.read().wear, ''); w.earn(500); assert(w.dress('bush')); assert.deepEqual([w.read().coins, w.read().wear], [0, 'bush']); assert(w.dress('bush')); assert.equal(w.read().wear, ''); assert(w.dress('bush')); assert.equal(w.read().coins, 0); w.earn(1e12); w.purse.exchangeAll(); assert(w.purse.reborn()); assert.equal(w.read().wear, 'bush');
  assert.equal(new Set(DISGUISES.map((t) => t.id)).size, 9); assert.equal(trickOf(''), 0); const n = (t) => { const g = new Hide(0, lvl(), Math.random, t); run(g, 4.1); g.left = 1e9; run(g, 100); return g.events.filter((e) => e.type === 'giggle').length; }; assert(n(99) > n(0) * 1.8); }
console.log('숨바꼭질 모두 통과');
