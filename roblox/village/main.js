// 블록 마을: 걸어 다니다가 문 앞에서 들어간다. 놀이를 마치고 첫 화면으로 돌아오면 hub.js가 다시 이리로 보내 준다
import { joystick } from '../pad.js?v=f726860a';
import { build, Walker, DT } from './town.js?v=f726860a';
import { HomeView } from './homeview.js?v=f726860a';
import { buildHome } from './home.js?v=f726860a';
import { View } from './view.js?v=f726860a';
import { CHARS } from '../view.js?v=f726860a';
import { sfx, unlock, setMuted, muted } from '../sound.js?v=f726860a';
import { savedLook } from '../look.js?v=f726860a';
import { initDress } from '../dress.js?v=f726860a';

const $ = (id) => document.getElementById(id), C = $('c'), IDS = Object.keys(CHARS), AT = 'village.at', town = build(GAME_ROOMS), from = sessionStorage.getItem(AT), out = new Walker(town, from === 'inside' ? 'home' : from); let walker = out, me = walker.me, house = null, indoor = null; // house: 내 집 (home.js), indoor: 그 화면

sessionStorage.removeItem(AT); addEventListener('pageshow', () => sessionStorage.removeItem(AT)); // 브라우저의 뒤로 가기로 돌아온 때도 지운다
let myChar = CHARS[localStorage.getItem('ppung.char')] ? localStorage.getItem('ppung.char') : 'bear', view, near = null, leaving = false;

// ---------- 메뉴 ----------
for (const id of IDS) { const b = document.createElement('button'); b.innerHTML = `${CHARS[id].emoji}<small>${CHARS[id].name}</small>`; b.onclick = () => { myChar = id; localStorage.setItem('ppung.char', id); picks(); }; $('chars').append(b); }
function picks() { [...$('chars').children].forEach((b, i) => b.setAttribute('aria-pressed', IDS[i] === myChar)); $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; view.setMan(myChar, savedLook()); indoor?.setMan(myChar, savedLook()); }
function menu(open) { $('menu').hidden = !open; $('hud').hidden = open; held.clear(); stick.reset(); drag = -1; if (open && document.pointerLockElement) document.exitPointerLock(); }
$('mute').onclick = () => { setMuted(!muted); picks(); }; $('quit').onclick = () => menu(true); $('start').onclick = () => menu(false);

// ---------- 문 ----------
function leave(at, href) { leaving = true; sfx.go(); sessionStorage.setItem(AT, at); location.href = '../../' + href; }
function enter() { if (!near || leaving || $('hud').hidden) return; if (near.id === 'home') goHome(); else if (near.id === 'out') goOut(); else leave(near.id, near.href); }
$('deco').onclick = () => { if (!leaving) leave('inside', 'friends/index.html#room'); };
addEventListener('pageshow', () => (leaving = false));
function sign() {
  const d = walker.near; if (d === near) return; near = d; $('sign').hidden = $('enter').hidden = !d; if (!d) return; sfx.tick();
  $('signName').textContent = `${d.emoji} ${d.name}`; $('signDesc').textContent = (d.k === 'pen' ? view.pen.say : d.desc) + (d.gem ? ` · 💎 ${d.gem}` : ''); $('signGo').textContent = d.id === 'out' ? 'E 나가기' : 'E 들어가기'; $('enter').lastElementChild.textContent = d.id === 'out' ? '나가기' : '들어가기';
}

// ---------- 내 집 ----------
// 우리 마당에 있는 내 미니룸을 읽기만 한다. 꾸미는 것은 우리 마당의 미니룸에서 한다
async function myRoom() {
  await Iso.prepare(ITEMS); const me = await API.restore(), groups = await FAPI.myGroups(); if (!groups.length) return { name: me.nickname, room: null };
  const g = groups.find((q) => q.id === localStorage.getItem('fr.group')) || groups[0], mine = (await FAPI.members(g.id)).find((m) => m.user_id === me.id); return { name: mine?.nickname || me.nickname, room: mine?.room || {} };
}
let loading = null; const readRoom = () => (loading ||= myRoom().catch((e) => { console.warn('미니룸을 읽지 못함', e); loading = null; return null; }));
let sayT = 0; function say(text) { $('say').textContent = text; $('say').hidden = false; clearTimeout(sayT); sayT = setTimeout(() => ($('say').hidden = true), 5000); }
function swap(w) { walker = w; me = w.me; near = null; $('sign').hidden = $('enter').hidden = true; $('deco').hidden = $('count').hidden = false; held.clear(); stick.reset(); drag = -1; if (w === out) $('deco').hidden = true; else $('count').hidden = true; $('where').textContent = w === out ? '🏘️ 블록 마을' : `🏠 ${house.name}의 집`; }
async function goHome() {
  if (leaving) return; leaving = true; $('signDesc').textContent = '문을 여는 중이에요…'; const got = await readRoom(); leaving = false; if (!got) return say('방을 불러오지 못했어요. 잠시 뒤에 다시 해 봐요.');
  if (!house) { house = buildHome(fixRoom(Object.assign({ wall: 'plain', floor: 'wood', owned: {}, placed: [] }, got.room)), ITEMS, Iso); house.name = got.name; indoor = new HomeView(view.r, house); indoor.setMan(myChar, savedLook()); }
  sfx.go(); swap(new Walker(house)); if (!got.room) say('우리 마당에 들어가면 가구를 놓을 수 있어요. 🎨 꾸미기를 눌러 봐요!'); else if (!house.count) say('아직 빈 방이에요. 🎨 꾸미기에서 가구를 놓아 봐요!');
}
function goOut() { sfx.go(); out.start('home'); swap(out); }

// ---------- 조작 ----------
const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }, held = new Set(), stick = joystick($('hud')); let drag = -1, x0 = 0, y0 = 0;
const look = (x, y, k) => { const [a0, a1, p0, p1] = walker.town.look || [-Infinity, Infinity, -1.1, 0.5]; me.a = Math.max(a0, Math.min(a1, me.a + x * k)); me.p = Math.max(p0, Math.min(p1, me.p - y * k)); }, jump = () => { if (walker.jump()) sfx.bounce(); };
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
  while (acc >= DT) { acc -= DT; walker.step(); } sign(); if (walker.t > 14) $('keys').style.opacity = 0; (walker === out ? view : indoor).draw(walker, dt);
}
await document.fonts.load('56px Jua', '게임방' + [...town.doors, ...town.signs].map((d) => d.name).join('')).catch(() => {});
view = new View(C, town); initDress(() => myChar, picks); picks(); $('count').textContent = `🎮 놀이 ${town.doors.filter((d) => d.k === 'game').length}개`; menu(false); requestAnimationFrame(frame); if (from === 'inside') goHome(); else setTimeout(readRoom, 1500);
