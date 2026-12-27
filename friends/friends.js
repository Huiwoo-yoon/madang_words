// friends.js — 🏡 우리 마당: 유치원 친구들이 이어지는 작은 모임 (블록 마당 계정으로)
// 🏠 우리 집 · 🌳 모두의 방(게시판·오늘의 질문·이어 그리기·이어 쓰기) · 📮 우체통(편지·콕 찌르기)
// 🏡 미니룸(꾸미기·방명록·발자국·기분·트로피) · 💝 추억(앨범·타임캡슐·생일) · 🧑 부모님(초대 코드·가족·속상해요)
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let ME = null, G = null, MEM = [], byId = {}, view = ['board', 'mail', 'room'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home' /* 블록 마을의 건물에서 바로 온다 */, roomOf = null, memTab = 'album', boardFilter = 'all', showAllMail = false;
const isParent = () => G && G.role === 'parent';
const STICKERS = ['😀', '😂', '🥰', '😮', '😢', '👍', '👏', '🎉', '💖', '🌈', '⭐', '🐶', '🐱', '🦄', '🍰', '⚽'];
const STAMPS = ['🌸', '🚀', '🐬', '🍓', '🎈', '🌙', '🦖', '🍀'];
const MOODS = ['😀', '😆', '🥰', '😎', '🤩', '😴', '🤔', '😢', '😡', '🤒', '🥳', '😋'];
const QUESTIONS = ['오늘 점심에 뭐 먹었어?', '요즘 제일 좋아하는 동물은?', '어젯밤 꾼 꿈을 그려 줘!', '지금 창밖 날씨는 어때?', '요즘 제일 재미있는 놀이는?',
  '유치원 때 제일 기억나는 일은?', '좋아하는 색깔과 그 이유는?', '오늘 기분을 그림으로 그려 줘!', '내가 가장 잘하는 것은?', '주말에 뭐 하고 놀았어?',
  '좋아하는 노래를 불러 줘! (목소리로)', '마법을 하나 쓸 수 있다면?', '제일 좋아하는 음식은?', '커서 되고 싶은 것은?', '요즘 읽은 책은?',
  '우리 집 자랑을 해 줘!', '친구들과 같이 가고 싶은 곳은?', '오늘 학교에서 있었던 일은?', '좋아하는 계절은?', '나만의 괴물을 그려 줘!',
  '보물이 생긴다면 무엇일까?', '제일 무서운 것은?', '오늘 고마웠던 사람은?', '동물로 변한다면 무엇이 될래?', '좋아하는 간식은?',
  '내 방에서 제일 아끼는 물건은?', '우주에 간다면 가져갈 것 하나!', '오늘 웃겼던 일은?', '친구에게 하고 싶은 말은?', '나만 아는 비밀 장소는?',
  '좋아하는 게임은?', '가족과 한 재미있는 일은?', '비가 오면 하고 싶은 것은?', '눈이 오면 하고 싶은 것은?', '케이크를 만든다면 무슨 맛?',
  '하늘을 날 수 있다면 어디로?', '오늘 배운 새로운 것은?', '내가 만든 블록 집을 자랑해 줘!', '공룡 중에 제일 좋아하는 것은?', '방학에 하고 싶은 것은?',
  '내 이름으로 삼행시!', '로봇을 만든다면 무엇을 하는 로봇?', '나의 수퍼 파워는?', '좋아하는 운동은?', '바다에 가면 하고 싶은 것은?',
  '오늘 아침에 제일 먼저 한 일은?', '키우고 싶은 반려동물은?', '내 얼굴을 그려 줘!', '좋아하는 과일은?', '친구들에게 퀴즈를 내 봐!'];
const dayNo = (d = new Date()) => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5) + d.getFullYear() * 400;
const todayQ = () => QUESTIONS[dayNo() % QUESTIONS.length];
const nm = (uid) => (byId[uid] ? byId[uid].nickname || '친구' : '(나간 사람)') + (byId[uid] && byId[uid].role === 'parent' ? ' (부모님)' : '');
// 😎 나 꾸미기 (💎로 사서 room.wear에 입어요)
// 아이템: [그림, 이름, 값, 자리]. 그림 'px:이름' = costume.js 도트 그림, 'pc:이름' = pixel.js 캐릭터, 그 밖엔 이모지
// 자리: hat(머리 위) helm(투구·두건) mask(얼굴 덮기) side(옆 리본) gl(눈) mouth(입) cheek(볼) bud(단짝) hand(손)
const ACC = {
  outfit: { title: '👕 옷 (미니룸의 나)', list: {
    tee_y: ['ot:tee_y', '노란 티셔츠', 40], tee_p: ['ot:tee_p', '분홍 티셔츠', 40], sports: ['ot:sports', '빨간 운동복', 60], school: ['ot:school', '교복', 70],
    flower: ['ot:flower', '꽃분홍 원피스', 70], sky: ['ot:sky', '하늘 원피스', 70], hanbok_m: ['ot:hanbok_m', '색동 한복', 90], hanbok_f: ['ot:hanbok_f', '분홍 치마 한복', 90],
    king: ['ot:king', '임금님 곤룡포', 150], mario: ['ot:mario', '마리오 옷', 120], luigi: ['ot:luigi', '루이지 옷', 120], steve: ['ot:steve', '스티브 옷', 120], creeper: ['ot:creeper', '크리퍼 옷', 100],
    rumi: ['ot:rumi', '루미 무대 옷', 150], mira: ['ot:mira', '미라 무대 옷', 150], zoey: ['ot:zoey', '조이 무대 옷', 150], jinu: ['ot:jinu', '진우 도포', 150],
    kuromi: ['ot:kuromi', '쿠로미 원피스', 120], melody: ['ot:melody', '마이멜로디 원피스', 120], cinna: ['ot:cinna', '시나모롤 잠옷', 100], dino: ['ot:dino', '공룡 잠옷', 100],
    space: ['ot:space', '우주복', 130], doctor: ['ot:doctor', '의사 가운', 90], chef: ['ot:chef', '요리사 옷', 80],
  } },
  hat: { title: '🎩 모자·머리', list: {
    mcap: ['px:mariocap', '마리오 모자', 90], lcap: ['px:luigicap', '루이지 모자', 90], toad: ['px:toadcap', '키노피오 버섯 모자', 80],
    diahelm: ['px:diahelm', '다이아 투구', 150, 'helm'], goldhelm: ['px:goldhelm', '금 투구', 110, 'helm'], netherhelm: ['px:netherhelm', '네더라이트 투구', 200, 'helm'],
    pumpkin: ['px:pumpkin', '조각 호박 머리', 120, 'mask'], creeper: ['px:creeperhead', '크리퍼 머리', 130, 'mask'],
    kuromi: ['px:kuromihood', '쿠로미 두건', 120, 'helm'], melody: ['px:melodyhood', '마이멜로디 두건', 120, 'helm'], cinna: ['px:cinnaears', '시나모롤 귀', 100, 'helm'],
    kittybow: ['px:kittybow', '키티 리본', 70, 'side'], purin: ['px:purinberet', '폼폼푸린 베레모', 70],
    gat: ['px:gat', '사자보이즈 갓', 130], honmoon: ['px:honmoon', '헌트릭스 혼문 티아라', 140], bee: ['px:beeband', '꿀벌 더듬이', 60],
    crown: ['👑', '왕관', 80], tophat: ['🎩', '신사 모자', 60], cap: ['🧢', '야구 모자', 40], ribbon: ['🎀', '리본', 40], grad: ['🎓', '학사모', 70], helmet: ['⛑️', '안전모', 50], flower: ['🌸', '꽃 핀', 30], star: ['⭐', '별 핀', 30],
  } },
  glasses: { title: '👓 얼굴 꾸미기', list: {
    pxshades: ['px:pxshades', '도트 선글라스', 70], heartgl: ['px:heartgl', '하트 안경', 60], ender: ['px:endereyes', '엔더맨 눈', 90],
    mustache: ['px:mustache', '마리오 콧수염', 60, 'mouth'], blush: ['px:blush', '발그레 볼터치', 30, 'cheek'],
    sun: ['🕶️', '선글라스', 50], round: ['👓', '동그란 안경', 40], goggle: ['🥽', '물안경', 60],
  } },
  hand: { title: '✋ 손에 들기', list: {
    diasword: ['px:diasword', '다이아 검', 120], diapick: ['px:diapick', '다이아 곡괭이', 100], torch: ['px:torch', '횃불', 40],
    mushroom: ['px:mushroom', '슈퍼 버섯', 60], fireflower: ['px:fireflower', '파이어 플라워', 80], superstar: ['px:superstar', '슈퍼스타', 100],
    mic: ['px:mic', '헌트릭스 마이크', 90], lightstick: ['px:lightstick', '응원봉', 70],
    balloon: ['🎈', '풍선', 20], lollipop: ['🍭', '막대 사탕', 20], wand: ['🪄', '요술 지팡이', 60], sunflower: ['🌻', '해바라기', 30],
  } },
  buddy: { title: '🐾 단짝 친구', list: {
    mario: ['pc:kid', '마리오', 150], yoshi: ['pc:dragon', '요시', 130], bowser: ['pc:bowser', '쿠파', 160], boo: ['px:boo', '부끄부끄', 90],
    steve: ['pc:grandpa', '스티브', 150], creeperbud: ['pc:robot', '크리퍼', 120], villager: ['pc:boss', '마을 주민', 100], slime: ['px:slime', '슬라임', 70], bee: ['px:bee', '꿀벌', 70], axolotl: ['px:axolotl', '아홀로틀', 90],
    rumi: ['pc:hero', '루미', 160], mira: ['pc:wizard', '미라', 160], zoey: ['pc:ninja', '조이', 160], jinu: ['pc:saja', '진우', 160], derpy: ['pc:tiger', '더피 (호랑이)', 120], magpie: ['px:magpie', '까치', 80],
    kitty: ['px:kitty', '헬로키티', 120], melodyb: ['px:melody', '마이멜로디', 120], kuromib: ['px:kuromi', '쿠로미', 120], cinnab: ['px:cinna', '시나모롤', 120], purinb: ['px:purin', '폼폼푸린', 110],
    dog: ['🐶', '강아지', 60], cat: ['🐱', '고양이', 60], bunny: ['🐰', '토끼', 60], chick: ['🐣', '병아리', 40], unicorn: ['🦄', '유니콘', 100], dragon: ['🐉', '용', 120], dino: ['🦖', '공룡', 90], penguin: ['🐧', '펭귄', 70],
  } },
  frame: { title: '🖼 테두리', list: {
    blue: ['🔵', '파란 테', 30], pink: ['🩷', '분홍 테', 30], mint: ['🟢', '민트 테', 30], gold: ['🟡', '금빛 테', 80], rainbow: ['🌈', '무지개 테', 100],
    grass: ['🟩', '잔디 블록 테', 60], brick: ['🧱', '마리오 벽돌 테', 60], honmoon: ['🟣', '혼문 빛 테', 120], sakura: ['🌸', '벚꽃 테', 70], kuromi: ['🖤', '쿠로미 테', 70], diamond: ['💎', '다이아 테', 150],
  } },
};
const SLOTS = ['outfit', 'hat', 'glasses', 'hand', 'buddy', 'frame'];
const POS = { hat: 'hat', glasses: 'gl', hand: 'hand', buddy: 'bud' };
// 그림 글자: 'px:' / 'pc:' 는 <img>, 아니면 이모지 그대로
const pic = (ic) => (ic.startsWith('ot:') ? `<img class="pxi" alt="" src="${Minimi.thumb(ic.slice(3))}">` : ic.startsWith('px:') ? `<img class="pxi" alt="" src="${Costume.url(ic.slice(3))}">` : ic.startsWith('pc:') ? `<img class="pxi" alt="" src="${Pixel.url(ic.slice(3))}">` : ic);
const AVA_PX = { 1: 26, 2: 42, 3: 58, 4: 84, 5: 120 };
// 얼굴: 내가 그린 얼굴(room.face)이 있으면 그것, 없으면 게임 캐릭터. 그 위에 꾸미기를 얹어요
function avatarOf(m, s = 2) {
  const px = AVA_PX[s] || 42, R = (m && m.room) || {}, w = R.wear || {};
  const face = R.face ? `<span class="media face" data-media="${R.face}"></span>` : Pixel.img((m && m.character) || 'kid', s, true);
  const put = (slot) => { const it = w[slot] && ACC[slot].list[w[slot]]; return it ? `<i class="acc ${it[3] || POS[slot]} ${/^p[xc]:/.test(it[0]) ? 'img' : ''}">${pic(it[0])}</i>` : ''; };
  return `<span class="ava ${w.frame ? 'fr-' + w.frame : ''} ${R.face ? 'drawn' : ''}" style="--s:${px}px">${face}${put('buddy')}${put('hand')}${put('glasses')}${put('hat')}</span>`;
}
// 🧍 미니미 (미니룸의 나, 몸 전체): 그린 얼굴을 먼저 불러 둬요
async function minimiOf(m, pose, mood) {
  const f = m && m.room && m.room.face;
  if (f) { try { await Minimi.loadFace(f, mediaCache[f] || (mediaCache[f] = await FAPI.media(f))); } catch {} }
  return Minimi.render(m, { pose, mood, ACC });
}
const POSES = [['stand', '🧍 서기'], ['wave', '👋 손 흔들기'], ['cheer', '🙌 만세'], ['sit', '🪑 앉기'], ['sleep', '😴 잠자기']];
const ava = (uid, s = 2) => (byId[uid] ? avatarOf(byId[uid], s) : '👤');
function when(t) {
  const d = new Date(t), s = (Date.now() - d) / 1000;
  if (s < 60) return '방금'; if (s < 3600) return Math.floor(s / 60) + '분 전'; if (s < 86400) return Math.floor(s / 3600) + '시간 전';
  if (s < 172800) return '어제'; return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.remove('hidden'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add('hidden'), 2500); }
