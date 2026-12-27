// 내가 숨기: 술래 친구들(AI)이 세는 동안 숨고, 시간이 끝날 때까지 안 잡히면 이긴다. 맵, 걷기, 코인, 아이템은 hide.js를 그대로 쓴다.
// 술래는 game.hiders에 들어 있다 (그래서 레이더, 나침반, X-ray가 술래를 가리킨다)
import { Hide, cellAt, cellOf, pathTo, hit, aiOf, AI_TOP, DT } from './hide.js?v=6e85b92e';
import { SNEAK } from './economy.js?v=6e85b92e';

export const HEAD = 12, STAY = 10; // HEAD: 술래가 세는 시간(초), STAY: 이만큼 버틸 때마다 상금의 절반
// 술래 AI 1~30단계: 수, 찾을 때와 쫓을 때 빠르기(m/초), 보이는 거리(m), 알아채는 시간, 놓친 뒤에도 쫓는 시간(초), 내 가까이를 뒤질 확률
export const seekerOf = (n) => { const k = (n - 1) / (AI_TOP - 1); return { n, men: 1 + Math.floor(k * 3), walk: 2.2 + 1.5 * k, run: 3.5 + 3.2 * k, see: 8 + 7 * k, react: 1.2 - 0.8 * k, mem: 2 + 2 * k, sense: 0.12 * k, bonus: aiOf(n).bonus, time: 60 + n }; };

