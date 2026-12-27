// 마을에서 만나는 우리 마당 모임 친구들 (화면 없이 계산만). 저마다 자기 모습만 보낸다.
// 이름은 보내지 않는다: 모임 번호와 아이디로 만든 표(tag)만 보내고, 받는 쪽이 자기가 가진 모임 명단에서 이름을 찾는다. 명단에 없는 사람은 보이지 않는다
import { Friends } from '../fishing/friends.js?v=2ed70b07';
import { cleanLook } from '../look.js?v=2ed70b07';

export const GREETS = ['👋 안녕!', '💗', '😆 하하하', '같이 놀자!', '우리 집에 놀러 와!', '따라와!', '고마워!', '잘 가!'], SAY = 3500, REST = 1000; // 정해진 인사만 보낼 수 있다. SAY: 말풍선이 떠 있는 시간, REST: 다음 인사까지(ms)
const cut = (v) => Math.round(v * 100) / 100, num = (v, most) => (Number.isFinite(v) ? Math.max(-most, Math.min(most, v)) : 0);
export async function tagOf(...parts) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(['blockmadang', ...parts].join('/'))); return Array.from(new Uint8Array(h).slice(0, 10), (b) => b.toString(16).padStart(2, '0')).join(''); }

export class Pals extends Friends {
  constructor(id, chars, names) { super(id, chars); this.names = names; } // names: Map(표 → 이름)
  // 내 모습. face: 보는 쪽, where: 마을이면 '', 집 안이면 그 집 주인의 표
  state(me, face, char, look, where) { return { k: 's', id: this.id, c: char, l: look, w: where, p: [me.x, me.y, me.z, face, me.v].map(cut), j: +me.air }; }
  hello(e) { return { k: 'e', id: this.id, e }; }
  // 받은 소식. 돌려주는 값: 새로 온 친구 'new', 인사 'say', 나감 'bye'
  take(m, now) {
    if (!m || m.id === this.id || !this.names.has(m.id)) return;
    if (m.k === 'bye') return this.all.delete(m.id) ? 'bye' : undefined;
    let q = this.all.get(m.id);
    if (m.k === 'e') { if (!q || !Number.isInteger(m.e) || !GREETS[m.e] || now - (q.say?.at ?? -1e9) < REST) return; q.say = { e: m.e, at: now }; return 'say'; }
    if (m.k !== 's' || !Array.isArray(m.p) || !this.chars.includes(m.c) || (m.w !== '' && !this.names.has(m.w) && m.w !== this.id)) return;
    const fresh = !q; if (fresh) this.all.set(m.id, (q = { id: m.id, name: this.names.get(m.id) }));
    const [x, y, z, a, v] = m.p, moved = q.where !== m.w; Object.assign(q, { char: m.c, look: cleanLook(m.l), where: m.w, to: { x: num(x, 500), y: num(y, 20), z: num(z, 500), a: num(a, 1e6), h: 0 }, v: num(v, 20), air: !!m.j, seen: now });
    if (fresh || moved) Object.assign(q, q.to); if (fresh) { this.sent = -1e9; return 'new'; } // 새로 온 친구에게 바로 내 모습을 보낸다
  }
  at(where) { return [...this.all.values()].filter((q) => q.where === where); }
}