const openModal = (html) => { $('mbox').innerHTML = html; $('modal').classList.remove('hidden'); hydrate($('mbox')); };
const closeModal = () => { $('modal').classList.add('hidden'); $('mbox').onclick = null; };
const showErr = (e) => { console.warn(e); toast('⚠️ ' + (e.message || e)); };

// ---------- 그림·목소리·사진 보여 주기 (필요할 때 불러와요) ----------
const mediaCache = {};
// 화면이 바뀌면 새로 생긴 그림·얼굴을 알아서 불러와요
let hyT = 0; new MutationObserver(() => { clearTimeout(hyT); hyT = setTimeout(() => hydrate(), 30); }).observe(document.body, { childList: true, subtree: true });
const mediaSlot = (id) => (id ? `<div class="media" data-media="${id}">…</div>` : '');
async function hydrate(root = document) {
  for (const el of root.querySelectorAll('[data-media]:not(.done)')) {
    el.classList.add('done');
    const id = +el.dataset.media;
    try {
      const d = mediaCache[id] || (mediaCache[id] = await FAPI.media(id));
      el.innerHTML = !d ? '' : d.startsWith('data:audio') ? `<audio controls src="${d}"></audio>` : `<img src="${d}" alt="그림">`;
    } catch { el.textContent = '(못 불러왔어요)'; }
  }
}

// ---------- ✏️ 쓰기 창 (글·그림·목소리·사진) ----------
// opts: { title, placeholder, photo, needMedia, extra(html), onSend(payload, box) }
function compose(opts) {
  const st = { body: '', media: null, kind: null };
  const render = () => {
    openModal(`<h2>${opts.title}</h2>${opts.extra || ''}
      <textarea id="cBody" maxlength="${opts.max || 300}" placeholder="${opts.placeholder || '하고 싶은 말을 써요 (그림이나 목소리만 보내도 돼요)'}">${esc(st.body)}</textarea>
      <div class="tools"><button data-a="draw">🎨 그림</button><button data-a="voice">🎤 목소리</button>${opts.photo ? '<button data-a="photo">📷 사진</button>' : ''}
        ${st.media ? `<button data-a="del">🗑 ${st.kind === 'voice' ? '목소리' : '그림'} 빼기</button>` : ''}</div>
      <div class="attach">${!st.media ? '' : st.kind === 'voice' ? `<audio controls src="${st.media}"></audio>` : `<img src="${st.media}">`}</div>
      <div class="row"><button class="btn primary" data-a="send">📨 보내기</button><button class="btn" data-a="cancel">닫기</button></div>`);
    if (opts.afterRender) opts.afterRender(st);
    $('mbox').onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (opts.onClick && opts.onClick(e, st)) return;
      st.body = $('cBody').value;
      const a = b.dataset.a;
      if (a === 'draw') { const d = await Media.draw(st.kind === 'draw' ? st.media : null); if (d) { st.media = d; st.kind = 'draw'; } render(); }
      if (a === 'voice') { const d = await Media.voice(); if (d) { st.media = d; st.kind = 'voice'; } render(); }
      if (a === 'photo') { const d = await Media.photo(); if (d) { st.media = d; st.kind = 'photo'; } render(); }
      if (a === 'del') { st.media = null; st.kind = null; render(); }
      if (a === 'cancel') closeModal();
      if (a === 'send') {
        if (!st.body.trim() && !st.media) return toast('글이나 그림, 목소리를 넣어요');
        if (opts.needMedia && st.kind !== opts.needMedia) return toast(opts.needMedia === 'photo' ? '사진을 넣어요' : '그림을 그려요');
        b.disabled = true; b.textContent = '보내는 중…';
        try {
          const media_id = st.media ? await FAPI.addMedia(G.id, st.kind, st.media) : null;
          await opts.onSend({ body: st.body.trim(), media_id }, st);
          closeModal();
        } catch (err) { showErr(err); b.disabled = false; b.textContent = '📨 보내기'; }
      }
    };
  };
  render();
}
function pickSticker(onPick) {
  openModal(`<h2>스티커 고르기</h2><div class="stickers">${STICKERS.map((s) => `<button data-s="${s}">${s}</button>`).join('')}</div><div class="row"><button class="btn" data-x="1">닫기</button></div>`);
  $('mbox').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; closeModal(); if (b.dataset.s) onPick(b.dataset.s); };
}

// =================== 시작 ===================
async function boot() {
  try { ME = await API.restore(); } catch { ME = null; }
  await Promise.all([Iso.prepare(ITEMS), Minimi.prepare(ACC)]);
  if (!ME) { location.href = '../index.html'; return; }
  $('meBox').innerHTML = `${Pixel.img(ME.character || 'kid', 2, true)} <b>${esc(ME.nickname)}</b> · 💎 <span id="gems">${ME.points.toLocaleString('ko-KR')}</span>`;
  if (view === 'room') roomOf = ME.id;
  let groups;
  try { groups = await FAPI.myGroups(); } catch (e) { $('view').innerHTML = `<div class="card"><h2>아직 준비 중이에요</h2><p>${esc(e.message)}</p></div>`; return; }
  if (!groups.length) return onboard();
  const saved = localStorage.getItem('fr.group');
  G = groups.find((g) => g.id === saved) || groups[0];
  G.all = groups;
  await loadGroup();
  setInterval(tick, 30000);
}
async function loadGroup() {
  localStorage.setItem('fr.group', G.id);
  MEM = await FAPI.members(G.id);
  byId = Object.fromEntries(MEM.map((m) => [m.user_id, m]));
  $('gName').textContent = G.name;
  $('nav').classList.remove('hidden');
  $('navParent').classList.toggle('hidden', !isParent());
  drawMe();
  FAPI.updateMember(G.id, ME.id, { last_seen: new Date().toISOString() }).catch(() => {});
  await tick(true);
  go(view);
}
function drawMe() { $('meBox').innerHTML = `${ava(ME.id, 1)} <b>${esc(ME.nickname)}</b> · 💎 <span id="gems">${ME.points.toLocaleString('ko-KR')}</span>`; hydrate($('meBox')); }
async function tick(noSeen) {
  if (!G) return;
  if (!noSeen) FAPI.updateMember(G.id, ME.id, { last_seen: new Date().toISOString() }).catch(() => {});
  try {
    const ls = await FAPI.letters(G.id), n = ls.filter((l) => l.recipient === ME.id && !l.read_at).length;
    $('unread').textContent = n; $('unread').classList.toggle('hidden', !n);
  } catch {}
}
function go(v) {
  view = v;
  document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.go === v));
  ({ home, board, mail, room, memory, parent }[v] || home)().then(() => hydrate()).catch(showErr);
}
$('nav').onclick = (e) => { const b = e.target.closest('[data-go]'); if (b) { if (b.dataset.go === 'room') roomOf = ME.id; go(b.dataset.go); } };
$('modal').onclick = (e) => { if (e.target.id === 'modal') closeModal(); };

