// 낚시터 규칙. 화면과 무관해서 node로도 돌릴 수 있다 (test.mjs).
// 찌를 던지고 → 물면 당기고 → 거대한 생선이 튀어 오르면 시간 안에 때려서 잡는다
import { powers } from '../upgrades.js?v=9fe4571f';
import { MORE } from './more.js?v=9fe4571f';
export const DT = 1 / 60, CAST = 9, WALK = 6, JUMP = 8, FALL = 20; // 점프: 1.6 높이까지, 0.8초
// gifts: 나오는 무기 수, food: 나오는 어묵 수, price: 팔 때 받는 돈. 저장(ppung.fish)이 이 순서를 쓰니 새 생선은 맨 뒤에 넣는다
// 모양: nose 뾰족한 코 길이, fin 큰 등지느러미, glow 스스로 빛남
export const FISH = [
  { name: '어린 고등어', hp: 8, time: 6, gifts: 1, food: 1, price: 100, body: 0x4f7fb0, belly: 0xe6eef5 },
  { name: '성난 연어', hp: 12, time: 6.5, gifts: 1, food: 2, price: 200, body: 0xc94a3a, belly: 0x5f8a6a },
  { name: '얼룩 농어', hp: 15, time: 7, gifts: 2, food: 2, price: 400, body: 0x6b7a3c, belly: 0xe2d9a8 },
  { name: '벽돌 돌돔', hp: 20, time: 8, gifts: 2, food: 3, price: 1000, body: 0x9a5a44, belly: 0x5d3329 },
  { name: '황금 잉어', hp: 24, time: 8.5, gifts: 3, food: 3, price: 5000, body: 0xffc21a, belly: 0xfff2b0 },
  { name: '반짝 피라미', hp: 9, time: 6, gifts: 1, food: 1, price: 200, body: 0x7fb8c9, belly: 0xf2fbff },
  { name: '은빛 송어', hp: 14, time: 7, gifts: 1, food: 2, price: 500, body: 0xb9c4cc, belly: 0xffc9c2 },
  { name: '점박이 쏘가리', hp: 20, time: 8, gifts: 2, food: 3, price: 1500, body: 0xc79a3a, belly: 0x5a4420, fin: true },
  { name: '무지개 메기', hp: 26, time: 8.5, gifts: 3, food: 3, price: 8000, body: 0x9b5fe0, belly: 0x5fe0b8, glow: true },
  { name: '꽁꽁 빙어', hp: 10, time: 6, gifts: 1, food: 1, price: 300, body: 0xcfeeff, belly: 0xffffff },
  { name: '북극 대구', hp: 16, time: 7, gifts: 1, food: 2, price: 800, body: 0x7a8a6a, belly: 0xe8ead8 },
  { name: '얼음 연어', hp: 23, time: 8, gifts: 2, food: 3, price: 2500, body: 0x5aa9e6, belly: 0xffb3a1 },
  { name: '얼음 뿔고래', hp: 29, time: 9, gifts: 3, food: 3, price: 15000, body: 0x8fa3c4, belly: 0xf4f8ff, nose: 5 },
  { name: '은빛 날치', hp: 12, time: 6.5, gifts: 1, food: 1, price: 500, body: 0x3f6fd0, belly: 0xdfe9f5, fin: true },
  { name: '힘센 참치', hp: 20, time: 7.5, gifts: 1, food: 2, price: 1500, body: 0x23355c, belly: 0xc9d3dd },
  { name: '번개 청새치', hp: 26, time: 8.5, gifts: 2, food: 3, price: 5000, body: 0x1f56b8, belly: 0xe8eef8, nose: 4, fin: true },
  { name: '대왕 상어', hp: 32, time: 9.5, gifts: 3, food: 3, price: 30000, body: 0x6d7f8f, belly: 0xffffff, fin: true },
  { name: '찌릿 전기장어', hp: 15, time: 6.5, gifts: 1, food: 2, price: 1000, body: 0x2c3f3a, belly: 0xf5e04a, glow: true },
  { name: '폭풍 가오리', hp: 23, time: 7.5, gifts: 2, food: 3, price: 3000, body: 0x4a4f7a, belly: 0xb9b4e0 },
  { name: '먹구름 상어', hp: 30, time: 8.5, gifts: 2, food: 3, price: 10000, body: 0x2b3140, belly: 0x7f8aa0, fin: true },
  { name: '폭풍의 용', hp: 38, time: 10, gifts: 3, food: 3, price: 100000, body: 0x2fbf9a, belly: 0xffe14d, fin: true, glow: true, nose: 1 },
  ...MORE, // 21번부터 100종 (more.js)
];
// 낚싯대. 차례로 하나씩 올린다. bite: 무는 빠르기, hit: 때리는 힘, luck: 귀한 생선이 나올 운 (모두 배)
export const RODS = [
  { name: '나무 낚싯대', price: 0, bite: 1, hit: 1, luck: 1, color: 0x8a5a33 },
  { name: '대나무 낚싯대', price: 2000, bite: 1.1, hit: 1.2, luck: 1.1, color: 0x9ccc4a },
  { name: '강철 낚싯대', price: 10000, bite: 1.2, hit: 1.4, luck: 1.2, color: 0x9fb0bf },
  { name: '황금 낚싯대', price: 50000, bite: 1.35, hit: 1.7, luck: 1.35, color: 0xffc21a },
  { name: '다이아몬드 낚싯대', price: 300000, bite: 1.5, hit: 2, luck: 1.5, color: 0x5fe0ee },
  { name: '번개 낚싯대', price: 2000000, bite: 1.7, hit: 2.5, luck: 1.75, color: 0xffe14d, glow: true },
  { name: '레전드 낚싯대', price: 10000000, bite: 2, hit: 3, luck: 2.2, color: 0xff5fd2, glow: true },
];
export const rodLevel = (n) => Math.max(0, Math.min(RODS.length - 1, Math.floor(n) || 0));
// 땅: 풀밭(x < 0), 부두 길, 부두 끝의 넓은 자리. m만큼 가장자리에서 떨어진 곳만
export const SHORE = 16, SIDE = 26, PIER = { w: 2.2, x0: 18, x1: 27, z: 9 };
export const land = (x, z, m = 0) => (x > -SHORE + m && x < -m && Math.abs(z) < SIDE - m) || (x > -1 && x < PIER.x1 - m && Math.abs(z) < PIER.w - m) || (x > PIER.x0 + m && x < PIER.x1 - m && Math.abs(z) < PIER.z - m);

