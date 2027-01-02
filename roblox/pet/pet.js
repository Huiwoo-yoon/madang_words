// 동물 키우기 규칙. 닭: 달걀 → 병아리 → 중병아리 → 닭(알을 낳고 같이 산다). 강아지: 아기 → 큰 강아지 → 어른 개 (친구 강아지와 놀기는 dogs.js). 화면과 무관해서 node로도 돌릴 수 있다.
// 죽거나 떠나는 일은 없다. 상태 하나라도 LOW보다 나빠지면 시간이 완전히 멈추고, 돌봐 주면 다시 흐른다. 자랐을 때(ready)도 눌러 줄 때까지 기다린다.
const MIN = 60, HOUR = 3600;
export const LOW = 20, GOOD = 70, MAX_POOP = 4, SLOW = { needs: 1 / 8, temp: 1 / 16 }; // SLOW: 게임을 꺼 둔 동안 나빠지는 빠르기
// time: 다 자라는 데 걸리는 시간(초), zone: 딱 좋은 온도(°C). 진짜 달걀과 병아리에게 맞는 온도와 비슷하다
export const STAGES = [
  { id: 'egg', name: '달걀', time: 5 * MIN, zone: [36, 39] },
  { id: 'chick', name: '병아리', time: 20 * HOUR, zone: [30, 34] },
  { id: 'teen', name: '중병아리', time: 20 * HOUR, zone: [24, 28] },
  { id: 'hen', name: '닭', time: 8 * HOUR, zone: [16, 24] },
];
// 달걀에서 나오는 종류: 이름, 병아리 색, 닭 색, 나올 확률의 무게
export const KINDS = [
  ['노랑이', 0xffd84f, 0xfffaf0, 30], ['초코', 0xa06a3c, 0xb0622c, 20], ['우유', 0xfff3dc, 0xe9d3ae, 16], ['까망이', 0x4a4652, 0x34323c, 14], ['솜사탕', 0xffb6d2, 0xff9cc2, 8], ['하늘이', 0xa5dcff, 0x7cc2f2, 8], ['황금이', 0xffc21a, 0xffae00, 4],
].map(([name, chick, hen, w]) => ({ name, chick, hen, w }));
// 강아지: 1단계부터 시작한다. 어른 개는 더 자라지 않는다
export const DOG_STAGES = [null,
  { id: 'pup', name: '아기 강아지', time: 20 * HOUR, zone: [24, 30] },
  { id: 'young', name: '큰 강아지', time: 20 * HOUR, zone: [18, 27] },
  { id: 'dog', name: '어른 개', time: Infinity, zone: [12, 26] },
];
// 털 색, 배와 주둥이 색, 귀 (up 쫑긋 / down 늘어짐)
export const DOGS = [
  ['시바', 0xd98a45, 0xfff1dc, 'up'], ['푸들', 0xc98d5e, 0xd9a278, 'down'], ['말티즈', 0xfffdf8, 0xffffff, 'down'], ['비글', 0xa9683a, 0xfffaf2, 'down'], ['웰시코기', 0xe39a4e, 0xfffaf2, 'up'], ['허스키', 0x7d8794, 0xffffff, 'up'], ['초코 리트리버', 0x6b4128, 0x80502f, 'down'],
].map(([name, color, pale, ears]) => ({ name, color, pale, ears }));
export const SEX = { f: '암컷', m: '수컷' }, MAX = 5; // MAX: 한 우리에 사는 수 (닭과 달걀 / 강아지)
export const NEEDS = [ // 상태: 1분에 줄어드는 양, 나쁠 때 하는 말
  { id: 'water', icon: '💧', name: '물', drop: 2, say: '목말라요' },
  { id: 'food', icon: '🌾', name: '모이', drop: 1.6, say: '배고파요' },
  { id: 'warm', icon: '🌡️', name: '온도' },
  { id: 'clean', icon: '✨', name: '깨끗함', say: '똥을 치워 주세요' },
  { id: 'love', icon: '💗', name: '기분', drop: 1, say: '쓰다듬어 주세요' },
  { id: 'energy', icon: '💤', name: '잠', drop: 0.5, say: '졸려요' },
];
const SPOTS = [-0.9, -0.3, 0.3, 0.9]; // 똥 자리(가로). 서로 겹치지 않는다
const POOP = 14 * MIN, BONUS = 10 * MIN; // POOP: 똥 누는 사이, BONUS: 필요할 때 돌봐 주면 빨리 자라는 시간

