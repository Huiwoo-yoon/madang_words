import { Hide, AI_TOP, aiOf, MAPS, THEMES, DT, COUNT } from './hide.js?v=add34db5';
import { Sneak, seekerOf, HEAD } from './sneak.js?v=add34db5';
import { View } from './view.js?v=add34db5';
import { Farm } from './farm.js?v=add34db5';
import { Wallet, BAG, about, SNEAK, power, trickOf, won } from './economy.js?v=add34db5';
import { initShop } from './shop.js?v=add34db5';
import { CHARS } from '../view.js?v=add34db5';
import { sfx, unlock, setMuted, muted } from '../sound.js?v=add34db5';
import { savedLook } from '../look.js?v=add34db5';
import { initDress } from '../dress.js?v=add34db5';
import { initBank } from '../bank.js?v=add34db5';

const $ = (id) => document.getElementById(id), IDS = Object.keys(CHARS), wallet = new Wallet(localStorage), C = $('c'), ICONS = ['🎠', '🌲', '🚜', '🏖️', '🌵', '⛄', '🍬', '🏰', '👻', '🚀'];
const clock = (s) => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;
let myChar = CHARS[localStorage.getItem('ppung.char')] ? localStorage.getItem('ppung.char') : 'bear', mapNo = Math.min(49, Math.max(0, Math.floor(+localStorage.getItem('ppung.hidemap')) || 0)), aiNo = Math.min(AI_TOP, Math.max(1, Math.floor(+localStorage.getItem('ppung.hideai')) || 1)), sneak = localStorage.getItem('ppung.hidemode') === 'sneak', view, game = new Hide(mapNo), playing = false, last = {};

