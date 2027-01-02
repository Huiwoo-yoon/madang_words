// 블록 마을: 걸어 다니다가 문 앞에서 들어간다. 놀이를 마치고 첫 화면으로 돌아오면 hub.js가 다시 이리로 보내 준다
import { joystick } from '../pad.js?v=015fdb33';
import { build, Walker, DT } from './town.js?v=015fdb33';
import { HomeView } from './homeview.js?v=015fdb33';
import { buildHome } from './home.js?v=015fdb33';
import { initStore } from './store.js?v=015fdb33';
import { houseOf } from './paint.js?v=015fdb33';
import { dayAt, seasonAt, SEASON, DAY } from './sky.js?v=015fdb33';
import { palPet, myPet } from './pen.js?v=015fdb33';
import { Pals, GREETS, REST, cleanSay, tagOf } from './pals.js?v=015fdb33';
import { openRoom } from '../net.js?v=015fdb33';
import { View } from './view.js?v=015fdb33';
import { CHARS } from '../view.js?v=015fdb33';
import { sfx, unlock, setMuted, muted } from '../sound.js?v=015fdb33';
import { savedLook } from '../look.js?v=015fdb33';
import { initDress } from '../dress.js?v=015fdb33';

const $ = (id) => document.getElementById(id), C = $('c'), IDS = Object.keys(CHARS), AT = 'village.at', from = sessionStorage.getItem(AT) || '', [inside, host] = from.split(':'); // 'inside'는 내 집 안, 'inside:<아이디>'는 친구 집 안
// 우리 마당 모임: { me, g: 모임 또는 null, members }. 못 읽으면 친구 없이 연다
async function findClub() { const me = await API.restore(), all = await FAPI.myGroups(), g = all.find((q) => q.id === localStorage.getItem('fr.group')) || all[0] || null; return { me, g, members: g ? await FAPI.members(g.id) : [] }; }
let club = await Promise.race([findClub().catch((e) => { console.warn('모임을 읽지 못함', e); return null; }), new Promise((ok) => setTimeout(ok, 4000, null))]);
const others = (club?.members || []).filter((m) => m.user_id !== club.me.id).sort((a, b) => (a.joined_at < b.joined_at ? -1 : 1)), petDesc = (p) => (p ? ['달걀을 품고 있어요', '병아리를 키워요', '중병아리를 키워요', '닭을 키워요'][p.stage] : '');
const town = build(GAME_ROOMS, others.map((m) => ({ uid: m.user_id, name: m.nickname || '친구', room: m.room, desc: `놀러 가 봐요${palPet(m.room?.pet) ? ` · ${petDesc(m.room.pet)}` : ''}` }))), out = new Walker(town, inside === 'inside' ? (host ? 'pal:' + host : 'home') : from); if (!from) { out.me.x += (Math.random() - 0.5) * 8; out.me.z += (Math.random() - 0.5) * 3; } /* 친구와 같은 자리에서 겹쳐 시작하지 않게 */ let walker = out, me = walker.me, house = null, indoor = null; // house: 들어와 있는 집 (home.js), indoor: 그 화면

sessionStorage.removeItem(AT); addEventListener('pageshow', () => sessionStorage.removeItem(AT)); // 브라우저의 뒤로 가기로 돌아온 때도 지운다
let myChar = CHARS[localStorage.getItem('ppung.char')] ? localStorage.getItem('ppung.char') : 'bear', view, near = null, leaving = false;

// ---------- 메뉴 ----------
for (const id of IDS) { const b = document.createElement('button'); b.innerHTML = `${CHARS[id].emoji}<small>${CHARS[id].name}</small>`; b.onclick = () => { myChar = id; localStorage.setItem('ppung.char', id); picks(); }; $('chars').append(b); }
function picks() { [...$('chars').children].forEach((b, i) => b.setAttribute('aria-pressed', IDS[i] === myChar)); $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; view.setMan(myChar, savedLook()); indoor?.setMan(myChar, savedLook()); }
function menu(open) { greets(false); $('menu').hidden = !open; $('hud').hidden = open; held.clear(); stick.reset(); drag = -1; if (open && document.pointerLockElement) document.exitPointerLock(); }
$('mute').onclick = () => { setMuted(!muted); picks(); }; $('quit').onclick = () => menu(true); $('start').onclick = () => menu(false);

