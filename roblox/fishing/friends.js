// 낚시터에서 같은 장소에 있는 사람들. 저마다 자기 모습만 보내고, 게임 계산은 서로 섞지 않는다. 별명 같은 개인 정보는 보내지 않는다
import { FISH, PLACES, rodLevel } from './fishing.js?v=0431399d';
import { cleanLook } from '../look.js?v=0431399d';

export const MOST = 11, GONE = 7000; // 보이는 친구 수, 소식이 끊기면 사라지는 시간(ms)
const ST = ['wait', 'bite', 'fight'], cut = (v) => Math.round(v * 100) / 100, num = (v, most) => (Number.isFinite(v) ? Math.max(-most, Math.min(most, v)) : 0);

export class Friends {
  constructor(id, chars) { this.id = id; this.chars = chars; this.all = new Map(); this.sent = -1e9; this.last = ''; }
  // 내 모습: 자리, 보는 쪽, 뱃머리, 빠르기, 점프, 낚시
  state(me, char, look, rod) { const f = me.fish; return { k: 's', id: this.id, c: char, l: look, r: rod, p: [me.x, me.y, me.z, me.a, me.h, me.v].map(cut), j: +me.air, f: f ? [ST.indexOf(f.st), cut(f.x), cut(f.z), f.kind ?? 0] : 0 }; }
  // 사람이 많을수록 드물게 보낸다. 혼자이거나 가만히 있으면 2초에 한 번만
  get gap() { const n = this.all.size + 1; return n === 1 ? 2000 : Math.max(150, 15 * n * n); }
  due(m, now) { const s = JSON.stringify(m); if (now - this.sent < (s === this.last ? 2000 : this.gap)) return false; this.sent = now; this.last = s; return true; }
  // 받은 소식. 이상한 값은 고치거나 버린다. 새 친구면 'new', 나갔으면 'bye'
  take(m, now) {
    if (!m || typeof m.id !== 'string' || !m.id || m.id.length > 40 || m.id === this.id) return;
    if (m.k === 'bye') return this.all.delete(m.id) ? 'bye' : undefined;
    if (m.k !== 's' || !Array.isArray(m.p) || !this.chars.includes(m.c)) return;
    let q = this.all.get(m.id); const fresh = !q; if (fresh) { if (this.all.size >= MOST) return; this.all.set(m.id, (q = { id: m.id })); }
    const [x, y, z, a, h, v] = m.p; Object.assign(q, { char: m.c, look: cleanLook(m.l), rod: rodLevel(num(m.r, 99)), to: { x: num(x, 120), y: num(y, 20), z: num(z, 120), a: num(a, 1e6), h: num(h, 1e6) }, v: num(v, 20), air: !!m.j, seen: now });
    const f = m.f; q.fish = Array.isArray(f) && ST[f[0]] ? { st: ST[f[0]], x: num(f[1], 140), z: num(f[2], 140), kind: FISH[f[3]] ? f[3] : 0 } : null;
    if (fresh) { Object.assign(q, q.to); this.sent = -1e9; return 'new'; } // 새로 온 친구에게 바로 내 모습을 보낸다
  }
  // 받은 자리로 부드럽게 옮기고, 소식이 끊긴 친구는 지운다
  step(dt, now) {
    for (const q of this.all.values()) {
      if (now - q.seen > GONE) { this.all.delete(q.id); continue; }
      const k = Math.min(1, dt * 9), T = q.to; if (Math.hypot(T.x - q.x, T.z - q.z) > 12) Object.assign(q, T); // 물에 빠졌다 돌아올 때처럼 멀면 바로
      for (const n of ['x', 'y', 'z']) q[n] += (T[n] - q[n]) * k; for (const n of ['a', 'h']) q[n] += Math.atan2(Math.sin(T[n] - q[n]), Math.cos(T[n] - q[n])) * k;
    }
  }
}
// 모두 같은 자리에서 시작하면 겹치니 조금 비켜 선다
export function startAt(place) { const P = PLACES.find((p) => p.id === place), r = P.speed ? 9 : 2; for (let i = 0; i < 50; i++) { const x = P.start[0] + (Math.random() - 0.5) * 2 * r, z = P.start[1] + (Math.random() - 0.5) * 2 * r; if (P.land(x, z, P.speed ? 4 : 0.6)) return { x, z }; } return { x: P.start[0], z: P.start[1] }; }
