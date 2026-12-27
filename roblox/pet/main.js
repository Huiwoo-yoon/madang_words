import { KINDS, STAGES, NEEDS, load, save, catchUp, care, paused, troubles, needsOf, stageOf, grown } from './pet.js?v=8ed3c77f';
import { View } from './view.js?v=8ed3c77f';
import { sfx, unlock, setMuted, muted } from '../sound.js?v=8ed3c77f';

const $ = (id) => document.getElementById(id), hex = (n) => '#' + n.toString(16).padStart(6, '0'), NAMES = ['삐약이', '콩이', '몽실이', '꼬꼬', '별이', '보들이'];
const s = load(localStorage, Date.now()), away = catchUp(s, Date.now()), view = new View($('c')); let playing = false, last = {}, said = '';
const nameOf = () => (s.stage ? s.name || KINDS[s.kind].name : '달걀'), keep = () => save(localStorage, s), big = () => s.stage > 1;
const put = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };
const span = (sec) => { const m = Math.ceil(sec / 60); return m < 60 ? `${m}분` : `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}`; };

// ---------- 메뉴 ----------
function menu() {
  playing = false; $('hud').hidden = true; $('menu').hidden = false; $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; keep();
  $('now').textContent = s.ready ? (s.stage ? '🥚 알을 낳으려고 해요!' : '🐣 달걀이 곧 깨질 것 같아요!') : paused(s) ? `⏸ ${nameOf()}: "${troubles(s)[0].say}"` : s.stage ? `🐥 ${nameOf()} · ${stageOf(s).name}` : '🥚 달걀을 품고 있어요';
}
$('start').onclick = () => { unlock(); playing = true; $('menu').hidden = true; $('hud').hidden = false; last = {}; if (away.gap > 600 && s.stage) { toast(`${nameOf()}가 기다렸어요! 반가워요!`.replace(/([가-힣])가 /, (_, c) => c + ((c.charCodeAt(0) - 0xac00) % 28 ? '이 ' : '가 ')), 2600); if (!paused(s) && !s.asleep) view.play('happy'); away.gap = 0; } if (s.stage && !s.asleep) sfx.chirp(big()); };
$('quit').onclick = menu; $('mute').onclick = () => { setMuted(!muted); $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; };

// ---------- 돌보기 ----------
let toastT = 0;
function toast(t, ms = 1700) { $('toast').textContent = t; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), ms); }
function act(id, i) {
  const stage = s.stage, r = care(s, id, i); if (!r.ok) { if (r.say) toast(r.say); sfx.no(); return; } if (r.say) toast(r.say); keep();
  if (id === 'water') { view.play('drink'); sfx.plop(); } else if (id === 'food') { view.play('eat'); sfx.eat(); } else if (id === 'clean') { sfx.cp(); view.spark('✨', 5); }
  else if (id === 'love') { if (stage) { view.play('happy'); view.spark('💗'); sfx.chirp(big()); } else { view.play('wiggle'); sfx.tick(); } } else if (id === 'sleep') { sfx.potion(); if (!s.asleep) view.play('happy'); } else if (id === 'warm' || id === 'cool') sfx.tick();
  else if (id === 'open') { view.hatch(r.what === 'lay' ? 0xffe7a8 : undefined); sfx.done(); globalThis.HOST?.award('pet', r.what === 'lay' ? 1 : 0); if (r.what === 'hatch') setTimeout(() => naming(true), 1500); else setTimeout(book, 1800); }
  if (r.up === 'grow') grew(); hud();
}
function grew() { toast(`${stageOf(s).name}로 자랐어요!`.replace('닭로', '닭으로'), 3000); sfx.done(); view.build(s); view.spark('✨', 14); view.play('happy'); keep(); }
for (const b of document.querySelectorAll('[data-do]')) b.onclick = () => act(b.dataset.do); $('open').onclick = () => act('open');
$('c').onpointerdown = (e) => { if (!playing) return; const at = view.tap(e.clientX, e.clientY); if (at?.poop !== undefined) act('clean', at.poop); else if (at === 'pet') act(s.ready ? 'open' : 'love'); };

// ---------- 이름, 앨범 ----------
function naming(first) { $('nameTitle').textContent = first ? '태어났어요!' : '이름 바꾸기'; $('kindSay').textContent = `${KINDS[s.kind].name} 병아리예요. 이름을 지어 주세요!`.replace('병아리', stageOf(s).name).replace('닭예요', '닭이에요'); $('nameIn').value = s.name || NAMES[Math.floor(Math.random() * NAMES.length)]; $('naming').hidden = false; }
$('naming').firstElementChild.onsubmit = (e) => { e.preventDefault(); s.name = $('nameIn').value.trim().slice(0, 8); keep(); $('naming').hidden = true; hud(); sfx.chirp(big()); };
$('name').onclick = () => (s.stage ? naming(false) : toast('태어나면 이름을 지어요!'));
function book() {
  const got = new Set(s.album.map((a) => a.kind)); $('bookSay').textContent = s.album.length ? `닭으로 키운 친구 ${s.album.length}마리 · ${got.size}/${KINDS.length}종류` : '닭으로 키워서 새 달걀을 낳으면 여기에 남아요';
  $('kinds').replaceChildren(...KINDS.map((k, i) => { const d = document.createElement('div'), dot = document.createElement('i'); d.className = got.has(i) ? '' : 'no'; dot.style.background = got.has(i) ? hex(k.chick) : '#c5d0d9'; d.append(dot, got.has(i) ? k.name : '???'); return d; }));
  $('list').replaceChildren(...[...s.album].reverse().map((a) => { const li = document.createElement('li'), d = new Date(a.day); li.textContent = `🐔 ${a.name || KINDS[a.kind].name} (${KINDS[a.kind].name}) · ${d.getMonth() + 1}월 ${d.getDate()}일`; return li; })); $('book').hidden = false;
}
$('album').onclick = book; $('closeBook').onclick = () => { $('book').hidden = true; };