// ---------- 문 ----------
function leave(at, href) { leaving = true; sfx.go(); sessionStorage.setItem(AT, at); location.href = '../../' + href; }
function enter() { if (!near || leaving || $('hud').hidden) return; if (near.k === 'home') goHome(club?.me.id); else if (near.k === 'pal') goHome(near.uid); else if (near.k === 'shop') visit(openStore); else if (near.k === 'wear') visit(openWear); else if (near.id === 'out') goOut(); else leave(near.id, near.href); }
$('deco').onclick = () => { if (!leaving) house.mine ? leave('inside', 'friends/index.html#room') : leave('inside:' + house.uid, 'friends/index.html#room:' + house.uid); };
addEventListener('pageshow', () => (leaving = false));
function sign() {
  const d = walker.near; if (d === near) return; near = d; $('sign').hidden = $('enter').hidden = !d; if (!d) return; sfx.tick();
  $('signName').textContent = `${d.emoji} ${d.name}`; $('signDesc').textContent = (d.k === 'pen' ? view.pen.say : d.desc) + (d.gem ? ` · 💎 ${d.gem}` : ''); $('signGo').textContent = d.id === 'out' ? 'E 나가기' : 'E 들어가기'; $('enter').lastElementChild.textContent = d.id === 'out' ? '나가기' : '들어가기';
}

// ---------- 가게 ----------
let openStore, openWear; const visit = (open) => { sfx.go(); $('hud').hidden = true; held.clear(); stick.reset(); drag = -1; if (document.pointerLockElement) document.exitPointerLock(); open(back); }, back = () => { $('hud').hidden = false; };
const repaint = (room) => { view.paint(houseOf(room)); const m = club?.members.find((q) => q.user_id === club.me.id); if (m) m.room = room; };

// ---------- 집 ----------
// 우리 마당의 미니룸을 읽어서 보여 준다. 가구를 놓는 것은 우리 마당에서 한다. 들어갈 때마다 새로 읽는다
async function readHome(uid) {
  const ready = Iso.prepare(ITEMS); if (!club) club = await findClub(); uid ||= club.me.id; const mine = uid === club.me.id; if (!club.g) { await ready; return { uid, mine, name: club.me.nickname, room: null }; }
  const [members] = await Promise.all([FAPI.members(club.g.id).catch(() => club.members), ready]), m = members.find((q) => q.user_id === uid); if (!m) throw new Error('모임에 없는 사람'); if (!mine) FAPI.visit(club.g.id, uid).catch(() => {}); return { uid, mine, name: m.nickname || '친구', room: m.room || {} };
}
let sayT = 0; function say(text) { $('say').textContent = text; $('say').hidden = false; clearTimeout(sayT); sayT = setTimeout(() => ($('say').hidden = true), 5000); }
function swap(w) { walker = w; me = w.me; near = null; const home = w !== out; $('sign').hidden = $('enter').hidden = true; $('deco').hidden = !home; $('count').hidden = home; held.clear(); stick.reset(); drag = -1; $('where').textContent = home ? `🏠 ${house.name}의 집` : '🏘️ 블록 마을'; if (home) $('deco').textContent = house.mine ? '🎨 꾸미기' : '📖 방명록'; }
async function goHome(uid) {
  if (leaving) return; leaving = true; $('signDesc').textContent = '문을 여는 중이에요…'; const got = await readHome(uid).catch((e) => { console.warn('미니룸을 읽지 못함', e); return null; }); leaving = false; if (!got) return say('방을 불러오지 못했어요. 잠시 뒤에 다시 해 봐요.');
  indoor?.close(); house = buildHome(fixRoom(Object.assign({ wall: 'plain', floor: 'wood', owned: {}, placed: [] }, got.room)), ITEMS, Iso); Object.assign(house, got); indoor = new HomeView(view.r, house, got.mine ? myPet() : palPet(got.room?.pet)); indoor.setMan(myChar, savedLook());
  sfx.go(); swap(new Walker(house)); if (!got.room) say('우리 마당에 들어가면 가구를 놓을 수 있어요. 🎨 꾸미기를 눌러 봐요!'); else if (!got.mine) say(`${got.name}네 집에 놀러 왔어요!`); else if (!house.count) say('아직 빈 방이에요. 🎨 꾸미기에서 가구를 놓아 봐요!');
}
function goOut() { sfx.go(); out.start(house.mine ? 'home' : 'pal:' + house.uid); swap(out); }

