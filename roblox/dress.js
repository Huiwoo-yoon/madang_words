// 꾸미기 화면. 첫 화면의 #dressUp 단추로 열고, 빙글 도는 캐릭터를 보며 고른다. 가진 옷만 나온다
// 돌려주는 shop(닫을 때 할 일)은 블록 마을의 옷 가게: 모든 옷을 입어 보고 💎로 산다
import * as THREE from 'three';
import { character } from './view.js?v=0431399d';
import { PARTS, savedLook, mine, keep } from './look.js?v=0431399d';

export function initDress(getChar, onDone) {
  const $ = (id) => document.getElementById(id), el = document.createElement('div'); el.id = 'dress'; el.hidden = true;
  el.innerHTML = '<section class="card"><h1></h1><p class="purse" role="status"></p><canvas aria-label="내 캐릭터"></canvas><div class="parts"></div><button class="buy" hidden></button><button class="go">다 했어요</button></section>'; document.body.append(el);
  let r, scene, cam, man, look, turn = 0, last = 0, shut = null, busy = false; // shut: 옷 가게일 때 닫고 할 일
  const canvas = el.querySelector('canvas');
  const buttons = PARTS.map((p, k) => {
    const h = document.createElement('h2'), row = document.createElement('div'); h.textContent = p.name; row.className = 'opts'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', p.name); el.querySelector('.parts').append(h, row);
    return p.items.map((o, i) => {
      const b = document.createElement('button'); b.setAttribute('aria-label', o.name); b.title = o.name; if (o.icon) b.textContent = o.icon; else b.style.background = '#' + o.color.toString(16).padStart(6, '0');
      b.onclick = () => { if (busy) return; look[k] = i; if (!want().length) localStorage.setItem('ppung.look', JSON.stringify(look)); purse(); wear(); }; row.append(b); return b;
    });
  });
  function wear() { scene.remove(man); man = character(getChar(), look); scene.add(man); buttons.forEach((row, k) => row.forEach((b, i) => { const got = mine(k, i), price = PARTS[k].items[i].price; b.setAttribute('aria-pressed', look[k] === i); b.hidden = !shut && !got; if (shut && !got) b.dataset.price = price; else delete b.dataset.price; b.setAttribute('aria-label', PARTS[k].items[i].name + (shut && !got ? ` 💎 ${price}` : '')); })); buttons.forEach((row) => { const no = row.every((b, i) => !i || b.hidden), box = row[0].parentElement; box.hidden = box.previousElementSibling.hidden = no; }); const n = want(); buy.hidden = !n.length; buy.disabled = busy; buy.textContent = `입어 본 옷 사기 · 💎 ${cost(n)}`; }
  // 입어 봤지만 아직 안 산 것
  const buy = el.querySelector('.buy'), want = () => look.map((i, k) => [k, i]).filter(([k, i]) => !mine(k, i)), cost = (n) => n.reduce((s, [k, i]) => s + PARTS[k].items[i].price, 0), purse = (s) => { el.querySelector('.purse').textContent = shut ? s || `💎 ${window.HOST.gems().toLocaleString('ko-KR')} · 눌러서 입어 봐요!` : ''; };
  buy.onclick = async () => {
    const n = want(); if (busy || !n.length) return; busy = true; purse('잠깐만요…'); wear(); let ok = null;
    try { ok = await window.HOST.pay(cost(n)); } catch (e) { console.warn('옷을 사지 못함', e); }
    if (ok) { keep(n.map((q) => q.join(':'))); localStorage.setItem('ppung.look', JSON.stringify(look)); window.HOST.sync(); } busy = false; purse(ok ? '🎉 샀어요! 이제 언제든 입을 수 있어요.' : ok === false ? '💎가 모자라요. 놀이에서 더 모아 와요!' : '사지 못했어요. 잠시 뒤에 다시 해 봐요.'); wear();
  };
  function frame(now) {
    if (el.hidden) return; requestAnimationFrame(frame);
    turn += Math.min(0.1, (now - last) / 1000 || 0); last = now; man.rotation.y = -Math.PI / 2 + Math.sin(turn * 0.9) * 1.1; // 앞모습을 중심으로 좌우로
    const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    r.render(scene, cam);
  }
  function open(then) {
    shut = then; el.querySelector('h1').textContent = shut ? '👗 옷 가게' : '꾸미기';
    if (!r) {
      r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
      scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xffffff, 0xb9d3e6, 2.4)); const sun = new THREE.DirectionalLight(0xfff2d6, 2); sun.position.set(3, 6, 6); scene.add(sun);
      cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50); cam.position.set(0, 2.2, 7.4); cam.lookAt(0, 1.5, 0);
    }
    look = savedLook(); turn = 0; $('menu').hidden = true; el.hidden = false; purse(); wear(); requestAnimationFrame(frame);
  }
  $('dressUp').onclick = () => open(null);
  el.querySelector('.go').onclick = () => { if (busy) return; el.hidden = true; if (shut) shut(); else $('menu').hidden = false; onDone(); };
  return open;
}
