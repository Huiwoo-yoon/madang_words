import { Lake, FISH, RODS, PLACES, placeOf, rodLevel, DT } from './fishing.js?v=94206bad';
import { View } from './view.js?v=94206bad';
import { ITEMS, FOOD } from '../sea/sea.js?v=94206bad';
import { CHARS } from '../view.js?v=94206bad';
import { sfx, unlock, setMuted, muted } from '../sound.js?v=94206bad';
import { Wallet, won, cut } from '../economy.js?v=94206bad';
import { openRoom } from '../net.js?v=94206bad';
import { Friends, startAt } from './friends.js?v=94206bad';
import { savedLook } from '../look.js?v=94206bad';
import { initDress } from '../dress.js?v=94206bad';
import { initUps } from '../upgrades.js?v=94206bad';

const $ = (id) => document.getElementById(id), IDS = Object.keys(CHARS), wallet = new Wallet(localStorage), touch = matchMedia('(pointer: coarse)').matches;
let myChar = CHARS[localStorage.getItem('ppung.char')] ? localStorage.getItem('ppung.char') : 'bear', place = placeOf(localStorage.getItem('ppung.place')).id, view, lake = new Lake({}, place), playing = false, caught = 0, last = {};

// ---------- 메뉴 ----------
for (const id of IDS) { const b = document.createElement('button'); b.innerHTML = `${CHARS[id].emoji}<small>${CHARS[id].name}</small>`; b.onclick = () => { myChar = id; localStorage.setItem('ppung.char', id); picks(); }; $('chars').append(b); }
const slots = ITEMS.slice(1, FOOD + 1).map((t) => { const s = document.createElement('span'); s.setAttribute('role', 'listitem'); s.innerHTML = `<i>${t.icon}</i><b></b>`; s.title = `${t.name}: ${t.desc}`; $('bag').append(s); return s; });
$('itemList').innerHTML = ITEMS.slice(1, FOOD + 1).map((t) => `<li>${t.icon} ${t.name}<small>${t.desc}</small></li>`).join('');
function picks() { [...$('chars').children].forEach((b, i) => b.setAttribute('aria-pressed', IDS[i] === myChar)); $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; view.setMan(myChar, savedLook()); }
function drawBag() { const b = wallet.bag(); slots.forEach((s, i) => { const n = b[i + 1]; s.children[1].textContent = n || ''; s.classList.toggle('none', !n); s.setAttribute('aria-label', `${ITEMS[i + 1].name} ${n}개`); }); $('count').textContent = `🐟 ${caught}마리`; }
// 낚시하는 곳 고르기
for (const p of PLACES) { const b = document.createElement('button'); b.innerHTML = `${p.icon}<small>${p.name}</small>`; b.onclick = () => { place = p.id; localStorage.setItem('ppung.place', place); drawPlace(); }; $('places').append(b); }
function drawPlace() { const P = placeOf(place); [...$('places').children].forEach((b, i) => b.setAttribute('aria-pressed', PLACES[i].id === place)); $('placeInfo').innerHTML = `${P.desc}`; $('fishNames').innerHTML = `<summary>나오는 생선 ${P.kinds.length}가지 보기</summary><small>${P.kinds.map((k) => FISH[k].name).join(', ')}</small>`; lake = new Lake({}, place, wallet.rod()); view.setPlace(lake); }
// 낚싯대 올리기
const twice = (v) => `${v}배`, about = (r) => `무는 빠르기 ${twice(r.bite)} · 때리는 힘 ${twice(r.hit)} · 귀한 생선 운 ${twice(r.luck)}`, hex = (c) => '#' + c.toString(16).padStart(6, '0');
function drawRod() {
  const n = rodLevel(wallet.rod()), R = RODS[n], N = RODS[n + 1], price = N && cut(N.price, wallet.read().rebirth); $('rodNow').innerHTML = `<i style="background:${hex(R.color)}"></i><div><b>${R.name} <em>${n + 1}/${RODS.length}단계</em></b><small>${about(R)}</small></div>`;
  $('rodNext').innerHTML = N ? `다음: <b>${N.name}</b><br><small>${about(N)}</small>` : '🎉 제일 좋은 낚싯대예요!'; $('rodUp').hidden = !N; if (N) { $('rodUp').textContent = `낚싯대 올리기 💰 ${won(price)}`; $('rodUp').classList.toggle('poor', price > wallet.read().coins); } view.setRod(n);
}
$('rodUp').onclick = () => { unlock(); const N = RODS[rodLevel(wallet.rod()) + 1]; if (N && wallet.buyRod(N.price)) { sfx.cp(); toast(`${N.name}를 얻었어요!`); } else { sfx.no(); toast('돈이 모자라요!'); } drawMarket(); };
// 생선 가게: 잡은 생선을 돈으로
const prices = () => FISH.map((F) => Math.round(F.price * wallet.power().market));
function drawMarket() {
  drawRod();
  const has = wallet.fish(), price = prices(), sum = has.reduce((s, n, i) => s + n * price[i], 0); $('money').textContent = `💰 ${won(wallet.read().coins)}`; $('sellAll').hidden = !sum; $('total').textContent = `+💰${won(sum)}`;
  $('fishList').innerHTML = FISH.map((F, i) => (has[i] ? `<div class="item"><i style="background:#${F.body.toString(16).padStart(6, '0')}"></i><div><b>${F.name} ${has[i]}마리</b><small>한 마리 💰${won(price[i])}</small></div><button data-i="${i}" aria-label="${F.name} 1마리 팔기">1마리 팔기</button></div>` : '')).join('') || '<p>아직 팔 생선이 없어요. 낚시해서 잡아 오세요!</p>';
}
function sell(kinds, most) { unlock(); const price = prices(), got = kinds.reduce((s, i) => s + wallet.sellFish(i, price[i], most), 0); if (got) { sfx.coin(); toast(`+💰${won(got)}`, 1200); } drawMarket(); }
$('fishList').onclick = (e) => { const i = e.target.dataset.i; if (i) { sell([+i], 1); $('fishList').querySelector(`[data-i="${i}"]`)?.focus(); } };
$('sellAll').onclick = () => sell(FISH.map((_, i) => i));
initUps(wallet, sfx, won, drawMarket);
$('mute').onclick = () => { setMuted(!muted); picks(); };
initDress(() => myChar, () => picks());
$('start').onclick = () => { unlock(); lake = new Lake(wallet.ups(), place, wallet.rod()); Object.assign(lake.me, startAt(place)); view.setPlace(lake); view.setRod(wallet.rod()); $('walk').textContent = lake.place.speed ? '보트 몰기' : '걷기'; caught = 0; last = {}; held.clear(); playing = true; $('menu').hidden = true; $('hud').hidden = false; drawBag(); join(); };
$('quit').onclick = () => { playing = false; leave(); lake.me.fish = null; lake.me.ctl = { x: 0, z: 0 }; if (document.pointerLockElement) document.exitPointerLock(); $('menu').hidden = false; $('hud').hidden = true; drawMarket(); };