// ---------- 친구 ----------
let pals = null, room = null, tags = new Map(), hi = null, joining = false; // tags: 아이디 → 표, hi: 내가 한 말
async function join() {
  if (room || joining || !club?.g || !others.length) return; joining = true;
  try {
    for (const m of club.members) tags.set(m.user_id, await tagOf(club.g.id, m.user_id)); pals ||= new Pals(tags.get(club.me.id), IDS, new Map(others.map((m) => [tags.get(m.user_id), m.nickname || '친구'])));
    room = await openRoom('VILLAGE-' + (await tagOf(club.g.id)), (m) => { const r = pals.take(m, performance.now()); if (r === 'new') { sfx.cp(); say(`👋 ${pals.names.get(m.id)} 친구가 마을에 있어요!`); } else if (r === 'say') heard(pals.all.get(m.id)); });
  } catch (e) { console.warn('친구 연결 실패', e); } joining = false;
}
// 같은 곳에 있는 친구의 말만 들린다. 멀거나 화면 밖에 있어서 말풍선이 안 보일 때는 위에 글로 보여 준다
function heard(q) { if (q.where !== where()) return; sfx.tick(); const { cam } = walker === out ? view : indoor, p = cam.position.clone().set(q.x, q.y + 3.4, q.z).project(cam); if (Math.hypot(q.x - me.x, q.z - me.z) > 16 || Math.abs(p.x) > (cam.aspect < 1 ? 0.4 : 0.8) || Math.abs(p.y) > 0.9 || p.z > 1) say(`💬 ${q.name}: ${q.say.s || GREETS[q.say.e]}`); }
const where = () => (walker === out ? '' : tags.get(house.uid) || '');
function network(now, dt) {
  if (!pals) return []; pals.step(dt, now); if (room) { const m = pals.state(me, walker === out ? me.a : indoor.face, myChar, savedLook(), where()); if (pals.due(m, now)) room.send(m); }
  const n = pals.all.size; if ($('pals').dataset.n !== String(n)) { $('pals').dataset.n = n; $('pals').hidden = false; $('pals').textContent = `👫 친구 ${n}명`; } return pals.at(where());
}
addEventListener('pagehide', () => room?.send({ k: 'bye', id: pals.id }));
// 말하기: 정해진 인사를 고르거나 직접 써서 채팅한다. 모임 친구에게만 간다
GREETS.forEach((s, i) => { const b = document.createElement('button'); b.innerHTML = `<kbd>${i + 1}</kbd>${s}`; b.onclick = () => speak({ e: i }); $('greets').append(b); });
function greets(open, type) { $('greets').hidden = !open; if (!open) $('chatText').blur(); else if (type) $('chatText').focus(); if (open) { held.clear(); if (document.pointerLockElement) document.exitPointerLock(); } }
function speak(it) { const now = performance.now(); if (hi && now - hi.at < REST) return false; greets(false); hi = { ...it, at: now }; sfx.cp(); room?.send(it.s ? pals.chat(it.s) : pals.hello(it.e)); return true; }
$('chat').onsubmit = (e) => { e.preventDefault(); const s = cleanSay($('chatText').value); if (!s) return greets(false); if (speak({ s })) $('chatText').value = ''; };
$('greetBtn').onclick = () => greets($('greets').hidden);

// ---------- 게시판과 우체국 소식 ----------
async function news() {
  if (!club) club = await findClub(); // 처음에 늦어서 못 읽은 때
  const at = (id) => town.doors.find((d) => d.id === id); if (!club?.g) return view.pin([['우리 마당', '모임에 들어가면 친구들의 글이 여기 붙어요!']]);
  const [posts, letters] = await Promise.all([FAPI.posts(club.g.id), FAPI.letters(club.g.id)]), id = club.me.id, name = (u) => club.members.find((m) => m.user_id === u)?.nickname || '친구', list = posts.filter((p) => !p.hidden && !p.parent_id && p.kind !== 'album'), seen = Date.parse(localStorage.getItem('fr.boardSeen.' + club.g.id)) || 0;
  const fresh = list.filter((p) => p.author !== id && Date.parse(p.created_at) > seen).length, mail = letters.filter((l) => l.recipient === id && !l.read_at).length, few = (n) => (n > 9 ? '9+' : n);
  view.pin(list.length ? list.slice(0, 3).map((p) => [name(p.author), p.body || '🎨 그림이나 목소리']) : [['마을 게시판', '아직 글이 없어요. 첫 글을 써 볼까요?']]);
  at('board').desc = fresh ? `새 글이 ${few(fresh)}개 있어요!` : '친구들과 글을 나눠요'; at('post').desc = mail ? `새 편지가 ${few(mail)}통 왔어요!` : '편지를 보내고 받아요'; view.badge('board', fresh ? `📌 새 글 ${few(fresh)}` : ''); view.badge('post', mail ? `💌 새 편지 ${few(mail)}` : '');
}
const refresh = () => { if (document.hidden) return; news().catch((e) => console.warn('소식을 읽지 못함', e)); join(); };
// 친구가 우리 집에서 꼬꼬를 볼 수 있게, 단계와 종류만 내 미니룸에 적어 둔다 (방은 새로 읽어서 그 칸만 바꾼다)
async function sharePet() {
  const p = view.pen.share; if (!club?.g || !p) return; const old = club.members.find((m) => m.user_id === club.me.id)?.room?.pet; if (old?.stage === p.stage && old?.kind === p.kind) return;
  const m = (await FAPI.members(club.g.id)).find((q) => q.user_id === club.me.id); if (m) await FAPI.updateMember(club.g.id, club.me.id, { room: { ...m.room, pet: p } });
}

