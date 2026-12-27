// 돈, 상점 물건, 알바. 화면과 무관해서 node로도 돌릴 수 있다. 저장은 이 브라우저에만 된다.
import { cleanUps, powers } from './upgrades.js?v=01c45fa2';
export const TUBES = [
  { id: 'donut', icon: '🍩', name: '도넛 튜브', price: 0, grip: 0, desc: '많이 미끄러워요', base: 0xe9b36c, top: 0xff7fb6, dots: [0xffffff, 0xffe14d, 0x59d0ff, 0x8be36b] },
  { id: 'melon', icon: '🍉', name: '수박 튜브', price: 2000, grip: 0.7, desc: '조금 덜 미끄러워요', base: 0x2f9e44, top: 0xff5a5f, dots: [0x222222] },
  { id: 'tire', icon: '🛞', name: '타이어 튜브', price: 8000, grip: 1.4, desc: '꽤 덜 미끄러워요', base: 0x23272e, top: 0x4a515c, dots: [0xffd84a] },
  { id: 'octo', icon: '🐙', name: '문어 빨판 튜브', price: 25000, grip: 2.2, desc: '제일 덜 미끄러워요', base: 0x7b3fc4, top: 0xb06be8, dots: [0xffd9ec] },
];
export const tubeOf = (id) => TUBES.find((t) => t.id === id) || TUBES[0];
// 온라인에서는 둘 중 덜 미끄러운 튜브를 함께 탄다
export const betterTube = (a, b) => (tubeOf(a).grip >= tubeOf(b).grip ? tubeOf(a) : tubeOf(b)).id;

export const POTION = 500;
// 알바생이 일하는 네 군데
export const PLACES = [{ icon: '🍠', name: '고구마밭' }, { icon: '🎣', name: '낚시터' }, { icon: '🍩', name: '도넛 빵집' }, { icon: '🧊', name: '얼음 공장' }];
const PAY = 2, RAISE = 5; // 알바생 한 명이 1초에 버는 기본 돈, 시급 한 단계에 더 버는 돈
// 알바 업그레이드 4가지. 단계 제한이 없고, 살 때마다 값이 rate배가 된다.
export const ALBA = [
  { icon: '🧑‍🌾', name: '알바생 늘리기', desc: '네 군데에서 일할 알바생 +1명', price: 270, rate: 1.6 },
  { icon: '💵', name: '시급 올리기', desc: '한 명이 버는 돈 +5', price: 180, rate: 1.5 },
  { icon: '⚡', name: '빠른 손', desc: '일하는 속도 +20%', price: 360, rate: 1.55 },
  { icon: '😊', name: '손님 팁', desc: '손님이 주는 팁 +25%', price: 450, rate: 1.55 },
];
const AWAY = 3600; // 게임을 꺼 둔 동안은 최대 1시간어치만

export const stageReward = (n) => 100 * n; // n번째 스테이지
export const FINISH_REWARD = 1000, COIN = 10;
export const albaCost = (i, level) => Math.round(ALBA[i].price * ALBA[i].rate ** level);
export const albaRate = ([men, wage, speed, tip]) => men * (PAY + RAISE * wage) * (1 + 0.2 * speed) * (1 + 0.25 * tip); // 1초에 버는 돈

// 환전: 바로 앞의 것 need개가 이것 1개. 첫 번째는 돈으로 바꾼다
export const GEMS = [
  { id: 'nugget', name: '금 조각', from: '돈', need: 10 }, { id: 'ingot', name: '금 주괴', from: '금 조각', need: 9 }, { id: 'block', name: '금 블록', from: '금 주괴', need: 10 },
  { id: 'dia', name: '다이아몬드', from: '금 블록', need: 10 }, { id: 'diablock', name: '다이아몬드 블록', from: '다이아몬드', need: 10 },
];
export const REBIRTH = 1000; // 환생에 드는 다이아몬드 블록
const CHEAPER = 0.8; // 환생할 때마다 상점 값이 이만큼으로 (20%씩 싸진다)
export const cut = (price, rebirth) => Math.max(1, Math.round(price * CHEAPER ** rebirth));
export const saleOf = (rebirth) => Math.floor((1 - CHEAPER ** rebirth) * 1000 + 1e-6) / 10; // 지금 몇 % 싼지

