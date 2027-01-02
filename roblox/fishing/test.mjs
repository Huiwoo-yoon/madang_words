// node fishing/test.mjs — 낚시터 규칙을 화면 없이 확인
import assert from 'node:assert';
import { Lake, FISH, RODS, PLACES, HOLE, DT, land } from './fishing.js?v=077846d4';
import { ICE, FOOD, Sea, LUNCH } from '../sea/sea.js?v=077846d4';
import { Friends, startAt, MOST, GONE } from './friends.js?v=077846d4';
import { Wallet } from '../economy.js?v=077846d4';

const run = (l, sec) => { for (let i = 0; i < sec * 60; i++) l.step(); }, pull = (l) => { while (l.me.fish.st !== 'bite') l.step(); assert.equal(l.rod(), 'leap'); };
{ // 던지고 → 물고 → 때려서 잡는다. 아이템 10가지와 생선이 모두 나온다. 안 때리면 도망간다
  const l = new Lake(), seen = new Set(), kinds = new Set(); let lost = 0, caught = 0;
  for (let n = 0; n < 200; n++) {
    assert.equal(l.rod(), 'cast'); pull(l); kinds.add(l.me.fish.kind);
    if (n % 10 === 0) { run(l, 11); assert.equal(l.me.fish, null); assert(l.events.some((e) => e.type === 'escape')); lost++; }
    else { const hp = l.me.fish.hp; for (let k = 1; k < hp; k++) { assert.equal(l.rod(), 'punch'); run(l, 0.2); } assert.equal(l.rod(), 'catch'); caught++; } // 1초에 5번 때리면 다 잡힌다
    for (const e of l.events) if (e.type === 'catch') e.got.forEach((g) => seen.add(g)); l.events = [];
  }
  assert.equal(seen.size, 10); assert(!seen.has(ICE) && !seen.has(FOOD)); assert(kinds.size > 10); console.log(`낚시 ${caught}마리 잡고 ${lost}마리 놓침`); }
{ // 땅에는 못 던지고, 어디로 걸어도 물에 빠지지 않고, 부두에서 풀밭까지 갈 수 있다
  const l = new Lake(), p = l.me; p.a = Math.PI; assert.equal(l.rod(), 'far'); p.ctl = { x: -1, z: 0 }; run(l, 10); assert(p.x < -10); for (let i = 0; i < 400; i++) { const a = i * 2.4; p.ctl = { x: Math.cos(a), z: Math.sin(a) }; run(l, 0.5); assert(land(p.x, p.z)); }
  const q = new Lake(); q.rod(); q.me.ctl = { x: -1, z: 0 }; run(q, 3); assert.equal(q.me.fish, null); } // 멀어지면 줄이 풀린다
{ // 가방: 저장되고, 99개까지, 싸움터에 가져간다
  const mem = {}, w = new Wallet({ getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } }); assert.deepEqual(w.bag(), Array(12).fill(0)); w.addBag(3, 2); w.addBag(FOOD, 200); w.addBag(5, -1); assert.deepEqual([w.bag()[3], w.bag()[5], w.bag()[FOOD]], [2, 0, 99]); mem['ppung.bag'] = '깨짐'; assert.equal(w.bag()[3], 0);
  const s = new Sea([{ id: 'a', char: 'bear', local: true, bag: [9, 0, 0, 2] }, { id: 'b', char: 'cat', local: true }]), p = s.get('a'); assert.deepEqual(p.inv.slice(0, 5), [9, 0, 0, 2, 0]); assert.equal(p.lunch, LUNCH); }
{ // 생선 팔기: 가진 만큼만 팔리고, 값이 비싼 생선일수록 비싸다. 무기 가방은 그대로
  const mem = {}, w = new Wallet({ getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } }); w.addBag(3, 2); w.addFish(0, 3); w.addFish(4, 1);
  assert.equal(w.sellFish(0, FISH[0].price, 1), 100); assert.deepEqual(w.fish(), [2, 0, 0, 0, 1, ...Array(116).fill(0)]); assert.equal(w.sellFish(0, FISH[0].price), 200); assert.equal(w.sellFish(0, FISH[0].price), 0); assert.equal(w.sellFish(4, FISH[4].price), 5000);
  assert.equal(w.read().coins, 5300); assert.deepEqual(w.fish(), Array(121).fill(0)); assert.equal(w.bag()[3], 2); mem['ppung.fish'] = '깨짐'; assert.equal(w.fish()[0], 0); assert.equal(w.fish().length, FISH.length);
  for (const P of PLACES) P.kinds.forEach((k, i) => i && assert(FISH[k].price >= FISH[P.kinds[i - 1]].price)); assert.deepEqual(PLACES.flatMap((P) => P.kinds).sort((a, b) => a - b), FISH.map((_, i) => i)); assert.equal(FISH.length, 121); assert.equal(new Set(FISH.map((F) => F.name)).size, 121); assert(PLACES.every((P) => P.kinds.length >= 24)); assert(FISH.every((F) => F.hp / F.time < 4.2 && Number.isInteger(F.price))); }