// ---------- 화면 표시 ----------
for (const n of NEEDS) { const d = document.createElement('div'); d.id = 'n-' + n.id; d.innerHTML = `${n.icon} <span>${n.name}</span><i><u></u></i>`; d.setAttribute('role', 'progressbar'); d.setAttribute('aria-label', n.name); $('needs').append(d); }
const DO = { water: ['water'], food: ['food'], clean: ['clean'], love: ['love'], energy: ['sleep'], warm: [] };
function hud() {
  const st = stageOf(s), bad = troubles(s), [lo, hi] = st.zone, deg = Math.round(s.temp * 2) / 2, cold = s.temp < lo, hot = s.temp > hi;
  put('name', s.stage ? `${nameOf()} ✏️` : '달걀', (v) => ($('name').textContent = v)); const pc = Math.floor(grown(s) * 100); put('grow', `${s.stage} ${pc} ${s.ready} ${Math.ceil((st.time - s.grow) / 60)}`, () => { $('grow').firstElementChild.style.width = pc + '%'; $('grow').lastElementChild.textContent = s.ready ? '다 자랐어요!' : `${st.name} · ${span(st.time - s.grow)} 남음`; $('grow').setAttribute('aria-valuenow', pc); });
  const list = needsOf(s); for (const n of NEEDS) { const at = list.find((q) => q.id === n.id), v = at ? Math.round(at.v) : -1; put('n' + n.id, v, () => { const d = $('n-' + n.id); d.hidden = !at; d.className = v < 35 ? 'low' : v < 70 ? 'mid' : ''; d.querySelector('u').style.width = v + '%'; d.setAttribute('aria-valuenow', v); }); }
  put('temp', `${deg} ${s.stage}`, () => { const x = (t) => Math.min(100, Math.max(0, ((t - lo + 8) / (hi - lo + 16)) * 100)); $('deg').textContent = `🌡️ ${deg}°`; $('zone').style.left = x(lo) + '%'; $('zone').style.width = x(hi) - x(lo) + '%'; $('pin').style.left = x(s.temp) + '%'; $('degSay').textContent = cold ? `추워요 (${lo}~${hi}°)` : hot ? `더워요 (${lo}~${hi}°)` : '딱 좋아요!'; });
  put('help', bad.map((n) => n.say).join(' · '), (v) => { $('help').hidden = !v; $('helpSay').textContent = v; document.body.classList.toggle('halt', !!v); if (v && v !== said) sfx.no(); said = v; });
  const want = new Set(list.filter((n) => n.v < (bad.length ? 20 : 45) && !(n.id === 'energy' && s.asleep)).flatMap((n) => (n.id === 'warm' ? [cold ? 'warm' : 'cool'] : DO[n.id]))); if (s.ready) want.clear(); put('want', [...want].join(), () => { for (const b of document.querySelectorAll('[data-do]')) b.classList.toggle('want', want.has(b.dataset.do)); });
  put('ready', `${s.ready} ${s.stage} ${s.asleep}`, () => { $('open').hidden = !s.ready; $('open').textContent = s.stage ? '🥚 알 낳기' : '🐣 톡! 깨워 주기'; $('temp').hidden = s.ready; $('acts').hidden = s.ready || !s.stage; const z = document.querySelector('[data-do=sleep]'); z.innerHTML = s.asleep ? '☀️<small>깨우기</small>' : '💤<small>재우기</small>'; });
}
let prev = performance.now(), kept = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
  for (const e of catchUp(s, Date.now()).events) { if (!playing) continue; if (e === 'poop') { sfx.plop(); toast('앗, 똥을 눴어요!'); } if (e === 'wake') { toast('푹 자고 일어났어요!'); view.play('happy'); sfx.chirp(big()); } if (e === 'grow') grew(); if (e === 'ready') { sfx.boost(); toast(s.stage ? '알을 낳으려고 해요!' : '달걀이 흔들려요!', 2600); } }
  if ((kept += dt) > 5) { kept = 0; keep(); if (playing && s.stage && !s.asleep && !paused(s) && Math.random() < 0.3) sfx.chirp(big()); }
  view.draw(s, dt); if (playing) hud();
}
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
await document.fonts.load('40px Jua', '꼬꼬').catch(() => {}); menu(); requestAnimationFrame(frame);