// ---------- 메뉴 ----------
for (const id of IDS) { const b = document.createElement('button'); b.innerHTML = `${CHARS[id].emoji}<small>${CHARS[id].name}</small>`; b.onclick = () => { myChar = id; localStorage.setItem('ppung.char', id); picks(); }; $('chars').append(b); }
MAPS.forEach((m, i) => { const b = document.createElement('button'); b.innerHTML = `${ICONS[THEMES.indexOf(m.theme)]}<small>${i + 1}</small>`; b.onclick = () => { setMap(i); }; $('maps50').append(b); });
function setMap(i) { mapNo = i; localStorage.setItem('ppung.hidemap', i); game = new Hide(i); view.setGame(game); maps(); }
function maps() {
  const got = wallet.read().won, m = MAPS[mapNo]; [...$('maps50').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === mapNo); b.classList.toggle('done', !!got[i]); b.setAttribute('aria-label', `${i + 1}번 맵 ${MAPS[i].name}${got[i] ? ', 다 찾았어요' : ''}`); });
  $('mapInfo').innerHTML = `<b>${mapNo + 1}. ${m.name}</b><br>${sneak ? '술래를 피해 꼭꼭 숨어요' : `${m.hiders}명이 숨어요`}${!sneak && got[mapNo] ? ` · 최고 기록 ${clock(got[mapNo])}` : ''}`; $('cleared').textContent = `⭐ ${Object.keys(got).length}/50`;
}
// 숨는 사람 AI 단계 고르기 (1~30)
function setAi(n) {
  aiNo = Math.min(AI_TOP, Math.max(1, n)); localStorage.setItem('ppung.hideai', aiNo); const d = wallet.read(), best = sneak ? d.hid : d.ai; $('aiBar').value = aiNo; $('aiName').textContent = `🧠 AI ${aiNo}단계`; $('aiDown').disabled = aiNo < 2; $('aiUp').disabled = aiNo >= AI_TOP;
  $('modeSeek').setAttribute('aria-pressed', !sneak); $('modeHide').setAttribute('aria-pressed', sneak); $('start').textContent = sneak ? '숨으러 가기' : '찾으러 가기'; const A = seekerOf(aiNo);
  $('aiInfo').textContent = (sneak ? `술래 ${A.men}명 · ${A.time}초 버티기` : aiNo < 2 ? '가만히 숨어 있어요' : aiNo < 10 ? '들키면 도망쳐요' : aiNo < 20 ? '도망치고, 몰래 자리도 옮겨요' : '아주 빠르고, 조용하고, 눈이 밝아요') + (aiNo > 1 ? ` · 상금 덤 +${Math.round(aiOf(aiNo).bonus * 100)}%` : '') + (best ? ` · 이긴 단계 ⭐${best}` : '');
}
const setMode = (on) => { sneak = on; localStorage.setItem('ppung.hidemode', on ? 'sneak' : 'seek'); setAi(aiNo); maps(); }; $('modeSeek').onclick = () => setMode(false); $('modeHide').onclick = () => setMode(true);
$('aiBar').oninput = () => setAi(+$('aiBar').value); $('aiDown').onclick = () => setAi(aiNo - 1); $('aiUp').onclick = () => setAi(aiNo + 1);
function picks() { [...$('chars').children].forEach((b, i) => b.setAttribute('aria-pressed', IDS[i] === myChar)); $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; view.setMan(myChar, savedLook(), wallet.read().wear); }
$('mute').onclick = () => { setMuted(!muted); picks(); };
function start() {
  unlock(); const d = wallet.read(), P = power(d.ups); game = new (sneak ? Sneak : Hide)(mapNo, P, Math.random, trickOf(d.wear), aiNo, d.ilv); view.setGame(game); game.me.a = Math.random() * 6.28;
  for (const [id, v] of [['xray', P.xfree], ['hint', P.hfree]]) wallet.give(id, Math.floor(v) + (Math.random() < v % 1)); // 공짜 X-ray와 힌트
  held.clear(); last = {}; playing = true; $('menu').hidden = $('end').hidden = true; $('hud').hidden = false; $('veil50').hidden = sneak; document.body.classList.toggle('sneak', sneak); if (sneak) toast(`술래가 ${HEAD}초를 세요. 얼른 숨어요!`, 3000); $('aiNow').textContent = `🧠 ${aiNo}`; $('aiNow').setAttribute('aria-label', `AI ${aiNo}단계`); $('keys').style.opacity = 1; items();
}
function stop() { playing = false; held.clear(); game.me.ctl = { x: 0, z: 0 }; stick.id = drag = -1; stick.dx = stick.dy = 0; $('stick').hidden = $('bag').hidden = $('hud').hidden = $('veil50').hidden = true; if (document.pointerLockElement) document.exitPointerLock(); }
function menu() { stop(); $('end').hidden = true; $('menu').hidden = false; setMap(mapNo); setAi(aiNo); }
$('start').onclick = $('again').onclick = start; $('next').onclick = () => { mapNo = (mapNo + 1) % 50; localStorage.setItem('ppung.hidemap', mapNo); start(); }; $('harder').onclick = () => { setAi(aiNo + 1); start(); }; $('quit').onclick = $('toMenu').onclick = menu;
$('dice').onclick = () => setMap((mapNo + 1 + Math.floor(Math.random() * 49)) % 50);