for (const P of PLACES) { // 곳마다: 처음 자리에서 바로 던질 수 있고, 그곳 생선이 모두 나오고, 나무 낚싯대로도 1초에 5번 때리면 잡힌다
  const l = new Lake({}, P.id), kinds = new Set(); if (P.id === 'boat') l.me.a = 1;
  for (let n = 0; n < 200; n++) { l.me.x = P.start[0]; l.me.z = P.start[1]; l.me.vx = l.me.vz = 0; assert.equal(l.rod(), 'cast', P.id); pull(l); kinds.add(l.me.fish.kind); for (;;) { const r = l.rod(); if (r === 'catch') break; assert.equal(r, 'punch', P.id); run(l, 0.2); } }
  for (let n = 0; n < 9000; n++) { l.me.fish = { st: 'bite', t: 1, x: 0, z: 0 }; l.rod(); kinds.add(l.me.fish.kind); } l.me.fish = null; assert.equal(kinds.size, P.kinds.length, P.id); // 다 나온다
  const w = new Lake({}, P.id), p = w.me; for (let i = 0; i < 500; i++) { const a = i * 2.4 + Math.random(); p.ctl = { x: Math.cos(a), z: Math.sin(a) }; run(w, 0.6); assert(P.land(p.x, p.z), P.id); p.a = Math.random() * 6.28; if (!p.fish) w.rod(); if (p.fish) assert(!P.land(p.fish.x, p.fish.z) || P.speed, P.id); } p.fish = null; [p.x, p.z, p.a] = P.speed ? [36, 20, 0] : [...P.start, Math.PI]; assert.equal(w.rod(), 'far', P.id); }
{ // 강은 찌가 흘러가고, 북극은 미끄러지고 얼음 구멍에 던질 수 있고, 보트는 갈매기 자리에서 빨리 물고, 폭풍은 바람이 밀고 번개가 물게 한다
  const r = new Lake({}, 'river'); r.rod(); r.me.fish.t = 3; run(r, 2); assert(r.me.fish.z > 2);
  const slide = (id) => { const l = new Lake({}, id); l.me.x = l.place.start[0] - 4; l.me.z = 0; l.me.ctl = { x: 0, z: 1 }; run(l, 0.8); l.me.ctl = { x: 0, z: 0 }; const z = l.me.z; run(l, 1); return l.me.z - z; }; assert(slide('arctic') > 0.8); assert.equal(slide('lake'), 0);
  const a = new Lake({}, 'arctic'); a.me.x = 5; a.me.a = Math.PI; assert.equal(a.rod(), 'cast'); assert.deepEqual([a.me.fish.x, a.me.fish.good], [HOLE.x, true]);
  const b = new Lake({}, 'boat'); b.me.ctl = { x: 1, z: 0.25 }; run(b, 1.8); b.me.ctl = { x: 0, z: 0 }; run(b, 2); assert(b.me.x > 12); const s = b.spots[0]; b.me.a = Math.atan2(s.z - b.me.z, s.x - b.me.x); b.me.x = s.x - Math.cos(b.me.a) * 9; b.me.z = s.z - Math.sin(b.me.a) * 9; b.rod(); assert(b.me.fish.good && b.me.fish.t <= 2.1); const was = s.x; pull(b); while (b.me.fish) b.rod(); assert.notEqual(s.x, was);
  const w = new Lake({}, 'storm'); let pushed = 0; run(w, 0); for (let i = 0; i < 60 * 40; i++) { const z = w.me.z; w.step(); pushed = Math.max(pushed, Math.abs(w.me.z - z)); } assert(pushed > 0.05); assert(w.events.some((e) => e.type === 'gust') && w.events.some((e) => e.type === 'bolt')); w.rod(); w.me.fish.t = 99; w.bolt = 0; run(w, 0.6); assert.equal(w.me.fish.st, 'bite'); }
