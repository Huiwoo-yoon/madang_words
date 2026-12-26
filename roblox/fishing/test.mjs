// node fishing/test.mjs — 낚시터 규칙을 화면 없이 확인
import assert from 'node:assert';
import { Lake, FISH, RODS, PLACES, HOLE, DT, land } from './fishing.js?v=8e4d8504';
import { ICE, FOOD, Sea, LUNCH } from '../sea/sea.js?v=8e4d8504';
import { Wallet } from '../economy.js?v=8e4d8504';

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
{ // 낚싯대: 차례로 하나씩, 단계마다 더 좋고, 레전드가 끝. 환생하면 싸진다. 좋은 낚싯대는 귀한 생선이 더 나온다
  const mem = {}, w = new Wallet({ getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } }); assert.equal(w.rod(), 0); assert(!w.buyRod(RODS[1].price)); w.earn(2000); assert(w.buyRod(RODS[1].price)); assert.deepEqual([w.rod(), w.read().coins], [1, 0]); mem['ppung.vault'] = '{"rebirth":1}'; w.earn(8000); assert(w.buyRod(RODS[2].price)); assert.equal(w.rod(), 2); mem['ppung.rod'] = '깨짐'; assert.equal(w.rod(), 0);
  for (let i = 1; i < RODS.length; i++) for (const k of ['price', 'bite', 'hit', 'luck']) assert(RODS[i][k] > RODS[i - 1][k]); assert.equal(RODS.at(-1).name, '레전드 낚싯대');
  const rare = (rod) => { const l = new Lake({}, 'storm', rod); let n = 0; for (let i = 0; i < 3000; i++) { l.me.fish = { st: 'bite', t: 1, x: 0, z: 0 }; l.rod(); n += l.me.fish.kind === 120; } return n / 3000; }; assert(rare(6) > rare(0) * 2.5); assert.equal(new Lake({}, 'lake', 99).gear, RODS[6]); assert.equal(new Lake({}, '없음').place.id, 'lake'); }
console.log('낚시터 모두 통과');