// ---------- 조작 ----------
const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }, held = new Set(), stick = { id: -1, dx: 0, dy: 0 }; let drag = -1, dx0 = 0, dy0 = 0;
const look = (x, y, k) => { game.me.a += x * k; game.me.p = Math.max(-1.1, Math.min(0.5, game.me.p - y * k)); };
const items = () => { const { items: n, ilv } = wallet.read(); $('nx').textContent = won(n.xray); $('nh').textContent = won(n.hint); $('xBtn').classList.toggle('none', !n.xray); $('hBtn').classList.toggle('none', !n.hint);
  const all = BAG.reduce((s, t) => s + (sneak && !(t.id in SNEAK) ? 0 : n[t.id]), 0); $('nb').textContent = won(all); $('bBtn').classList.toggle('none', !all); [...$('bagList').children].forEach((b, i) => { const k = n[BAG[i].id]; b.classList.toggle('none', !k); b.querySelector('em').textContent = `Lv.${won(ilv[BAG[i].id] + 1)} · ${won(k)}개`; b.querySelector('small').textContent = about(BAG[i], ilv[BAG[i].id], sneak); b.hidden = sneak && !(BAG[i].id in SNEAK); });
};
// 가방: 열려 있는 동안 놀이가 멈춘다
for (const t of BAG) { const b = document.createElement('button'); b.innerHTML = `<i>${t.icon}</i><b>${t.name} <em></em></b><small>${t.desc}</small>`; b.onclick = () => unpack(t); $('bagList').append(b); }
function bag(open) { if (open && (!playing || !game.on())) return; $('bag').hidden = !open; held.clear(); stick.id = drag = -1; stick.dx = stick.dy = 0; $('stick').hidden = true; if (open) { items(); if (document.pointerLockElement) document.exitPointerLock(); } }
function unpack(t) {
  if (!wallet.read().items[t.id]) { sfx.no(); toast('없어요! 상점에서 살 수 있어요'); return; }
  const ok = game.useItem(t.id); if (ok !== true) { sfx.no(); toast(ok); return; }
  wallet.use(t.id); view.sync(game); sfx.zap(); toast(`${t.icon} ${t.name}!`, 1400); items(); bag(false);
}
$('closeBag').onclick = () => bag(false);
function tool(id) { // 가진 것이 있고 지금 쓸 수 있을 때만 하나 줄어든다
  if (!playing || !game.on()) return; if (!wallet.read().items[id]) { sfx.no(); toast('다 썼어요! 상점에서 살 수 있어요'); return; }
  if (id === 'xray' ? game.useXray() : game.useHint()) { wallet.use(id); sfx.zap(); toast(id === 'xray' ? '🩻 초록색으로 보여요!' : sneak ? '💡 저 덤불이 좋아요!' : '💡 빛기둥 안에 있어요!', 1400); } items();
}
addEventListener('keydown', (e) => { if (!playing) return; if (!$('bag').hidden) { if (!e.repeat && (e.code === 'Digit3' || e.code === 'Escape')) bag(false); return; } if (KEYS[e.code]) { e.preventDefault(); held.add(e.code); } if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) game.jump(); } if (e.repeat) return; if (e.code === 'KeyE') game.grab(); if (e.code === 'Digit1') tool('xray'); if (e.code === 'Digit2') tool('hint'); if (e.code === 'Digit3') bag(true); });
addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear()); addEventListener('contextmenu', (e) => { if (playing) e.preventDefault(); });
C.onpointerdown = (e) => {
  if (!playing) return;
  if (e.pointerType === 'mouse') { if (document.pointerLockElement !== C) C.requestPointerLock?.()?.catch?.(() => {}); if (e.button === 0) game.grab(); }
  else if (e.clientX < innerWidth * 0.45 && stick.id < 0) { Object.assign(stick, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); C.setPointerCapture(e.pointerId); $('stick').hidden = false; $('stick').style.left = e.clientX + 'px'; $('stick').style.top = e.clientY + 'px'; $('stick').firstElementChild.style.transform = ''; return; }
  if (drag < 0) { drag = e.pointerId; dx0 = e.clientX; dy0 = e.clientY; try { C.setPointerCapture(e.pointerId); } catch { /* 마우스가 이미 잡힌 때 */ } }
};
C.onpointermove = (e) => {
  if (!playing) return; if (document.pointerLockElement === C) return look(e.movementX, e.movementY, 0.0024);
  if (e.pointerId === stick.id) { const x = e.clientX - stick.x, y = e.clientY - stick.y, k = Math.min(1, 50 / (Math.hypot(x, y) || 1)); stick.dx = (x * k) / 50; stick.dy = (y * k) / 50; $('stick').firstElementChild.style.transform = `translate(${x * k}px, ${y * k}px)`; } else if (e.pointerId === drag) { look(e.clientX - dx0, e.clientY - dy0, 0.0055); dx0 = e.clientX; dy0 = e.clientY; }
};
C.onpointerup = C.onpointercancel = (e) => { if (e.pointerId === stick.id) { stick.id = -1; stick.dx = stick.dy = 0; $('stick').hidden = true; } if (e.pointerId === drag) drag = -1; };
for (const [id, fn] of [['grabBtn', () => game.grab()], ['jumpBtn', () => game.jump()], ['xBtn', () => tool('xray')], ['hBtn', () => tool('hint')]]) $(id).onpointerdown = (e) => { e.preventDefault(); fn(); };
$('bBtn').onclick = () => bag(true); // 누를 때 열면 손을 떼는 자리의 아이템이 눌린다
function steer() { const me = game.me, on = (k) => [...held].some((c) => KEYS[c] === k), f = on('f') - on('b') - stick.dy, r = on('r') - on('l') + stick.dx; me.ctl = { x: f * Math.cos(me.a) - r * Math.sin(me.a), z: f * Math.sin(me.a) + r * Math.cos(me.a) }; }