// ---------- 처음: 모임 만들기 · 들어가기 ----------
function onboard() {
  $('view').innerHTML = `<div class="card hero"><div class="big">🏡</div><h1>우리 마당에 어서 와요!</h1>
      <p>유치원 친구들이 멀리 있어도 편지를 주고받고, 서로의 방에 놀러 가는 곳이에요.<br>초대받은 친구와 부모님만 들어올 수 있어요.</p></div>
    <div class="two">
      <div class="card"><h2>🔑 초대 코드로 들어가기</h2><p class="hint">부모님께 받은 6글자 코드를 넣어요.</p>
        <input id="jCode" maxlength="6" placeholder="예: AB3K7Q" class="code">
        <div class="row"><label><input type="radio" name="jRole" value="kid" checked> 🧒 아이예요</label><label><input type="radio" name="jRole" value="parent"> 🧑 부모님이에요</label></div>
        <button class="btn primary" id="jBtn">들어가기</button></div>
      <div class="card"><h2>🧑 부모님: 새 모임 만들기</h2><p class="hint">모임을 만들면 초대 코드가 나와요. 그 코드를 친구들과 부모님께 알려 주세요.</p>
        <input id="cName" maxlength="20" placeholder="모임 이름 (예: 해바라기반 친구들)">
        <button class="btn primary" id="cBtn">모임 만들기</button></div></div>`;
  $('jBtn').onclick = async () => {
    try { await FAPI.joinGroup($('jCode').value, document.querySelector('[name=jRole]:checked').value); location.reload(); } catch (e) { showErr(e); }
  };
  $('cBtn').onclick = async () => {
    const name = $('cName').value.trim(); if (!name) return toast('모임 이름을 써요');
    try { const r = await FAPI.createGroup(name); localStorage.setItem('fr.group', r.id); alert(`모임을 만들었어요!\n초대 코드: ${r.code}\n이 코드를 친구들과 부모님께 알려 주세요. (부모님 칸에서 언제든 다시 볼 수 있어요)`); location.reload(); } catch (e) { showErr(e); }
  };
}

// =================== 🏠 우리 집 ===================
async function home() {
  const [letters, posts, caps] = await Promise.all([FAPI.letters(G.id), FAPI.posts(G.id), FAPI.capsules(G.id)]);
  const unread = letters.filter((l) => l.recipient === ME.id && !l.read_at);
  const answers = posts.filter((p) => p.kind === 'answer' && p.qdate === FAPI.today() && !p.hidden);
  const md = FAPI.today().slice(5), bday = MEM.filter((m) => m.birthday === md);
  const opened = caps.filter((c) => c.open_at === FAPI.today());
  const online = MEM.filter((m) => m.user_id !== ME.id && Date.now() - new Date(m.last_seen) < 3 * 60000);
  $('view').innerHTML = `
    <div class="card hello">${ava(ME.id, 4)}<div><h1>안녕, ${esc(ME.nickname)}!</h1><p>${esc(G.name)}에서 친구들이 기다리고 있어요.</p>
      <div class="row wrap"><button class="btn" data-face="1">🎨 내 얼굴 그리기</button><button class="btn" data-dress="1">😎 나 꾸미기</button></div></div></div>
    <div class="tiles">
      <button class="tile ${unread.length ? 'hot' : ''}" data-to="mail"><div class="big">${unread.length ? '💌' : '📭'}</div><b>${unread.length ? `새 편지 ${unread.length}통!` : '새 편지가 없어요'}</b></button>
      <button class="tile" data-to="board"><div class="big">❓</div><b>오늘의 질문</b><small>${esc(todayQ())}</small><small>${answers.length}명이 대답했어요</small></button>
      ${bday.map((m) => `<button class="tile hot" data-letter="${m.user_id}"><div class="big">🎂</div><b>오늘은 ${esc(m.nickname)} 생일!</b><small>축하 편지를 보내요</small></button>`).join('')}
      ${opened.length ? `<button class="tile hot" data-to="memory" data-mt="capsule"><div class="big">⏳</div><b>타임캡슐이 열렸어요!</b><small>${opened.length}개</small></button>` : ''}
    </div>
    <div class="card"><h2>👫 우리 친구들</h2><div class="friends">${MEM.filter((m) => m.user_id !== ME.id).map((m) => `
      <div class="friend">${ava(m.user_id, 3)}${online.includes(m) ? '<i class="on" title="지금 들어와 있어요"></i>' : ''}<b>${esc(nm(m.user_id))}</b>
        <div class="row"><button class="btn tiny" data-room="${m.user_id}">🏡 놀러 가기</button>${m.role === 'kid' || isParent() ? `<button class="btn tiny" data-poke="${m.user_id}">💌 보고 싶어</button>` : ''}</div></div>`).join('') || '<p>아직 친구가 없어요. 부모님께 초대 코드를 받아 친구들을 불러요!</p>'}</div>
      ${online.length ? `<p class="note">🟢 지금 ${online.map((m) => esc(m.nickname)).join(', ')}이(가) 들어와 있어요! <a class="btn tiny primary" href="../math50/world.html">🌍 만들기 땅에서 같이 놀기</a></p>` : ''}</div>`;
  $('view').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mt) memTab = b.dataset.mt;
    if (b.dataset.to) go(b.dataset.to);
    if (b.dataset.room) { roomOf = b.dataset.room; go('room'); }
    if (b.dataset.poke) poke(b.dataset.poke);
    if (b.dataset.letter) writeLetter(b.dataset.letter);
    if (b.dataset.face) drawFace();
    if (b.dataset.dress) dressUp();
  };
}

// ---------- 🎨 내 얼굴 그리기 ----------
// 그린 얼굴은 모든 화면에서 내 얼굴이 돼요. 다시 그리면 예전 그림은 '내 얼굴 그림 모음'에 남아요
async function drawFace() {
  const R = myRoom();
  const old = R.face ? await FAPI.media(R.face).catch(() => null) : null;
  const img = await Media.draw(old, { square: true, guide: true, title: '🎨 내 얼굴 그리기', tip: '동그라미 안에 내 얼굴을 그려요. 머리 모양, 눈, 코, 입, 좋아하는 표정까지!' });
  if (!img) return;
  try {
    const id = await FAPI.addMedia(G.id, 'draw', img);
    mediaCache[id] = img;
    R.face = id; R.faces = [...(R.faces || []), { id, d: FAPI.today() }].slice(-24);
    await saveRoom(R); drawMe(); toast('🎨 내 얼굴이 생겼어요! 친구들도 이 얼굴로 나를 봐요'); go(view);
  } catch (e) { showErr(e); }
}
const myRoom = () => (byId[ME.id].room = fixRoom(Object.assign({ wall: 'plain', floor: 'wood', owned: {}, placed: [] }, byId[ME.id].room || {})));