const climb = (l, sec = 60) => { // 다음 발판을 보고 달리다가 끝에서 뛴다. 제일 위까지 간 시간을 돌려준다
  const p = l.me; for (let i = 0; i < sec * 60; i++) { if (p.on === l.steps.length && !p.air) return i / 60; const s = l.steps[p.on], c = p.on ? l.steps[p.on - 1] : null, dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz) || 1; p.ctl = p.air && d < 0.4 ? { x: 0, z: 0 } : { x: dx / d, z: dz / d }; if (!p.air && (c ? Math.max(Math.abs(p.x - c.x), Math.abs(p.z - c.z)) > c.r - 0.05 : i > 10 && p.v < 1)) l.jump(); l.step(); } return Infinity; };
for (const P of PLACES) if (P.steps) { // 파쿠르: 곳마다 끝까지 오를 수 있고, 높을수록 귀한 물고기가 나오고, 떨어지면 땅으로 돌아온다
  const l = new Lake({}, P.id), p = l.me; const s0 = P.steps[0], d0 = Math.hypot(P.start[0] - s0.x, P.start[1] - s0.z); assert(d0 < 20); [p.x, p.z] = { lake: [24, 6], river: [7, 0], arctic: [0, 9], storm: [10, 2] }[P.id]; const t = climb(l); assert(t < 60, `${P.id} 못 오름 ${p.on}`); assert.equal(l.high, 1); assert.equal(p.y, P.steps.at(-1).h);
  let cast = 0; for (let k = 0; k < 24; k++) { p.a = k * 0.262; if (l.rod() === 'cast') { cast++; p.fish = null; } } assert(cast > 6, `${P.id} 위에서 던질 곳`); while (l.rod() !== 'cast') p.a += 0.3; p.ctl = { x: 0, z: 0 };
  const worth = (high) => { let sum = 0; for (let i = 0; i < 2000; i++) { p.fish = { st: 'bite', t: 1, x: 0, z: 0, high }; l.rod(); const at = P.kinds.indexOf(p.fish.kind); if (high === 1) assert(at >= P.kinds.length / 2 - 1); sum += at; } p.fish = null; return sum / 2000; }; const [a, b, c] = [worth(0), worth(0.5), worth(1)]; assert(a < b && b < c, `${a} ${b} ${c}`);
  p.ctl = { x: Math.cos(1), z: Math.sin(1) }; l.events = []; for (let i = 0; i < 60 * 8 && !l.events.some((e) => e.type === 'splash'); i++) l.step(); assert(l.events.some((e) => e.type === 'splash') || !p.on, P.id); if (l.events.some((e) => e.type === 'splash')) { assert(P.land(p.x, p.z)); assert.deepEqual([p.y, p.on, p.air], [0, 0, false]); }
  console.log(`${P.id} 꼭대기까지 ${t.toFixed(0)}초`); }