// ---------- 같은 곳에 있는 친구들 ----------
// 장소마다 방이 하나씩 있어서, 낚시를 시작하면 저절로 들어간다. 인터넷이 안 되면 혼자 낚시한다
const ID = crypto.randomUUID?.() || Math.random().toString(36).slice(2); let pals = new Friends(ID, IDS), room = null, trip = 0;
async function join() {
  leave(); const mine = ++trip;
  try { const ch = await openRoom('FISH-' + place, (m) => { if (room !== ch) return; const r = pals.take(m, performance.now()); if (r === 'new') { sfx.cp(); toast('👋 친구가 왔어요!', 1400); } }); if (mine !== trip) return ch.close(); room = ch; }
  catch (e) { console.warn(e); if (mine === trip) toast('인터넷이 안 돼서 혼자 낚시해요'); }
}
function leave() { trip++; if (room) { const ch = room; room = null; Promise.resolve(ch.send({ k: 'bye', id: ID })).catch(() => {}).finally(() => ch.close()); } pals = new Friends(ID, IDS); }
function network(now, dt) { pals.step(dt, now); if (!room) return; const m = pals.state(lake.me, myChar, savedLook(), rodLevel(wallet.rod())); if (pals.due(m, now)) room.send(m); }
addEventListener('pagehide', () => room?.send({ k: 'bye', id: ID }));