// ---------- 😎 나 꾸미기 (💎 가게) ----------
function dressUp() {
  const R = myRoom(); R.wear = R.wear || {};
  const sec = (slot) => { const a = ACC[slot];
    return `<h3>${a.title}</h3><div class="shopgrid">${Object.entries(a.list).map(([k, [ic, name, price]]) => { const own = R.owned['acc:' + slot + ':' + k], on = R.wear[slot] === k;
      return `<button class="shopit ${on ? 'on' : ''}" data-slot="${slot}" data-k="${k}">${slot === 'frame' ? `<span class="swatch-ava fr-${k}"></span>` : pic(ic)}<b>${name}</b><small>${on ? '입는 중 (누르면 벗기)' : own ? '입기' : '💎 ' + price}</small></button>`; }).join('')}</div>`; };
  openModal(`<h2>😎 나 꾸미기</h2><div class="dress-preview">${ava(ME.id, 5)}<img class="minimi-prev" id="mmPrev" alt=""></div><p class="hint center">왼쪽은 글·편지에 보이는 내 얼굴, 오른쪽은 미니룸의 나예요</p>
    <div class="row wrap center-row"><button class="btn" data-face="1">🎨 ${R.face ? '얼굴 다시 그리기' : '내 얼굴 그리기'}</button>${R.face ? '<button class="btn" data-char="1">🎮 게임 캐릭터 얼굴로</button>' : ''}</div>
    ${(R.faces || []).length > (R.face ? 1 : 0) ? `<p class="hint">🖼 예전에 그린 얼굴로 바꾸기</p><div class="row wrap center-row">${R.faces.slice().reverse().filter((f) => f.id !== R.face).map((f) => `<button class="pickface" data-useface="${f.id}"><span class="media" data-media="${f.id}"></span></button>`).join('')}</div>` : ''}
    <p class="hint">💎 에메랄드로 사요 (지금 💎 ${ME.points.toLocaleString('ko-KR')}). 한 번 산 것은 언제든 다시 입을 수 있어요.</p>
    ${SLOTS.map(sec).join('')}<div class="row"><button class="btn" data-x="1">닫기</button></div>`);
  minimiOf(byId[ME.id], R.pose).then((c) => { if ($('mmPrev')) $('mmPrev').src = c.toDataURL(); });
  $('mbox').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.x) { closeModal(); return go(view); }
    if (d.face) { closeModal(); return drawFace(); }
    try {
      if (d.char) { R.face = null; await saveRoom(R); drawMe(); return dressUp(); }
      if (d.useface) { R.face = R.faces.find((f) => String(f.id) === d.useface).id; await saveRoom(R); drawMe(); return dressUp(); }
      if (d.slot) {
        const key = 'acc:' + d.slot + ':' + d.k, price = ACC[d.slot].list[d.k][2];
        if (R.wear[d.slot] === d.k) R.wear[d.slot] = null;
        else {
          if (!R.owned[key]) {
            const p = await API.restore();
            if (p.points < price) return toast('💎 에메랄드가 모자라요. 블록 마당 놀이로 모아 와요!');
            if (!confirm(`💎 ${price}로 ${ACC[d.slot].list[d.k][1]}을(를) 살까요?`)) return;
            p.points -= price; await API.saveProfile(p); ME.points = p.points; R.owned[key] = 1;
          }
          R.wear[d.slot] = d.k;
        }
        await saveRoom(R); drawMe(); dressUp();
      }
    } catch (err) { showErr(err); }
  };
}
async function poke(uid) {
  try { await FAPI.sendLetter(G.id, { recipient: uid, kind: 'poke', body: '보고 싶어!', stamp: '💌' }); toast(`💌 ${byId[uid].nickname}에게 "보고 싶어"를 보냈어요`); } catch (e) { showErr(e); }
}

// =================== 🌳 모두의 방 (게시판) ===================
async function board() {
  const [posts] = await Promise.all([FAPI.posts(G.id)]);
  const visible = posts.filter((p) => !p.hidden || isParent());
  const roots = visible.filter((p) => !p.parent_id && p.kind !== 'album');
  const kids = (id) => visible.filter((p) => p.parent_id === id).reverse();
  const reactions = await FAPI.reactions(visible.map((p) => p.id));
  const tq = FAPI.today(), answers = roots.filter((p) => p.kind === 'answer' && p.qdate === tq);
  const list = roots.filter((p) => (boardFilter === 'all' ? !(p.kind === 'answer' && p.qdate === tq) : boardFilter === 'answer' ? p.kind === 'answer' && p.qdate !== tq : p.kind === boardFilter));
  $('view').innerHTML = `
    <div class="card question"><div class="big">❓</div><div><small>오늘의 질문</small><h2>${esc(todayQ())}</h2>
      <button class="btn primary" data-act="answer">✏️ 나도 대답하기</button></div></div>
    <div class="feed">${answers.map((p) => postCard(p, kids(p.id), reactions)).join('') || '<p class="hint center">아직 아무도 대답하지 않았어요. 첫 번째로 대답해 볼까요?</p>'}</div>
    <div class="card"><div class="row wrap">
      <button class="btn primary" data-act="post">✏️ 글 쓰기</button><button class="btn" data-act="relay">🖍 이어 그리기 시작</button><button class="btn" data-act="story">📖 이어 쓰기 이야기 시작</button></div>
      <div class="chips">${[['all', '모두'], ['answer', '지난 질문 대답'], ['relay', '🖍 이어 그리기'], ['story', '📖 이어 쓰기']].map(([k, t]) => `<button class="${boardFilter === k ? 'on' : ''}" data-f="${k}">${t}</button>`).join('')}</div></div>
    <div class="feed">${list.map((p) => postCard(p, kids(p.id), reactions)).join('') || '<p class="hint center">아직 글이 없어요.</p>'}</div>
    <p class="hint center">🧑 부모님도 함께 보는 곳이에요. 서로 고운 말을 써요.</p>`;
  hydrate();
  $('view').onclick = (e) => postClick(e, () => board());
}
function postCard(p, kids, reactions) {
  const mine = p.author === ME.id, canMod = mine || isParent();
  const rs = reactions.filter((r) => r.post_id === p.id), counts = {};
  rs.forEach((r) => { counts[r.sticker] = counts[r.sticker] || { n: 0, me: false }; counts[r.sticker].n++; if (r.user_id === ME.id) counts[r.sticker].me = true; });
  const tag = { answer: `❓ ${p.qdate === FAPI.today() ? '오늘' : esc(p.qdate)}의 질문`, relay: '🖍 이어 그리기', story: '📖 이어 쓰기', album: '📷 앨범' }[p.kind] || '';
  let body = `${p.body ? `<p class="body">${esc(p.body)}</p>` : ''}${mediaSlot(p.media_id)}`;
  if (p.kind === 'relay') body += kids.filter((c) => c.kind === 'relay').map((c) => `<div class="chain"><small>${ava(c.author, 1)} ${esc(nm(c.author))}가 이어 그렸어요</small>${mediaSlot(c.media_id)}</div>`).join('');
  if (p.kind === 'story') body += kids.filter((c) => c.kind === 'story').map((c) => `<p class="body cont"><small>${ava(c.author, 1)} ${esc(nm(c.author))}:</small> ${esc(c.body)}</p>${mediaSlot(c.media_id)}`).join('');
  const comments = kids.filter((c) => c.kind === 'comment' && (!c.hidden || isParent()));
  return `<div class="post ${p.hidden ? 'hiddenpost' : ''}" data-id="${p.id}">
    <div class="ph">${ava(p.author)} <b>${esc(nm(p.author))}</b> <small>${when(p.created_at)}</small> ${tag ? `<span class="tag">${tag}</span>` : ''}${p.hidden ? ' <span class="tag">🙈 숨긴 글 (부모님만 보여요)</span>' : ''}</div>
    ${body}
    <div class="reacts">${Object.entries(counts).map(([s, c]) => `<button class="${c.me ? 'me' : ''}" data-react="${p.id}" data-s="${s}">${s} ${c.n}</button>`).join('')}<button data-pick="${p.id}">＋😀</button></div>
    ${comments.map((c) => `<div class="comment">${ava(c.author, 1)} <b>${esc(nm(c.author))}</b> <small>${when(c.created_at)}</small>${c.hidden ? ' 🙈' : ''} ${esc(c.body)}${mediaSlot(c.media_id)}
      ${c.author === ME.id || isParent() ? `<button class="x" data-del="${c.id}" title="지우기">✕</button>` : ''}</div>`).join('')}
    <div class="row wrap acts"><button class="btn tiny" data-reply="${p.id}">💬 답글</button>
      ${p.kind === 'relay' ? `<button class="btn tiny primary" data-relay="${p.id}">🖍 이어 그리기</button>` : ''}
      ${p.kind === 'story' ? `<button class="btn tiny primary" data-story="${p.id}">✏️ 이어 쓰기</button>` : ''}
      ${!mine ? `<button class="btn tiny" data-report="${p.id}">😢 속상해요</button>` : ''}
      ${isParent() ? `<button class="btn tiny" data-hide="${p.id}" data-h="${p.hidden ? 0 : 1}">${p.hidden ? '🙉 다시 보이기' : '🙈 숨기기'}</button>` : ''}
      ${canMod ? `<button class="btn tiny" data-del="${p.id}">🗑 지우기</button>` : ''}</div></div>`;
}
async function postClick(e, again) {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  try {
    if (d.f) { boardFilter = d.f; return again(); }
    if (d.act === 'answer') return compose({ title: `❓ ${todayQ()}`, onSend: async (x) => { await FAPI.addPost(G.id, { kind: 'answer', qdate: FAPI.today(), ...x }); again(); } });
    if (d.act === 'post') return compose({ title: '✏️ 모두에게 글 쓰기', photo: isParent(), onSend: async (x) => { await FAPI.addPost(G.id, { kind: 'post', ...x }); again(); } });
    if (d.act === 'relay') {
      const img = await Media.draw(); if (!img) return;
      const media_id = await FAPI.addMedia(G.id, 'draw', img);
      await FAPI.addPost(G.id, { kind: 'relay', body: '이어서 그려 줘!', media_id }); return again();
    }
    if (d.act === 'story') return compose({ title: '📖 이야기의 첫 부분을 써요', placeholder: '옛날 옛날에…', onSend: async (x) => { await FAPI.addPost(G.id, { kind: 'story', ...x }); again(); } });
    if (d.react) { await FAPI.toggleReaction(+d.react, d.s, !b.classList.contains('me')); return again(); }
    if (d.pick) return pickSticker(async (s) => { await FAPI.toggleReaction(+d.pick, s, true); again(); });
    if (d.reply) return compose({ title: '💬 답글 달기', onSend: async (x) => { await FAPI.addPost(G.id, { kind: 'comment', parent_id: +d.reply, ...x }); again(); } });
    if (d.relay) {
      const posts = await FAPI.posts(G.id), chain = [posts.find((p) => p.id === +d.relay), ...posts.filter((p) => p.parent_id === +d.relay && p.kind === 'relay').reverse()];
      const lastImg = await FAPI.media(chain[chain.length - 1].media_id);
      const img = await Media.draw(lastImg); if (!img) return;
      const media_id = await FAPI.addMedia(G.id, 'draw', img);
      await FAPI.addPost(G.id, { kind: 'relay', parent_id: +d.relay, media_id }); return again();
    }
    if (d.story) return compose({ title: '✏️ 이야기를 이어 써요', placeholder: '그래서…', onSend: async (x) => { await FAPI.addPost(G.id, { kind: 'story', parent_id: +d.story, ...x }); again(); } });
    if (d.report) return report('post', +d.report);
    if (d.hide) { await FAPI.setHidden(+d.hide, d.h === '1'); return again(); }
    if (d.del) { if (confirm('지울까요?')) { await FAPI.deletePost(+d.del); again(); } }
  } catch (err) { showErr(err); }
}
function report(target, id) {
  openModal(`<h2>😢 속상해요</h2><p>이 글 때문에 마음이 속상했나요? 부모님께 알려 드릴게요.</p>
    <textarea id="rNote" maxlength="200" placeholder="왜 속상했는지 써도 돼요 (안 써도 돼요)"></textarea>
    <div class="row"><button class="btn primary" data-ok="1">부모님께 알리기</button><button class="btn" data-x="1">그만두기</button></div>`);
  $('mbox').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ok) { try { await FAPI.report(G.id, target, id, $('rNote').value); toast('부모님께 알렸어요. 말해 줘서 고마워요 💖'); } catch (err) { showErr(err); } }
    closeModal();
  };
}

