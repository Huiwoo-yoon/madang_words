// game.js — 수학 50단계 (index.html에 있던 스크립트를 파일로 뺐어요. m50store.js가 계정 저장을 깔아 둔 뒤에 불러와요)
// ---------- 도우미 ----------
const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const nz = (a, b) => { let v; do v = r(a, b); while (v === 0); return v; };
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const N = n => n < 0 ? '−' + (-n) : String(n);
const P = n => n < 0 ? '(' + N(n) + ')' : N(n);
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = n => String(n).split('').map(d => SUP[d]).join('');
function poly(ts) {
  let s = '';
  for (const [c, v] of ts) {
    if (c === 0) continue;
    const a = Math.abs(c), body = (a === 1 && v) ? v : a + v;
    s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body;
  }
  return s || '0';
}
const Q = (q, a, ask) => ({ q, a, ask });
const fmt = n => n.toLocaleString('ko-KR');
const pv = n => 2 ** (n - 1);   // n단계 문제 하나의 점수
// 💎 블록 마당 에메랄드 (모든 놀이 공용 지갑): 문제 하나에 단계만큼, 단계를 처음 깨면 단계 × 20, 다시 깨면 단계 × 5
const gemOf = n => n, clearGems = (n, first) => n * (first ? 20 : 5);

