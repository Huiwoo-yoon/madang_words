// node roblox/village/test.mjs — 문과 땅이 놀이 수에 맞게 커지는지, 모든 문까지 걸어갈 수 있는지 확인
import assert from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { buildHome, CELL } from './home.js?v=077846d4';
import { Pals, GREETS, LONG, SAY, cleanSay, saying, tagOf } from './pals.js?v=077846d4';
import { dayAt, seasonAt, DAY } from './sky.js?v=077846d4';
import { houseOf, ROOFS, OUTS } from './paint.js?v=077846d4';
import { PARTS, cleanLook, mine, keep, savedLook } from '../look.js?v=077846d4';
import { build, Walker, DT, REACH } from './town.js?v=077846d4';
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8'), list = vm.createContext({}); vm.runInContext(read('games.js') + ';globalThis.R = GAME_ROOMS; globalThis.L = [ROBLOX_GAMES, BLOCK_GAMES, MINIGAMES, GAMES.filter((g) => !g.tab)];', list);
const rooms = list.R, count = (r) => r.reduce((n, q) => n + q.games.length, 0), area = ({ land: l }) => (l.x1 - l.x0) * (l.z1 - l.z0);

// 목록의 놀이는 빠짐없이 문이 되고, 여는 주소가 진짜 있다
assert.equal(count(rooms), list.L.reduce((n, l) => n + l.length, 0));
const now = build(rooms); assert.equal(new Set(now.doors.map((d) => d.id)).size, count(rooms) + 8);
for (const d of now.doors) if (d.href) assert(existsSync(new URL('../../' + d.href.split('#')[0], import.meta.url)), d.href);

// 0.5칸 격자로 번져 나가며 닿는 곳을 센다
function reach(t) {
  const G = 0.5, key = (i, j) => i * 10000 + j, ok = (x, z) => x > t.land.x0 + 0.8 && x < t.land.x1 - 0.8 && z > t.land.z0 + 0.8 && z < t.land.z1 - 0.8 && !t.solids.some((s) => Math.abs(x - s.x) < s.hx + 0.45 && Math.abs(z - s.z) < s.hz + 0.45), seen = new Set([key(0, 22)]), q = [[0, 22]];
  for (let n = 0; n < q.length; n++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = q[n][0] + a, j = q[n][1] + b; if (!seen.has(key(i, j)) && ok(i * G, j * G)) { seen.add(key(i, j)); q.push([i, j]); } }
  return (d) => q.some(([i, j]) => Math.hypot(i * G - d.sx, j * G - d.sz) < 1);
}
// 놀이가 늘어도: 모든 문에 갈 수 있고, 문끼리 겹치지 않고, 땅은 줄지 않고 커진다
let last = area(now), first = last;
for (const more of [0, 5, 20, 60]) {
  const t = build(rooms.map((r, i) => (i ? r : { ...r, games: [...r.games, ...Array.from({ length: more }, (_, k) => ({ href: 'new' + k, name: '새 놀이', emoji: '🎲' }))] }))), can = reach(t);
  assert.equal(t.doors.length, count(rooms) + more + 8); for (const d of t.doors) assert(can(d), `${more}: ${d.name}에 갈 수 없음`);
  for (const a of t.doors) for (const b of t.doors) assert(a === b || Math.hypot(a.sx - b.sx, a.sz - b.sz) > REACH * 2, `${a.name}/${b.name}`);
  for (const d of t.doors) { const w = new Walker(t, d.id); assert.equal(w.near?.id, d.id); for (const s of t.solids) assert(Math.abs(w.me.x - s.x) > s.hx + 0.4 || Math.abs(w.me.z - s.z) > s.hz + 0.4, d.name); }
  assert(area(t) >= last); last = area(t); console.log(`놀이 ${count(rooms) + more}개 → 땅 ${t.land.x1 - t.land.x0}×${t.land.z1 - t.land.z0}, 나무 ${t.trees.length}`);
}
assert(last > first * 1.5);
// 걷기: 앞으로 가고, 벽과 분수를 뚫지 못하고, 뛰었다 내려온다
const w = new Walker(now), run = (x, z, s) => { w.me.ctl = { x, z }; for (let i = 0; i < s / DT; i++) w.step(); }; assert.equal(w.near, null);
run(0, -1, 3); assert(w.me.z > 2.5 && w.me.z < 3.2); run(1, 0, 0.6); run(0, -1, 3); assert(w.me.z < -20);
run(0, 0, 0.1); assert(w.jump()); assert(!w.jump()); run(0, 0, 0.3); assert(w.me.y > 0.5); run(0, 0, 1); assert.equal(w.me.y, 0);
run(0, 1, 60); assert(w.me.z < now.land.z1); run(-1, 0, 60); assert(w.me.x > now.land.x0);