// =================== 📮 우체통 ===================
async function mail() {
  const ls = await FAPI.letters(G.id);
  const inbox = ls.filter((l) => l.recipient === ME.id), sent = ls.filter((l) => l.sender === ME.id);
  const others = isParent() && showAllMail ? ls.filter((l) => l.recipient !== ME.id && l.sender !== ME.id) : [];
  const card = (l, dir) => `<button class="letter ${dir === 'in' && !l.read_at ? 'new' : ''}" data-open="${l.id}">
    <span class="stamp">${l.stamp || '✉️'}</span><span>${dir === 'in' ? `${ava(l.sender, 1)} ${esc(nm(l.sender))}에게서` : dir === 'out' ? `${ava(l.recipient, 1)} ${esc(nm(l.recipient))}에게` : `${esc(nm(l.sender))} → ${esc(nm(l.recipient))}`}</span>
    <small>${l.kind === 'poke' ? '💌 보고 싶어!' : l.media_id && !l.body ? '🎨/🎤' : esc((l.body || '').slice(0, 18))}</small><small>${when(l.created_at)}${dir === 'in' && !l.read_at ? ' · 새 편지!' : ''}</small></button>`;
  $('view').innerHTML = `<div class="card"><div class="row wrap"><button class="btn primary" data-write="1">✉️ 편지 쓰기</button>
      ${isParent() ? `<label class="hint"><input type="checkbox" id="allMail" ${showAllMail ? 'checked' : ''}> 아이들 편지도 보기 (부모님)</label>` : ''}</div>
      <p class="hint">🧑 부모님도 볼 수 있는 우체통이에요.</p></div>
    <h2>📥 받은 편지</h2><div class="letters">${inbox.map((l) => card(l, 'in')).join('') || '<p class="hint">아직 받은 편지가 없어요.</p>'}</div>
    <h2>📤 보낸 편지</h2><div class="letters">${sent.map((l) => card(l, 'out')).join('') || '<p class="hint">아직 보낸 편지가 없어요.</p>'}</div>
    ${others.length ? `<h2>👀 아이들 편지</h2><div class="letters">${others.map((l) => card(l, 'all')).join('')}</div>` : ''}`;
  if ($('allMail')) $('allMail').onchange = (e) => { showAllMail = e.target.checked; mail(); };
  $('view').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.write) writeLetter();
    if (b.dataset.open) openLetter(ls.find((l) => l.id === +b.dataset.open));
  };
}
function writeLetter(to) {
  const st = { to: to || null, stamp: STAMPS[0] };
  const pickers = () => `<div class="pick"><b>누구에게?</b><div class="row wrap">${MEM.filter((m) => m.user_id !== ME.id).map((m) => `<button class="who ${st.to === m.user_id ? 'on' : ''}" data-to="${m.user_id}">${ava(m.user_id, 1)} ${esc(nm(m.user_id))}</button>`).join('')}</div>
    <b>우표</b><div class="row wrap">${STAMPS.map((s) => `<button class="who ${st.stamp === s ? 'on' : ''}" data-stamp="${s}">${s}</button>`).join('')}</div></div>`;
  compose({
    title: '✉️ 편지 쓰기', extra: pickers(), max: 600,
    afterRender: () => { const p = $('mbox').querySelector('.pick'); if (p) p.outerHTML = pickers(); },
    onClick: (e) => {
      const b = e.target.closest('button');
      if (b.dataset.to) st.to = b.dataset.to; else if (b.dataset.stamp) st.stamp = b.dataset.stamp; else return false;
      const p = $('mbox').querySelector('.pick'); p.outerHTML = pickers(); return true;
    },
    onSend: async (x) => {
      if (!st.to) throw new Error('누구에게 보낼지 골라요');
      await FAPI.sendLetter(G.id, { recipient: st.to, kind: 'letter', stamp: st.stamp, ...x });
      toast(`📨 ${byId[st.to].nickname}에게 편지가 날아갔어요!`);
      if (view === 'mail') mail();
    },
  });
}
async function openLetter(l) {
  if (!l) return;
  openModal(`<div class="envelope"><span class="stamp big">${l.stamp || '✉️'}</span>
      <p>${ava(l.sender, 2)} <b>${esc(nm(l.sender))}</b> → ${esc(nm(l.recipient))} · <small>${when(l.created_at)}</small></p>
      ${l.kind === 'poke' ? '<div class="big">💌</div><h2>보고 싶어!</h2>' : `<p class="body">${esc(l.body)}</p>${mediaSlot(l.media_id)}`}</div>
    <div class="row wrap">${l.recipient === ME.id ? `<button class="btn primary" data-reply="${l.sender}">✉️ 답장하기</button><button class="btn" data-poke="${l.sender}">💌 나도 보고 싶어</button>` : ''}
      ${l.sender !== ME.id ? `<button class="btn" data-report="1">😢 속상해요</button>` : ''}<button class="btn" data-x="1">닫기</button></div>`);
  hydrate($('mbox'));
  if (l.recipient === ME.id && !l.read_at) { try { await FAPI.markRead(l.id); l.read_at = new Date().toISOString(); tick(true); } catch {} }
  $('mbox').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.reply) return writeLetter(b.dataset.reply);
    if (b.dataset.poke) { poke(b.dataset.poke); closeModal(); }
    if (b.dataset.report) return report('letter', l.id);
    if (b.dataset.x) { closeModal(); if (view === 'mail') mail(); }
  };
}

