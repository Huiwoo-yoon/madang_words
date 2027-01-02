// 다른 집에 놀러 가기: 우리 마당 모임 친구의 강아지를 만나서 논다. 내 강아지 정보는 내 미니룸 칸(room.dogs)에 올려 둔다. 규칙은 dogs.js
import { DOGS, SEX, DOG_STAGES } from './pet.js?v=015fdb33';
import { PLAYS, LOVE, share, readShare, hearts, play, why, breed, claim } from './dogs.js?v=015fdb33';

export function initDates({ f, view, toast, keep, sfx, nameOf, onPup, onBack }) {
  const $ = (id) => document.getElementById(id), D = { on: null }; let members = [], g = null, me = null, busy = null, dirty = false; // on: 놀고 있는 { mine, pal, who }
  // 모임 사람들을 새로 읽는다. 모임이 없으면 g는 null
  async function club() { me = (await API.restore())?.id; const all = await FAPI.myGroups(); g = all.find((q) => q.id === localStorage.getItem('fr.group')) || all[0] || null; members = g ? await FAPI.members(g.id) : []; return members.filter((m) => m.user_id !== me); }
  // 내 칸에 올리기. 방은 새로 읽어서 강아지 칸만 바꾼다
  function publish() {
    dirty = true; if (busy) return busy;
    return (busy = (async () => { while (dirty) { dirty = false; await club(); const m = members.find((q) => q.user_id === me), now = share(f); if (m && (now.list.length || m.room?.dogs) && JSON.stringify(readable(m.room)) !== JSON.stringify(now)) await FAPI.updateMember(g.id, me, { room: { ...m.room, dogs: now } }); } })().catch((e) => console.warn('강아지 소식을 올리지 못함', e)).finally(() => { busy = null; }));
  }
  const readable = (room) => { const d = room?.dogs; return d && { list: (d.list || []).map(({ id, sex, kind, stage, par }) => ({ id, sex, kind, stage, par })), hearts: d.hearts, pups: d.pups }; };
  // 친구네에서 태어난 내 몫의 새끼 데려오기
  async function fetchPups() {
    try { const got = claim(f, me || (await API.restore()).id, (await club()).map((m) => readShare(m.room)), Date.now()); if (got.length) { keep(); toast('친구네에서 아기 강아지가 왔어요! 🐶', 3200); sfx.done(); onPup(got[0]); } publish(); } catch (e) { console.warn('친구 강아지 소식을 읽지 못함', e); }
  }

  const label = (d) => `${DOGS[d.kind].name} ${SEX[d.sex]} · ${DOG_STAGES[d.stage].name}`;
  async function list(mine) {
    $('pals').hidden = false; $('palList').replaceChildren(); const say = (t) => { $('palSay').textContent = t; }; if (mine.asleep) return say('쿨쿨 자고 있어요. 일어나면 놀러 가요!'); say('친구네 강아지를 찾고 있어요…');
    let pals; try { pals = await club(); } catch (e) { console.warn(e); return say('친구네 소식을 읽지 못했어요. 인터넷을 확인하고 다시 해 주세요.'); }
    if (!g) return say("첫 화면의 '우리 마당'에서 친구와 같은 모임에 들어가면 친구네 강아지를 만날 수 있어요!"); const rows = pals.flatMap((m) => readShare(m.room).list.map((d) => ({ m, d }))); if (!rows.length) return say('아직 강아지를 키우는 모임 친구가 없어요. 친구에게 강아지를 데려오라고 말해 주세요!');
    say(`${nameOf(mine)}, 누구랑 놀까?`); $('palList').replaceChildren(...rows.map(({ m, d }) => { const b = document.createElement('button'), sm = document.createElement('small'), h = hearts(f, mine, d, readShare(m.room)); b.append(`${d.sex === 'm' ? '♂' : '♀'} ${m.nickname || '친구'}네 ${label(d)}`, sm); sm.textContent = `💗 내 강아지 ${h.mine} · 친구 강아지 ${h.theirs}`; b.onclick = () => go(mine, d, m); return b; }));
  }
  function go(mine, pal, m) { D.on = { mine, pal: { ...pal, id: pal.id, temp: 20, grow: 0, water: 100, food: 100, love: 100, energy: 100, poops: [], asleep: false, ready: false }, who: m }; $('pals').hidden = true; $('hud').hidden = true; $('date').hidden = false; $('dateName').textContent = `${m.nickname || '친구'}네 ${label(pal)}`; document.body.classList.remove('halt'); sfx.bark(mine.stage > 1); show(); }
  function show() {
    const { mine, pal, who } = D.on, S = readShare(who.room), h = hearts(f, mine, pal, S), no = why(f, mine, pal, S, Date.now()); [h.mine, h.theirs].forEach((v, i) => { const d = $('likes').children[i]; d.querySelector('u').style.width = v + '%'; d.querySelector('b').textContent = `💗 ${v}`; });
    $('why').textContent = no || `서로 정말 좋아해요! 둘 다 마음이 ${LOVE}을 넘었어요`; $('love').hidden = !!no;
  }
  for (const p of PLAYS) { const b = document.createElement('button'); b.innerHTML = `${p.icon}<small>${p.name}</small>`; b.onclick = () => {
    const { mine, pal, who } = D.on, r = play(f, mine, pal, readShare(who.room), p.id); toast(r.say); if (!r.ok) return sfx.no(); keep();
    if (!r.good) { sfx.no(); view.spark('💦', 3); view.play('wiggle', pal.id); } else { sfx.bark(pal.stage > 1); for (const d of [mine, pal]) view.play(p.id === 'run' ? 'run' : 'happy', d.id); view.spark('💗'); if (p.id === 'ball') view.toss = 2.4; if (p.id === 'snack') sfx.eat(); } show(); }; $('plays').append(b); }
  $('love').onclick = async () => {
    const { mine, pal, who } = D.on; $('love').hidden = true; for (const d of [mine, pal]) view.play('run', d.id); view.spark('💗', 14); sfx.boost(); const pup = breed(f, mine, pal, readShare(who.room), who.user_id, Date.now()); if (!pup) return show(); keep(); await new Promise((ok) => setTimeout(ok, 2600)); await publish(); back(); sfx.done(); toast(`아기 강아지가 태어났어요! ${who.nickname || '친구'}네에도 한 마리 가요 🐶`, 4200); onPup(pup);
  };
  function back() { D.on = null; $('date').hidden = true; onBack(); publish(); }
  $('home').onclick = back; $('closePals').onclick = () => { $('pals').hidden = true; };
  return Object.assign(D, { list, publish, fetchPups });
}