// 낚시하는 곳. land(x, z, m) 걸을 수 있는 땅, water(x, z) 찌를 던질 수 있는 물, kinds 나오는 생선(뒤로 갈수록 귀하다)
const near = (x, z, a, b) => Math.hypot(x - a, z - b);
export const HOLE = { x: -4, z: 0, r: 1.6 }, FLOE = 13, SEA = 90, ISLES = [[50, 20, 9], [-35, 45, 8], [-55, -30, 10], [20, -60, 9]], ROCK = { x: -21, r: 9 };
const open = (x, z, m = 0) => Math.hypot(x, z) < SEA - m && ISLES.every(([a, b, r]) => near(x, z, a, b) > r + m);
const river = (x, z, m = 0) => (x > -SHORE + m && x < -m && Math.abs(z) < SIDE - m) || (x > -1 && x < 9 - m && Math.abs(z) < 2 - m);
const pier = (x, z, m = 0) => (x > -14 + m && x < 10 && Math.abs(z) < 3 - m) || near(x, z, 10, 0) < 5 - m;
// 그곳의 생선 번호를 싼 것부터. at: 몇 번째 곳인지, old: 처음부터 있던 번호
// 물 위에 떠 있는 파쿠르 발판. (x, z)에서 a쪽으로 4칸마다 하나씩, turns만큼 돌며 0.9씩 높아진다. h는 땅에서 윗면까지, r은 반 너비
const climb = (x, z, a, turns) => turns.map((t, i) => { a += t; x += Math.cos(a) * 4; z += Math.sin(a) * 4; return { x, z, h: 0.9 * (i + 1), r: i === turns.length - 1 ? 1.9 : 1.2 }; });
const fishOf = (at, old) => [...old, ...Array.from({ length: 20 }, (_, i) => 21 + at * 20 + i)].sort((a, b) => FISH[a].price - FISH[b].price);
export const PLACES = [
  { id: 'lake', icon: '🏞️', name: '호수', desc: '잔잔해서 낚시를 배우기 좋아요', start: [25, 0], kinds: fishOf(0, [0, 1, 2, 3, 4]), land, water: (x, z) => x >= 1 && !land(x, z, -0.6), steps: climb(24, 8, Math.PI / 2, [0, -0.2, -0.2, -0.2, -0.2, -0.2, -0.2, -0.2, 0.3, 0.3]) },
  { id: 'river', icon: '🌲', name: '강', desc: '찌가 물살을 따라 떠내려가요', start: [7, 0], kinds: fishOf(1, [5, 6, 7, 8]), land: river, water: (x, z) => x >= 1 && x < 22 && !river(x, z, -0.6), flow: 1.2, steps: climb(8, 0, 0, [0, 0.6, 0.6, 0.6, -0.3, 0.4, -0.5, 0.3, -0.3, 0.3]) },
  { id: 'arctic', icon: '🧊', name: '북극', desc: '얼음이 미끄러워요. 얼음 구멍에 던지면 귀한 생선이 잘 나와요', start: [11, 0], kinds: fishOf(2, [9, 10, 11, 12]), land: (x, z, m = 0) => Math.hypot(x, z) < FLOE - m && near(x, z, HOLE.x, HOLE.z) > HOLE.r + m, water: (x, z) => Math.hypot(x, z) > FLOE + 0.6, grip: 2.2, steps: climb(0, 12, Math.PI / 2, [0, 0.25, 0.25, 0.25, -0.4, -0.4, 0.3, 0.3, 0.3, 0.3]) },
  { id: 'boat', icon: '🚤', name: '보트', desc: '갈매기가 모인 곳에서 더 잘 잡히고, 점프해서 고리를 지나면 귀한 생선이 와요', start: [0, 0], kinds: fishOf(3, [13, 14, 15, 16]), land: open, water: (x, z) => ISLES.every(([a, b, r]) => near(x, z, a, b) > r + 1), grip: 1.4, speed: 12, spots: 3, rings: 3 },
  { id: 'storm', icon: '⛈️', name: '폭풍', desc: '바람이 몸을 밀고, 번개가 치면 생선이 바로 물어요', start: [12, 0], kinds: fishOf(4, [17, 18, 19, 20]), land: pier, water: (x, z) => !pier(x, z, -0.6) && near(x, z, ROCK.x, 0) > ROCK.r, storm: true, steps: climb(10, 4, Math.PI / 2, [0, -0.25, -0.25, -0.25, -0.25, 0.4, 0.4, -0.3, -0.3, -0.3]) },
];
export const placeOf = (id) => PLACES.find((p) => p.id === id) || PLACES[0];

