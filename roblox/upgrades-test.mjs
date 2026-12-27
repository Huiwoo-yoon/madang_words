// node roblox/upgrades-test.mjs — 업그레이드 20가지가 끝없이 사지고, 하나하나 게임에서 정말 듣는지
import assert from 'node:assert';
import { UPS, powers, upCost, cleanUps, betterUps } from './upgrades.js?v=8ed3c77f';
import { Wallet, ALBA } from './economy.js?v=8ed3c77f';
import { Wallet as Mirror } from './mirror/economy.js?v=8ed3c77f';
import { Sim, DT } from './sim.js?v=8ed3c77f';
import { Buddy } from './ai.js?v=8ed3c77f';
import { Lake, FISH } from './fishing/fishing.js?v=8ed3c77f';
import { Sea, FULL, LUNCH } from './sea/sea.js?v=8ed3c77f';
import { Rivals, HP } from './mirror/rivals/rivals.js?v=8ed3c77f';

const shelf = () => { const m = {}; return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
{ // 20가지, 단계 제한 없음, 살수록 비싸지고 세진다
  assert.equal(UPS.length, 20); assert.equal(new Set(UPS.map((u) => u.id)).size, 20); const s = shelf(), w = new Wallet(s, () => 5); assert(!w.buyUp(UPS[0])); w.earn(500); assert(w.buyUp(UPS[0])); assert.deepEqual([w.read().coins, w.ups().fart, w.ups().tank], [0, 1, 0]);
  { const a = new Wallet(shelf(), () => 5), b = new Wallet(shelf(), () => 5), u = UPS[6], cost = a.upPrice(u, 100); a.earn(cost * 0.9); assert(!a.buyUp(u, 100)); assert.equal(a.ups()[u.id], 0); a.earn(cost); b.earn(a.read().coins); let sum = 0; for (let i = 0; i < 100; i++) { sum += b.upPrice(u); assert(b.buyUp(u)); } assert(Math.abs(sum / cost - 1) < 1e-9); assert(a.buyUp(u, 100)); assert.equal(a.ups()[u.id], 100); assert.equal(b.ups()[u.id], 100); assert(a.read().coins >= 0); } // 100레벨 한 번에 = 1레벨씩 100번
  w.earn(1e90); for (const u of UPS) for (let i = 0; i < 300; i++) assert(w.buyUp(u)); assert(UPS.every((u) => w.ups()[u.id] >= 300));
  for (const u of UPS) for (let L = 0; L < 500; L++) { const a = u.at(L), b = u.at(L + 1); assert(u.id === 'tough' ? b < a : b > a, u.id + L); assert(upCost(u, L + 1) > upCost(u, L)); assert.equal(typeof u.show(b), 'string'); }
  s.m['ppung.ups'] = '깨짐'; assert.equal(w.ups().fart, 0); assert.deepEqual(cleanUps({ fart: -3, tank: 'x', fill: 2.7, 나쁜것: 9 }).fill, 2); assert.equal(betterUps({ fart: 3 }, { fart: 1, tank: 4, coin: 9 }).tank, 4); assert.equal(betterUps({ fart: 3 }).fart, 3);
  const v = new Wallet(shelf(), () => 5); v.earn(1e12); v.exchangeAll(); while (v.read().rebirth < 1) assert(v.reborn()); assert.equal(v.upPrice(UPS[0]), 400); } // 환생하면 업그레이드도 싸다
{ // 밤샘 알바: 뿡뿡 튜브 알바와 거울 닦기 알바 모두 1시간 + 단계마다 30분
  for (const W of [Wallet, Mirror]) { const s = shelf(); let now = 1e6; const w = new W(s, () => now); s.m['ppung.ups'] = '{"sleep":2}'; w.earn(1000); w.buyAlba(0); const had = w.read().coins, p = W === Wallet ? 2 : 1; now += 1e9; w.tick(); assert.equal(w.read().coins - had, 7200 * p); } }
{ // 뿡뿡 튜브
  const run = (ups, f) => { const s = new Sim(true, 0, 0, ups); s.mode = 'run'; f(s); return s; }, push = (s) => { for (const p of s.players) p.phi = Math.PI; s.input(0, 0, true); for (let i = 0; i < 60; i++) s.step(); };
  const a = run({}, push), b = run({ fart: 10 }, push), c = run({ tank: 10 }, push); assert(b.vx > a.vx * 1.15); assert(c.players[0].gas > a.players[0].gas + 0.15);
  const fill = (s) => { s.players[0].gas = 0; for (let i = 0; i < 30; i++) s.step(); }; assert(run({ fill: 10 }, fill).players[0].gas > run({}, fill).players[0].gas * 1.8);
  assert.equal(run({ shield: 5 }, (s) => { s.inv = 0; s.hurt(); }).inv.toFixed(1), '2.8');
  const eat = (s) => { const q = s.course.potatoes[0]; Object.assign(s, { x: q.x, y: q.y ?? s.y, z: q.z, s: q.s }); s.progress(); }; assert.equal(run({ potato: 4 }, eat).turbo, 6); assert.equal(run({}, eat).turbo, 4);
  for (const map of [0, 1]) for (const L of [5, 1000]) { const s = new Sim(true, 0, map, { fart: L, tank: L, fill: L, potato: L, shield: L }), bs = [new Buddy(0, true), new Buddy(1, true)]; while (s.mode !== 'done' && s.t < 900) { for (const q of bs) q.think(s, DT); s.step(); s.events.length = 0; assert(Number.isFinite(s.x + s.z)); } assert.equal(s.mode, 'done'); console.log(`맵 ${map + 1}, 모두 ${L}단계: ${s.clock.toFixed(0)}초에 완주`); } }
{ // 낚시터
  const day = (ups) => { const l = new Lake(ups); let wait = 0, hits = 0, fish = 0; for (let n = 0; n < 400; n++) { l.rod(); wait += l.me.fish.t; l.me.fish.t = 0; l.step(); l.rod(); const f = l.me.fish; assert.equal(f.t, f.max); while (l.me.fish) { l.rod(); hits++; } } for (const e of l.events) if (e.type === 'catch') fish += e.n; return { wait, hits, fish }; };
  const a = day({}), b = day({ bite: 1000, fist: 1000, twin: 15 }); assert.equal(a.fish, 400); assert(b.wait < a.wait * 0.6); assert(b.hits < a.hits * 0.65); assert(b.fish > 900 && b.fish < 1100);
  const l = new Lake({ calm: 4 }); l.rod(); l.me.fish.t = 0; l.step(); l.rod(); assert.equal(l.me.fish.t, FISH[l.me.fish.kind].time + 2); }
{ // 싸움: 산 사람에게만 듣는다
  const s = new Sea([{ id: 'a', local: true, ups: { tough: 10, swim: 10, lunch: 3 } }, { id: 'b', local: true }]), [a, b] = s.players; s.mode = 'run'; assert.deepEqual([a.lunch, b.lunch], [LUNCH + 3, LUNCH]);
  for (const p of [a, b]) { p.guard = 0; s.hurt(p, 4); } assert.deepEqual([a.hp, b.hp], [FULL - 3, FULL - 4]); a.hp = FULL - 0.25; a.regen = 2.5; s.hunger(a, 0.1); assert.equal(a.hp, FULL);
  for (const p of [a, b]) { p.ctl = { x: -p.home.x, z: -p.home.z }; for (let i = 0; i < 60; i++) s.live(p, DT); } assert(Math.hypot(a.vx, a.vz) > Math.hypot(b.vx, b.vz) * 1.1);
  const r = new Rivals([{ id: 'a', local: true, ups: { tough: 10 } }, { id: 'b', local: true }], 3); r.mode = 'run'; for (const p of r.players) { p.safe = false; p.guard = 0; r.hurt(p, 40); } assert.deepEqual(r.players.map((p) => p.hp), [HP - 30, HP - 40]); }
assert.equal(powers({}).market, 1); assert.equal(ALBA.length, 4); console.log('업그레이드 모두 통과');