// ---------- 조작 ----------
const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }, held = new Set(), stick = { id: -1, dx: 0, dy: 0 }, C = $('c'); let drag = -1, dx0 = 0, dy0 = 0;
const look = (x, y, k) => { lake.me.a += x * k; lake.me.p = Math.max(-0.7, Math.min(0.5, lake.me.p - y * k)); };
function rod() { if (playing && lake.rod() === 'far') { sfx.bounce(); toast('🌊 물을 보고 던져요!'); } }
addEventListener('keydown', (e) => { if (!playing) return; if (KEYS[e.code]) { e.preventDefault(); held.add(e.code); } if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) lake.jump(); } if (e.code === 'KeyE' && !e.repeat) rod(); });
addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear()); addEventListener('contextmenu', (e) => { if (playing) e.preventDefault(); });
C.onpointerdown = (e) => {
  if (!playing) return;
  if (e.pointerType === 'mouse') { if (document.pointerLockElement !== C) C.requestPointerLock?.()?.catch?.(() => {}); if (e.button === 0) rod(); }
  else if (lake.me.fish?.st === 'fight') { rod(); return; } // 때릴 때는 화면 아무 데나
  else if (e.clientX < innerWidth * 0.45 && stick.id < 0) { Object.assign(stick, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); C.setPointerCapture(e.pointerId); $('stick').hidden = false; $('stick').style.left = e.clientX + 'px'; $('stick').style.top = e.clientY + 'px'; $('stick').firstElementChild.style.transform = ''; return; }
  if (drag < 0) { drag = e.pointerId; dx0 = e.clientX; dy0 = e.clientY; try { C.setPointerCapture(e.pointerId); } catch { /* 마우스가 이미 잡힌 때 */ } }
};
C.onpointermove = (e) => {
  if (!playing) return; if (document.pointerLockElement === C) return look(e.movementX, e.movementY, 0.0024);
  if (e.pointerId === stick.id) { const x = e.clientX - stick.x, y = e.clientY - stick.y, k = Math.min(1, 50 / (Math.hypot(x, y) || 1)); stick.dx = (x * k) / 50; stick.dy = (y * k) / 50; $('stick').firstElementChild.style.transform = `translate(${x * k}px, ${y * k}px)`; } else if (e.pointerId === drag) { look(e.clientX - dx0, e.clientY - dy0, 0.0055); dx0 = e.clientX; dy0 = e.clientY; }
};
C.onpointerup = C.onpointercancel = (e) => { if (e.pointerId === stick.id) { stick.id = -1; stick.dx = stick.dy = 0; $('stick').hidden = true; } if (e.pointerId === drag) drag = -1; };
$('rodBtn').onpointerdown = (e) => { e.preventDefault(); rod(); };
$('jumpBtn').onpointerdown = (e) => { e.preventDefault(); lake.jump(); };
function steer() { const me = lake.me, on = (k) => [...held].some((c) => KEYS[c] === k), f = on('f') - on('b') - stick.dy, r = on('r') - on('l') + stick.dx; me.ctl = { x: f * Math.cos(me.a) - r * Math.sin(me.a), z: f * Math.sin(me.a) + r * Math.cos(me.a) }; }

