// 한 화면(마을이나 집 안)에 같이 있는 친구들의 몸, 이름표, 말풍선
import * as THREE from 'three';
import { character } from '../view.js?v=077846d4';
import { label } from '../sea/view.js?v=077846d4';
import { wash, stride } from '../hide/view.js?v=077846d4';
import { bubble } from './pen.js?v=077846d4';
import { GREETS, saying } from './pals.js?v=077846d4';

const SIZE = 0.72, FEET = 0.47, HEAD = 2.55;
export class Crowd {
  constructor(scene) { this.scene = scene; this.have = new Map(); this.mine = { g: new THREE.Group() }; scene.add(this.mine.g); }
  drop(q) { this.scene.remove(q.g); wash(q.g); }
  // 인사: 말풍선을 띄우고, 손 흔들기면 팔을 든다
  talk(q, say, body, t, now) {
    const on = saying(say, now); if (on && q.at !== say.at) { if (q.b) { q.g.remove(q.b); wash(q.b); } q.at = say.at; q.b = bubble(say.s || GREETS[say.e]); q.b.renderOrder = 5; q.g.add(q.b); }
    if (q.b) { q.b.visible = !!on; q.b.position.y = q.up + (on ? Math.min(1, (now - say.at) / 150) * 0.2 : 0); } body.userData.arms.forEach((a, i) => { a.rotation.z = on && i && (say.e === 0 || say.e === 7) ? 1.75 + Math.sin(t * 14) * 0.45 : -0.15; });
  }
  // list: pals.js의 친구들, me: 나 { x, y, z }, body: 내 몸, say: 내가 한 말
  draw(list, me, body, say, t, now) {
    for (const [id, q] of this.have) if (!list.some((p) => p.id === id)) { this.drop(q); this.have.delete(id); }
    for (const p of list) {
      const key = p.char + p.look; let q = this.have.get(p.id); if (q && q.key !== key) { this.drop(q); q = null; }
      if (!q) { q = { key, g: new THREE.Group(), body: character(p.char, p.look), up: HEAD + 0.8 }; q.man = new THREE.Group(); q.man.add(q.body); q.man.position.y = FEET; q.man.scale.setScalar(SIZE); const n = label(p.name, '#1f7a50', 90 + p.name.length * 56); n.scale.multiplyScalar(0.3); n.position.y = HEAD + 0.4; // 토끼 귀에 가리지 않게
      q.g.add(q.man, n); this.scene.add(q.g); this.have.set(p.id, q); }
      q.g.position.set(p.x, p.y, p.z); q.man.rotation.y = -p.a; stride(q.body, t, p.v > 0.5, p.air); this.talk(q, p.say, q.body, t, now);
    }
    this.mine.up = HEAD; this.mine.g.position.set(me.x, me.y, me.z); this.talk(this.mine, say, body, t, now);
  }
}
