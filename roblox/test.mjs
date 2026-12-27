// node roblox/test.mjs — 에메랄드·트로피·레벨 규칙과, 계정에 맞추는 일을 화면 없이 확인
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const code = readFileSync(new URL('./account.js', import.meta.url), 'utf8');

// 가짜 브라우저: disk = 이 기기의 localStorage, server = 모두가 같이 쓰는 계정 DB
const server = { points: 1000, rows: {}, fail: false, minute: false }, wait = () => new Promise((ok) => setTimeout(ok, 5));
async function open(disk, id = 'u1') {
  class Storage { get length() { return disk.size; } key(i) { return [...disk.keys()][i]; } getItem(k) { return disk.get(k) ?? null; } setItem(k, v) { disk.set(k, String(v)); } removeItem(k) { disk.delete(k); } }
  const el = () => ({ style: {}, append() {}, prepend() {}, setAttribute() {} }), localStorage = new Storage();
  const w = { Storage, localStorage, console: { warn() {} }, setInterval() {}, setTimeout: () => 0, clearTimeout() {}, addEventListener() {}, alert() {}, location: { replace(u) { w.gone = u; } },
    document: { createElement: el, head: el(), body: el(), querySelector: el, addEventListener() {} },
    API: { restore: async () => (id ? { id, points: server.points, character: 'kid', chars: {} } : null), loadGame: async () => { if (server.fail) throw 1; return structuredClone((server.rows[id] ||= { trophies: 0, level: 1, data: {} })); },
      save: async (g, s) => { if (server.fail) throw 1; server.points = s.points; const old = server.rows[id].trophies; server.rows[id] = { trophies: server.minute ? old : s.trophies, level: s.level, data: structuredClone(s.data) }; return server.rows[id]; } } };
  w.window = w; vm.createContext(w); vm.runInContext(code + ';globalThis.Roblox = Roblox; globalThis.ROBLOX = ROBLOX;', w); await w.Roblox.boot('main.js', '../'); await wait(); return w;
}
{ // 규칙
  const { ROBLOX: R } = await open(new Map(), null); let m = {};
  let a = R.award(m, 'finish', 0, 'd1'); assert.deepEqual([a.gems, a.trophy, a.marks.river], [200, 1, true]); a = R.award(a.marks, 'finish', 1, 'd1'); assert.equal(a.trophy, 0); assert(a.marks.sled); assert.equal(R.award(a.marks, 'finish', 1, 'd2').trophy, 1); // 하루에 하나
  assert.equal(R.award({}, 'maze', 9, 'd').trophy, 0); assert.equal(R.award({}, 'maze', 10, 'd').trophy, 1); assert.equal(R.award({}, 'fish', 3, 'd').trophy, 0); assert.equal(R.award({}, 'fish', 4, 'd').gems, 50); assert.deepEqual([0, 5, 8, 9, 20].map((k) => R.award({}, 'fish', k, 'd').gems), [5, 5, 50, 5, 50]); assert.deepEqual([0, 5, 8, 12, 16, 19, 20].map((k) => R.award({}, 'fish', k, 'd').trophy), [0, 0, 1, 1, 1, 0, 1]); assert.deepEqual([21, 28, 29, 35, 39, 40, 41, 120].map((k) => { const a = R.award({}, 'fish', k, 'd'); return [a.gems, a.trophy]; }), [[5, 0], [5, 0], [10, 0], [20, 0], [50, 1], [50, 1], [5, 0], [50, 1]]); assert.equal(R.award({}, 'ko', undefined, 'd').trophy, 0); { const a = R.award({}, 'hide', 7, 'd'); assert.deepEqual([a.gems, a.trophy, R.award(a.marks, 'hide', 7, 'd').trophy, R.level(a.marks)], [35, 1, 0, 1]); }
  { const b = R.award({}, 'pet', 0, 'd'), c = R.award({}, 'pet', 1, 'd'); assert.deepEqual([b.gems, b.trophy, c.gems, c.trophy], [20, 0, 200, 1]); }
  assert.equal(R.level({}), 1); assert.equal(R.level({}, 7), 7); assert.equal(R.level({ maze: 20, river: 1, sled: 1, sea: 1, rivals: 1, fish: 1 }), 30); }
{ // 로그인하지 않았으면 첫 화면으로
  assert.equal((await open(new Map(), null)).gone, '../index.html'); }
{ // 따로 있던 사이트의 저장을 처음 한 번 가져오고, 원래 것은 건드리지 않는다. 다른 아이디와 섞이지 않는다
  const mac = new Map([['ppung.save', '{"coins":50}'], ['mirror.open', '4'], ['other', 'x']]), w = await open(mac);
  assert.equal(w.localStorage.getItem('ppung.save'), '{"coins":50}'); w.localStorage.setItem('ppung.save', '{"coins":99}'); assert.equal(mac.get('ppung.save'), '{"coins":50}'); assert.equal(w.localStorage.getItem('other'), 'x');
  assert.equal(server.rows.u1.level, 4); assert.equal(server.rows.u1.data.keys['mirror.open'], '4');
  const kid = await open(mac, 'u2'); assert.equal(kid.localStorage.getItem('ppung.save'), null); 
  // 상: 에메랄드는 한 번만 더해지고, 서버가 트로피를 못 받으면 나중에 다시
  server.minute = true; w.HOST.award('sea'); await wait(); assert.equal(server.points, 1200); assert.equal(server.rows.u1.trophies, 0); server.minute = false; w.HOST.award('fish', 0); await wait(); assert.equal(server.points, 1205); assert.equal(server.rows.u1.trophies, 1);
  // 인터넷이 끊기면 남아 있다가 다음에 올라간다
  server.fail = true; w.HOST.award('rivals'); await wait(); assert.equal(server.points, 1205); server.fail = false; await open(mac); assert.equal(server.points, 1405);
  // 다른 기기에서 이어 하고, 돌아오면 더 새것을 쓴다
  const pad = new Map(), p = await open(pad); assert.equal(p.localStorage.getItem('ppung.save'), '{"coins":99}'); p.localStorage.setItem('ppung.save', '{"coins":500}'); p.HOST.award('maze', 12); await wait();
  mac.set('roblox.u1.ppung.save', '{"coins":100}'); const back = await open(mac); assert.equal(back.localStorage.getItem('ppung.save'), '{"coins":500}'); assert.equal(server.points, 1645); }
console.log('로블록스 게임 계정 모두 통과');