// 친구 길: 친구 수만큼 집이 생기고 땅이 길어진다. 모든 문에 갈 수 있다
for (const n of [1, 2, 7, 39]) {
  const t = build(rooms, Array.from({ length: n }, (_, i) => ({ uid: 'u' + i, name: '친구' + i }))), can = reach(t); assert.equal(t.doors.length, now.doors.length + n); for (const d of t.doors) { assert(can(d), `${n}: ${d.name}`); assert(d.x - d.w / 2 > t.land.x0, d.name); }
  for (const a of t.doors) for (const b of t.doors) assert(a === b || Math.hypot(a.sx - b.sx, a.sz - b.sz) > REACH * 2, `${a.name}/${b.name}`); for (const d of t.doors) for (const s of t.solids) assert(Math.abs(d.sx - s.x) > s.hx + 0.4 || Math.abs(d.sz - s.z) > s.hz + 0.4, d.name); assert.equal(new Walker(t, 'pal:u0').near.uid, 'u0'); if (n > 2) assert(area(t) > area(now)); console.log(`친구 ${n}명 → 땅 ${t.land.x1 - t.land.x0}×${t.land.z1 - t.land.z0}`);
}
// 친구 소식: 명단에 있는 사람만. 이름과 아이디는 보내는 글에 없다
{
  const [a, b, c] = await Promise.all(['a', 'b', 'c'].map((u) => tagOf('모임', u))), names = new Map([[a, '가나'], [b, '다라']]), A = new Pals(a, ['bear'], names), B = new Pals(b, ['bear'], names), me = { x: 3, y: 0, z: 4, v: 9, air: false }, m = A.state(me, 1, 'bear', [0, 0, 0, 0], ''); assert.notEqual(a, await tagOf('다른 모임', 'a')); assert(!JSON.stringify(m).includes('가나'));
  assert.equal(B.take(m, 0), 'new'); assert.equal(B.take(m, 10), undefined); assert.equal(B.at('').length, 1); assert.equal(B.at('')[0].name, '가나'); assert.equal(B.take(B.state(me, 0, 'bear', [], ''), 0), undefined); assert.equal(B.take({ ...m, id: c }, 0), undefined); assert.equal(B.all.size, 1);
  assert.equal(B.take(A.hello(1), 20), 'say'); assert.equal(B.take(A.hello(2), 30), undefined); assert.equal(B.take({ ...A.hello(0), e: '아무 말' }, 5000), undefined); assert.equal(B.take(A.hello(GREETS.length), 5000), undefined); assert.equal(B.all.get(a).say.e, 1);
  assert.equal(B.take(A.chat('  같이\n낚시 하러 갈래?  '), 5000), 'say'); assert.equal(B.all.get(a).say.s, '같이 낚시 하러 갈래?'); assert.equal(B.take(A.chat('또'), 5100), undefined); for (const s of ['   ', 7, null, {}]) assert.equal(B.take(A.chat(s), 9000), undefined); assert.equal(B.take({ ...A.chat('안녕'), id: c }, 9000), undefined);
  assert.equal([...cleanSay('🐶'.repeat(99))].length, LONG); assert.equal(cleanSay('가'.repeat(1e5)).length, LONG); assert(saying({ s: '가'.repeat(30), at: 0 }, SAY + 2000) && !saying({ e: 1, at: 0 }, SAY + 1) && !saying(null, 0));
  B.take(A.state({ ...me, x: 9 }, 1, 'bear', [], b), 40); assert.equal(B.at('').length, 0); assert.equal(B.at(b)[0].x, 9); /* 집에 들어가면 바로 그 자리 */ B.take({ ...m, w: '이상한 집' }, 50); assert.equal(B.at(b).length, 1); B.take({ ...m, p: [NaN, 1e9, 'x'] }, 60); assert(Number.isFinite(B.all.get(a).to.x)); B.step(1 / 60, 1e6); assert.equal(B.all.size, 0); assert.equal(B.take({ k: 'bye', id: a }, 0), undefined);
}
// 낮밤: 하루 내내 이어지고 (갑자기 바뀌지 않고) 낮이 밤보다 길다. 계절은 달력대로
{
  let dark = 0, before = dayAt(0); for (let i = 1; i <= 2000; i++) { const d = dayAt((i / 2000) * DAY); assert(d.night >= 0 && d.night <= 1 && d.glow >= 0 && d.glow <= 1); assert(Math.abs(d.night - before.night) < 0.03 && Math.abs(d.glow - before.glow) < 0.03, `${i}`); dark += d.night > 0.5; before = d; } assert(dark > 400 && dark < 700); assert.equal(dayAt(0.3 * DAY).name, '낮'); assert.equal(dayAt(5 * DAY + 0.8 * DAY).name, '밤');
  assert.deepEqual([0, 3, 6, 9, 11].map((m) => seasonAt(new Date(2026, m, 5))), ['winter', 'spring', 'summer', 'fall', 'winter']);
}
// 집 색과 옷: 이상한 값은 기본으로. 예전 차림(네 칸)도 그대로 쓴다. 산 옷만 내 것이다
{
  assert.deepEqual(houseOf(undefined), { roof: ROOFS.red[1], out: OUTS.cream[1] }); assert.equal(houseOf({ house: { roof: 'blue' } }).roof, ROOFS.blue[1]); assert.equal(houseOf({ house: { roof: 'constructor', out: 7 } }, 5).roof, 5);
  assert.deepEqual(cleanLook([2, 1, 0, 3]), [2, 1, 0, 3, 0]); assert.deepEqual(PARTS.slice(0, 4).map((p) => p.items.filter((o) => !o.price).length), [8, 4, 8, 8]); /* 전에 공짜였던 것은 계속 공짜 */ for (const p of PARTS) assert(!p.items[0].price && new Set(p.items.map((o) => o.name)).size === p.items.length);
  const m = {}; globalThis.localStorage = { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; assert(mine(0, 7) && !mine(0, 8)); keep(['0:8']); keep(['4:2', '0:8']); assert(mine(0, 8) && mine(4, 2) && !mine(4, 1)); assert.deepEqual(JSON.parse(m['ppung.closet']), ['0:8', '4:2']); m['ppung.look'] = '[8,1,0,3,2]'; assert.deepEqual(savedLook(), [8, 1, 0, 3, 2]); delete globalThis.localStorage;
}
// 내 집: 물건마다 하나씩 놓아 본다 (돌려서도). 방을 벗어나지 않고, 밖으로 나가는 자리는 늘 비어 있다
const pen = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : () => {}), set: () => true }), friends = vm.createContext({ document: { createElement: () => ({ getContext: () => pen, toDataURL: () => '' }) } });
vm.runInContext(['pixel.js', 'friends/costume.js', 'friends/isoroom.js', 'friends/items.js'].map(read).join('\n') + ';Object.assign(globalThis, { Iso, ITEMS, fixRoom });', friends); const { Iso, ITEMS, fixRoom } = friends;
assert.equal(fixRoom({ placed: [{ i: 'bed2' }, { i: 'clock' }, { i: '없는 것' }] }).placed.length, 2);
let tried = 0; for (const i of Object.keys(ITEMS)) for (const r of [0, 1]) for (const far of [0, 1]) {
  const all = [], span = Array.from({ length: Iso.N }, (_, k) => k); for (const x of span) for (const y of span) for (const s of ['L', 'R']) { const q = Iso.zoneOf(ITEMS, i) === 'wall' ? { i, z: 'wall', s, x, y } : { i, z: 'floor', x, y, r }; if (Iso.fits({ placed: [] }, ITEMS, q)) all.push(q); }
  const q = far ? all.at(-1) : all[0], h = buildHome({ placed: [q] }, ITEMS, Iso), out = h.half + 0.01; tried++; assert.equal(h.boxes.length + h.stands.length + h.walls.length > 0, true, i);
  for (const b of h.boxes) assert(Math.abs(b.x) + b.w / 2 <= out && Math.abs(b.z) + b.d / 2 <= out && b.y - b.h / 2 >= -0.01, `${i}가 방을 벗어남`); for (const b of h.walls) assert(Math.abs(b.at) + b.w / 2 <= out && b.y + b.h / 2 <= Iso.WH * CELL);
  const m = new Walker(h); assert.equal(m.near.id, 'out'); for (const s of h.solids) assert(Math.abs(m.me.x - s.x) > s.hx + 0.45 || Math.abs(m.me.z - s.z) > s.hz + 0.45, i);
}
const full = { placed: [] }; for (let n = 0; n < 100; n++) for (const i of ['tnt', 'wardrobe', 'chair']) { const q = Iso.autoPlace(full, ITEMS, i); if (q) full.placed.push(q); } assert.equal(full.placed.length, Iso.N ** 2); { const h = buildHome(full, ITEMS, Iso), m = new Walker(h); m.me.ctl = { x: 0, z: 1 }; for (let i = 0; i < 60; i++) m.step(); assert.equal(m.near.id, 'out'); } // 방을 꽉 채워도 나갈 수 있다
{ const h = buildHome({ placed: [{ i: 'bed2', z: 'floor', x: Iso.N / 2 - 1, y: Iso.N / 2, r: 0 }] }, ITEMS, Iso), m = new Walker(h), go = (s, x, z) => { m.me.ctl = { x, z }; for (let i = 0; i < s / DT; i++) m.step(); }; // 침대에 막히고, 뛰면 올라간다. 트인 쪽으로 떨어지지 않는다
  go(1, 0, -1); assert(m.me.z > 0 && m.me.y === 0); m.jump(); go(0.45, 0, -1); go(0.6, 0, 0); assert(m.me.y > 0.8, `침대 높이 ${m.me.y}`); go(5, 1, 0); assert(m.me.x < h.half); go(5, 0, 1); assert(m.me.z < h.half && m.me.y === 0); }
