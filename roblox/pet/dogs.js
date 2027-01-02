// 강아지끼리 놀기 규칙. 모임 친구의 강아지를 만나고(우리 마당의 미니룸 칸 room.dogs), 서로 좋아하게 되면 새끼가 태어난다. 화면과 무관하다
// 저마다 자기 칸만 쓸 수 있어서: 내가 놀러 간 것은 내 저장(hearts)에, 친구가 놀러 온 것은 친구 칸에 있다. 마음은 둘을 합쳐서 센다
import { DOGS, newDog, flock, full, add, snug } from './pet.js?v=015fdb33';

export const LIKE = 30, LOVE = 60, TIRED = 30, REST = 20 * 3600 * 1000; // LIKE: 이만큼 친해야 신나게 논다, LOVE: 둘 다 이만큼이면 새끼가 생길 수 있다, REST: 다음 새끼까지
export const PLAYS = [ // 친할 때 오르는 마음, 낯설 때 오르는 마음, 힘든 정도
  { id: 'snack', icon: '🦴', name: '간식 나누기', warm: 5, shy: 6, tire: 6 },
  { id: 'ball', icon: '🎾', name: '공놀이', warm: 9, shy: 1, tire: 12 },
  { id: 'run', icon: '🏃', name: '같이 뛰기', warm: 10, shy: 1, tire: 14 },
];
const word = (v) => (/^[a-z0-9]{1,12}$/.test(v) ? v : ''), obj = (v) => (v && typeof v === 'object' ? v : {});
// 친구에게 보여 줄 것. 지어 준 이름은 넣지 않는다 (꼬꼬와 같다)
export const share = (f) => ({ list: flock(f, 'dog').map(({ id, sex, kind, stage, par }) => ({ id, sex, kind, stage, par })), hearts: f.hearts, pups: f.pups });
const dogOf = (d) => (word(d?.id) && DOGS[d.kind] && [1, 2, 3].includes(d.stage) ? { id: d.id, sp: 'dog', sex: d.sex === 'm' ? 'm' : 'f', kind: d.kind, stage: d.stage, par: (Array.isArray(d.par) ? d.par : []).map(word).filter(Boolean) } : null);
export function readShare(room) { const d = obj(obj(room).dogs); return { list: (Array.isArray(d.list) ? d.list : []).map(dogOf).filter(Boolean).slice(0, 5), hearts: obj(d.hearts), pups: Array.isArray(d.pups) ? d.pups : [] }; }

const went = (hearts, a, b) => Math.min(100, Math.max(0, +obj(obj(hearts)[a])[b] || 0));
// 두 강아지의 마음 { mine: 내 강아지가, theirs: 친구 강아지가 } 0~100. 놀러 간 쪽이 더 많이 오르고, 맞은 쪽은 그 절반
export function hearts(f, mine, pal, palShare) { const a = went(f.hearts, mine.id, pal.id), b = went(palShare.hearts, pal.id, mine.id), sum = (x, y) => Math.min(100, Math.round(x + y / 2)); return { mine: sum(a, b), theirs: sum(b, a) }; }
export const family = (a, b) => a.par.includes(b.id) || b.par.includes(a.id) || a.par.some((p) => b.par.includes(p));

// 같이 놀기 한 번. 아직 낯설면 공놀이와 뛰기는 잘 안 되고, 간식을 나누는 게 좋다
export function play(f, mine, pal, palShare, id) {
  const g = PLAYS.find((q) => q.id === id); if (mine.asleep) return { ok: false, say: '쿨쿨 자고 있어요' }; if (mine.energy < TIRED) return { ok: false, say: '지쳤어요. 집에서 재워 주세요 💤' }; if (Math.min(mine.water, mine.food) < 25) return { ok: false, say: '목마르고 배고파요. 집에서 먹고 와요!' };
  const h = hearts(f, mine, pal, palShare), close = Math.min(h.mine, h.theirs) >= LIKE, up = close ? g.warm : g.shy, was = went(f.hearts, mine.id, pal.id);
  f.hearts[mine.id] = { ...f.hearts[mine.id], [pal.id]: Math.min(100, was + up) }; mine.energy = Math.max(0, mine.energy - g.tire); mine.food = Math.max(0, mine.food - 3); mine.water = Math.max(0, mine.water - 4); mine.love = Math.min(100, mine.love + 5);
  return { ok: true, close, good: up >= 5, up, say: up >= 5 ? (close ? '신나게 놀았어요!' : '냠냠, 조금 친해졌어요!') : '아직 낯설어서 어색해요…' };
}
// 새끼를 낳을 수 없는 까닭. 낳을 수 있으면 ''
export function why(f, mine, pal, palShare, now) {
  if (mine.sex === pal.sex) return '암컷과 수컷이 만나야 새끼가 생겨요'; if (family(mine, pal)) return '가족이라서 사이좋은 친구로만 지내요';
  if (mine.stage < 3 || pal.stage < 3) return '둘 다 어른 개가 되면 새끼가 생길 수 있어요'; const h = hearts(f, mine, pal, palShare); if (Math.min(h.mine, h.theirs) < LOVE) return `둘 다 마음이 ${LOVE}이 되면 새끼가 생길 수 있어요`;
  const last = Math.max(0, ...[...f.pups, ...palShare.pups].filter((p) => Array.isArray(p?.par) && (p.par.includes(mine.id) || p.par.includes(pal.id))).map((p) => +p.at || 0)); if (now - last < REST) return '새끼를 돌보는 중이에요. 내일 다시 만나요';
  return full(f, 'dog') ? '우리 집이 꽉 찼어요. 어른 개를 농장으로 보내 주세요' : '';
}
// 신나게 놀고 나면 새끼 두 마리가 태어나 한 집에 한 마리씩 간다. 친구 몫은 내 칸(pups)에 두면 친구가 게임을 열 때 데려간다
export function breed(f, mine, pal, palShare, palUid, now, rand = Math.random) {
  if (why(f, mine, pal, palShare, now)) return null; const one = () => newDog(now, rand() < 0.5 ? mine.kind : pal.kind, rand() < 0.5 ? 'f' : 'm', rand, { par: [mine.id, pal.id] }), me = one(), gift = one();
  add(f, me); f.pups = [...f.pups, { id: gift.id, to: palUid, kind: gift.kind, sex: gift.sex, par: gift.par, at: now }].slice(-20); snug(f); return me;
}
// 친구 칸에 있는 내 몫의 새끼를 데려온다. 집이 꽉 찼으면 자리가 날 때까지 그대로 있다
export function claim(f, uid, shares, now, rand = Math.random) {
  const got = []; for (const s of shares) for (const p of s.pups) { if (p?.to !== uid || !word(p.id) || !DOGS[p.kind] || f.got.includes(p.id) || f.list.some((d) => d.id === p.id) || full(f, 'dog')) continue; const d = newDog(now, p.kind, p.sex === 'm' ? 'm' : 'f', rand, { id: p.id, par: (Array.isArray(p.par) ? p.par : []).map(word).filter(Boolean).slice(0, 2) }); add(f, d); f.got.push(p.id); got.push(d); }
  snug(f); return got;
}