// ---------- 화면 표시 ----------
let toastT = 0;
function toast(s, ms = 1800) { $('toast').textContent = s; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), ms); }
function onEvent(e) {
  switch (e.type) {
    case 'go': sfx.go(); toast(sneak ? '술래가 찾으러 와요!' : '찾는다!'); break;
    case 'spot': sfx.no(); toast('👀 들켰어요! 도망쳐요!'); break;
    case 'stay': wallet.earn(e.pay + e.extra); sfx.coin(); toast(`잘 숨었어요! +💰${won(e.pay + e.extra)}`, 1300); break;
    case 'caught': view.burst(e.x, 1.4, e.z); sfx.over(); finish(); break;
    case 'jump': sfx.bounce(); break;
    case 'miss': sfx.throw(); break;
    case 'giggle': if (e.d < game.P.ear) sfx.giggle(); break;
    case 'flee': if (e.d < 20) sfx.leap(); break;
    case 'coin': wallet.earn(e.pay); sfx.coin(); view.burst(e.x, 1, e.z, 6, 0xffc21a); break;
    case 'found': wallet.earn(e.pay + e.extra); view.burst(e.x, 1.4, e.z); (e.by === 'me' ? sfx.cp : sfx.coin)(); toast(e.by === 'me' ? `찾았다! +💰${won(e.pay)}${e.extra ? ` · ${e.combo > 1 ? `${e.combo}연속 ` : ''}덤 +💰${won(e.extra)}` : ''}` : `친구가 찾았어요! +💰${won(e.pay)}`); break;
    case 'clear': wallet.earn(e.pay); if (sneak) { wallet.hidden(game.ai.n); globalThis.HOST?.award('hide', 5); sfx.done(); finish(); break; } wallet.record(mapNo, Math.max(1, Math.ceil(game.play)), game.ai.n); if (game.sum.mine) globalThis.HOST?.award('hide', game.sum.mine); sfx.done(); finish(); break;
    case 'late': sfx.over(); finish(); break;
  }
}
function finish() {
  const done = game, s = game.sum, rows = sneak ? [[`숨어서 버틴 시간 ${Math.floor(game.play)}초`, s.stay], ['똑똑한 AI 덤', s.ai], ['코인', s.coin], ['끝까지 숨기 상금', s.clear]] : [[`내가 찾은 사람 ${s.mine}명`, s.prize], ['연속 잡기 덤', s.combo], ['똑똑한 AI 덤', s.ai], [`친구가 찾은 사람 ${s.friend}명`, s.help], ['코인', s.coin], ['모두 찾기 상금', s.clear]], all = rows.reduce((t, [, v]) => t + v, 0); $('endTitle').textContent = sneak ? (game.over === 'win' ? '끝까지 숨었다!' : '잡혔다!') : game.over === 'win' ? (game.ai.n > 1 ? `AI ${game.ai.n}단계 승리!` : '모두 찾았다!') : '시간 끝!';
  $('result').innerHTML = rows.filter(([, v]) => v).map(([n, v]) => `<li><span>${n}</span><b>+💰${won(v)}</b></li>`).join('') + `<li class="all"><span>${!sneak && game.hidden.length ? `못 찾은 사람 ${game.hidden.length}명` : '모두 더하면'}</span><b>+💰${won(all)}</b></li>`;
  $('harder').hidden = game.over !== 'win' || aiNo >= AI_TOP; $('harder').textContent = `🧠 AI ${aiNo + 1}단계에 도전`;
  $('next').textContent = `다음 맵: ${MAPS[(mapNo + 1) % 50].name}`; setTimeout(() => { if (playing && game === done) { stop(); $('end').hidden = false; } }, 1700);
}
const put = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };
function hud() {
  const n = Math.ceil(game.count); put('count', n, () => { $('veil50').hidden = sneak || !n; $('num').textContent = n; if (n && n < COUNT) sfx.tick(); });
  put('found', game.hiders.length - game.hidden.length, (v) => ($('found').textContent = sneak ? `👀 술래 ${game.hiders.length}` : `🙈 ${v}/${game.hiders.length}`)); put('time', sneak && n ? `숨기 ${n}` : clock(game.left), (v) => { $('time').textContent = `⏱ ${v}`; $('time').classList.toggle('low', !!n || game.left < 15); });
  put('x', game.xray > 0 ? Math.ceil(game.xray) : 0, (v) => { $('xt').textContent = v ? `${v}초` : ''; $('xBtn').classList.toggle('on', !!v); }); put('h', game.hint ? Math.ceil(game.hint.t) : 0, (v) => { $('ht').textContent = v ? `${v}초` : ''; $('hBtn').classList.toggle('on', !!v); });
  // 쓰고 있는 아이템과 남은 시간. 나침반은 화살표, 레이더는 거리도 보여 준다
  const h = game.nearest, me = game.me, turn = h && Math.round(((Math.atan2(h.z - me.z, h.x - me.x) - me.a) * 180) / Math.PI);
  const state = !sneak || game.over ? '' : game.chased ? '<span class="bad">👀 도망쳐요!</span>' : game.safe ? '<span class="good">🌳 꼭꼭 숨었어요</span>' : game.bush ? '<span>🌳 가만히 있어요</span>' : '';
  put('fx', state + BAG.filter((t) => game.fx[t.id] && !game.over).map((t) => `<span>${t.icon} ${t.id === 'compass' ? `<i style="rotate:${turn}deg">⬆</i> ` : t.id === 'radar' ? `<b>${Math.round(game.away(h))}m</b> ` : ''}${Math.ceil(game.fx[t.id])}초</span>`).join(''), (v) => ($('fx').innerHTML = v));
  if (game.t > 18) $('keys').style.opacity = 0;
}
let prev = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - prev) / 1000); prev = now; acc += dt;
  while (acc >= DT) { acc -= DT; if (!$('bag').hidden) continue; if (playing) { steer(); game.step(); const ev = game.events; game.events = []; ev.forEach(onEvent); } else game.t += DT; }
  view.draw(game, dt, !playing && $('end').hidden); if (playing) hud(); if (!$('shop').hidden) farm.draw(dt);
}
await document.fonts.load('56px Jua', '숨바꼭질').catch(() => {});
view = new View(C); const farm = new Farm($('farm')); initShop(wallet, farm, sfx, picks); initBank(wallet.purse, sfx); initDress(() => myChar, picks); picks(); setMap(mapNo); setAi(aiNo); requestAnimationFrame(frame);
