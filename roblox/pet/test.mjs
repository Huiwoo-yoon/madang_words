// node pet/test.mjs — 꼬꼬 키우기 규칙을 화면 없이 확인
import assert from 'node:assert';
import { STAGES, KINDS, LOW, newEgg, advance, care, paused, troubles, level, needsOf, load, save, catchUp, grown } from './pet.js?v=2bb8e5c0';
const H = 3600, warm = (s) => { const [a, b] = STAGES[s.stage].zone; while (s.temp < a) care(s, 'warm'); while (s.temp > b) care(s, 'cool'); }, tidy = (s) => { warm(s); while (s.poops.length) care(s, 'clean'); for (const [k, id] of [['water', 'water'], ['food', 'food'], ['love', 'love']]) while (s.stage && !s.asleep && s[k] <= 88) care(s, id); if (s.stage && !s.asleep && s.energy < 50) care(s, 'sleep'); };
const chick = () => { const s = newEgg(0); warm(s); s.grow = 1e9; advance(s, 1); assert(s.ready); care(s, 'open'); return s; };
{ // 달걀: 처음엔 추워서 멈춰 있고, 따뜻하게 하면 5분 뒤에 나온다. 다른 돌보기는 필요 없다. 톡톡 두드리면 조금 빨라진다
  const s = newEgg(0); assert(paused(s)); assert.equal(troubles(s)[0].say, '추워요'); advance(s, 9999); assert.equal(s.grow, 0); assert(!care(s, 'love').ok); assert(!care(s, 'food').ok); warm(s); assert(!paused(s)); assert.deepEqual(needsOf(s).map((n) => n.id), ['warm']);
  let sec = 0; while (!s.ready) { advance(s, 1); warm(s); sec++; } assert(sec >= 298 && sec <= 302); assert(paused(s)); const g = JSON.stringify(s); advance(s, 9e5); assert.equal(JSON.stringify(s), g); // 눌러 줄 때까지 기다린다
  assert.equal(care(s, 'open').what, 'hatch'); assert.equal(s.stage, 1); assert(!care(s, 'open').ok); const q = newEgg(0); warm(q); care(q, 'love'); assert.equal(q.grow, 2); }
{ // 돌보지 않으면 멈추고, 멈춘 동안에는 아무것도 변하지 않는다. 아무리 오래 두어도 똑같다
  const s = chick(); const ev = advance(s, 1e6); assert(ev.includes('help') && paused(s)); const g = JSON.stringify(s); for (const t of [1, 1e4, 1e8]) assert.deepEqual(advance(s, t), ['help']); assert.equal(JSON.stringify(s), g); for (const n of needsOf(s)) assert(n.v >= LOW - 2, n.id); // 멈추는 선보다 더 나빠지지 않는다
  for (let i = 0; i < 9; i++) { const q = chick(); for (let k = 0; k < 4; k++) { q.water = q.food = q.love = q.energy = 100; q.poopIn = 1; warm(q); advance(q, 10); } assert.equal(new Set(q.poops.map((p) => p[0])).size, 4); }
  tidy(s); assert(!paused(s)); const w = s.water; advance(s, 60); assert(s.water < w); }
{ // 상태마다: 나빠지면 멈추고, 알맞게 돌봐 주면 풀린다
  for (const [k, id] of [['water', 'water'], ['food', 'food'], ['love', 'love'], ['energy', 'sleep']]) { const s = chick(); s[k] = 10; assert.deepEqual(troubles(s).map((n) => n.id), [k]); assert(care(s, id).ok); assert(!paused(s), k); }
  let s = chick(); s.poops = [[1, 1], [1, 0], [0, 1], [1, 1]]; assert.equal(troubles(s)[0].id, 'clean'); care(s, 'clean', 2); assert.equal(s.poops.length, 3); assert(!paused(s)); s = chick(); s.temp = 45; assert.equal(troubles(s)[0].say, '더워요'); care(s, 'cool'); assert.equal(s.temp, 44); warm(s); assert.equal(level(s, 'warm'), 100); }
{ // 너무 많이는 안 먹는다. 자는 동안은 깨우지 않고, 푹 자면 스스로 일어난다. 필요할 때 돌봐 주면 빨리 자란다
  const s = chick(); assert.equal(care(s, 'food').say, '배불러요!'); assert(!care(s, 'sleep').ok); s.energy = 30; const g = s.grow; assert(care(s, 'sleep').ok); assert.equal(s.grow, g + 600); assert(!care(s, 'food').ok); let t = 0; while (s.asleep && t < 9999) { advance(s, 10); t += 10; } assert(t > 600 && t < 1200); s.food = 50; const h = s.grow; care(s, 'food'); assert.equal(s.grow, h + 600); care(s, 'love'); assert.equal(s.grow, h + 600); }
{ // 켜 둔 동안: 물은 40분쯤, 꺼 둔 동안: 5시간쯤 뒤에 멈춘다. 자라는 빠르기는 같다
  const t = (away) => { const s = chick(); s.drift = 0; let sec = 0; while (!paused(s)) { s.turn = 999; advance(s, 10, away, () => 0.9); sec += 10; } return sec / 60; }, on = t(false), off = t(true); assert(on > 25 && on < 45, on); assert(off > 200 && off < 400, off); const s = chick(); advance(s, 600, true); assert.equal(s.grow, 600); }
{ // 하루 네 번(아침, 낮, 저녁, 밤)만 돌봐도 사흘 안팎이면 한 바퀴를 돈다. 닭은 앨범에 남고 새 달걀을 품는다
  const days = []; for (let k = 0; k < 20; k++) { const s = newEgg(0); let now = 0, d = 0; const seen = new Set(); for (;;) { const hour = [8, 13, 18, 21][d % 4] + 24 * Math.floor(d / 4); d++; now = hour * H * 1000; catchUp(s, now); let done = false; for (let m = 0; m < 10; m++) { if (s.ready) done = care(s, 'open').what === 'lay' || done; if (done) break; tidy(s); advance(s, 60); seen.add(s.stage); } if (done) { assert.equal(s.album.length, 1); assert.equal(s.stage, 0); assert(!paused(s)); assert.deepEqual([...seen].sort(), [0, 1, 2, 3]); break; } s.last = now + 6e5; assert(d < 60); } days.push(d / 4); }
  const avg = days.reduce((a, b) => a + b) / 20; console.log(`하루 네 번 돌보면 한 바퀴에 ${avg.toFixed(1)}일`); assert(avg > 1.2 && avg < 4); }
{ // 저장: 그대로 돌아오고, 깨졌거나 이상해도 새로 시작한다. 시계를 뒤로 돌려도 괜찮다
  const m = {}, box = { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }, s = chick(); s.name = '삐약이'; s.album = [{ kind: 1, name: '콩', day: 5 }]; s.last = 1000; save(box, s); assert.deepEqual(load(box, 2000), s); for (const bad of ['깨짐', 'null', '[]', '{"stage":99,"kind":-4,"water":"x","poops":[[9,9]],"album":[{"kind":77}]}']) { m['ppung.pet'] = bad; const q = load(box, 5); assert(STAGES[q.stage] && KINDS[q.kind] && q.water <= 100 && !q.album.length); grown(q); advance(q, 100); } const c = chick(); c.last = 9e9; assert.equal(catchUp(c, 5).gap, 0); }
{ // 일곱 종류가 모두 나온다
  const got = new Set(); for (let i = 0; i < 2000; i++) got.add(newEgg(0).kind); assert.equal(got.size, KINDS.length); }
console.log('꼬꼬 키우기 모두 통과');