// =================== 🏡 미니룸 ===================
// room = { wall, floor, mood, me: {x, y}(내가 서 있는 칸), owned: {아이템: 개수}, placed: [isoroom.js의 자리] }
// 물건: [그림, 이름, 값, 'wall'|'floor', (안 씀), 가게 칸]. 방에서는 isoroom.js가 3D 도트로 그려요
// (3D 모형이 없는 물건은 이 그림을 세워 놓거나 벽에 붙여요)
const ITEMS = {
  // 🛏 가구
  bed2: ['px:bed2', '포근한 침대', 150, 'floor', 2, 'furn'], desk2: ['px:desk2', '공부 책상', 130, 'floor', 2, 'furn'], bookshelf: ['px:bookshelf', '책장', 90, 'floor', 1, 'furn'],
  wardrobe: ['px:wardrobe', '옷장', 100, 'floor', 1, 'furn'], dresser: ['px:dresser', '서랍장', 80, 'floor', 1, 'furn'], lamp: ['px:lamp', '스탠드', 50, 'floor', 1, 'furn'],
  rug2: ['px:rug2', '보라 러그', 60, 'floor', 2, 'furn'], heart: ['px:heart', '하트 쿠션', 40, 'floor', 1, 'furn'],
  shelf2: ['px:shelf2', '벽 선반', 90, 'wall', 2, 'furn'], window2: ['px:window2', '큰 창문', 110, 'wall', 2, 'furn'],
  // 🎮 게임 블록
  chest: ['px:chest', '마크 상자', 70, 'floor', 1, 'game'], craft: ['px:craft', '제작대', 60, 'floor', 1, 'game'], furnace: ['px:furnace', '화로', 60, 'floor', 1, 'game'], tnt: ['px:tnt', 'TNT', 50, 'floor', 1, 'game'],
  qblock: ['px:qblock', '? 블록', 60, 'floor', 1, 'game'], brick: ['px:brick', '마리오 벽돌', 30, 'floor', 1, 'game'], pipe: ['px:pipe', '초록 토관', 80, 'floor', 1, 'game'], coin: ['px:coin', '마리오 코인', 20, 'wall', 1, 'game'],
  mcpaint: ['px:mcpaint', '마크 그림', 50, 'wall', 1, 'game'], poster: ['px:poster', '헌트릭스 포스터', 70, 'wall', 1, 'game'],
  // 🧸 캐릭터 인형
  d_mario: ['pc:kid', '마리오 인형', 120, 'floor', 1, 'doll'], d_yoshi: ['pc:dragon', '요시 인형', 110, 'floor', 1, 'doll'], d_steve: ['pc:grandpa', '스티브 인형', 120, 'floor', 1, 'doll'],
  d_creeper: ['pc:robot', '크리퍼 인형', 100, 'floor', 1, 'doll'], d_rumi: ['pc:hero', '루미 인형', 130, 'floor', 1, 'doll'], d_mira: ['pc:wizard', '미라 인형', 130, 'floor', 1, 'doll'],
  d_zoey: ['pc:ninja', '조이 인형', 130, 'floor', 1, 'doll'], d_derpy: ['pc:tiger', '더피 인형', 100, 'floor', 1, 'doll'], d_kitty: ['px:kitty', '헬로키티 인형', 100, 'floor', 1, 'doll'],
  d_melody: ['px:melody', '마이멜로디 인형', 100, 'floor', 1, 'doll'], d_kuromi: ['px:kuromi', '쿠로미 인형', 100, 'floor', 1, 'doll'], d_cinna: ['px:cinna', '시나모롤 인형', 100, 'floor', 1, 'doll'],
  d_purin: ['px:purin', '폼폼푸린 인형', 90, 'floor', 1, 'doll'], d_slime: ['px:slime', '슬라임 인형', 60, 'floor', 1, 'doll'], d_axolotl: ['px:axolotl', '아홀로틀 인형', 70, 'floor', 1, 'doll'], d_boo: ['px:boo', '부끄부끄 인형', 70, 'floor', 1, 'doll'],
  // ✨ 소품
  painting: ['🖼️', '그림 액자', 30, 'wall'], clock: ['🕰️', '시계', 40, 'wall'], window: ['🪟', '창문', 50, 'wall'], flag: ['🎏', '깃발', 30, 'wall'],
  star: ['⭐', '별 장식', 20, 'wall'], moon: ['🌙', '달 장식', 20, 'wall'], tv: ['📺', '텔레비전', 80, 'wall'], mirror: ['🪞', '거울', 40, 'wall'], balloon: ['🎈', '풍선', 15, 'wall'],
  bed: ['🛏️', '침대', 100, 'floor'], chair: ['🪑', '의자', 30, 'floor'], sofa: ['🛋️', '소파', 120, 'floor'], plant: ['🪴', '화분', 30, 'floor'], sunflower: ['🌻', '해바라기', 30, 'floor'],
  teddy: ['🧸', '곰 인형', 50, 'floor'], books: ['📚', '책 더미', 60, 'floor'], guitar: ['🎸', '기타', 80, 'floor'], piano: ['🎹', '피아노', 150, 'floor'], dog: ['🐶', '강아지', 120, 'floor'],
  cat: ['🐱', '고양이', 120, 'floor'], fish: ['🐠', '어항', 90, 'floor'], game: ['🎮', '게임기', 100, 'floor'], ball: ['🏀', '공', 20, 'floor'], bike: ['🚲', '자전거', 90, 'floor'],
  cake: ['🎂', '케이크', 40, 'floor'], dino: ['🦖', '공룡 인형', 70, 'floor'], rocket: ['🚀', '로켓', 150, 'floor'], castle: ['🏰', '성 모형', 200, 'floor'], tree: ['🎄', '트리', 100, 'floor'],
  tent: ['⛺', '텐트', 120, 'floor'], unicorn: ['🦄', '유니콘 인형', 90, 'floor'], robot: ['🤖', '로봇', 110, 'floor'], gift: ['🎁', '선물 상자', 25, 'floor'],
};
const WALLS = { plain: ['하얀 벽', 0], sky: ['하늘', 30], pink: ['분홍', 30], stars: ['별밤', 60], forest: ['숲', 60], sea: ['바다', 60], rainbow: ['무지개', 80], candy: ['사탕', 80] };
const FLOORS = { wood: ['나무 바닥', 0], grass: ['잔디', 40], carpet: ['빨간 카펫', 40], check: ['체크 무늬', 50], cloud: ['구름', 60], tile: ['하늘색 타일', 50] };
const itemPic = (i) => (ITEMS[i] ? `<img class="pxi" alt="" src="${Iso.thumb(ITEMS, i)}">` : '');
// 예전 방(칸 번호로 놓던 방)은 물건을 빈자리에 다시 놓아요 (한 번만)
function fixRoom(R) {
  if (R.g !== 3) {
    const old = (R.placed || []).filter((p) => ITEMS[p.i]);
    R.placed = [];
    old.forEach((p) => { const q = Iso.autoPlace(R, ITEMS, p.i); if (q) R.placed.push(q); });
    R.g = 3;
  }
  R.placed = R.placed.filter((p) => ITEMS[p.i]);
  return R;
}
let editRoom = false, placing = null, selIdx = -1;
async function room() {
  const owner = roomOf || ME.id, m = byId[owner];
  if (!m) { roomOf = ME.id; return room(); }
  const mine = owner === ME.id, R = fixRoom(Object.assign({ wall: 'plain', floor: 'wood', owned: {}, placed: [] }, m.room || {}));
  if (!mine) FAPI.visit(G.id, owner).catch(() => {});
  const [book, visits, troph] = await Promise.all([FAPI.guestbook(G.id, owner), FAPI.visits(G.id, owner), FAPI.trophies().catch(() => ({ rows: [], world: [] }))]);
  const today = visits.filter((v) => v.day === FAPI.today()), total = visits.length;
  const tr = troph.rows.filter((r) => r.id === owner && r.trophies > 0), wt = troph.world.find((r) => r.id === owner);
  $('view').innerHTML = `
    <div class="card"><div class="row wrap">${MEM.map((x) => `<button class="who ${x.user_id === owner ? 'on' : ''}" data-room="${x.user_id}">${ava(x.user_id, 1)} ${esc(x.nickname)}</button>`).join('')}</div></div>
    <div class="card"><div class="row wrap roomhead"><h2>🏡 ${esc(m.nickname)}의 방</h2><span>👣 오늘 ${today.length} · 전체 ${total}</span>
      ${mine ? `<button class="btn ${editRoom ? 'primary' : ''}" data-edit="1">${editRoom ? '✅ 다 꾸몄어요' : '🎨 꾸미기'}</button><button class="btn" data-shop="1">🛍 가게</button><button class="btn" data-mood="1">😊 오늘의 기분</button><button class="btn" data-dress="1">😎 나 꾸미기</button>` : ''}</div>
      <div class="isoroom"><canvas id="isoCv"></canvas></div>
      ${mine ? `<div class="row wrap poses">${POSES.map(([k, t]) => `<button class="who ${(R.pose || 'stand') === k ? 'on' : ''}" data-pose="${k}">${t}</button>`).join('')}</div>` : ''}
      <div id="roomEdit"></div>
      ${today.length ? `<p class="note">👣 오늘 놀러 온 친구: ${today.map((v) => esc(nm(v.visitor))).join(', ')}</p>` : ''}
      ${(R.faces || []).length ? `<div class="faces"><b>🖼 ${esc(m.nickname)}의 얼굴 그림 모음</b><div class="row wrap">${R.faces.slice().reverse().map((f) => `<span class="facecard"><span class="media" data-media="${f.id}"></span><small>${esc(f.d)}</small></span>`).join('')}</div></div>` : ''}
      <div class="shelf"><b>🏆 보물 선반</b> ${tr.map((r) => `<span>🏆 ${{ ttakji: '딱지치기', tuho: '투호', kkeutmal: '끝말잇기' }[r.game] || r.game} ${r.trophies}</span>`).join('')}
        ${wt && wt.trophies ? `<span>🧱 블록 세상 ${wt.trophies}</span>` : ''}${!tr.length && !(wt && wt.trophies) ? '<span class="hint">아직 트로피가 없어요</span>' : ''}</div></div>
    <div class="card"><h2>📖 방명록</h2>
      <div class="row wrap"><input id="gbText" maxlength="100" placeholder="${mine ? '내 방에 한마디' : `${esc(m.nickname)}에게 한마디 남겨요`}"><button class="btn" data-gbs="1">스티커</button><button class="btn primary" data-gb="1">남기기</button></div>
      <div class="guestbook">${book.map((g) => `<div class="gb">${ava(g.author, 1)} <b>${esc(nm(g.author))}</b> <span class="gbsticker">${g.sticker || ''}</span> ${esc(g.body)} <small>${when(g.created_at)}</small>
        ${g.author === ME.id || mine || isParent() ? `<button class="x" data-gbdel="${g.id}">✕</button>` : ''}${g.author !== ME.id ? `<button class="x" data-gbrep="${g.id}" title="속상해요">😢</button>` : ''}</div>`).join('') || '<p class="hint">아직 방명록이 비어 있어요.</p>'}</div></div>`;
  // ----- 3D 도트 방 그리기 -----
  const cv = $('isoCv'), sel = () => R.placed[selIdx];
  let hits = [], ghost = null;
  const left = () => Object.entries(R.owned).filter(([i, n]) => ITEMS[i] && n - R.placed.filter((p) => p.i === i).length > 0);
  let mini = await minimiOf(m, R.pose, R.mood);
  const paint = () => {
    const me = R.me || { x: 4, y: 5 };
    hits = Iso.draw(cv, R, ITEMS, { edit: editRoom, sel: sel(), ghost, me: { x: me.x, y: me.y, img: mini, lift: Iso.seatAt(R, ITEMS, me.x, me.y) } });
    if (!editRoom) { $('roomEdit').innerHTML = ''; return; }
    const sp = sel();
    $('roomEdit').innerHTML = `<p class="hint">${placing === '@me' ? '🧍 내가 서 있을 바닥 칸을 눌러요' : placing ? `<b>${itemPic(placing)} ${ITEMS[placing][1]}</b>을(를) 놓을 ${Iso.zoneOf(ITEMS, placing) === 'wall' ? '벽' : '바닥'}을 눌러요` : sp ? `<b>${itemPic(sp.i)} ${ITEMS[sp.i][1]}</b>` : '가방에서 물건을 고르고 방을 눌러요. 놓인 물건을 누르면 돌리거나 옮길 수 있어요.'}</p>
      ${sp && !placing ? `<div class="row wrap">${sp.z === 'floor' ? '<button class="btn" data-rot="1">🔄 돌리기</button>' : ''}<button class="btn" data-move="1">✋ 옮기기</button><button class="btn" data-put="1">📦 가방에 넣기</button><button class="btn" data-unsel="1">그대로 두기</button></div>` : ''}
      ${placing ? '<div class="row"><button class="btn" data-cancel="1">그만 놓기</button></div>' : ''}
      <div class="row wrap"><button class="who ${placing === '@me' ? 'on' : ''}" data-mespot="1">🧍 내 자리</button>${left().map(([i, n]) => `<button class="who ${placing === i ? 'on' : ''}" data-place="${i}">${itemPic(i)} ${ITEMS[i][1]} ×${n - R.placed.filter((p) => p.i === i).length}</button>`).join('') || '<span class="hint">가게에서 물건을 사 오세요!</span>'}</div>`;
  };
  const spotFor = (cell, i) => (Iso.zoneOf(ITEMS, i) === 'wall' ? { i, z: 'wall', s: cell.s, x: cell.x, y: cell.y } : { i, z: 'floor', x: cell.x, y: cell.y, r: 0 });
  cv.onpointermove = (e) => {
    if (!editRoom || !placing) return;
    const cell = Iso.cellAt(...Iso.toCanvas(cv, e));
    const q = !cell ? null : placing === '@me' ? (cell.z === 'floor' ? { i: '@me', z: 'floor', x: cell.x, y: cell.y, ok: true } : null)
      : cell.z === Iso.zoneOf(ITEMS, placing) ? spotFor(cell, placing) : null;
    if (q && q.i !== '@me') q.ok = Iso.fits(R, ITEMS, q);
    if (JSON.stringify(q) !== JSON.stringify(ghost)) { ghost = q; paint(); }
  };
  cv.onpointerleave = () => { if (ghost) { ghost = null; paint(); } };
  cv.onclick = async (e) => {
    if (!editRoom) return;
    const [sx, sy] = Iso.toCanvas(cv, e);
    try {
      if (placing) {
        const cell = Iso.cellAt(sx, sy); if (!cell) return;
        if (placing === '@me') { if (cell.z !== 'floor') return toast('바닥을 눌러요'); R.me = { x: cell.x, y: cell.y }; placing = null; ghost = null; await saveRoom(R); return paint(); }
        const zone = Iso.zoneOf(ITEMS, placing);
        if (cell.z !== zone) return toast(`${ITEMS[placing][1]}은(는) ${zone === 'wall' ? '벽' : '바닥'}에 놓아요`);
        let q = spotFor(cell, placing);
        if (!Iso.fits(R, ITEMS, q) && zone === 'floor') q = { ...q, r: 1 };   // 돌리면 들어가면 돌려서 놓기
        if (!Iso.fits(R, ITEMS, q)) return toast('여기는 자리가 모자라요. 다른 곳을 눌러요');
        R.placed.push(q); selIdx = -1; ghost = null;
        if (R.placed.filter((x) => x.i === placing).length >= (R.owned[placing] || 0)) placing = null;
        await saveRoom(R); return paint();
      }
      const h = hits.slice().reverse().find(({ bb }) => sx >= bb[0] - 1 && sx <= bb[2] + 1 && sy >= bb[1] - 1 && sy <= bb[3] + 1);
      selIdx = h ? R.placed.indexOf(h.p) : -1; paint();
    } catch (err) { showErr(err); }
  };
  paint();

  let gbSticker = '';
  $('view').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    try {
      if (d.room) { roomOf = d.room; editRoom = false; placing = null; selIdx = -1; return room(); }
      if (d.edit) { editRoom = !editRoom; placing = null; selIdx = -1; return room(); }
      if (d.shop) return shop(R);
      if (d.mood) return pickMood(R);
      if (d.dress) return dressUp();
      if (d.pose) { R.pose = d.pose; mini = await minimiOf(m, R.pose, R.mood); paint(); document.querySelectorAll('[data-pose]').forEach((x) => x.classList.toggle('on', x === b)); return saveRoom(R); }
      if (d.place) { placing = d.place; selIdx = -1; return paint(); }
      if (d.mespot) { placing = '@me'; selIdx = -1; return paint(); }
      if (d.cancel) { placing = null; ghost = null; return paint(); }
      if (d.unsel) { selIdx = -1; return paint(); }
      if (d.rot) { const p = sel(), q = { ...p, r: p.r ? 0 : 1 }; if (!Iso.fits(R, ITEMS, q, p)) return toast('돌릴 자리가 모자라요'); p.r = q.r; await saveRoom(R); return paint(); }
      if (d.put || d.move) { const p = sel(); R.placed.splice(selIdx, 1); selIdx = -1; if (d.move) placing = p.i; await saveRoom(R); return paint(); }
      if (d.gbs) return pickSticker((s) => { gbSticker = s; b.textContent = s; });
      if (d.gb) { const t = $('gbText').value.trim(); if (!t && !gbSticker) return toast('한마디나 스티커를 넣어요'); await FAPI.addGuest(G.id, owner, t, gbSticker || null); return room(); }
      if (d.gbdel) { await FAPI.delGuest(+d.gbdel); return room(); }
      if (d.gbrep) return report('guestbook', +d.gbrep);
    } catch (err) { showErr(err); }
  };
}
async function saveRoom(R) {
  await FAPI.updateMember(G.id, ME.id, { room: R });
  byId[ME.id].room = R;
}
function pickMood(R) {
  openModal(`<h2>😊 오늘의 기분</h2><div class="stickers">${MOODS.map((s) => `<button data-s="${s}">${s}</button>`).join('')}</div><div class="row"><button class="btn" data-s="">기분 지우기</button></div>`);
  $('mbox').onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; R.mood = b.dataset.s; closeModal(); try { await saveRoom(R); room(); } catch (err) { showErr(err); } };
}
// 🛍 가게: 💎 에메랄드(블록 마당 지갑)로 사요
function shop(R) {
  const row = (key, [ic, name, price, z]) => `<button class="shopit" data-buy="${key}">${itemPic(key)}<b>${name}</b><small>${z === 'wall' ? '벽' : '바닥'} · 💎 ${price}</small>${R.owned[key] ? `<small>가진 것 ${R.owned[key]}</small>` : ''}</button>`;
  const deco = (kind, list, cur) => Object.entries(list).map(([k, [name, price]]) => `<button class="shopit ${cur === k ? 'on' : ''}" data-${kind}="${k}"><span class="swatch ${kind}-${k}"></span><b>${name}</b><small>${(R.owned[kind + ':' + k] || !price) ? (cur === k ? '쓰는 중' : '바꾸기') : `💎 ${price}`}</small></button>`).join('');
  openModal(`<h2>🛍 미니룸 가게</h2><p class="hint">💎 에메랄드는 블록 마당 놀이에서 모아요. 지금 💎 ${ME.points.toLocaleString('ko-KR')}</p>
    <h3>벽지</h3><div class="shopgrid">${deco('wall', WALLS, R.wall)}</div>
    <h3>바닥</h3><div class="shopgrid">${deco('floor', FLOORS, R.floor)}</div>
    ${[['furn', '🛏 가구'], ['game', '🎮 게임 블록'], ['doll', '🧸 캐릭터 인형'], [undefined, '✨ 소품']].map(([cat, t]) => `<h3>${t}</h3><div class="shopgrid">${Object.entries(ITEMS).filter(([, v]) => v[5] === cat).map(([k, v]) => row(k, v)).join('')}</div>`).join('')}
    <div class="row"><button class="btn" data-x="1">닫기</button></div>`);
  $('mbox').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.x) { closeModal(); return room(); }
    let price = 0, apply;
    if (b.dataset.buy) { const it = ITEMS[b.dataset.buy]; price = it[2]; apply = () => { R.owned[b.dataset.buy] = (R.owned[b.dataset.buy] || 0) + 1; }; }
    for (const kind of ['wall', 'floor']) if (b.dataset[kind]) {
      const k = b.dataset[kind], key = kind + ':' + k, list = kind === 'wall' ? WALLS : FLOORS;
      price = R.owned[key] || !list[k][1] ? 0 : list[k][1];
      apply = () => { R.owned[key] = 1; R[kind] = k; };
    }
    if (!apply) return;
    try {
      if (price) {
        const p = await API.restore();
        if (p.points < price) return toast('💎 에메랄드가 모자라요. 블록 마당 놀이로 모아 와요!');
        if (!confirm(`💎 ${price}로 살까요?`)) return;
        p.points -= price; await API.saveProfile(p); ME.points = p.points; $('gems').textContent = p.points.toLocaleString('ko-KR');
      }
      apply(); await saveRoom(R); toast(price ? '🛍 샀어요! 🎨 꾸미기에서 놓아 보세요' : '바꿨어요!'); shop(R);
    } catch (err) { showErr(err); }
  };
}