const pickKind = (rand) => { let r = rand() * KINDS.reduce((s, k) => s + k.w, 0); return Math.max(0, KINDS.findIndex((k) => (r -= k.w) < 0)); };
const newId = (rand) => Math.floor(rand() * 36 ** 8).toString(36).padStart(8, '0');
export const newEgg = (now, rand = Math.random, old = {}) => ({ id: newId(rand), sp: 'hen', mom: '', brood: false, laid: 0, stage: 0, grow: 0, ready: false, kind: pickKind(rand), name: '', water: 100, food: 100, love: 100, energy: 100, temp: 30, drift: -1, turn: 0, poops: [], poopIn: POOP, asleep: false, last: now, ...old }); // 처음엔 조금 추워서 따뜻하게 해 줘야 한다
// sex: 'f' 암컷 | 'm' 수컷, par: 엄마 아빠의 id (가족끼리는 새끼를 낳지 않는다)
export const newDog = (now, kind, sex, rand = Math.random, old = {}) => ({ ...newEgg(now, rand), sp: 'dog', stage: 1, kind, sex, par: [], temp: 27, ...old });
export const stageOf = (s) => (s.sp === 'dog' ? DOG_STAGES : STAGES)[s.stage];
export const kindOf = (s) => (s.sp === 'dog' ? DOGS : KINDS)[s.kind];
export const grown = (s) => (stageOf(s).time === Infinity ? 1 : Math.min(1, s.grow / stageOf(s).time));

export function level(s, id) { // 0(나쁨)~100(좋음)
  if (id === 'warm') { const [lo, hi] = stageOf(s).zone; return Math.max(0, 100 - 16 * Math.max(lo - s.temp, s.temp - hi, 0)); }
  if (!s.stage) return 100; if (id === 'clean') return 100 - 21 * s.poops.length; return s[id];
}
export const needsOf = (s) => NEEDS.filter((n) => s.stage || n.id === 'warm').map((n) => ({ ...n, v: level(s, n.id), say: n.id === 'warm' ? (s.temp < stageOf(s).zone[0] ? '추워요' : '더워요') : n.say }));
// 멈추게 만든 것들. 자는 동안에는 졸린 것이 문제가 아니다
export const troubles = (s) => (s.ready ? [] : needsOf(s).filter((n) => n.v < LOW && !(n.id === 'energy' && s.asleep)));
export const paused = (s) => s.ready || troubles(s).length > 0;

// sec초가 흐른다. away면 꺼 둔 동안이라 천천히 나빠진다(자라는 것은 그대로). 멈추면 남은 시간은 흐르지 않는다
export function advance(s, sec, away = false, rand = Math.random) {
  const events = [];
  for (let left = Math.max(0, sec); left > 0 && !paused(s); ) {
    const dt = Math.min(left, 10), n = (dt / MIN) * (away ? SLOW.needs : 1) * (s.asleep ? 0.4 : 1); left -= dt;
    if (s.stage) {
      for (const k of NEEDS) if (k.drop && !(s.asleep && (k.id === 'energy' || k.id === 'love'))) s[k.id] = Math.max(0, s[k.id] - k.drop * n);
      if (s.asleep) { s.energy = Math.min(100, s.energy + 5 * (dt / MIN) * (away ? SLOW.needs : 1)); if (s.energy >= 100) { s.asleep = false; events.push('wake'); } }
      else if ((s.poopIn -= dt * (away ? SLOW.needs : 1)) <= 0) { s.poopIn = POOP; if (s.poops.length < MAX_POOP) { const free = SPOTS.filter((x) => !s.poops.some((p) => p[0] === x)); s.poops.push([free[Math.floor(rand() * free.length)] ?? 0, +(1.85 + rand() * 0.25).toFixed(2)]); events.push('poop'); } }
    }
    if ((s.turn -= dt) <= 0) { s.turn = 10 * MIN; s.drift = rand() < 0.5 ? -1 : 1; } s.temp = Math.min(45, Math.max(5, s.temp + s.drift * 0.25 * (dt / MIN) * (away ? SLOW.temp : 1))); if (s.cozy) s.temp = mid(s);
    s.grow += dt; const up = growUp(s); if (up) events.push(up);
  }
  if (troubles(s).length) events.push('help'); return events;
}
function growUp(s) {
  if (s.grow < stageOf(s).time || s.ready) return ''; if (s.stage === 0 || s.stage === 3) { s.brood = false; s.ready = true; s.asleep = false; return 'ready'; }
  s.stage++; s.grow = 0; s.temp = mid(s); return 'grow';
}
const mid = (s) => (stageOf(s).zone[0] + stageOf(s).zone[1]) / 2;