// 단계가 있는 것(알바, 업그레이드)의 깎은 값. t = { price, rate }
// 단계가 1500쯤 되면 원래 값이 컴퓨터가 셀 수 있는 수를 넘는다. 그때는 로그로 셈해서 할인까지 한 값만 구한다
const TOP = 1e15; // 이보다 높은 단계는 1을 더해도 컴퓨터가 구별하지 못한다
export function levelCost(t, level, rebirth) {
  if (level >= TOP) return Infinity;
  const c = cut(Math.round(t.price * t.rate ** level), rebirth);
  return Number.isFinite(c) ? c : Math.max(1, Math.round(Math.exp(Math.log(t.price) + level * Math.log(t.rate) + rebirth * Math.log(CHEAPER))));
}
// 단계를 n번 이어서 올리는 값
export const levelsCost = (t, level, rebirth, n) => { let sum = 0; for (let i = 0; i < n; i++) sum += levelCost(t, level + i, rebirth); return sum; };
// 알바 업그레이드를 제일 싼 것부터 살 수 있는 만큼 산다. d를 바로 고치고, 산 횟수를 돌려준다
export function albaMax(d, list = ALBA) {
  let n = 0;
  const buy = (i, k, cost) => { d.coins -= k * cost; d.alba[i] += k; n += k; };
  // 환생을 많이 하면 1돈짜리 단계가 수백만 개일 수 있어서, 어디까지 1돈인지 반씩 좁혀 찾아 한꺼번에 산다
  list.forEach((t, i) => {
    let lo = d.alba[i], hi = Math.max(lo, TOP); // lo 아래는 모두 1돈, hi부터는 아니다
    while (lo < hi) { const m = Math.floor((lo + hi) / 2); if (levelCost(t, m, d.rebirth) === 1) lo = m + 1; else hi = m; }
    buy(i, Math.min(lo - d.alba[i], Math.floor(d.coins)), 1);
  });
  for (;;) {
    const costs = list.map((t, i) => levelCost(t, d.alba[i], d.rebirth)), i = costs.indexOf(Math.min(...costs));
    if (!(d.coins >= costs[i]) || costs[i] === Infinity) return n;
    buy(i, 1, costs[i]);
  }
}

export const num = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
export class Wallet {
  constructor(storage, now = () => Date.now()) { this.storage = storage; this.now = now; }
  // 다른 탭에서 바뀌었을 수 있으니 늘 새로 읽는다
  read() {
    let d = {}, arms = {}, vault = {};
    try { d = JSON.parse(this.storage.getItem('ppung.save')) || {}; } catch { /* 깨진 저장은 새로 시작 */ }
    // 무기를 산 횟수와 금고(보석, 환생)는 따로 저장한다. 업데이트 전에 열어 둔 탭이 ppung.save를 옛 모양으로 다시 써도 지워지지 않게
    try { arms = JSON.parse(this.storage.getItem('ppung.armory')) || {}; } catch { /* 위와 같음 */ }
    try { vault = JSON.parse(this.storage.getItem('ppung.vault')) || {}; } catch { /* 위와 같음 */ }
    const count = {}; // { 무기 id: 산 횟수 }. 옛 저장은 이름 목록이라 한 번씩 산 것으로 센다
    for (const id of Array.isArray(d.arms) ? d.arms : []) if (typeof id === 'string') count[id] = 1;
    for (const [id, n] of Object.entries(arms)) if (num(n) >= 1) count[id] = Math.floor(n);
    return {
      coins: num(d.coins), potions: Math.floor(num(d.potions)), last: num(d.last) || this.now(),
      owned: ['donut', ...(Array.isArray(d.owned) ? d.owned : []).filter((id) => id !== 'donut' && tubeOf(id).id === id)],
      tube: tubeOf(d.tube).id, arms: count, alba: ALBA.map((_, i) => Math.floor(num(d.alba?.[i]))),
      gems: GEMS.map((_, i) => Math.floor(num(vault.gems?.[i]))), rebirth: Math.floor(num(vault.rebirth)),
    };
  }
  // 알바가 번 돈을 먼저 더하고 나서 바꾼다. fn이 false를 돌려주면 산 것이 없다는 뜻.
  change(fn) {
    const d = this.read(), t = this.now();
    d.coins += albaRate(d.alba) * Math.min(AWAY + 3600 * this.power().sleep, Math.max(0, (t - d.last) / 1000)); d.last = t;
    const ok = fn(d) !== false;
    const { gems, rebirth, ...save } = d;
    this.storage.setItem('ppung.vault', JSON.stringify({ gems, rebirth })); this.storage.setItem('ppung.armory', JSON.stringify(d.arms)); this.storage.setItem('ppung.save', JSON.stringify({ ...save, arms: Object.keys(d.arms) }));
    return ok;
  }
  tick() { this.change(() => {}); }
  earn(n) { this.change((d) => { d.coins += n; }); }
  // price는 원래 값. 환생한 만큼 깎아서 받는다
  pay(base, fn) { return this.payAt((d) => cut(base, d.rebirth), fn); }
  payAt(priceOf, fn) { return this.change((d) => { const price = priceOf(d); if (!(d.coins >= price)) return false; d.coins -= price; fn(d); }); }
  buyPotion() { return this.pay(POTION, (d) => { d.potions++; }); }
  usePotion() { return this.change((d) => { if (!d.potions) return false; d.potions--; }); }
  buyArm(a) { return this.pay(a.price, (d) => { d.arms[a.id] = (d.arms[a.id] || 0) + 1; }); }
  // 낚시 가방: 낚시터에서 잡아 바다 싸움터에서 쓰는 것. 번호는 sea.js ITEMS의 1~11, 하나에 99개까지
  bag() { let b = []; try { b = JSON.parse(this.storage.getItem('ppung.bag')) || []; } catch { /* 위와 같음 */ } return Array.from({ length: 12 }, (_, i) => (i ? Math.min(99, Math.floor(num(b[i]))) : 0)); }
  addBag(i, n) { const b = this.bag(); b[i] = Math.max(0, Math.min(99, b[i] + n)); this.storage.setItem('ppung.bag', JSON.stringify(b)); }
  // 어망: 잡은 생선. 번호는 fishing.js FISH의 순서
  fish() { let b = []; try { b = JSON.parse(this.storage.getItem('ppung.fish')) || []; } catch { /* 위와 같음 */ } return Array.from({ length: 121 }, (_, i) => Math.floor(num(b[i]))); }
  addFish(i, n) { const b = this.fish(); b[i] = Math.max(0, b[i] + n); this.storage.setItem('ppung.fish', JSON.stringify(b)); }
  // i번째 생선을 한 마리에 price를 받고 많아야 most마리 판다. 받은 돈을 돌려준다
  sellFish(i, price, most = Infinity) { const n = Math.min(most, this.fish()[i]); if (!n) return 0; this.addFish(i, -n); this.earn(n * price); return n * price; }
  // 낚싯대 단계 (fishing.js RODS). price = 다음 낚싯대의 원래 값
  rod() { return Math.floor(num(+this.storage.getItem('ppung.rod'))); }
  buyRod(price) { const n = this.rod() + 1; return this.pay(price, () => { this.storage.setItem('ppung.rod', String(n)); }); }
  // 업그레이드 (upgrades.js): { id: 단계 }
  ups() { let o = {}; try { o = JSON.parse(this.storage.getItem('ppung.ups')) || {}; } catch { /* 위와 같음 */ } return cleanUps(o); }
  power() { return powers(this.ups()); }
  upPrice(u, n = 1) { return levelsCost(u, this.ups()[u.id], this.read().rebirth, n); }
  buyUp(u, n = 1) { const o = this.ups(); return this.payAt((d) => levelsCost(u, o[u.id], d.rebirth, n), () => { o[u.id] += n; this.storage.setItem('ppung.ups', JSON.stringify(o)); }); }
  buyAlba(i) { return this.payAt((d) => levelCost(ALBA[i], d.alba[i], d.rebirth), (d) => { d.alba[i]++; }); }
  buyAlbaMax() { return this.change((d) => albaMax(d) > 0); }
  // i번째 것을 많아야 most개 만든다
  exchange(i, most = Infinity) {
    return this.change((d) => {
      const { need } = GEMS[i], n = Math.min(most, Math.floor((i ? d.gems[i - 1] : d.coins + 1e-6) / need)); if (n < 1) return false;
      if (i) d.gems[i - 1] -= n * need; else d.coins = Math.max(0, d.coins - n * need);
      d.gems[i] += n;
    });
  }
  exchangeAll() { return GEMS.map((_, i) => this.exchange(i)).some(Boolean); }
  // 가진 것을 전부 다시 돈으로
  cashOut() { return this.change((d) => { let v = 1, sum = 0; GEMS.forEach((g, i) => { v *= g.need; sum += d.gems[i] * v; d.gems[i] = 0; }); if (!sum) return false; d.coins += sum; }); }
  // 환생하면 가진 돈은 모두 없어진다. 많아야 most번 한다
  reborn(most = 1) { return this.change((d) => { const n = Math.min(most, Math.floor(d.gems[4] / REBIRTH)); if (n < 1) return false; d.gems[4] -= n * REBIRTH; d.rebirth += n; d.coins = 0; }); }
  // 이미 가진 튜브면 갈아타고, 아니면 산다
  pickTube(id) {
    if (this.read().owned.includes(id)) return this.change((d) => { d.tube = id; });
    return this.pay(tubeOf(id).price, (d) => { d.owned.push(id); d.tube = id; });
  }
}