for (const P of PLACES) { const l = new Lake({}, P.id), p = l.me; for (let i = 0; i < 4000; i++) { const a = i * 2.4 + Math.random(); if (i % 40 === 0) p.ctl = { x: Math.cos(a), z: Math.sin(a) }; if (i % 25 === 0) l.jump(); l.step(); assert(p.y >= -1.5 && Number.isFinite(p.x)); if (!p.air && !p.on) assert(P.land(p.x, p.z), P.id); } } // 마구 뛰어도 이상한 곳에 서지 않는다
{ // 점프: 떠 있을 때와 싸울 때는 못 뛴다. 보트는 뛰어서 고리를 지나면 다음 한 마리가 귀해진다
  const l = new Lake(); assert(l.jump() && !l.jump()); run(l, 1); assert.equal(l.me.y, 0); l.me.fish = { st: 'fight', t: 5, kind: 0, hp: 5 }; assert(!l.jump());
  const b = new Lake({}, 'boat'); for (let i = 1; i <= 3; i++) { b.me.x = b.rings[0].x; b.me.z = b.rings[0].z; b.step(); assert.equal(b.lucky, i - 1); b.jump(); run(b, 1); assert.equal(b.lucky, i); } assert.equal(b.high, 1); b.me.x = b.me.z = 0; assert.equal(b.rod(), 'cast'); pull(b); assert(b.place.kinds.indexOf(b.me.fish.kind) >= 12); assert.equal(b.lucky, 0); }
{ // 친구들: 두 사람이 서로를 보고, 이상한 소식은 버리고, 나가거나 끊기면 사라진다
  const ids = ['bear', 'cat'], A = new Friends('a', ids), B = new Friends('b', ids), l = new Lake({}, 'storm'), look = [2, 1, 0, 3, 1]; l.me.x = 14; const m = A.state(l.me, 'cat', look, 6);
  assert(A.due(m, 0) && !A.due(m, 1000) && A.due(m, 2000)); assert.equal(B.take(JSON.parse(JSON.stringify(m)), 100), 'new'); const q = B.all.get('a'); assert.deepEqual([q.x, q.char, q.look, q.rod, q.fish], [14, 'cat', look, 6, null]); assert.equal(A.take(m, 0), undefined);
  l.me.x = 12; l.me.a = 3; while (l.rod() === 'far') l.me.a += 0.3; pull(l); assert.equal(B.take(A.state(l.me, 'cat', look, 6), 200), undefined); assert.deepEqual([q.fish.st, q.fish.kind], ['fight', l.me.fish.kind]); for (let i = 0; i < 60; i++) B.step(1 / 60, 300); assert(Math.abs(q.x - 12) < 0.02 && Math.abs(Math.cos(q.a - l.me.a) - 1) < 0.01);
  for (const bad of [null, 1, {}, { k: 's', id: 5 }, { k: 's', id: 'x' }, { k: 's', id: 'x', c: '__proto__', p: [] }]) assert.equal(B.take(bad, 0), undefined); assert.equal(B.all.size, 1);
  B.take({ k: 's', id: 'x', c: 'bear', l: 'no', r: 'z', p: [NaN, 1e9, '3', null], f: [2, {}, 1e9, 999] }, 300); const x = B.all.get('x'); assert([x.x, x.y, x.z, x.a, x.h, x.fish.x, x.fish.z, x.rod].every(Number.isFinite)); assert(FISH[x.fish.kind]);
  assert.equal(B.take({ k: 'bye', id: 'x' }, 300), 'bye'); B.step(0.1, 200 + GONE + 1); assert.equal(B.all.size, 0); for (let i = 0; i < 30; i++) B.take({ ...m, id: 'n' + i }, 0); assert.equal(B.all.size, MOST); for (let n = 2; n <= MOST + 1; n++) { while (B.all.size > n - 1) B.all.delete(B.all.keys().next().value); B.all.size === n - 1 && assert((n * n * 1000) / B.gap <= 67); }
  assert(!JSON.stringify(m).includes('nick')); for (const P of PLACES) for (let i = 0; i < 200; i++) { const s = startAt(P.id); assert(P.land(s.x, s.z)); } }
{ // 낚싯대: 차례로 하나씩, 단계마다 더 좋고, 레전드가 끝. 환생하면 싸진다. 좋은 낚싯대는 귀한 생선이 더 나온다
  const mem = {}, w = new Wallet({ getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } }); assert.equal(w.rod(), 0); assert(!w.buyRod(RODS[1].price)); w.earn(2000); assert(w.buyRod(RODS[1].price)); assert.deepEqual([w.rod(), w.read().coins], [1, 0]); mem['ppung.vault'] = '{"rebirth":1}'; w.earn(8000); assert(w.buyRod(RODS[2].price)); assert.equal(w.rod(), 2); mem['ppung.rod'] = '깨짐'; assert.equal(w.rod(), 0);
  for (let i = 1; i < RODS.length; i++) for (const k of ['price', 'bite', 'hit', 'luck']) assert(RODS[i][k] > RODS[i - 1][k]); assert.equal(RODS.at(-1).name, '레전드 낚싯대');
  const rare = (rod) => { const l = new Lake({}, 'storm', rod); let n = 0; for (let i = 0; i < 3000; i++) { l.me.fish = { st: 'bite', t: 1, x: 0, z: 0 }; l.rod(); n += l.me.fish.kind === 120; } return n / 3000; }; assert(rare(6) > rare(0) * 2.5); assert.equal(new Lake({}, 'lake', 99).gear, RODS[6]); assert.equal(new Lake({}, '없음').place.id, 'lake'); }
console.log('낚시터 모두 통과');