// =================== 💝 추억 (앨범 · 타임캡슐 · 생일) ===================
async function memory() {
  const tabs = `<div class="chips">${[['album', '📷 앨범'], ['capsule', '⏳ 타임캡슐'], ['bday', '🎂 생일']].map(([k, t]) => `<button class="${memTab === k ? 'on' : ''}" data-mt="${k}">${t}</button>`).join('')}</div>`;
  let body = '';
  if (memTab === 'album') {
    const posts = (await FAPI.posts(G.id)).filter((p) => !p.hidden || isParent());
    const album = posts.filter((p) => p.kind === 'album' && !p.parent_id), reactions = await FAPI.reactions(posts.map((p) => p.id));
    body = `<div class="card">${isParent() ? '<button class="btn primary" data-act="photo">📷 사진 올리기 (부모님)</button>' : '<p class="hint">부모님이 올려 주신 우리들의 사진이에요. 스티커와 답글을 남겨요!</p>'}</div>
      <div class="feed">${album.map((p) => postCard(p, posts.filter((c) => c.parent_id === p.id).reverse(), reactions)).join('') || '<p class="hint center">아직 사진이 없어요.</p>'}</div>`;
  } else if (memTab === 'capsule') {
    const caps = await FAPI.capsules(G.id), t = FAPI.today();
    const open = caps.filter((c) => c.open_at <= t), locked = caps.filter((c) => c.open_at > t);
    body = `<div class="card"><p>⏳ 지금 쓴 편지를 땅에 묻어 두고, 정한 날이 되면 모두 같이 열어 봐요. 그 전에는 나만 볼 수 있어요.</p><button class="btn primary" data-act="capsule">⏳ 타임캡슐 묻기</button></div>
      ${locked.length ? `<h2>🔒 아직 잠긴 내 타임캡슐</h2><div class="letters">${locked.map((c) => `<div class="letter"><span class="stamp">🔒</span><span>${esc(c.open_at)}에 열려요</span><small>${esc((c.body || '').slice(0, 20))}</small></div>`).join('')}</div>` : ''}
      <h2>🎁 열린 타임캡슐</h2><div class="feed">${open.map((c) => `<div class="post"><div class="ph">${ava(c.author)} <b>${esc(nm(c.author))}</b> <small>${new Date(c.created_at).toLocaleDateString('ko-KR')}에 묻고 ${esc(c.open_at)}에 열렸어요</small></div><p class="body">${esc(c.body)}</p>${mediaSlot(c.media_id)}</div>`).join('') || '<p class="hint center">아직 열린 타임캡슐이 없어요.</p>'}</div>`;
  } else {
    const md = (s) => s || '', next = (b) => { if (!b) return 999; const [m, d] = b.split('-').map(Number), now = new Date(), y = now.getFullYear(); let t = new Date(y, m - 1, d); if (t < new Date(y, now.getMonth(), now.getDate())) t = new Date(y + 1, m - 1, d); return Math.round((t - new Date(y, now.getMonth(), now.getDate())) / 864e5); };
    const list = [...MEM].sort((a, b) => next(a.birthday) - next(b.birthday));
    body = `<div class="card"><h2>🎂 생일 달력</h2><div class="bdays">${list.map((m) => { const n = next(m.birthday);
      return `<div class="bday ${n === 0 ? 'today' : ''}">${ava(m.user_id, 2)} <b>${esc(nm(m.user_id))}</b> <span>${m.birthday ? `${+m.birthday.slice(0, 2)}월 ${+m.birthday.slice(3)}일 · ${n === 0 ? '🎉 오늘!' : `${n}일 남았어요`}` : '아직 몰라요'}</span>
        ${m.user_id === ME.id || isParent() ? `<input type="date" data-bd="${m.user_id}" title="생일 고르기 (연도는 상관없어요)">` : ''}${n === 0 && m.user_id !== ME.id ? `<button class="btn tiny primary" data-letter="${m.user_id}">🎂 축하 편지</button>` : ''}</div>`; }).join('')}</div></div>`;
  }
  $('view').innerHTML = tabs + body;
  hydrate();
  $('view').onchange = async (e) => {
    const bd = e.target.dataset.bd; if (!bd || !e.target.value) return;
    try { await FAPI.updateMember(G.id, bd, { birthday: e.target.value.slice(5) }); byId[bd].birthday = e.target.value.slice(5); toast('🎂 생일을 적었어요'); memory(); } catch (err) { showErr(err); }
  };
  $('view').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mt) { memTab = b.dataset.mt; return memory(); }
    if (b.dataset.letter) return writeLetter(b.dataset.letter);
    if (b.dataset.act === 'photo') return compose({ title: '📷 추억 사진 올리기', photo: true, needMedia: 'photo', placeholder: '사진 이야기를 써요 (예: 유치원 소풍 날!)', onSend: async (x) => { await FAPI.addPost(G.id, { kind: 'album', ...x }); memory(); } });
    if (b.dataset.act === 'capsule') return capsule();
    postClick(e, () => memory());
  };
}
function capsule() {
  const d = (m) => { const t = new Date(); t.setMonth(t.getMonth() + m); return t.toLocaleDateString('sv-SE'); };
  let openAt = d(12);
  compose({
    title: '⏳ 타임캡슐 묻기', max: 1000, placeholder: '미래의 우리에게 하고 싶은 말!',
    extra: `<div class="pick row wrap"><b>언제 열까요?</b>${[[1, '한 달 뒤'], [6, '여섯 달 뒤'], [12, '1년 뒤'], [24, '2년 뒤']].map(([m, t]) => `<button class="who ${m === 12 ? 'on' : ''}" data-m="${m}">${t}</button>`).join('')}<input type="date" id="capDate" value="${openAt}"></div>`,
    onClick: (e) => { const b = e.target.closest('button'); if (!b.dataset.m) return false; openAt = d(+b.dataset.m); $('capDate').value = openAt; $('mbox').querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b)); return true; },
    onSend: async (x) => {
      openAt = $('capDate').value || openAt;
      if (openAt <= FAPI.today()) throw new Error('여는 날은 내일 이후로 골라요');
      await FAPI.addCapsule(G.id, { open_at: openAt, ...x }); toast(`⏳ ${openAt}에 열려요!`); memory();
    },
  });
}