// 늘린 방: 방 수마다 모든 방까지 걸어갈 수 있고, 땅끝이나 아직 없는 방으로는 나가지 않는다. 문 앞에 물건이 있어도 지나간다
for (let n = 0; n < Iso.SPOTS.length; n++) {
  const R = fixRoom({ wall: 'sky', floor: 'wood', placed: [], rooms: Array.from({ length: n }, () => ({ placed: [] })), g: 3 }); for (const i of n > 1 ? ['tnt', 'chair'] : ['tnt']) for (let y = 0; y < Iso.N; y++) R.placed.push({ i, z: 'floor', x: i === 'tnt' ? Iso.N - 1 : y, y: i === 'tnt' ? y : Iso.N - 1, r: 0 });
  const h = buildHome(R, ITEMS, Iso), m = new Walker(h), key = (x, z) => `${Math.round(x)},${Math.round(z)}`; assert.equal(h.rooms.length, n + 1); assert.equal(m.near.id, 'out');
  const seen = new Set([key(m.me.x, m.me.z)]), todo = [[m.me.x, m.me.z]]; while (todo.length) { const [x, z] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { Object.assign(m.me, { x, z, y: 0, ctl: { x: a, z: b } }); for (let i = 0; i < 7; i++) m.step(); const k = key(m.me.x, m.me.z); if (!seen.has(k)) { seen.add(k); todo.push([m.me.x, m.me.z]); } } }
  const spots = [...seen].map((k) => k.split(',').map(Number)); if (n) for (const o of h.rooms) if (o.x || o.z) assert(spots.filter(([x, z]) => Math.abs(x - o.x) < h.half && Math.abs(z - o.z) < h.half).length > 200, `방 ${n + 1}개일 때 못 가는 방`);
  for (const [x, z] of spots) assert(z > h.front || h.rooms.some((o) => Math.abs(x - o.x) < h.half + 1 && Math.abs(z - o.z) < h.half + 1), '집 밖으로 나감');
}
{ const V = { placed: [], gaps: ['L'] }; assert(!Iso.fits(V, ITEMS, { i: 'clock', z: 'wall', s: 'L', x: 7, y: 1 }) && Iso.fits(V, ITEMS, { i: 'clock', z: 'wall', s: 'R', x: 7, y: 1 }) && !Iso.fits(V, ITEMS, { i: 'tnt', z: 'floor', x: 0, y: 7, r: 0 }) && Iso.fits(V, ITEMS, { i: 'tnt', z: 'floor', x: 1, y: 7, r: 0 })); assert.equal(fixRoom({ placed: [], rooms: Array(9).fill({}), g: 3 }).rooms.length, 5); }
console.log(`내 집 ${tried}가지 자리 통과`); console.log('블록 마을 모두 통과');
