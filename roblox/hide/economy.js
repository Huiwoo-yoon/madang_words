// 숨바꼭질 상점: 도구, 알바 5가지, 업그레이드 20가지. 화면과 무관해서 node로도 돌릴 수 있다.
// 돈과 환생은 뿡뿡 튜브와 한 지갑(purse)을 쓰고, 나머지는 'ppung.hide'에 저장한다.
import { Wallet as Purse, albaMax, cut, levelsCost, num } from '../economy.js?v=f726860a';
export { won, albaMax, cut } from '../economy.js?v=f726860a';
const soft = (L, max) => (max * L) / (L + 10); // 끝없이 오르지만 max는 넘지 않는다 (너무 세지면 놀이가 망가지는 것)
const more = (step, base = 1) => (L) => base * (1 + step * L), plus = (step, base = 0) => (L) => base + step * L, upTo = (max, base = 1) => (L) => base * (1 + soft(L, max));
const x = (v) => `${+v.toFixed(2)}배`, sec = (v) => `${+v.toFixed(1)}초`, m = (v) => `${+v.toFixed(1)}m`, pc = (v) => `${+(v * 100).toFixed(1)}%`, n1 = (v) => `${+v.toFixed(1)}개`, cash = (v) => `💰${Math.round(v).toLocaleString('ko-KR')}`;
export const PRIZE_TOP = 100; // 잡기 상금만 끝이 있다: 100레벨에 한 명 1,000,000원
export const TOOLS = [
  { id: 'prize', icon: '💰', name: '잡기 상금', desc: '한 명 잡을 때 받는 돈. 100레벨이 최고!', price: 150, rate: 1.15, top: PRIZE_TOP, at: (L) => Math.round(100 * 10 ** (Math.min(L, PRIZE_TOP) / 25)), show: cash },
  { id: 'speed', icon: '👟', name: '속도', desc: '더 빨리 달려요 (2.5배까지)', price: 300, rate: 1.4, at: upTo(1.5), show: x },
  { id: 'friend', icon: '🧑‍🤝‍🧑', name: '같이 찾아주는 친구', desc: '친구 +1명. 8명이 넘으면 모두 더 빨라져요', price: 1000, rate: 1.6, at: (L) => L, show: (v) => `${v.toLocaleString('ko-KR')}명` },
];
// 쓰면 없어지는 것. 값이 늘 같고 끝없이 살 수 있다
export const ITEMS = [
  { id: 'xray', icon: '🩻', name: 'X-ray', desc: '벽 뒤에 숨은 사람이 보여요. 보이는 시간 #', price: 200, rate: 1, free: 3, at: more(0.1), show: x },
  { id: 'hint', icon: '💡', name: '힌트', desc: '한 명이 숨은 곳에 빛기둥이 서요. 서 있는 시간 #', price: 150, rate: 1, free: 3, at: more(0.1), show: x },
  // 가방에 넣고 쓰는 아이템 20가지: 이름, 설명(#은 레벨에 따라 바뀌는 숫자), 값, 가는 시간(초, 0이면 쓰는 즉시), 레벨 효과. 처음에 하나씩 준다. 하는 일은 hide.js useItem
  ...[
    ['sand', '⏳', '모래시계', '찾는 시간이 # 늘어요', 200, 0, plus(2, 20), sec],
    ['ice', '🧊', '시간 얼음', '시계가 # 동안 멈춰요', 250, 10],
    ['boots', '🚀', '로켓 신발', '# 동안 2배 빨리 달려요', 200, 8],
    ['spring', '🐸', '개구리 신발', '# 동안 훨씬 높이 뛰어요', 150, 10],
    ['glove', '🧤', '왕손 장갑', '# 동안 2배 멀리서 잡아요', 200, 10],
    ['ghost', '👻', '유령 망토', '# 동안 벽을 뚫고 다녀요', 400, 6],
    ['warp', '🌀', '순간 이동 문', '숨은 사람 가까이로 뿅! X-ray도 # 켜져요', 400, 0, plus(0.5, 1), sec],
    ['net', '🕸️', '큰 그물', '앞쪽 # 안에 보이는 사람을 모두 잡아요', 400, 0, upTo(2, 9), m],
    ['boomerang', '🪃', '부메랑', '# 안의 한 명을 잡아요. 벽도 넘어가요', 500, 0, plus(1, 14), m],
    ['feather', '🪶', '간지럼 깃털', '숨은 사람이 모두 # 동안 킥킥 웃어요', 150, 0, plus(0.5, 4), sec],
    ['music', '🎵', '춤추는 음악', '# 동안 모두 폴짝폴짝 춤춰서 머리가 보여요', 300, 8],
    ['megax', '🛰️', '왕 X-ray', '# 동안 맵 끝까지 모두 보여요', 500, 5],
    ['radar', '📡', '레이더', '# 동안 가장 가까운 사람까지 몇 m인지 알려 줘요', 250, 20],
    ['compass', '🧭', '나침반', '# 동안 화살표가 가장 가까운 사람을 가리켜요', 300, 12],
    ['steps', '👣', '발자국', '# 동안 숨은 사람에게 가는 길이 보여요', 450, 12],
    ['double', '✌️', '두 배 딱지', '# 동안 내가 잡으면 상금이 2배', 300, 20],
    ['magnet', '🧲', '코인 자석', '# 동안 가까운 코인이 날아와요', 150, 10],
    ['rain', '🌧️', '코인 비', '둘레에 코인 12개가 떨어져요. 값은 보통 코인의 #', 300, 0, more(0.1), x],
    ['pizza', '🍕', '친구 피자', '# 동안 친구들이 3배 빨라져요', 250, 15],
    ['robot', '🤖', '찾기 로봇', '이번 판에 같이 찾아 줘요 (4대까지). 빠르기 #', 600, 0, upTo(2), x],
  ].map(([id, icon, name, desc, price, time, at = more(0.1, time), show = sec]) => ({ id, icon, name, desc, price, time, rate: 1, free: 1, at, show })),
];
export const BAG = ITEMS.slice(2);
// 내가 숨을 때 쓸 수 있는 아이템. 하는 일이 달라지면 설명도 다르다
export const SNEAK = { boots: '', spring: '', ghost: '', warp: '술래와 먼 곳으로 뿅! X-ray도 # 켜져요', feather: '술래들이 # 동안 킥킥 웃느라 멈춰요', ice: '술래들이 # 동안 꽁꽁 얼어요', megax: '# 동안 벽 너머 술래가 모두 보여요', radar: '# 동안 가장 가까운 술래까지 몇 m인지 알려 줘요', compass: '# 동안 화살표가 가장 가까운 술래를 가리켜요', magnet: '', rain: '' };
export const about = (t, L, sneak) => ((sneak && SNEAK[t.id]) || t.desc).replace('#', t.show(t.at(L))); // L은 0부터. 화면에는 Lv.1부터 보인다
const raise = (t) => ({ price: t.price * 2, rate: 1.35 }); // 아이템 레벨을 올리는 값
export const UPS = [
  { id: 'xlong', icon: '⏱️', name: '오래가는 X-ray', desc: 'X-ray가 더 오래가요', price: 300, rate: 1.4, at: plus(0.5, 5), show: sec },
  { id: 'xfar', icon: '🔭', name: '멀리 보는 X-ray', desc: '더 먼 곳까지 보여요', price: 300, rate: 1.4, at: plus(1, 18), show: m },
  { id: 'xfree', icon: '🎁', name: '공짜 X-ray', desc: '판마다 X-ray를 받아요', price: 800, rate: 1.5, at: plus(0.1), show: n1 },
  { id: 'hlong', icon: '🕯️', name: '오래가는 힌트', desc: '빛기둥이 더 오래 서 있어요', price: 300, rate: 1.4, at: plus(1, 10), show: sec },
  { id: 'near', icon: '🎯', name: '정확한 힌트', desc: '빛기둥이 더 좁아져요 (1.5m까지)', price: 400, rate: 1.4, at: (L) => 7 - soft(L, 5.5), show: m },
  { id: 'hfree', icon: '🎀', name: '공짜 힌트', desc: '판마다 힌트를 받아요', price: 700, rate: 1.5, at: plus(0.1), show: n1 },
  { id: 'arm', icon: '🦾', name: '긴 팔', desc: '더 멀리서 잡아요 (2배까지)', price: 400, rate: 1.4, at: upTo(1), show: x },
  { id: 'jump', icon: '🦘', name: '높이 점프', desc: '더 높이 뛰어요 (지붕까지!)', price: 400, rate: 1.4, at: upTo(1), show: x },
  { id: 'time', icon: '⏰', name: '여유 시간', desc: '찾는 시간이 늘어요', price: 300, rate: 1.4, at: plus(2), show: (v) => '+' + sec(v) },
  { id: 'extra', icon: '➕', name: '잡으면 시간 더', desc: '한 명 잡을 때마다 시간을 더 받아요', price: 400, rate: 1.4, at: plus(0.3), show: (v) => '+' + sec(v) },
  { id: 'giggle', icon: '🤭', name: '간지럼', desc: '숨은 사람이 더 자주 킥킥 웃어요 (3배까지)', price: 400, rate: 1.4, at: upTo(2), show: x },
  { id: 'ear', icon: '👂', name: '밝은 귀', desc: '웃음소리가 더 멀리서 들려요', price: 300, rate: 1.4, at: plus(1, 14), show: m },
  { id: 'combo', icon: '🔥', name: '연속 잡기 상금', desc: '이어서 잡을수록 붙는 덤이 커져요', price: 600, rate: 1.5, at: plus(0.05, 0.1), show: pc },
  { id: 'chain', icon: '⛓️', name: '연속 잡기 시간', desc: '다음 사람을 이어 잡을 시간이 길어져요', price: 400, rate: 1.4, at: plus(0.5, 12), show: sec },
  { id: 'clear', icon: '🏆', name: '모두 찾기 상금', desc: '다 찾으면 받는 돈이 늘어요', price: 700, rate: 1.5, at: more(0.3, 500), show: cash },
  { id: 'coin', icon: '🪙', name: '코인 값', desc: '맵에서 줍는 코인이 비싸져요', price: 300, rate: 1.4, at: plus(5, 10), show: cash },
  { id: 'coins', icon: '✨', name: '코인 많이', desc: '맵에 코인이 더 나와요 (+40개까지)', price: 400, rate: 1.4, at: (L) => soft(L, 40), show: (v) => '+' + n1(v) },
  { id: 'ffast', icon: '🛼', name: '친구 롤러스케이트', desc: '친구들이 더 빨라져요 (2.5배까지)', price: 500, rate: 1.4, at: upTo(1.5), show: x },
  { id: 'feye', icon: '👓', name: '친구 안경', desc: '친구들이 더 잘 찾아요 (2배까지)', price: 500, rate: 1.4, at: upTo(1), show: x },
  { id: 'fpay', icon: '🤝', name: '친구 상금', desc: '친구가 잡아도 돈을 더 받아요 (잡기 상금의 100%까지)', price: 600, rate: 1.4, at: (L) => 0.5 + soft(L, 0.5), show: pc },
];
// 변장: 한 번 사면 계속 입고 벗을 수 있다. trick(m) 안에 숨은 사람은 술래인 줄 모르고 3배 자주 킥킥 웃는다. 모양은 scenes.js DRESS
export const DISGUISES = [
  ['bush', '🌳', '걷는 덤불', 500, 8], ['snowman', '⛄', '눈사람', 1500, 10], ['pumpkin', '🎃', '호박 귀신', 4000, 12], ['barrel', '🛢️', '나무통', 10000, 14], ['mushroom', '🍄', '버섯', 25000, 16],
  ['candy', '🍭', '막대 사탕', 60000, 18], ['ghost', '👻', '유령', 150000, 20], ['chest', '🧰', '보물 상자', 400000, 23], ['rocket', '🚀', '로켓', 1000000, 26],
].map(([id, icon, name, price, trick]) => ({ id, icon, name, price, trick }));
export const trickOf = (id) => DISGUISES.find((t) => t.id === id)?.trick || 0;
export const LEVELS = [...TOOLS, ...UPS];
export const power = (L = {}) => Object.fromEntries(LEVELS.map((u) => [u.id, u.at(L[u.id] || 0)]));
// 알바 업그레이드 5가지. 술래 알바생들이 대신 찾으러 다니며 돈을 번다
export const ALBA = [
  { icon: '🕵️', name: '알바생 늘리기', desc: '술래 알바생 +1명', price: 280, rate: 1.6 },
  { icon: '💵', name: '시급 올리기', desc: '한 명이 버는 돈 +5', price: 190, rate: 1.5 },
  { icon: '⚡', name: '빠른 발', desc: '일하는 속도 +20%', price: 380, rate: 1.55 },
  { icon: '😊', name: '손님 팁', desc: '손님이 주는 팁 +25%', price: 470, rate: 1.55 },
  { icon: '📣', name: '소문 내기', desc: '소문을 듣고 손님이 +10% 더 와요', price: 520, rate: 1.55 },
];
export const albaRate = ([men, wage, fast, tip, fame]) => men * (2 + 5 * wage) * (1 + 0.2 * fast) * (1 + 0.25 * tip) * (1 + 0.1 * fame); // 1초에 버는 돈

