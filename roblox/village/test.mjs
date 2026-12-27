// node roblox/village/test.mjs — 문과 땅이 놀이 수에 맞게 커지는지, 모든 문까지 걸어갈 수 있는지 확인
import assert from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { build, Walker, DT, REACH } from './town.js?v=01c45fa2';
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8'), list = vm.createContext({}); vm.runInContext(read('games.js') + ';globalThis.R = GAME_ROOMS; globalThis.L = [ROBLOX_GAMES, BLOCK_GAMES, MINIGAMES, GAMES.filter((g) => !g.tab)];', list);
const rooms = list.R, count = (r) => r.reduce((n, q) => n + q.games.length, 0), area = ({ land: l }) => (l.x1 - l.x0) * (l.z1 - l.z0);

// 목록의 놀이는 빠짐없이 문이 되고, 여는 주소가 진짜 있다
assert.equal(count(rooms), list.L.reduce((n, l) => n + l.length, 0));
const now = build(rooms); assert.equal(new Set(now.doors.map((d) => d.id)).size, count(rooms) + 6);
for (const d of now.doors) assert(existsSync(new URL('../../' + d.href.split('#')[0], import.meta.url)), d.href);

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
  assert.equal(t.doors.length, count(rooms) + more + 6); for (const d of t.doors) assert(can(d), `${more}: ${d.name}에 갈 수 없음`);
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
console.log('블록 마을 모두 통과');