// ---------- 50단계 문제 ----------
const STAGES = [
  ['한 자리 덧셈 (합 5까지)', () => { const a = r(1, 4), b = r(1, 5 - a); return Q(`${a} + ${b}`, a + b); }],
  ['한 자리 덧셈 (합 10까지)', () => { const a = r(1, 9), b = r(1, 10 - a); return Q(`${a} + ${b}`, a + b); }],
  ['10 이하 뺄셈', () => { const a = r(2, 10), b = r(1, a - 1); return Q(`${a} − ${b}`, a - b); }],
  ['10 이하 덧셈·뺄셈 섞기', () => STAGES[r(1, 2)][1]()],
  ['받아올림 있는 덧셈', () => { const a = r(2, 9), b = r(10 - a, 9); return Q(`${a} + ${b}`, a + b); }],
  ['받아내림 있는 뺄셈', () => { const a = r(11, 18), b = r(a % 10 + 1, 9); return Q(`${a} − ${b}`, a - b); }],
  ['두 자리 + 한 자리', () => { const a = r(10, 89), b = r(1, 9); return Q(`${a} + ${b}`, a + b); }],
  ['두 자리 + 두 자리', () => { const a = r(10, 80), b = r(10, 99 - a); return Q(`${a} + ${b}`, a + b); }],
  ['두 자리 − 두 자리', () => { const a = r(20, 99), b = r(10, a - 1); return Q(`${a} − ${b}`, a - b); }],
  ['세 수의 계산', () => { const a = r(5, 20), b = r(1, 10), c = r(1, a + b - 1); return Q(`${a} + ${b} − ${c}`, a + b - c); }],
  ['구구단 2~5단', () => { const a = r(2, 5), b = r(1, 9); return Q(`${a} × ${b}`, a * b); }],
  ['구구단 6~9단', () => { const a = r(6, 9), b = r(2, 9); return Q(`${a} × ${b}`, a * b); }],
  ['구구단 섞기', () => { const a = r(2, 9), b = r(2, 9); return Q(`${a} × ${b}`, a * b); }],
  ['나눗셈 (2~5로 나누기)', () => { const b = r(2, 5), q = r(1, 9); return Q(`${b * q} ÷ ${b}`, q); }],
  ['나눗셈 (구구단 거꾸로)', () => { const b = r(2, 9), q = r(2, 9); return Q(`${b * q} ÷ ${b}`, q); }],
  ['세 자리 덧셈', () => { const a = r(100, 899), b = r(100, 999 - a); return Q(`${a} + ${b}`, a + b); }],
  ['세 자리 뺄셈', () => { const a = r(200, 999), b = r(100, a - 1); return Q(`${a} − ${b}`, a - b); }],
  ['두 자리 × 한 자리', () => { const a = r(11, 99), b = r(2, 9); return Q(`${a} × ${b}`, a * b); }],
  ['□ 안에 알맞은 수', () => {
    const t = r(0, 2);
    if (t === 0) { const x = r(5, 50), b = r(5, 50); return Q(`□ + ${b} = ${x + b}`, x, '□ = ?'); }
    if (t === 1) { const a = r(20, 99), x = r(5, a - 1); return Q(`${a} − □ = ${a - x}`, x, '□ = ?'); }
    const x = r(2, 12), b = r(2, 9); return Q(`□ × ${b} = ${x * b}`, x, '□ = ?');
  }],
  ['나눗셈 (몫이 두 자리)', () => { const b = r(2, 9), q = r(10, 30); return Q(`${b * q} ÷ ${b}`, q); }],
  ['곱셈 먼저 계산하기', () => {
    const a = r(1, 20), b = r(2, 9), c = r(2, 9);
    if (Math.random() < .5) return Q(`${a} + ${b} × ${c}`, a + b * c);
    const x = r(2, 9), y = r(2, 9), z = r(1, x * y - 1); return Q(`${x} × ${y} − ${z}`, x * y - z);
  }],
  ['괄호 먼저 계산하기', () => {
    const t = r(0, 3);
    if (t === 0) { const a = r(1, 15), b = r(1, 15), c = r(2, 9); return Q(`(${a} + ${b}) × ${c}`, (a + b) * c); }
    if (t === 1) { const a = r(10, 30), b = r(1, a - 1), c = r(2, 9); return Q(`(${a} − ${b}) × ${c}`, (a - b) * c); }
    if (t === 2) { const a = r(2, 9), b = r(1, 15), c = r(1, 15); return Q(`${a} × (${b} + ${c})`, a * (b + c)); }
    const c = r(2, 9), s = c * r(2, 12), a = r(1, s - 1); return Q(`(${a} + ${s - a}) ÷ ${c}`, s / c);
  }],
  ['세 자리 × 한 자리', () => { const a = r(100, 999), b = r(2, 9); return Q(`${a} × ${b}`, a * b); }],
  ['세 자리 ÷ 한 자리', () => { const b = r(2, 9), q = r(12, 111); return Q(`${b * q} ÷ ${b}`, q); }],
  ['음수 만나기', () => { const a = r(1, 10), b = r(a + 1, 20); return Q(`${a} − ${b}`, a - b); }],
  ['두 자리 × 두 자리', () => { const a = r(11, 40), b = r(11, 30); return Q(`${a} × ${b}`, a * b); }],
  ['음수 덧셈·뺄셈', () => {
    const a = nz(-20, 20), b = nz(-20, 20);
    return Math.random() < .5 ? Q(`${N(a)} + ${P(b)}`, a + b) : Q(`${N(a)} − ${P(b)}`, a - b);
  }],
  ['음수 곱셈·나눗셈', () => {
    const a = nz(-12, 12), b = nz(-12, 12);
    return Math.random() < .5 ? Q(`${N(a)} × ${P(b)}`, a * b) : Q(`${N(a * b)} ÷ ${P(b)}`, a);
  }],
  ['제곱수', () => { const n = r(2, 20); return Q(`${n}²`, n * n); }],
  ['큰 두 자리 곱셈', () => { const a = r(20, 99), b = r(20, 99); return Q(`${a} × ${b}`, a * b); }],
  ['음수와 괄호', () => {
    if (Math.random() < .5) { const a = r(1, 10), b = r(a + 1, 20), c = nz(-9, 9); return Q(`(${a} − ${b}) × ${P(c)}`, (a - b) * c); }
    const a = nz(-9, 9), b = r(1, 10), c = r(b + 1, 20); return Q(`${N(a)} × (${b} − ${c})`, a * (b - c));
  }],
  ['거듭제곱', () => {
    const [b, e] = pick([[2, r(2, 10)], [3, r(2, 5)], [4, r(2, 4)], [5, r(2, 4)], [-2, r(2, 7)], [-3, r(2, 4)], [10, r(2, 6)]]);
    return Q(`${P(b)}${sup(e)}`, b ** e);
  }],
  ['제곱근', () => { const n = r(2, 25); return Q(`√${n * n}`, n); }],
  ['방정식 첫걸음', () => {
    const t = r(0, 2);
    if (t === 0) { const x = r(1, 40), a = r(1, 30); return Q(`x + ${a} = ${x + a}`, x, 'x = ?'); }
    if (t === 1) { const a = r(2, 12), x = nz(-12, 12); return Q(`${a}x = ${N(a * x)}`, x, 'x = ?'); }
    const x = r(1, 40), a = r(1, 30); return Q(`x − ${a} = ${N(x - a)}`, x, 'x = ?');
  }],
  ['일차방정식', () => {
    const a = r(2, 9), x = r(-10, 15), b = nz(-20, 20);
    return Q(`${poly([[a, 'x'], [b, '']])} = ${N(a * x + b)}`, x, 'x = ?');
  }],
  ['네 자리 덧셈·뺄셈', () => {
    const a = r(1000, 9999), b = r(1000, 9999);
    return Math.random() < .5 ? Q(`${a} + ${b}`, a + b) : Q(`${a} − ${b}`, a - b);
  }],
  ['최대공약수', () => {
    const g = r(2, 15); let m, n; do { m = r(2, 9); n = r(2, 9); } while (m === n || gcd(m, n) !== 1);
    return Q(`${g * m}, ${g * n}`, g, '두 수의 최대공약수는?');
  }],
  ['최소공배수', () => {
    const a = r(2, 15); let b; do b = r(2, 15); while (b === a);
    return Q(`${a}, ${b}`, a * b / gcd(a, b), '두 수의 최소공배수는?');
  }],
  ['여러 단계 계산', () => {
    const a = r(2, 15), b = r(2, 15), c = r(2, 15), d = r(2, 15), e = r(1, 50);
    return Q(`${a} × ${b} + ${c} × ${d} − ${e}`, a * b + c * d - e);
  }],
  ['양쪽에 x가 있는 방정식', () => {
    const x = r(-12, 12), a = r(2, 9); let c; do c = r(1, 9); while (c === a);
    const b = r(-30, 30), d = (a - c) * x + b;
    return Q(`${poly([[a, 'x'], [b, '']])} = ${poly([[c, 'x'], [d, '']])}`, x, 'x = ?');
  }],
  ['세 자리 × 두 자리', () => { const a = r(100, 999), b = r(11, 99); return Q(`${a} × ${b}`, a * b); }],
  ['두 자리로 나누기', () => { const b = r(11, 99), q = r(11, 99); return Q(`${b * q} ÷ ${b}`, q); }],
  ['퍼센트(%)', () => {
    const n = 20 * r(1, 50), p = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]);
    return Q(`${n}의 ${p}%`, n * p / 100, '얼마일까요?');
  }],
  ['규칙 있는 수 더하기', () => {
    const a = r(1, 10), d = r(2, 7), k = r(5, 15), last = a + (k - 1) * d;
    return Q(`${a} + ${a + d} + ${a + 2 * d} + … + ${last}`, k * (a + last) / 2, `(${d}씩 커져요) 모두 더하면?`);
  }],
  ['제곱의 계산', () => {
    const a = r(5, 25), b = r(5, 25), c = r(5, 25);
    return Q(`${a}² + ${b}² − ${c}²`, a * a + b * b - c * c);
  }],
  ['연립방정식', () => {
    const x = r(-10, 20), y = r(-10, 20);
    return Q(`x + y = ${N(x + y)}\nx − y = ${N(x - y)}`, x * y, 'x × y = ?');
  }],
  ['이차방정식', () => {
    const p = r(-12, 12); let q; do q = r(-12, 12); while (q === p);
    return Q(`${poly([[1, 'x²'], [-(p + q), 'x'], [p * q, '']])} = 0`, Math.max(p, q), '두 근 중 큰 근은?');
  }],
  ['경우의 수', () => {
    if (Math.random() < .5) {
      const n = r(5, 12), k = r(2, 4); let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1);
      return Q(`${n}명 중에서 ${k}명을 뽑는 방법`, c, '모두 몇 가지?');
    }
    const n = r(4, 7); let f = 1; for (let i = 2; i <= n; i++) f *= i;
    return Q(`${n}명을 한 줄로 세우는 방법`, f, '모두 몇 가지?');
  }],
  ['큰 혼합 계산', () => {
    const a = r(12, 99), b = r(12, 99), d = r(3, 13);
    let c = (a * b) % d + d * r(0, 20); if (c === 0) c = d;
    return Q(`(${a} × ${b} − ${c}) ÷ ${d}`, (a * b - c) / d);
  }],
  ['👑 최종 보스', () => {
    const t = r(0, 2);
    if (t === 0) { const a = r(100, 999), b = r(100, 999); return Q(`${a} × ${b}`, a * b); }
    if (t === 1) {
      let a1, b1, a2, b2; do { a1 = r(1, 7); b1 = nz(-7, 7); a2 = r(1, 7); b2 = nz(-7, 7); } while (a1 * b2 - a2 * b1 === 0);
      const x = r(-9, 9), y = r(-9, 9);
      return Q(`${poly([[a1, 'x'], [b1, 'y']])} = ${N(a1 * x + b1 * y)}\n${poly([[a2, 'x'], [b2, 'y']])} = ${N(a2 * x + b2 * y)}`, x + y, 'x + y = ?');
    }
    const n = r(8, 15); return Q(`1² + 2² + 3² + … + ${n}²`, n * (n + 1) * (2 * n + 1) / 6);
  }],
];