// 돌보기. { ok, say, grow? }를 돌려준다. ok가 false면 까닭을 말한다
export function care(s, id, i = 0) {
  if (id === 'open') { // 다 자란 달걀은 병아리로, 다 자란 닭은 새 달걀로
    if (!s.ready) return { ok: false, say: '' }; s.ready = false; if (s.stage === 0) { s.stage = 1; s.grow = 0; s.temp = mid(s); return { ok: true, what: 'hatch', say: '병아리가 태어났어요!' }; }
    s.grow = 0; s.laid++; return { ok: true, what: 'lay', say: '알을 낳았어요! 품어 줄까요?' };
  }
  if (s.ready) return { ok: false, say: s.stage ? '알을 낳으려고 해요. 톡 눌러 주세요!' : '곧 나와요! 달걀을 톡 눌러 주세요!' };
  if (id === 'warm' || id === 'cool') { s.temp = Math.min(45, Math.max(5, s.temp + (id === 'warm' ? 1 : -1))); return { ok: true, say: '' }; }
  if (!s.stage) { if (id !== 'love') return { ok: false, say: '달걀은 따뜻하게만 해 주면 돼요' }; if (paused(s)) return { ok: false, say: '먼저 따뜻하게 해 주세요' }; s.grow += 2; growUp(s); return { ok: true, say: '' }; } // 톡톡 두드리면 조금 빨리 나온다
  if (id === 'sleep') { if (!s.asleep && s.energy > 85) return { ok: false, say: '아직 안 졸려요!' }; s.asleep = !s.asleep; const need = s.asleep && s.energy < GOOD; if (need) s.grow += BONUS; growUp(s); return { ok: true, say: s.asleep ? '잘 자요' : '일어났어요!' }; }
  if (id === 'clean') { if (!s.poops.length) return { ok: false, say: '벌써 깨끗해요!' }; s.poops.splice(Math.min(i, s.poops.length - 1), 1); return { ok: true, say: s.poops.length ? '' : '반짝반짝!' }; }
  if (s.asleep) return { ok: false, say: '쿨쿨 자고 있어요' };
  const [k, add, full] = { water: ['water', 40, '물을 많이 마셨어요!'], food: ['food', 35, '배불러요!'], love: ['love', 12, ''] }[id];
  if (full && s[k] > 90) return { ok: false, say: full }; const need = s[k] < GOOD; s[k] = Math.min(100, s[k] + add); if (need && s[k] >= GOOD) s.grow += BONUS; const up = growUp(s); return { ok: true, say: '', up };
}