const UNITS = ['', '만', '억', '조', '경', '해', '자', '양', '구', '간', '정', '재', '극', '항하사', '아승기', '나유타', '불가사의', '무량대수'];
// 한글로 못 부르는 수의 영어 이름: 10^(3n+3) = (n의 라틴어 이름)illion
const ONES = ['', 'un', 'duo', 'tre', 'quattuor', 'quin', 'sex', 'septen', 'octo', 'novem'], TENS = { 4: 'quadragint', 5: 'quinquagint', 6: 'sexagint', 7: 'septuagint', 8: 'octogint', 9: 'nonagint', 10: 'cent' };
const short = (v) => (Math.floor(v * 100 + 1e-9) / 100).toLocaleString('ko-KR');
export function won(v) {
  if (v === Infinity) return '최고';
  if (v < 10000) return Math.floor(v).toLocaleString('ko-KR');
  const u = Math.floor(Math.log10(v) / 4 + 1e-9);
  if (u < UNITS.length) return short(v / 10000 ** u) + UNITS[u];
  if (v < 1e136) return `${won(v / 1e68)} 무량대수`; // 제일 큰 한글 단위를 넘으면 '1억 무량대수'처럼 겹쳐 부른다
  const n = Math.floor(Math.log10(v) / 3 + 1e-9) - 1; return `${short(v / 10 ** (3 * n + 3))} ${ONES[n % 10]}${TENS[Math.floor(n / 10)]}illion`;
}