// ---------- 저장 ----------
const KEY = 'math50.v1';
const fresh = () => ({ points: 0, unlocked: 1, cleared: {}, items: { hint: 1, shield: 1, skip: 0, paper: 3, life: 0, double: 0, lucky: 0, answer: 0, crown: 0 },
  shieldOn: false, alba: { count: 0, lvl: 0, pay: 0 }, muted: false, blocks: {}, trophies: 0, rebirths: 0, bossEarn: 0 });
// 예전 저장에 없던 칸도 채워요
const loadS = (json) => { const s = Object.assign(fresh(), json); s.items = Object.assign(fresh().items, s.items); s.alba = Object.assign(fresh().alba, s.alba); return s; };
let S = loadS(JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
// 다른 탭(만들기 땅)에서 가방이 바뀌면 다시 읽어요
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { S = loadS(JSON.parse(e.newValue)); renderAll(); } });

// ---------- 효과음 (Web Audio로 직접 만든 소리) ----------
let AC = null;
function ac() { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(freq, dur, { type = 'square', vol = .12, delay = 0, slide = 0 } = {}) {
  if (S.muted) return;
  const a = ac(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, { vol = .12, freq = 3000 } = {}) {
  if (S.muted) return;
  const a = ac(), buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
const SFX = {
  click: () => tone(600, .05, { vol: .06 }),
  correct: () => { tone(784, .1); tone(1047, .18, { delay: .09 }); },
  wrong: () => tone(220, .28, { type: 'sawtooth', slide: 110, vol: .1 }),
  shield: () => { tone(400, .12, { type: 'triangle', vol: .2 }); tone(800, .2, { type: 'triangle', delay: .1, vol: .2 }); },
  clear: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i === 4 ? .4 : .15, { delay: i * .11 })),
  fail: () => [392, 330, 262, 196].forEach((f, i) => tone(f, .25, { type: 'triangle', delay: i * .18, vol: .2 })),
  buy: () => { tone(988, .08); tone(1319, .22, { delay: .08 }); },
  coin: () => tone(1568, .1, { vol: .04 }),
  potion: () => { for (let i = 0; i < 5; i++) tone(300 + i * 140, .08, { type: 'sine', delay: i * .05, vol: .2 }); },
  skip: () => tone(300, .25, { type: 'sine', slide: 1400, vol: .2 }),
  paper: () => noise(.3),
};
function toggleMute() { S.muted = !S.muted; save(); renderMute(); if (!S.muted) SFX.click(); }
function renderMute() { document.getElementById('muteBtn').textContent = S.muted ? '🔇' : '🔊'; }

// ---------- 상점 ----------
const tv = () => pv(S.unlocked);
const disc = () => 0.9 ** (S.rebirths || 0);                   // ♻️ 환생 한 번마다 10%씩 싸져요
const cost = (n) => Math.max(1, Math.ceil(n * disc()));
const MAX_ALBA = 20, MAX_LVL = 15, MAX_PAY = 10;
const SHOP = [
  { id: 'paper', ic: '📝', name: '연습 종이', desc: '문제 위에 계산을 끄적일 수 있는 종이 (문제 하나에 1장)', price: () => cost(Math.max(1, Math.ceil(tv() / 2))) },
  { id: 'hint', ic: '🧪', name: '힌트 물약', desc: '정답의 범위와 일의 자리 숫자를 알려줘요', price: () => cost(3 * tv()) },
  { id: 'shield', ic: '🛡️', name: '방어 물약', desc: '한 번 틀려도 하트를 잃지 않아요', price: () => cost(4 * tv()) },
  { id: 'skip', ic: '⏭️', name: '스킵 물약', desc: '어려운 문제를 맞힌 것으로 넘겨요 (점수는 없어요 · 보스전에서는 못 써요)', price: () => cost(6 * tv()) },
  { id: 'life', ic: '❤️', name: '생명 물약', desc: '도전 중에 하트를 1개 더해요 (5개까지)', price: () => cost(5 * tv()) },
  { id: 'double', ic: '✨', name: '두 배 물약', desc: '이번 도전에서 맞힌 문제의 점수가 2배가 돼요', price: () => cost(8 * tv()) },
  { id: 'lucky', ic: '🍀', name: '행운 클로버', desc: '이번 도전에 성공하면 아이템을 5개 더 받아요', price: () => cost(6 * tv()) },
  { id: 'answer', ic: '🔮', name: '정답 물약', desc: '지금 문제의 정답을 알려줘요 (직접 넣어야 맞아요)', price: () => cost(9 * tv()) },
  { id: 'crown', ic: '👑', name: '보스 방패', desc: '보스 수학자와 싸울 때 하트 2개를 더 가지고 시작해요 (자동으로 써요)', price: () => cost(25 * tv()) },
];
// 🌍 만들기 땅 아이템 (가방으로 바로 들어가요): [아이템 묶음, 값(단계 점수의 몇 배)]
const WORLD_SHOP = [
  [{ torch: 16 }, 1], [{ planks: 32 }, 1], [{ glass: 16 }, 2], [{ bricks: 16 }, 2], [{ stonebrick: 16 }, 2], [{ ladder: 16 }, 2],
  [{ bread: 8 }, 1], [{ steak: 8 }, 2], [{ golden_apple: 1 }, 12], [{ cake: 1 }, 3],
  [{ iron_ingot: 8 }, 3], [{ gold_ingot: 4 }, 4], [{ diamond: 1 }, 6], [{ emerald: 1 }, 6], [{ obsidian: 4 }, 8], [{ lapis: 8 }, 4],
  [{ crafting: 1 }, 1], [{ furnace: 1 }, 2], [{ chest: 1 }, 2], [{ bed: 1 }, 3], [{ lantern: 2 }, 3], [{ enchant: 1 }, 30],
  [{ bow: 1, arrow: 16 }, 5], [{ iron_pick: 1 }, 5], [{ iron_sword: 1 }, 5], [{ iron_axe: 1 }, 5], [{ diamond_pick: 1 }, 15], [{ diamond_sword: 1 }, 15],
  [{ iron_helmet: 1, iron_chestplate: 1, iron_leggings: 1, iron_boots: 1 }, 18], [{ diamond_helmet: 1, diamond_chestplate: 1, diamond_leggings: 1, diamond_boots: 1 }, 60],
  [{ tnt: 2, flint_and_steel: 1 }, 5], [{ bucket: 1 }, 4], [{ shears: 1 }, 3], [{ firework_rocket: 8 }, 5], [{ elytra: 1 }, 80],
  [{ egg_cow: 1 }, 5], [{ egg_pig: 1 }, 5], [{ egg_sheep: 1 }, 5], [{ egg_chicken: 1 }, 5], [{ potion_speed: 1 }, 6], [{ potion_jump: 1 }, 6],
].filter(([g]) => Object.keys(g).every((id) => ITEM[id]));
const albaInterval = () => Math.max(1, 10 * 0.85 ** S.alba.lvl);
const albaIncome = () => Math.ceil(S.alba.count * Math.ceil(tv() / 2) * (1 + .5 * (S.alba.pay || 0)));
const hirePrice = () => cost(10 * tv() * (S.alba.count + 1));
const speedPrice = () => cost(15 * tv() * (S.alba.lvl + 1));
const payPrice = () => cost(20 * tv() * ((S.alba.pay || 0) + 1));

function openShop() { renderShop(); document.getElementById('shop').classList.add('on'); }
function closeShop() { document.getElementById('shop').classList.remove('on'); }
function buy(id) {
  const it = SHOP.find(x => x.id === id), p = it.price();
  if (S.points < p) return;
  S.points -= p; S.items[id] = (S.items[id] || 0) + 1; save(); renderAll(); SFX.buy();
}
function buyWorld(i) {
  const [g, m] = WORLD_SHOP[i], p = cost(m * tv());
  if (S.points < p) return;
  S.points -= p;
  for (const [id, n] of Object.entries(g)) S.blocks[id] = (S.blocks[id] || 0) + n;
  save(); renderAll(); SFX.buy();
}
function payUp() { const p = payPrice(); if (S.points < p || S.alba.pay >= MAX_PAY) return; S.points -= p; S.alba.pay++; save(); renderAll(); SFX.buy(); }
let shopTab = 'potion';
function shopTabTo(t) { shopTab = t; renderShop(); }
function hire() { const p = hirePrice(); if (S.points < p || S.alba.count >= MAX_ALBA) return; S.points -= p; S.alba.count++; save(); renderAll(); SFX.buy(); }
function speedUp() { const p = speedPrice(); if (S.points < p || S.alba.lvl >= MAX_LVL) return; S.points -= p; S.alba.lvl++; save(); renderAll(); SFX.buy(); }
function renderShop() {
  document.getElementById('shopPts').textContent = fmt(S.points);
  const tabs = [['potion', '🧪 물약·도구'], ['alba', '👷 알바'], ['world', '🌍 만들기 땅 아이템']];
  let h = `<div class="shoptabs">${tabs.map(([k, t]) => `<button class="${shopTab === k ? 'on' : ''}" onclick="shopTabTo('${k}')">${t}</button>`).join('')}</div>`
    + (S.rebirths ? `<div class="sale">♻️ 환생 ${S.rebirths}번 · 모든 물건 ${Math.round((1 - disc()) * 100)}% 할인 중!</div>` : '');
  if (shopTab === 'world') {
    h += WORLD_SHOP.map(([g, m], i) => { const p = cost(m * tv()), ids = Object.keys(g);
      return `<div class="shopitem"><div class="ic">${ids.map((id) => `<img src="${itemIcon(id)}" style="width:26px;height:26px;image-rendering:pixelated">`).join('')}</div>
        <div class="tx"><b>${ids.map((id) => `${ITEM[id].name}${g[id] > 1 ? ' ' + g[id] + '개' : ''}`).join(' + ')}</b><small>만들기 땅 가방으로 바로 들어가요</small></div>
        <button onclick="buyWorld(${i})" ${S.points < p ? 'disabled' : ''}>${fmt(p)}점</button></div>`; }).join('');
    document.getElementById('shopList').innerHTML = h; return;
  }
  if (shopTab === 'potion') h += SHOP.map(it => `<div class="shopitem"><div class="ic">${it.ic}</div>
    <div class="tx"><b>${it.name}</b> <span style="color:#64748b">(가진 개수 ${S.items[it.id]})</span><small>${it.desc}</small></div>
    <button onclick="buy('${it.id}')" ${S.points < it.price() ? 'disabled' : ''}>${fmt(it.price())}점</button></div>`).join('');
  if (shopTab !== 'alba') { document.getElementById('shopList').innerHTML = h; return; }
  const full = S.alba.count >= MAX_ALBA, max = S.alba.lvl >= MAX_LVL, payMax = S.alba.pay >= MAX_PAY;
  h += `<div class="shopitem"><div class="ic">👷</div>
    <div class="tx"><b>알바 고용</b> <span style="color:#64748b">(${S.alba.count}/${MAX_ALBA}명)</span>
    <small>알바가 ${albaInterval().toFixed(1)}초마다 벌어 와요 (지금 합계 ${fmt(albaIncome())}점)</small></div>
    <button onclick="hire()" ${full || S.points < hirePrice() ? 'disabled' : ''}>${full ? '최대' : fmt(hirePrice()) + '점'}</button></div>`;
  h += `<div class="shopitem"><div class="ic">⚡</div>
    <div class="tx"><b>알바 속도 올리기</b> <span style="color:#64748b">(Lv.${S.alba.lvl}/${MAX_LVL})</span>
    <small>일하는 시간이 15% 짧아져요 (가장 빠르면 1초)</small></div>
    <button onclick="speedUp()" ${max || S.points < speedPrice() ? 'disabled' : ''}>${max ? '최대' : fmt(speedPrice()) + '점'}</button></div>`;
  h += `<div class="shopitem"><div class="ic">💰</div>
    <div class="tx"><b>알바 월급 올리기</b> <span style="color:#64748b">(Lv.${S.alba.pay}/${MAX_PAY})</span>
    <small>알바가 한 번에 벌어 오는 점수가 50%씩 늘어요</small></div>
    <button onclick="payUp()" ${payMax || S.points < payPrice() ? 'disabled' : ''}>${payMax ? '최대' : fmt(payPrice()) + '점'}</button></div>`;
  document.getElementById('shopList').innerHTML = h;
}

// ---------- 알바 ----------
let albaProg = 0;
setInterval(() => {
  if (!S.alba.count) { albaProg = 0; document.getElementById('albaBar').style.width = '0'; return; }
  albaProg += 0.2 / albaInterval();
  if (albaProg >= 1) {
    const times = Math.floor(albaProg); albaProg -= times;
    const gain = albaIncome() * times;
    earn(gain); save(); renderPoints(); SFX.coin();
    const f = document.createElement('span'); f.className = 'float'; f.textContent = '+' + fmt(gain);
    document.getElementById('ptsPill').appendChild(f); setTimeout(() => f.remove(), 1000);
    if (document.getElementById('shop').classList.contains('on')) renderShop();
  }
  document.getElementById('albaBar').style.width = (albaProg * 100) + '%';
}, 200);

// ---------- 화면 ----------
function earn(g, boss) { S.points += g; if (!boss) S.bossEarn = (S.bossEarn || 0) + g; }   // 번 점수는 보스 게이지에도 쌓여요 (보스전에서 번 것은 빼고)
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
function renderPoints() {
  document.getElementById('pts').textContent = fmt(S.points);
  document.getElementById('trophyPill').textContent = `🏆 ${S.trophies}` + (S.rebirths ? ` · ♻️ ${S.rebirths}` : '');
  renderBossCard();
  document.getElementById('albaTxt').textContent = `알바 ${S.alba.count}명`;
}
function renderAll() {
  renderPoints(); renderGrid(); renderBag();
  if (document.getElementById('shop').classList.contains('on')) renderShop();
  if (run) renderPlay();
}
function renderGrid() {
  document.getElementById('grid').innerHTML = STAGES.map((_, i) => {
    const n = i + 1, lock = n > S.unlocked;
    return `<button class="st tier${Math.floor(i / 10)} ${lock ? 'lock' : ''}" ${lock ? 'disabled' : ''} onclick="openStage(${n})" title="${STAGES[i][0]}">
      ${lock ? '🔒' : n}<small>${S.cleared[n] ? '⭐' : lock ? '' : '도전'}</small></button>`;
  }).join('');
}
function goHome() { run = null; closePad(); show('home'); renderGrid(); renderBag(); }
function resetAll() {
  if (!confirm('점수, 단계, 아이템, 알바, 만들기 땅이 모두 사라져요. 정말 처음부터 할까요?')) return;
  S = fresh(); save();
  localStorage.removeItem('math50.world.v1');
  const id = 'w' + Date.now().toString(36);   // 만들기 땅도 새 세상으로
  localStorage.setItem('m50.meta', JSON.stringify({ active: id, worlds: [{ id, name: '나의 첫 세상', t: Date.now() }] }));
  goHome(); renderPoints();
}

// ---------- 게임 진행 ----------
let run = null, lock = false, pid = 0, paperFor = -1;
const PER_STAGE = 5, HEARTS = 3;

function openStage(n) { // 먼저 연습 화면
  SFX.click();
  run = { stage: n, mode: 'practice' };
  show('play'); nextProblem();
}
function startReal() {
  run = { stage: run.stage, mode: 'real', hearts: HEARTS, maxHearts: HEARTS, progress: 0, earned: 0 };
  nextProblem();
}
function nextProblem() {
  if (run.mode === 'boss') { const [lo, hi] = bossRange(); run.stage = r(lo, hi); }   // 보스는 여러 단계의 어려운 문제를 섞어 내요
  run.prob = STAGES[run.stage - 1][1]();
  run.input = ''; run.hint = null; pid++; lock = false;
  closePad(); setFb('', ''); renderPlay();
}
function setFb(t, c) { const f = document.getElementById('fb'); f.textContent = t; f.className = 'fb ' + c; }
function renderPlay() {
  const real = run.mode !== 'practice', boss = run.mode === 'boss', tag = document.getElementById('modeTag');
  tag.textContent = boss ? '👨‍🏫 보스전' : real ? '도전 중' : '연습 중'; tag.style.background = boss ? '#7c3aed' : real ? '#dc2626' : '#0ea5e9';
  document.getElementById('stTitle').textContent = boss ? `보스 수학자 ${BOSS_NAME} Lv.${S.trophies + 1} · ${run.stage}단계 문제` : `${run.stage}단계 · ${STAGES[run.stage - 1][0]}`;
  document.getElementById('stInfo').textContent = boss ? `“${run.taunt}” · ${BOSS_Q}문제를 맞히면 이겨요 (${run.progress}/${BOSS_Q})${run.double ? ' · ✨ 점수 2배' : ''}`
    : real ? `문제당 ${fmt(pv(run.stage) * (run.double ? 2 : 1))}점${run.double ? ' (✨2배)' : ''} · 이번에 번 점수 ${fmt(run.earned)}점 · 성공 보상 아이템 ${rewardCount(run.stage) + (run.lucky ? 5 : 0)}개${run.lucky ? ' (🍀+5)' : ''}`
    : `연습은 점수도 하트도 없어요. 준비되면 도전 시작! (도전하면 문제당 ${fmt(pv(run.stage))}점)`;
  document.getElementById('hearts').textContent = real ? '❤️'.repeat(run.hearts) + '🤍'.repeat(Math.max(0, run.maxHearts - run.hearts)) + (S.shieldOn ? ' 🛡️' : '') : '';
  document.getElementById('dots').innerHTML = real ? Array.from({ length: boss ? BOSS_Q : PER_STAGE }, (_, i) => `<b class="${i < run.progress ? 'ok' : ''}"></b>`).join('') : '';
  const p = run.prob;
  document.getElementById('prob').textContent = p.ask ? p.q : p.q + ' = ?';
  document.getElementById('ask').textContent = p.ask || '';
  document.getElementById('ans').textContent = run.input === '' ? '' : run.input.replace('-', '−');
  const h = document.getElementById('hint'); h.style.display = run.hint ? 'block' : 'none'; h.textContent = run.hint || '';
  document.getElementById('practiceRow').style.display = real ? 'none' : 'flex';
  const it = S.items;
  document.getElementById('items').innerHTML =
    `<button onclick="openPad()">📝 연습 종이 ${it.paper}</button>` + (real ?
    `<button onclick="useHint()" ${run.hint ? 'class="act"' : ''}>🧪 힌트 ${it.hint}</button>
     <button onclick="useShield()" ${S.shieldOn ? 'class="act"' : ''}>🛡️ 방어 ${it.shield}</button>
     ${boss ? '' : `<button onclick="useSkip()">⏭️ 스킵 ${it.skip}</button>`}
     <button onclick="useLife()">❤️ 생명 ${it.life}</button>
     <button onclick="useDouble()" ${run.double ? 'class="act"' : ''}>✨ 2배 ${it.double}</button>
     ${boss ? '' : `<button onclick="useLucky()" ${run.lucky ? 'class="act"' : ''}>🍀 행운 ${it.lucky}</button>`}
     <button onclick="useAnswer()">🔮 정답 ${it.answer}</button>` : '');
}
function key(k) {
  if (!run || lock) return;
  if (k === 'back') run.input = run.input.slice(0, -1);
  else if (k === '-') run.input = run.input.startsWith('-') ? run.input.slice(1) : '-' + run.input;
  else if (k === 'ok') return check();
  else if (run.input.replace('-', '').length < 12) run.input += k;
  SFX.click();
  renderPlay();
}
function check() {
  if (run.input === '' || run.input === '-') return;
  const v = parseInt(run.input, 10), real = run.mode !== 'practice', goal = run.mode === 'boss' ? BOSS_Q : PER_STAGE;
  if (v === run.prob.a) {
    lock = true;
    if (real) {
      const g = pv(run.stage) * (run.double ? 2 : 1); earn(g, run.mode === 'boss'); run.earned += g; run.progress++; save(); renderPoints();
      M50.gems(gemOf(run.stage)); run.gems = (run.gems || 0) + gemOf(run.stage);
      setFb(`정답! +${fmt(g)}점 · 💎 +${gemOf(run.stage)} 🎉`, 'good'); if (run.progress < goal) SFX.correct();
      if (run.mode === 'boss' && run.progress < goal) run.taunt = pick(BOSS_HURT);
      setTimeout(() => run && (run.progress >= goal ? (run.mode === 'boss' ? bossWin() : stageClear()) : nextProblem()), 700);
    } else { setFb('정답! 👍', 'good'); SFX.correct(); setTimeout(() => run && nextProblem(), 700); }
    renderPlay(); return;
  }
  run.input = '';
  const box = document.getElementById('ans'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
  if (!real) { SFX.wrong(); setFb('아쉬워요! 다시 해봐요', 'bad'); renderPlay(); return; }
  if (S.shieldOn) { S.shieldOn = false; save(); SFX.shield(); setFb('🛡️ 방어 물약이 막아줬어요! 다시 해봐요', 'info'); renderPlay(); return; }
  run.hearts--; if (run.mode === 'boss') run.taunt = pick(BOSS_LAUGH); renderPlay();
  if (run.hearts <= 0 && run.mode === 'boss') { lock = true; SFX.fail(); return bossLose(); }
  if (run.hearts <= 0) {
    lock = true; SFX.fail();
    result('😢 실패!', `정답은 ${N(run.prob.a)}였어요.<br>그래도 ${fmt(run.earned)}점을 벌었어요.`,
      [['🔁 다시 도전', 'green', 'startReal()'], ['✏️ 연습하기', 'blue', 'openStage(' + run.stage + ')'], ['🗺 지도', 'gray', 'goHome()']]);
  } else { SFX.wrong(); setFb('틀렸어요 💔 다시 해봐요', 'bad'); }
}
function stageClear() {
  const n = run.stage, first = !S.cleared[n]; SFX.clear();
  const got = Array.from({ length: rewardCount(n) + (run.lucky ? 5 : 0) }, () => rollItem(n)).sort((a, b) => ITEMS.find(x => x.id === b).tier - ITEMS.find(x => x.id === a).tier);
  const newOnes = new Set(got.filter(id => !S.blocks[id]));
  got.forEach(id => S.blocks[id] = (S.blocks[id] || 0) + 1);
  const cg = clearGems(n, first); M50.gems(cg); run.gems = (run.gems || 0) + cg;
  S.cleared[n] = true; if (n === S.unlocked && n < 50) S.unlocked++; save(); renderPoints();
  const btns = [['🗺 지도', 'gray', 'goHome()'], ['🔁 한 번 더', 'orange', 'startReal()']];
  if (n < 50) btns.push([`➡ ${n + 1}단계 연습`, 'green', `openStage(${n + 1})`]);
  result(n === 50 ? '👑 50단계 정복!' : `⭐ ${n}단계 성공!`,
    `${fmt(run.earned)}점을 벌었어요! 💎 에메랄드 +${fmt(run.gems)}` + (first && n < 50 ? `<br>${n + 1}단계가 열렸어요. 상점 가격과 알바 수입도 올라가요!` : '') +
    (n === 50 ? '<br>가장 어려운 문제까지 다 풀었어요. 정말 대단해요!' : '') +
    `<br><b>🎁 아이템 ${got.length}개를 얻었어요!</b><div class="got">` +
    got.map((id, i) => itemCard(ITEMS.find(x => x.id === id), null, `style="animation-delay:${i * .08}s"`).replace('</div>', newOnes.delete(id) ? '<i>NEW!</i></div>' : '</div>')).join('') + '</div>', btns);
}
function result(title, text, btns) {
  document.getElementById('resTitle').textContent = title;
  document.getElementById('resText').innerHTML = text;
  document.getElementById('resBtns').innerHTML = btns.map(([t, c, f]) => `<button class="big ${c}" onclick="closeResult();${f}">${t}</button>`).join('');
  document.getElementById('result').classList.add('on');
}
function closeResult() { document.getElementById('result').classList.remove('on'); }
function showAnswer() { setFb(`정답은 ${N(run.prob.a)} 이에요`, 'info'); }

// ---------- 물약 ----------
function useHint() {
  if (run.hint || S.items.hint < 1) return;
  S.items.hint--; save(); SFX.potion();
  const a = run.prob.a, w = Math.max(3, Math.round(Math.abs(a) * 0.15));
  const lo = a - r(1, w), hi = a + r(1, w);
  run.hint = `🧪 정답은 ${N(lo)} 과 ${N(hi)} 사이에 있어요. 일의 자리 숫자는 ${Math.abs(a) % 10}이에요.` + (a < 0 ? ' (음수예요!)' : '');
  renderPlay();
}
function useShield() {
  if (S.shieldOn || S.items.shield < 1) return;
  S.items.shield--; S.shieldOn = true; save(); SFX.potion(); setFb('🛡️ 방어 물약 사용! 다음 실수를 한 번 막아줘요', 'info'); renderPlay();
}
function useSkip() {
  if (lock || S.items.skip < 1 || run.mode === 'boss') return;
  S.items.skip--; run.progress++; save(); lock = true; SFX.skip();
  setFb('⏭️ 넘어갔어요!', 'info'); renderPlay();
  setTimeout(() => run && (run.progress >= PER_STAGE ? stageClear() : nextProblem()), 500);
}

function useLife() {
  if (S.items.life < 1 || run.hearts >= 5) return;
  S.items.life--; run.hearts++; run.maxHearts = Math.max(run.maxHearts, run.hearts); save(); SFX.potion(); setFb('❤️ 하트가 1개 늘었어요!', 'info'); renderPlay();
}
function useDouble() {
  if (run.double || S.items.double < 1) return;
  S.items.double--; run.double = true; save(); SFX.potion(); setFb('✨ 이번 도전은 점수가 2배!', 'info'); renderPlay();
}
function useLucky() {
  if (run.lucky || S.items.lucky < 1) return;
  S.items.lucky--; run.lucky = true; save(); SFX.potion(); setFb('🍀 성공하면 아이템을 5개 더 받아요!', 'info'); renderPlay();
}
function useAnswer() {
  if (S.items.answer < 1 || lock) return;
  S.items.answer--; save(); SFX.potion(); run.hint = `🔮 정답은 ${N(run.prob.a)} 이에요!`; renderPlay();
}

// ---------- 👨‍🏫 보스 수학자 · ♻️ 환생 ----------
// 점수를 10,000점 벌 때마다 보스 수학자와 싸울 수 있어요 (보스 게이지). 문제 10개, 하트 3개.
//  · 이기면 🏆 트로피 + 에메랄드 + 아이템, 그리고 15단계부터 다시 시작
//  · 지면 트로피 없이 1단계부터 다시 시작
// 100,000점을 모으면 환생: 점수·단계·알바가 처음으로 돌아가고, 상점 물건이 영원히 10%씩 싸져요 (트로피·물약·가방은 그대로)
const BOSS_NEED = 10000, BOSS_Q = 10, REBIRTH_NEED = 100000, BOSS_NAME = '수수께끼 박사';
const BOSS_HELLO = ['내 문제를 풀 수 있겠느냐?', '수학의 끝을 보여 주마!', '계산기는 없다. 머리로 풀어라!', '흐흐, 이번엔 더 어렵다!'];
const BOSS_HURT = ['으윽, 제법이구나!', '그 정도는 쉬웠지?', '흥, 다음 문제는 어림없다!', '내 공식이 무너지다니…', '아직 끝나지 않았다!'];
const BOSS_LAUGH = ['하하하! 틀렸구나!', '그것도 몰라?', '계산을 다시 해 보아라!', '내가 이기겠군!'];
function bossRange() { const lo = Math.min(42, 12 + S.trophies * 4); return [lo, Math.min(50, lo + 8)]; }   // 트로피가 많을수록 어려운 문제
function renderBossCard() {
  const el = document.getElementById('bossCard'); if (!el) return;
  const g = Math.min(1, (S.bossEarn || 0) / BOSS_NEED), rb = Math.min(1, S.points / REBIRTH_NEED), [lo, hi] = bossRange();
  el.innerHTML = `<div class="bossrow"><div class="bossface">👨‍🏫</div><div class="bosstx">
      <b>보스 수학자 ${BOSS_NAME} Lv.${S.trophies + 1}</b> <span>🏆 트로피 ${S.trophies}개</span>
      <small>점수를 ${fmt(BOSS_NEED)}점 벌면 도전할 수 있어요 (${lo}~${hi}단계 문제 ${BOSS_Q}개). 이기면 트로피 + 15단계부터, 지면 1단계부터!</small>
      <div class="gauge"><i style="width:${g * 100}%"></i><span>${fmt(Math.min(S.bossEarn || 0, BOSS_NEED))} / ${fmt(BOSS_NEED)}</span></div></div>
      <button class="big ${g >= 1 ? 'orange' : 'gray'}" onclick="startBoss()" ${g >= 1 ? '' : 'disabled'}>⚔️ 도전!</button></div>
    <div class="bossrow"><div class="bossface">♻️</div><div class="bosstx">
      <b>환생</b> <span>${S.rebirths ? `지금 ${S.rebirths}번 · 상점 ${Math.round((1 - disc()) * 100)}% 할인` : '아직 안 했어요'}</span>
      <small>점수를 ${fmt(REBIRTH_NEED)}점 모으면 환생할 수 있어요. 점수·단계·알바는 처음으로, 상점은 영원히 10% 더 싸져요. (트로피·물약·가방은 그대로)</small>
      <div class="gauge"><i style="width:${rb * 100}%"></i><span>${fmt(Math.min(S.points, REBIRTH_NEED))} / ${fmt(REBIRTH_NEED)}</span></div></div>
      <button class="big ${rb >= 1 ? 'green' : 'gray'}" onclick="rebirth()" ${rb >= 1 ? '' : 'disabled'}>♻️ 환생</button></div>`;
}
function startBoss() {
  if ((S.bossEarn || 0) < BOSS_NEED) return;
  const bonus = S.items.crown > 0 ? 2 : 0;
  if (bonus) S.items.crown--;
  S.bossEarn = 0; save();   // 도전하면 게이지는 다시 0부터
  SFX.click();
  run = { mode: 'boss', stage: bossRange()[0], hearts: HEARTS + bonus, maxHearts: HEARTS + bonus, progress: 0, earned: 0, taunt: pick(BOSS_HELLO) };
  show('play'); nextProblem();
  if (bonus) setFb('👑 보스 방패! 하트 2개를 더 가지고 시작해요', 'info');
}
function bossWin() {
  SFX.clear();
  S.trophies++;
  S.unlocked = 15;   // 이기면 15단계부터
  const gems = 500 * S.trophies; M50.gems(gems);
  const got = Array.from({ length: 15 }, () => rollItem(50));
  got.forEach((id) => { S.blocks[id] = (S.blocks[id] || 0) + 1; });
  save(); renderPoints();
  result(`🏆 ${BOSS_NAME}를 이겼다!`, `“크윽… 내가 지다니! 다음엔 더 어려운 문제를 준비하겠다!”<br><b>🏆 트로피 +1</b> (모두 ${S.trophies}개) · 💎 에메랄드 +${fmt(gems + (run.gems || 0))} · ${fmt(run.earned)}점<br>
    이제 <b>15단계부터</b> 다시 시작해요. 다음 보스는 Lv.${S.trophies + 1}!<br><b>🎁 아이템 ${got.length}개</b><div class="got">` +
    got.map((id, i) => itemCard(ITEMS.find((x) => x.id === id), null, `style="animation-delay:${i * .06}s"`)).join('') + '</div>',
    [['🗺 지도', 'gray', 'goHome()'], ['➡ 15단계 연습', 'green', 'openStage(15)']]);
}
function bossLose() {
  S.unlocked = 1;   // 지면 1단계부터
  save(); renderPoints();
  result(`😵 ${BOSS_NAME}에게 졌어요…`, `“하하하! 아직 멀었구나!”<br>정답은 ${N(run.prob.a)}였어요. 트로피는 받지 못했고, <b>1단계부터</b> 다시 시작해요.<br>점수를 다시 ${fmt(BOSS_NEED)}점 벌면 또 도전할 수 있어요. (이번에 ${fmt(run.earned)}점은 벌었어요)`,
    [['🗺 지도', 'gray', 'goHome()'], ['✏️ 1단계 연습', 'blue', 'openStage(1)']]);
}
function rebirth() {
  if (S.points < REBIRTH_NEED) return;
  if (!confirm(`♻️ 환생할까요?\n점수(${fmt(S.points)}점)·단계·알바가 처음으로 돌아가요.\n대신 상점 물건이 영원히 10% 더 싸져요. 트로피·물약·가방(만들기 땅 아이템)·별은 그대로예요.`)) return;
  S.rebirths = (S.rebirths || 0) + 1;
  S.points = 0; S.unlocked = 1; S.bossEarn = 0; S.alba = { count: 0, lvl: 0, pay: 0 };
  save(); SFX.clear(); goHome(); renderPoints();
  result(`♻️ ${S.rebirths}번째 환생!`, `새로 태어났어요! 이제 상점의 모든 물건이 <b>${Math.round((1 - disc()) * 100)}%</b> 싸요.<br>1단계부터 다시 힘내요!`, [['🗺 지도', 'green', 'goHome()']]);
}

// ---------- 연습 종이 ----------
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
let drawing = false;
function openPad() {
  if (paperFor !== pid) {
    if (S.items.paper < 1) { setFb('📝 연습 종이가 없어요. 상점에서 싸게 살 수 있어요!', 'bad'); return; }
    S.items.paper--; save(); paperFor = pid; SFX.paper(); renderPlay();
    const pad = document.getElementById('scratch'); pad.style.display = 'block';
    const b = cv.getBoundingClientRect(); cv.width = b.width; cv.height = b.height; clearPad();
  }
  document.getElementById('scratch').style.display = 'block';
  document.getElementById('scratchQ').textContent = document.getElementById('prob').textContent;
}
function closePad() { document.getElementById('scratch').style.display = 'none'; }
function clearPad() { ctx.clearRect(0, 0, cv.width, cv.height); }
const pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
cv.addEventListener('pointerdown', e => { drawing = true; cv.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pos(e)); });
cv.addEventListener('pointermove', e => { if (!drawing) return; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#334155'; ctx.lineTo(...pos(e)); ctx.stroke(); });
cv.addEventListener('pointerup', () => drawing = false);

// ---------- 아이템 보상 (아이템 목록과 그림은 items.js) ----------
function itemCard(it, n, extra = '') {
  return `<div class="blk t${it.tier} ${n === 0 ? 'none' : ''}" ${extra}><img src="${itemIcon(it.id)}">${n === 0 ? '???' : it.name}` +
    (it.job && n !== 0 ? `<small>${it.job}</small>` : '') + (n === null ? '' : `<b>${n}개</b>`) + '</div>';
}
function renderBag() {
  const own = ITEMS.filter(it => S.blocks[it.id]).length;
  document.getElementById('bagCount').textContent = `모은 종류 ${own} / ${ITEMS.length}`;
  document.getElementById('bag').innerHTML = CAT_INFO.map(([cat, title]) =>
    `<div class="bagTitle">${title}</div>` + ITEMS.filter(it => it.cat === cat).map(it => itemCard(it, S.blocks[it.id] || 0)).join('')).join('');
}

// ---------- 배경: 네모 블록 세상 (코드로 그림) ----------
function drawBg() {
  const c = document.getElementById('bg'), W = c.width = innerWidth, H = c.height = innerHeight, g = c.getContext('2d');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const B = 32, px = 4, pick2 = a => a[Math.floor(rnd() * a.length)];
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#6f9ff8'); sky.addColorStop(1, '#b9d6ff');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff6a8'; g.fillRect(Math.floor(W * .82), Math.floor(H * .1), 64, 64);   // 네모 해
  g.fillStyle = '#ffffffe6';
  for (let i = 0; i < 7; i++) {                                                               // 네모 구름
    const x = Math.floor(rnd() * W / px) * px, y = Math.floor((rnd() * H * .3 + 70) / px) * px, w = (3 + Math.floor(rnd() * 4)) * B;
    g.fillRect(x, y, w, 24); g.fillRect(x + B, y - 16, w - 2 * B, 16);
  }
  const block = (x, y, cols) => { for (let i = 0; i < B / px; i++) for (let j = 0; j < B / px; j++) { g.fillStyle = pick2(cols); g.fillRect(x + i * px, y + j * px, px, px); } };
  const GRASS = ['#5fa83a', '#6bb845', '#559a33', '#71c04a'], DIRT = ['#8b5a2b', '#7a4e25', '#946336', '#6e4420'],
    STONE = ['#8a8a8a', '#7d7d7d', '#959595', '#727272'], WOOD = ['#6b4f2a', '#5a4122', '#7a5a32'], LEAF = ['#2f7d1f', '#3a8f28', '#276b19', '#449c30'];
  const cols = Math.ceil(W / B) + 1, rows = Math.ceil(H / B) + 1, base = Math.floor(H * .74 / B), hs = [];
  let h = base;
  for (let x = 0; x < cols; x++) { if (rnd() < .35) h += rnd() < .5 ? -1 : 1; h = Math.max(base - 3, Math.min(base + 2, h)); hs.push(h); }
  hs.forEach((top, x) => {
    for (let row = top; row < rows; row++) {
      const X = x * B, Y = row * B;
      if (row === top) {                                   // 잔디 블록
        block(X, Y, DIRT);
        for (let i = 0; i < B / px; i++) { const d = 2 + (rnd() < .4 ? 1 : 0); for (let j = 0; j < d; j++) { g.fillStyle = pick2(GRASS); g.fillRect(X + i * px, Y + j * px, px, px); } }
      } else if (row < top + 3) block(X, Y, DIRT);
      else {
        const r2 = rnd();
        block(X, Y, r2 < .05 ? [...STONE, '#2b2b2b', '#2b2b2b'] : r2 < .07 ? [...STONE, '#5ee0e6', '#5ee0e6'] : STONE);
      }
    }
  });
  for (let k = 0, last = -9; k < cols; k++) {             // 나무
    if (k - last < 6 || rnd() > .12) continue; last = k;
    const top = hs[k];
    for (let t = 1; t <= 4; t++) block(k * B, (top - t) * B, WOOD);
    for (let dy = 4; dy <= 6; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dy === 6 && Math.abs(dx) === 2) continue;
      if (dy === 4 && dx === 0) continue;
      block((k + dx) * B, (top - dy - 1) * B, LEAF);
    }
  }
}
let bgTimer; addEventListener('resize', () => { clearTimeout(bgTimer); bgTimer = setTimeout(drawBg, 150); });
drawBg();

// ---------- 키패드 / 키보드 ----------
document.getElementById('pad').innerHTML =
  ['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', 'back'].map(k =>
    `<button onclick="key('${k}')">${k === '-' ? '−' : k === 'back' ? '⌫' : k}</button>`).join('') +
  `<button class="go" onclick="key('ok')">확인 ✔</button>`;
document.addEventListener('keydown', e => {
  if (!run || document.getElementById('result').classList.contains('on') || document.getElementById('shop').classList.contains('on')) return;
  if (/^[0-9]$/.test(e.key)) key(e.key);
  else if (e.key === '-') key('-');
  else if (e.key === 'Backspace') key('back');
  else if (e.key === 'Enter') key('ok');
});

renderMute(); renderAll();