// =================== 🧑 부모님 ===================
async function parent() {
  if (!isParent()) return home();
  const [reports, posts, letters] = await Promise.all([FAPI.reports(G.id), FAPI.posts(G.id), FAPI.letters(G.id)]);
  const todo = reports.filter((r) => !r.done);
  const what = (r) => { const p = r.target === 'post' ? posts.find((x) => x.id === r.target_id) : r.target === 'letter' ? letters.find((x) => x.id === r.target_id) : null;
    return p ? `${esc(nm(p.author || p.sender))}: “${esc((p.body || '(그림·목소리)').slice(0, 40))}”` : `(${r.target} #${r.target_id})`; };
  $('view').innerHTML = `
    <div class="card"><h2>🔑 초대 코드</h2><p class="code big">${esc(G.code)}</p><p class="hint">이 코드를 친구들과 부모님께 알려 주세요. 블록 마당에 가입한 뒤 🏡 우리 마당에서 코드를 넣으면 들어와요.</p>
      <div class="row"><input id="gRename" maxlength="20" value="${esc(G.name)}"><button class="btn" data-rename="1">모임 이름 바꾸기</button></div></div>
    <div class="card"><h2>😢 속상해요 알림 ${todo.length ? `<span class="badge">${todo.length}</span>` : ''}</h2>
      ${reports.map((r) => `<div class="report ${r.done ? 'done' : ''}"><b>${esc(nm(r.reporter))}</b>이(가) 속상해요 · <small>${when(r.created_at)}</small><br>${what(r)}${r.note ? `<br><i>“${esc(r.note)}”</i>` : ''}
        <div class="row wrap">${r.target === 'post' ? `<button class="btn tiny" data-hide="${r.target_id}">🙈 글 숨기기</button>` : ''}${r.target === 'guestbook' ? `<button class="btn tiny" data-gbdel="${r.target_id}">🗑 방명록 지우기</button>` : ''}${r.done ? '✅ 확인함' : `<button class="btn tiny primary" data-done="${r.id}">확인했어요</button>`}</div></div>`).join('') || '<p class="hint">속상해요 알림이 없어요. 😊</p>'}</div>
    <div class="card"><h2>🧑 모임 사람 (${MEM.length}명)</h2><table class="mem">${MEM.map((m) => `<tr><td>${ava(m.user_id, 1)} ${esc(m.nickname)}</td>
      <td><select data-role="${m.user_id}" ${m.user_id === ME.id ? 'disabled' : ''}><option value="kid" ${m.role === 'kid' ? 'selected' : ''}>🧒 아이</option><option value="parent" ${m.role === 'parent' ? 'selected' : ''}>🧑 부모님</option></select></td>
      <td><small>${m.birthday ? `🎂 ${m.birthday}` : ''} · ${when(m.last_seen)} 들어옴</small></td>
      <td>${m.user_id !== ME.id ? `<button class="btn tiny" data-kick="${m.user_id}">내보내기</button>` : ''}</td></tr>`).join('')}</table>
      <p class="hint">부모님은 모임의 모든 글과 편지를 볼 수 있어요 (📮 우체통의 '아이들 편지도 보기'). 아이들에게도 "부모님도 같이 보는 곳"이라고 알려 주세요.</p></div>
    ${G.all && G.all.length > 1 ? `<div class="card"><h2>다른 모임</h2>${G.all.map((g) => `<button class="btn" data-switch="${g.id}">${esc(g.name)}</button>`).join(' ')}</div>` : ''}
    <div class="card"><h2>➕ 다른 모임</h2><div class="row wrap"><input id="g2Code" maxlength="6" placeholder="초대 코드" class="code"><button class="btn" data-join2="1">코드로 들어가기</button>
      <input id="g2Name" maxlength="20" placeholder="새 모임 이름"><button class="btn" data-make2="1">새 모임 만들기</button></div></div>`;
  $('view').onchange = async (e) => {
    const uid = e.target.dataset.role; if (!uid) return;
    try { await FAPI.updateMember(G.id, uid, { role: e.target.value }); byId[uid].role = e.target.value; toast('바꿨어요'); } catch (err) { showErr(err); }
  };
  $('view').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    try {
      if (d.rename) { await FAPI.renameGroup(G.id, $('gRename').value.trim()); G.name = $('gRename').value.trim(); $('gName').textContent = G.name; toast('바꿨어요'); }
      if (d.hide) { await FAPI.setHidden(+d.hide, true); toast('🙈 숨겼어요'); }
      if (d.gbdel) { await FAPI.delGuest(+d.gbdel); toast('지웠어요'); }
      if (d.done) { await FAPI.doneReport(+d.done); parent(); }
      if (d.kick && confirm(`${byId[d.kick].nickname}을(를) 모임에서 내보낼까요?`)) { await FAPI.removeMember(G.id, d.kick); await loadGroup(); go('parent'); }
      if (d.switch) { localStorage.setItem('fr.group', d.switch); location.reload(); }
      if (d.join2) { const id = await FAPI.joinGroup($('g2Code').value, 'parent'); localStorage.setItem('fr.group', id); location.reload(); }
      if (d.make2) { const r = await FAPI.createGroup($('g2Name').value.trim()); alert(`초대 코드: ${r.code}`); localStorage.setItem('fr.group', r.id); location.reload(); }
    } catch (err) { showErr(err); }
  };
}

boot();