export class Lake {
  // ups: 업그레이드 단계, place: 낚시하는 곳, rod: 낚싯대 단계
  constructor(ups = {}, place = 'lake', rod = 0) {
    this.up = powers(ups); this.place = placeOf(place); this.gear = RODS[rodLevel(rod)]; this.t = 0; this.events = [];
    const [x, z] = this.place.start; this.me = { x, z, a: 0, p: -0.12, v: 0, y: 0, vy: 0, air: false, on: 0, vx: 0, vz: 0, h: 0, ctl: { x: 0, z: 0 }, fish: null };
    this.spots = Array.from({ length: this.place.spots || 0 }, (_, i) => (i ? this.spot() : { x: 24, z: 6 })); this.rings = Array.from({ length: this.place.rings || 0 }, (_, i) => (i ? this.spot() : { x: 16, z: -5 })); this.lucky = 0; this.steps = this.place.steps || []; this.safe = { x, z }; this.wind = 0; this.gust = 4; this.bolt = 6;
  }
  emit(type, d) { this.events.push({ type, ...d }); }
  spot() { for (;;) { const a = Math.random() * 6.28, r = 20 + Math.random() * 55, x = Math.cos(a) * r, z = Math.sin(a) * r; if (this.place.land(x, z, 8)) return { x, z }; } } // 갈매기가 모인 곳
  step(dt = DT) {
    this.t += dt; const p = this.me, c = p.ctl, W = this.place, len = Math.max(1, Math.hypot(c.x, c.z)), go = p.fish?.st === 'fight' ? 0 : W.speed || WALK, k = W.speed || (W.grip && !p.on) ? Math.min(1, W.grip * (p.air && !W.speed ? 3 : 1) * dt) : 1, ox = p.x, oz = p.z;
    p.vx += ((c.x / len) * go - p.vx) * k; p.vz += ((c.z / len) * go - p.vz) * k; // grip이 있으면(얼음, 보트) 미끄러진다
    if (W.storm) this.weather(dt);
    const m = W.speed ? 4 : 0.6, x = p.x + p.vx * dt, z = p.z + (p.vz + this.wind * (p.on ? 0.25 : 1)) * dt, fly = !W.speed && (p.air || p.on);
    const ok = fly ? (x, z) => W.land(x, z, -0.7) || W.water(x, z) || W.id === 'arctic' && Math.hypot(x, z) < FLOE : (x, z) => W.land(x, z, m) || (!W.land(p.x, p.z, m) && W.land(x, z)); // 걸을 때는 가장자리에서 멈추고, 뛰면 물 위로도 간다
    if (ok(x, p.z)) p.x = x; else p.vx = 0; if (ok(p.x, z)) p.z = z; else p.vz = 0; this.rise(dt); p.v = Math.hypot(p.x - ox, p.z - oz) / dt;
    if (W.speed && p.v > 0.5) { const d = Math.atan2(p.vz, p.vx) - p.h; p.h += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, 3 * dt); } // 뱃머리
    const f = p.fish; if (!f) return;
    f.t -= dt; f.shake = Math.max(0, (f.shake || 0) - dt * 5);
    if (W.flow && f.st !== 'fight' && f.z < f.z0 + 6 && W.water(f.x, f.z + W.flow * dt)) f.z += W.flow * dt;
    if (f.st !== 'fight' && Math.hypot(p.x - f.x, p.z - f.z) > 16) { p.fish = null; this.emit('reel'); return; }
    if (f.t > 0) return;
    if (f.st === 'wait') { f.st = 'bite'; f.t = 1.8; this.emit('bite'); }
    else if (f.st === 'bite') { f.st = 'wait'; f.t = 1 + Math.random() * 2; }
    else { p.fish = null; this.emit('escape'); }
  }
  // 스페이스: 점프. 싸우는 중이거나 이미 떠 있으면 못 뛴다
  jump() { const p = this.me; if (p.air || p.fish?.st === 'fight') return false; p.air = true; p.vy = JUMP; this.emit('jump'); return true; }
  // 위아래로 움직이기: 발판은 위에서 내려올 때만 밟힌다. 물에 빠지면 마지막으로 서 있던 땅으로 돌아온다
  rise(dt) {
    const p = this.me, W = this.place, over = (s) => Math.abs(p.x - s.x) < s.r + 0.3 && Math.abs(p.z - s.z) < s.r + 0.3;
    if (!p.air) { if (!p.on) this.safe = { x: p.x, z: p.z }; else if (!over(this.steps[p.on - 1])) { p.air = true; p.vy = 0; } }
    if (!p.air) return;
    const y = p.y; p.vy -= FALL * dt; p.y += p.vy * dt;
    const r = this.rings.find((s) => p.y > 0.7 && near(p.x, p.z, s.x, s.z) < 3.4); if (r) { this.lucky = Math.min(3, this.lucky + 1); this.emit('ring', { x: r.x, z: r.z, n: this.lucky }); Object.assign(r, this.spot()); }
    if (p.vy > 0) return;
    const i = this.steps.findIndex((s) => y >= s.h && p.y <= s.h && over(s));
    if (i >= 0) { const s = this.steps[i]; p.y = s.h; p.vy = 0; p.air = false; if (p.on !== i + 1) { p.on = i + 1; this.emit('step', { n: p.on }); } return; }
    if (p.y > 0) return;
    if (W.speed || W.land(p.x, p.z)) { p.y = p.vy = 0; p.air = false; p.on = 0; if (W.speed) this.emit('land'); return; }
    if (p.y < -1) { this.emit('splash', { x: p.x, z: p.z }); Object.assign(p, this.safe, { y: 0, vy: 0, vx: 0, vz: 0, air: false, on: 0, fish: null }); }
  }
  // 얼마나 높은 곳인지 0~1. 보트는 지나간 고리 수
  get high() { const p = this.me; return this.place.speed ? this.lucky / 3 : p.air ? 0 : p.on / this.steps.length; }
  // 폭풍: 가끔 1.2초 동안 바람이 옆으로 밀고, 번개가 치면 기다리던 생선이 바로 문다
  weather(dt) {
    if ((this.gust -= dt) < 0) { if (this.wind) { this.wind = 0; this.gust = 4 + Math.random() * 4; } else { this.wind = Math.random() < 0.5 ? -4 : 4; this.gust = 1.2; this.emit('gust'); } }
    if ((this.bolt -= dt) < 0) { this.bolt = 7 + Math.random() * 6; this.emit('bolt'); const f = this.me.fish; if (f?.st === 'wait') f.t = Math.min(f.t, 0.4); }
  }
  // 왼쪽 클릭 하나로 던지고, 당기고, 때린다. 한 일을 돌려준다
  rod() {
    const p = this.me, f = p.fish, W = this.place;
    if (!f) {
      let x = p.x + Math.cos(p.a) * CAST, z = p.z + Math.sin(p.a) * CAST; const hole = W.id === 'arctic' && near(x, z, HOLE.x, HOLE.z) < HOLE.r + 1.2, spot = this.spots.find((s) => near(x, z, s.x, s.z) < 7), good = hole || !!spot;
      if (hole) ({ x, z } = HOLE); else if (!W.water(x, z)) return 'far';
      p.fish = { st: 'wait', t: (1.6 + Math.random() * 2.6) / this.up.bite / this.gear.bite / (spot ? 2 : 1), x, z, z0: z, good, spot, high: this.high }; this.emit('cast', { x, z, good }); return 'cast';
    }
    if (f.st === 'wait') { p.fish = null; this.emit('reel'); return 'reel'; }
    if (f.st === 'bite') {
      const luck = this.gear.luck * (f.good ? 1.4 : 1) * (1 + (f.high || 0)), last = W.kinds.length - 1, odds = W.kinds.map((_, i) => Math.exp((-3.5 * i) / last) * luck ** ((3 * i) / last) * (f.high >= 1 && i < last / 2 ? 0 : 1)); this.lucky = 0; // 제일 높은 곳에서는 귀한 절반만 나온다
      let r = Math.random() * odds.reduce((a, b) => a + b), k = 0; while (r > odds[k] && k < odds.length - 1) r -= odds[k++];
      const kind = W.kinds[k], time = FISH[kind].time + this.up.calm; Object.assign(f, { st: 'fight', kind, hp: FISH[kind].hp, t: time, max: time, shake: 0 }); this.emit('leap', { x: f.x, z: f.z }); return 'leap';
    }
    f.hp -= this.up.fist * this.gear.hit; f.shake = 1; this.emit('punch'); if (f.hp > 1e-9) return 'punch';
    const F = FISH[f.kind]; p.fish = null; if (f.spot) Object.assign(f.spot, this.spot());
    this.emit('catch', { kind: f.kind, n: Math.floor(1 + this.up.twin + 1e-9 + Math.random() * 0.999), food: F.food, got: Array.from({ length: F.gifts }, () => 1 + Math.floor(Math.random() * 10)) }); return 'catch'; // got: sea.js ITEMS의 1~10번
  }
}