// ---------- 화면 표시 ----------
let toastT = 0;
function toast(s, ms = 2200) { $('toast').textContent = s; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), ms); }
function onEvent(e) {
  switch (e.type) {
    case 'cast': if (e.good) toast('✨ 좋은 자리예요!', 1200); sfx.throw(); view.burst(e.x, 0.2, e.z, 0xffffff, 5, 3); break;
    case 'bite': sfx.bite(); break;
    case 'leap': sfx.leap(); view.burst(e.x, 0.5, e.z, 0xffffff, 30, 10); break;
    case 'punch': sfx.punch(); view.shake = 0.12; break;
    case 'jump': sfx.bounce(); break;
    case 'step': { const all = lake.steps.length; if (e.n === all) { sfx.done(); toast('⭐ 최고 낚시 자리! 귀한 물고기만 나와요'); } else { sfx.coin(); toast(`${e.n}/${all}칸! 귀한 물고기가 더 잘 나와요`, 1200); } break; }
    case 'ring': sfx.cp(); view.burst(e.x, 3, e.z, 0xffd84a, 20, 7); toast(e.n === 3 ? '⭐ 고리 3개! 다음엔 귀한 물고기만 나와요' : `고리 ${e.n}/3! 다음 물고기가 더 귀해져요`, 1600); break;
    case 'land': sfx.plop(); view.burst(lake.me.x, 0.2, lake.me.z, 0xffffff, 12, 5); break;
    case 'splash': sfx.land(); view.burst(e.x, 0.2, e.z, 0xffffff, 24, 8); toast('풍덩! 땅에서 다시 해 봐요', 1400); break;
    case 'gust': sfx.wind(); toast('💨 바람이 세게 불어요!', 1200); break;
    case 'bolt': sfx.thunder(); view.flash = 1; break;
    case 'escape': sfx.fall(); toast('앗! 생선이 도망갔어요'); break;
    case 'catch': for (const i of e.got) wallet.addBag(i, 1); wallet.addBag(FOOD, e.food); wallet.addFish(e.kind, e.n); caught += e.n; globalThis.HOST?.award('fish', e.kind); sfx.potato(); drawBag(); toast(`${FISH[e.kind].name}${e.n > 1 ? ` ${e.n}마리` : ''} 잡았다! ${e.got.map((i) => ITEMS[i].icon + ITEMS[i].name).join(', ')} + 🍢×${e.food} · 팔면 💰${won(prices()[e.kind] * e.n)}`, 3200); break;
  }
}
function hud() {
  const f = lake.me.fish, fight = f?.st === 'fight'; $('fight').hidden = !fight; $('aim').hidden = fight; $('keys').style.opacity = lake.t > 15 ? 0 : 1;
  if (fight) { const F = FISH[f.kind]; $('fName').textContent = F.name; $('fTime').style.transform = `scaleX(${Math.max(0, f.t / f.max)})`; $('fHp').style.transform = `scaleX(${Math.max(0, f.hp / F.hp)})`; }
  const up = Math.round((lake.place.speed ? lake.lucky / 3 : lake.me.on / lake.steps.length) * 100); if (up !== last.up) { last.up = up; $('high').textContent = up ? `⭐ 귀한 물고기 운 +${up}%` : ''; }
  const n = pals.all.size; if (n !== last.n) { last.n = n; $('pals').textContent = n ? `👥 ${n + 1}명` : ''; }
  const cue = fight ? '생선을 때리세요 ✊' : f?.st === 'bite' ? '물었다! 당겨요!' : f ? '기다려요…' : touch ? '🎣 버튼으로 낚시' : '🎣 왼쪽 클릭으로 낚시'; if (cue !== last.cue) $('cue').textContent = last.cue = cue;
}
let prev = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - prev) / 1000); prev = now; acc += dt;
  while (acc >= DT) { acc -= DT; if (playing) steer(); lake.step(); const ev = lake.events; lake.events = []; if (playing) ev.forEach(onEvent); }
  if (playing) network(now, dt); view.draw(lake, dt, pals.all); if (playing) hud();
}
await document.fonts.load('56px Jua', '낚시터').catch(() => {});
view = new View(C); picks(); drawPlace(); drawMarket(); requestAnimationFrame(frame);
