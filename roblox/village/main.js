// 블록 마을: 걸어 다니다가 문 앞에서 들어간다. 놀이를 마치고 첫 화면으로 돌아오면 hub.js가 다시 이리로 보내 준다
import { joystick } from '../pad.js?v=01c45fa2';
import { build, Walker, DT } from './town.js?v=01c45fa2';
import { View } from './view.js?v=01c45fa2';
import { CHARS } from '../view.js?v=01c45fa2';
import { sfx, unlock, setMuted, muted } from '../sound.js?v=01c45fa2';
import { savedLook } from '../look.js?v=01c45fa2';
import { initDress } from '../dress.js?v=01c45fa2';

const $ = (id) => document.getElementById(id), C = $('c'), IDS = Object.keys(CHARS), AT = 'village.at', town = build(GAME_ROOMS), walker = new Walker(town, sessionStorage.getItem(AT)), me = walker.me;
sessionStorage.removeItem(AT); addEventListener('pageshow', () => sessionStorage.removeItem(AT)); // 브라우저의 뒤로 가기로 돌아온 때도 지운다
let myChar = CHARS[localStorage.getItem('ppung.char')] ? localStorage.getItem('ppung.char') : 'bear', view, near = null, leaving = false;

// ---------- 메뉴 ----------
for (const id of IDS) { const b = document.createElement('button'); b.innerHTML = `${CHARS[id].emoji}<small>${CHARS[id].name}</small>`; b.onclick = () => { myChar = id; localStorage.setItem('ppung.char', id); picks(); }; $('chars').append(b); }
function picks() { [...$('chars').children].forEach((b, i) => b.setAttribute('aria-pressed', IDS[i] === myChar)); $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; view.setMan(myChar, savedLook()); }
function menu(open) { $('menu').hidden = !open; $('hud').hidden = open; held.clear(); stick.reset(); drag = -1; if (open && document.pointerLockElement) document.exitPointerLock(); }
$('mute').onclick = () => { setMuted(!muted); picks(); }; $('quit').onclick = () => menu(true); $('start').onclick = () => menu(false);

// ---------- 문 ----------
function enter() { if (!near || leaving || $('hud').hidden) return; leaving = true; sfx.go(); sessionStorage.setItem(AT, near.id); location.href = '../../' + near.href; }
addEventListener('pageshow', () => (leaving = false));
function sign() {
  const d = walker.near; if (d === near) return; near = d; $('sign').hidden = $('enter').hidden = !d; if (!d) return; sfx.tick();
  $('signName').textContent = `${d.emoji} ${d.name}`; $('signDesc').textContent = d.desc + (d.gem ? ` · 💎 ${d.gem}` : '');
}

// ---------- 조작 ----------
const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }, held = new Set(), stick = joystick($('hud')); let drag = -1, x0 = 0, y0 = 0;
const look = (x, y, k) => { me.a += x * k; me.p = Math.max(-1.1, Math.min(0.5, me.p - y * k)); }, jump = () => { if (walker.jump()) sfx.bounce(); };
addEventListener('pointerdown', unlock, true); addEventListener('keydown', (e) => {
  unlock(); if ($('hud').hidden) return; if (KEYS[e.code]) { e.preventDefault(); held.add(e.code); } if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) jump(); } if (!e.repeat && (e.code === 'KeyE' || e.code === 'Enter')) { e.preventDefault(); enter(); }
});
addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear());
C.onpointerdown = (e) => { if ($('hud').hidden) return; if (e.pointerType === 'mouse' && document.pointerLockElement !== C) C.requestPointerLock?.()?.catch?.(() => {}); if (drag < 0) { drag = e.pointerId; x0 = e.clientX; y0 = e.clientY; try { C.setPointerCapture(drag); } catch { /* 마우스가 이미 잡힌 때 */ } } };
C.onpointermove = (e) => { if ($('hud').hidden) return; if (document.pointerLockElement === C) return look(e.movementX, e.movementY, 0.0024); if (e.pointerId === drag) { look(e.clientX - x0, e.clientY - y0, 0.0055); x0 = e.clientX; y0 = e.clientY; } };
C.onpointerup = C.onpointercancel = (e) => { if (e.pointerId === drag) drag = -1; };
$('jumpBtn').onpointerdown = (e) => { e.preventDefault(); jump(); }; $('enter').onclick = $('sign').onclick = enter;
function steer() { const on = (k) => [...held].some((c) => KEYS[c] === k), f = on('f') - on('b') - stick.dy, r = on('r') - on('l') + stick.dx; me.ctl = { x: f * Math.cos(me.a) - r * Math.sin(me.a), z: f * Math.sin(me.a) + r * Math.cos(me.a) }; }

let prev = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - prev) / 1000); prev = now; acc += dt; steer();
  while (acc >= DT) { acc -= DT; walker.step(); } sign(); if (walker.t > 14) $('keys').style.opacity = 0; view.draw(walker, dt);
}
await document.fonts.load('56px Jua', '게임방' + [...town.doors, ...town.signs].map((d) => d.name).join('')).catch(() => {});
view = new View(C, town); initDress(() => myChar, picks); picks(); $('count').textContent = `🎮 놀이 ${town.doors.filter((d) => d.k === 'game').length}개`; menu(false); requestAnimationFrame(frame);