const KEY = 'ppung.hide', AWAY = 3600, whole = (v) => Math.floor(num(v)); // AWAY: 게임을 꺼 둔 동안은 최대 1시간어치만 (밤샘 알바 업그레이드가 늘려 준다)
export class Wallet {
  constructor(storage, now = () => Date.now()) { this.storage = storage; this.now = now; this.purse = new Purse(storage, now); }
  // 다른 탭에서 바뀌었을 수 있으니 늘 새로 읽는다
  read() {
    let d = {}; const { coins, rebirth } = this.purse.read(); try { d = JSON.parse(this.storage.getItem(KEY)) || {}; } catch { /* 깨진 저장은 새로 시작 */ }
    const owned = DISGUISES.map((t) => t.id).filter((id) => Array.isArray(d.owned) && d.owned.includes(id));
    return { coins, rebirth, owned, wear: owned.includes(d.wear) ? d.wear : '', last: num(d.last) || this.now(), alba: ALBA.map((_, i) => whole(d.alba?.[i])), ups: Object.fromEntries(LEVELS.map((u) => [u.id, Math.min(u.top || Infinity, whole(d.ups?.[u.id]))])), items: Object.fromEntries(ITEMS.map((t) => [t.id, d.items && t.id in d.items ? whole(d.items[t.id]) : t.free])), ilv: Object.fromEntries(ITEMS.map((t) => [t.id, whole(d.ilv?.[t.id])])), ai: whole(d.ai), hid: whole(d.hid), won: Object.fromEntries(Object.entries(d.won || {}).filter(([, t]) => num(t))) }; // ilv: 아이템 레벨(0이 Lv.1), ai: 이긴 가장 높은 AI 단계, hid: 내가 숨어서 이긴 단계, won: { 맵 번호: 모두 찾은 가장 빠른 시간(초) }
  }
  // 알바가 번 돈을 먼저 더하고 나서 바꾼다. fn이 false를 돌려주면 산 것이 없다는 뜻
  change(fn) {
    let ok; const d = this.read(), t = this.now();
    this.purse.change((p) => { // p.coins에는 방금 뿡뿡 튜브 알바가 번 돈도 들어 있다
      d.coins = p.coins + albaRate(d.alba) * Math.min(AWAY + 3600 * this.purse.power().sleep, Math.max(0, (t - d.last) / 1000)); d.last = t; ok = fn(d) !== false; p.coins = d.coins;
      const { coins, rebirth, ...save } = d; this.storage.setItem(KEY, JSON.stringify(save));
    });
    return ok;
  }
  tick() { this.change(() => {}); }
  earn(n) { this.change((d) => { d.coins += n; }); }
  // kind: 'alba'(번호 k), 'ups'(이름 k), 'items'(이름 k), 'ilv'(아이템 레벨, 이름 k)를 n번 사는 값. 상금처럼 끝이 있으면 거기까지만
  offer(kind, k, n, d = this.read()) { const t = kind === 'alba' ? ALBA[k] : kind === 'ilv' ? raise(ITEMS.find((u) => u.id === k)) : (kind === 'ups' ? LEVELS : ITEMS).find((u) => u.id === k), level = kind === 'items' ? 0 : d[kind][k]; n = Math.min(n, (t.top || Infinity) - level); return { n, price: levelsCost(t, level, d.rebirth, n) }; }
  buy(kind, k, n = 1) { return this.change((d) => { const o = this.offer(kind, k, n, d); if (o.n < 1 || !(d.coins >= o.price)) return false; d.coins -= o.price; d[kind][k] += o.n; }); }
  // 변장: 없으면 사서 입고, 있으면 입거나 벗는다
  dress(id) { return this.change((d) => { if (!d.owned.includes(id)) { const price = cut(DISGUISES.find((t) => t.id === id).price, d.rebirth); if (!(d.coins >= price)) return false; d.coins -= price; d.owned.push(id); d.wear = id; } else d.wear = d.wear === id ? '' : id; }); }
  buyAlbaMax() { return this.change((d) => albaMax(d, ALBA) > 0); }
  use(id) { return this.change((d) => { if (!d.items[id]) return false; d.items[id]--; }); }
  give(id, n) { if (n) this.change((d) => { d.items[id] += n; }); }
  hidden(ai) { this.change((d) => { d.hid = Math.max(d.hid, ai); }); }
  record(i, time, ai = 1) { this.change((d) => { d.ai = Math.max(d.ai, ai); d.won[i] = Math.min(d.won[i] || Infinity, time); }); }
}