export class Sneak extends Hide {
  constructor(i, P, rand = Math.random, trick = 0, ai = 1, lv = {}) {
    super(i, { ...P, friend: 0 }, rand, trick, ai, lv); const A = (this.ai = seekerOf(ai)); this.mode = 'sneak'; this.count = HEAD; this.left = this.full = A.time; this.still = 0;
    this.hiders = Array.from({ length: A.men }, (_, k) => { const p = cellAt(this.map, this.start(k * 2)); return { ...p, a: Math.atan2(-p.z, -p.x), found: 0, laugh: 0, v: 0, path: [], wait: k * 0.5, alert: 0, chase: 0, jump: 0, last: null }; });
    this.sum = { stay: 0, ai: 0, coin: 0, clear: 0 };
  }
  on() { return !this.over; } // 세는 동안에도 뛰고 아이템을 쓸 수 있다
  grab() { return null; }
  get bush() { return this.me.y < 1 && this.map.props.some((p) => p.k === 'soft' && Math.abs(p.x - this.me.x) < 1.1 && Math.abs(p.z - this.me.z) < 1.1); }
  get safe() { return this.still > 0.5 && this.bush; } // 덤불 속에 가만히 있으면 아주 가까이 와야 들킨다
  get chased() { return this.hiders.some((h) => h.chase > 0); }
  // 힌트: 술래와 먼, 숨기 좋은 덤불을 알려 준다
  useHint() {
    if (!this.on() || this.hint) return false; const far = (s) => Math.min(...this.hiders.map((h) => Math.hypot(h.x - s.x, h.z - s.z))), h = this.map.spots.filter((s) => s.soft && this.away(s) < 25).sort((a, b) => far(b) - this.away(b) * 0.5 - far(a) + this.away(a) * 0.5)[0]; if (!h) return false;
    this.hint = { h, r: 1.5, dx: 0, dz: 0, x: h.x, z: h.z, t: this.P.hlong * this.power('hint') }; return true;
  }
  useItem(id) {
    if (!(id in SNEAK)) return '술래일 때 쓰는 아이템이에요'; if (id !== 'warp' && id !== 'feather') return super.useItem(id); if (this.over) return '지금은 쓸 수 없어요'; const v = this.power(id);
    if (id === 'feather') { for (const h of this.hiders) h.laugh = v; this.events.push({ type: 'giggle', d: 0 }); return true; }
    const far = (p) => Math.min(...this.hiders.map((h) => Math.hypot(h.x - p.x, h.z - p.z))), best = Array.from({ length: 30 }, () => cellAt(this.map, this.map.cells[Math.floor(this.rand() * this.map.cells.length)])).sort((a, b) => far(b) - far(a))[0];
    Object.assign(this.me, best, { y: 0, vy: 0, air: false }); this.xray = Math.max(this.xray, v); for (const h of this.hiders) h.chase = h.alert = 0; return true;
  }
  step() {
    this.t += DT; if (this.over) return; this.tick(); this.still = this.me.v > 0.1 || this.me.air ? 0 : this.still + DT; this.pick();
    if (this.count) { this.count = Math.max(0, this.count - DT); if (!this.count) this.events.push({ type: 'go' }); return; }
    const before = Math.floor(this.play / STAY); this.play += DT; if (Math.floor(this.play / STAY) > before) this.earn();
    for (const h of this.hiders) { this.seek(h); if (this.over) return; }
    if ((this.left -= DT) <= 0) { this.left = 0; this.sum.clear = this.P.clear; this.over = 'win'; this.events.push({ type: 'clear', pay: this.P.clear }); }
  }
  earn() { const pay = Math.round(this.P.prize / 2), extra = Math.round((this.P.prize / 2) * this.ai.bonus); this.sum.stay += pay; this.sum.ai += extra; this.events.push({ type: 'stay', pay, extra }); }
  // 술래 h에게 내가 보이는지. 등 뒤는 못 보고, 벽 너머는 안 보이고, 변장하고 가만히 있으면 잘 속는다
  spies(h) {
    const me = this.me, d = this.away(h), still = this.still > 0.5, far = this.safe ? 1.6 : this.ai.see * (still && this.trick ? Math.max(0.3, 1 - this.trick / 35) : 1);
    if (d > far || (d > 2.5 && !h.chase && ((me.x - h.x) * Math.cos(h.a) + (me.z - h.z) * Math.sin(h.a)) / d < 0.35)) return false;
    return !this.map.solids.some((s) => hit(s, { x: h.x, y: 1.3, z: h.z }, { x: me.x, y: me.y + 1.1, z: me.z }) < 1);
  }
  seek(h) {
    const A = this.ai, m = this.map, me = this.me; h.v = 0; if (h.laugh > 0) { h.laugh = Math.max(0, h.laugh - DT); return; } if (this.fx.ice) return;
    const see = this.spies(h), flat = this.away(h);
    if (see) { h.alert += DT; if (h.chase || h.alert > A.react) { if (!h.chase) { h.path = []; this.events.push({ type: 'spot', d: flat }); } h.chase = A.mem; h.last = { x: me.x, z: me.z }; } } else { h.alert = Math.max(0, h.alert - DT); h.chase = Math.max(0, h.chase - DT); }
    if (h.chase) {
      if (see && flat < 1.4 && me.y < 2) return this.caught(h);
      if (see && flat < 2.5 && me.y < 2) { h.path = [{ x: me.x, z: me.z }]; } else if (!h.path.length || Math.floor(this.t * 4) !== Math.floor((this.t - DT) * 4)) { const to = this.stand(h.last); h.path = pathTo(m, this.stand(h), to); }
      h.jump = see && flat < 7 && (me.y >= 2 || !h.path.length) ? h.jump + DT : 0; if (h.jump > 2.5) return this.caught(h); // 더 가까이 갈 길이 없으면 뛰어올라 잡는다
      if (h.path.length) this.march(h, A.run); else h.a += DT * 3; return;
    }
    if (see) { h.a = Math.atan2(me.z - h.z, me.x - h.x); return; } // 어? 하고 멈춰서 쳐다본다
    if (h.path.length) { this.march(h, A.walk); if (!h.path.length) h.wait = 1.2; return; }
    if ((h.wait -= DT) > 0) { h.a += DT * 2.6; return; } // 두리번두리번
    let left = m.spots.filter((s) => !this.seen.has(s)); if (left.length < 5) { this.seen.clear(); left = m.spots; } const near = left.filter((s) => this.away(s) < 12), D = (s) => Math.hypot(s.x - h.x, s.z - h.z), from = this.rand() < A.sense && near.length ? near : left;
    const s = Array.from({ length: 4 }, () => from[Math.floor(this.rand() * from.length)]).sort((a, b) => D(a) - D(b))[0]; this.seen.add(s); h.path = pathTo(m, this.stand(h), cellOf(m, s.x, s.z)); h.wait = 0.3;
  }
  caught(h) { h.v = 0; this.over = 'lose'; this.events.push({ type: 'caught', x: this.me.x, z: this.me.z }); }
}