// ---------- 같이 사는 동물들 ----------
// 농장 f: { list: 동물들(닭 먼저, 강아지 나중), cur: 보고 있는 번호, album, hearts·pups·got: dogs.js }
export const flock = (f, sp) => f.list.filter((p) => p.sp === sp), full = (f, sp) => flock(f, sp).length >= MAX;
export function add(f, p) { const at = p.sp === 'hen' ? flock(f, 'hen').length : f.list.length; f.list.splice(at, 0, p); return at; }
const adult = (p) => p.stage === 3;
// 알을 품을 닭: 낳은 엄마, 없으면 쉬고 있는 아무 닭
export const sitter = (f, egg) => { const hens = flock(f, 'hen').filter(adult); return hens.find((h) => h.id === egg.mom) || hens.find((h) => !f.list.some((e) => e.brood && e.mom === h.id)); };
export const eggOf = (f, s) => (s.sp !== 'hen' ? null : s.stage ? (adult(s) && (f.list.find((e) => e.brood && e.mom === s.id) || f.list.find((e) => !e.stage && !e.ready && e.mom === s.id))) || null : s); // 이 닭(달걀)의 품을 알
// 품은 알과, 어른과 같이 사는 새끼는 늘 딱 좋게 따뜻하다
export function snug(f) { for (const p of f.list) p.cozy = p.stage ? p.stage < 3 && f.list.some((q) => q.sp === p.sp && adult(q)) : p.brood && f.list.some((q) => q.id === p.mom && adult(q)); for (const p of f.list) if (p.cozy) p.temp = mid(p); }
export function brood(f, s) {
  const e = eggOf(f, s); if (!e || e.ready) return { ok: false, say: '품을 알이 없어요' }; if (e.brood) { e.brood = false; snug(f); return { ok: true, on: false, say: '둥지에서 일어났어요' }; }
  const h = sitter(f, e); if (!h) return { ok: false, say: '품어 줄 닭이 없어요' }; for (const q of f.list) if (q.mom === h.id) q.brood = false; e.mom = h.id; e.brood = true; snug(f); return { ok: true, on: true, say: '알을 따뜻하게 품어요!' };
}
// 돌보기. 물과 모이는 한 우리의 모두가 나눠 먹고, 똥은 누구 것이든 치운다
export function tend(f, s, id, i, rand = Math.random) {
  const mates = f.list.filter((p) => p !== s && p.sp === s.sp && p.stage);
  if (id === 'open' && s.stage && s.ready && full(f, 'hen')) return { ok: false, say: '우리가 꽉 찼어요! 이름표를 눌러 어른 닭을 농장으로 보내 주세요' };
  let r = care(s, id, i);
  if (r.what === 'lay') { if ((r.first = s.laid === 1)) f.album.push({ kind: s.kind, name: s.name, day: s.last }); f.list.splice(f.list.indexOf(s) + 1, 0, newEgg(s.last, rand, { mom: s.id, temp: 37.5 })); }
  if (id === 'water' || id === 'food') { const ate = s.stage ? mates.filter((p) => care(p, id).ok).length : 0; if (!r.ok && ate) r = { ok: true, say: '친구들이 나눠 먹었어요!' }; }
  if (id === 'clean' && !r.ok && s.stage) { const p = mates.find((q) => q.poops.length); if (p) r = care(p, 'clean', i); }
  if (id === 'warm' || id === 'cool') for (const p of mates) { const [lo, hi] = stageOf(p).zone; if (id === 'warm' ? p.temp < (lo + hi) / 2 : p.temp > (lo + hi) / 2) care(p, id); }
  snug(f); return r;
}
// 어른을 넓은 농장으로 보낸다 (앨범에 남는다)
export function retire(f, s) {
  if (!adult(s) || flock(f, s.sp).length < 2) return false; if (s.sp === 'dog' || !s.laid) f.album.push({ kind: s.kind, name: s.name, day: s.last, ...(s.sp === 'dog' && { sp: 'dog' }) });
  for (const e of f.list) if (e.mom === s.id) e.brood = false; f.list.splice(f.list.indexOf(s), 1); f.cur = 0; snug(f); return true;
}