// ---------- 조작 ----------
const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }, held = new Set(), stick = joystick($('hud')); let drag = -1, x0 = 0, y0 = 0;
const look = (x, y, k) => { const [a0, a1, p0, p1] = walker.town.look || [-Infinity, Infinity, -1.1, 0.5]; me.a = Math.max(a0, Math.min(a1, me.a + x * k)); me.p = Math.max(p0, Math.min(p1, me.p - y * k)); }, jump = () => { if (walker.jump()) sfx.bounce(); };
addEventListener('pointerdown', unlock, true); addEventListener('keydown', (e) => {
  unlock(); if ($('hud').hidden) return; if (e.code === 'Escape') greets(false); if (e.target === $('chatText')) return; if (KEYS[e.code]) { e.preventDefault(); held.add(e.code); } if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) jump(); } if (!e.repeat && e.code === 'KeyH') greets($('greets').hidden); if (!e.repeat && e.code === 'KeyT' && others.length) { e.preventDefault(); greets(true, true); } if (!$('greets').hidden && /^Digit[1-8]$/.test(e.code)) speak({ e: +e.code[5] - 1 }); if (!e.repeat && (e.code === 'KeyE' || e.code === 'Enter')) { e.preventDefault(); enter(); }
});
addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear());
C.onpointerdown = (e) => { if ($('hud').hidden) return; greets(false); if (e.pointerType === 'mouse' && document.pointerLockElement !== C) C.requestPointerLock?.()?.catch?.(() => {}); if (drag < 0) { drag = e.pointerId; x0 = e.clientX; y0 = e.clientY; try { C.setPointerCapture(drag); } catch { /* 마우스가 이미 잡힌 때 */ } } };
C.onpointermove = (e) => { if ($('hud').hidden) return; if (document.pointerLockElement === C) return look(e.movementX, e.movementY, 0.0024); if (e.pointerId === drag) { look(e.clientX - x0, e.clientY - y0, 0.0055); x0 = e.clientX; y0 = e.clientY; } };
C.onpointerup = C.onpointercancel = (e) => { if (e.pointerId === drag) drag = -1; };
$('jumpBtn').onpointerdown = (e) => { e.preventDefault(); jump(); }; $('enter').onclick = $('sign').onclick = enter;
function steer() { const on = (k) => [...held].some((c) => KEYS[c] === k), f = on('f') - on('b') - stick.dy, r = on('r') - on('l') + stick.dx; me.ctl = { x: f * Math.cos(me.a) - r * Math.sin(me.a), z: f * Math.sin(me.a) + r * Math.cos(me.a) }; }

// ---------- 낮밤과 계절 ----------
const [seasonIs, dayIs] = location.hash.slice(1).split(','), season = SEASON[seasonIs] ? seasonIs : seasonAt(new Date()); // 시험할 때만: index.html#fall,0.8 처럼 계절과 때를 정한다
const today = () => dayAt(dayIs ? +dayIs * DAY : Date.now());
function clock(day) { const s = SEASON[season][0] + day.icon; if ($('sky').textContent === s) return; $('sky').textContent = s; $('sky').title = `${SEASON[season][1]} ${day.name}`; $('sky').setAttribute('aria-label', $('sky').title); }

let prev = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - prev) / 1000); prev = now; acc += dt; steer();
  while (acc >= DT) { acc -= DT; walker.step(); } sign(); if (walker.t + out.t > 14) $('keys').style.opacity = 0; const day = today(); clock(day); (walker === out ? view : indoor).draw(walker, dt, network(now, dt), hi, day);
}
await document.fonts.load('56px Jua', '게임방' + [...town.doors, ...town.signs].map((d) => d.name).join('')).catch(() => {});
view = new View(C, town, season); if (club?.g) view.paint(houseOf(club.members.find((m) => m.user_id === club.me.id)?.room)); openWear = initDress(() => myChar, picks); openStore = initStore(() => club, repaint, back); picks(); $('count').textContent = `🎮 놀이 ${town.doors.filter((d) => d.k === 'game').length}개`; menu(false); $('greetBtn').hidden = !others.length; requestAnimationFrame(frame); if (inside === 'inside') goHome(host); if (club && !others.length && !from) say(club.g ? '우리 마당 초대 코드로 친구를 부르면 마을에서 만날 수 있어요!' : '우리 마당 모임에 들어가면 마을에서 친구를 만날 수 있어요!'); refresh(); setInterval(refresh, 60000); sharePet().catch((e) => console.warn('꼬꼬를 적어 두지 못함', e));