// ---------- 저장 ----------
const KEY = 'ppung.pets', OLD = 'ppung.pet', num = (v, a, b, d) => (Number.isFinite(+v) && v !== null ? Math.min(b, Math.max(a, +v)) : d), word = (v) => (/^[a-z0-9]{1,12}$/.test(v) ? v : ''), read = (storage, k) => { try { const d = JSON.parse(storage.getItem(k)); return d && typeof d === 'object' ? d : null; } catch { return null; /* 깨진 저장은 새로 시작 */ } };
function fix(d, now, rand) {
  const dog = d.sp === 'dog', e = dog ? newDog(now, 0, 'f', rand) : newEgg(now, rand), s = { ...e, id: word(d.id) || e.id, mom: word(d.mom), brood: !!d.brood, laid: num(d.laid, 0, 1e6, 0), stage: Math.floor(num(d.stage, dog ? 1 : 0, 3, e.stage)), grow: num(d.grow, 0, 1e9, 0), ready: !dog && !!d.ready, kind: Math.floor(num(d.kind, 0, (dog ? DOGS : KINDS).length - 1, e.kind)), name: String(d.name || '').slice(0, 8), drift: d.drift > 0 ? 1 : -1, turn: num(d.turn, 0, 600, 0), poopIn: num(d.poopIn, 0, POOP, POOP), asleep: !!d.asleep, last: num(d.last, 0, now, now), temp: num(d.temp, 5, 45, e.temp) };
  if (dog) { s.sex = d.sex === 'm' ? 'm' : 'f'; s.par = Array.isArray(d.par) ? d.par.map(word).filter(Boolean).slice(0, 2) : []; }
  for (const k of ['water', 'food', 'love', 'energy']) s[k] = num(d[k], 0, 100, 100); if (Array.isArray(d.poops)) s.poops = d.poops.slice(0, MAX_POOP).map((q) => [num(q?.[0], -2, 2, 1), num(q?.[1], -2, 3, 1.9)]); return s;
}
const albumOf = (a, now) => (Array.isArray(a) ? a : []).filter((q) => (q?.sp === 'dog' ? DOGS : KINDS)[q?.kind]).map((q) => ({ kind: q.kind, name: String(q.name || '').slice(0, 8), day: num(q.day, 0, now, now), ...(q.sp === 'dog' && { sp: 'dog' }) }));
// 예전 저장('ppung.pet', 꼬꼬 한 마리)은 첫 번째 동물이 된다
export function load(storage, now, rand = Math.random) {
  const d = read(storage, KEY), old = d ? null : read(storage, OLD), list = (d ? (Array.isArray(d.list) ? d.list : []) : old ? [old] : []).filter((p) => p && typeof p === 'object').map((p) => fix(p, now, rand));
  if (!list.some((p) => p.sp === 'hen')) list.unshift(newEgg(now, rand)); const hens = list.filter((p) => p.sp === 'hen'), f = { list: [...hens.slice(0, MAX), ...list.filter((p) => p.sp === 'dog').slice(0, MAX)], cur: 0, album: albumOf((d || old)?.album, now), hearts: {}, pups: [], got: [] };
  f.cur = Math.floor(num(d?.cur, 0, f.list.length - 1, 0)); if (d?.hearts && typeof d.hearts === 'object') for (const [a, o] of Object.entries(d.hearts)) if (word(a) && o && typeof o === 'object') f.hearts[a] = Object.fromEntries(Object.entries(o).filter(([b]) => word(b)).map(([b, n]) => [b, num(n, 0, 100, 0)]));
  if (Array.isArray(d?.pups)) f.pups = d.pups.filter((q) => word(q?.id)).slice(-20); if (Array.isArray(d?.got)) f.got = d.got.filter(word).slice(-200); snug(f); return f;
}
export const save = (storage, f) => storage.setItem(KEY, JSON.stringify(f));
export const fresh = (storage) => !storage.getItem(KEY) && !storage.getItem(OLD); // 아직 해 본 적이 없다
// 지난번 저장부터 지금까지. 5초 넘게 비었으면 꺼 둔 것으로 본다
export function catchUp(s, now, rand = Math.random) { const gap = Math.max(0, (now - s.last) / 1000); s.last = now; return { gap, events: advance(s, gap, gap > 5, rand) }; }
