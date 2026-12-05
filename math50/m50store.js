// m50store.js — 블록 마당 계정과 수학 50단계를 잇는 다리
// 수학 게임(game.js)과 만들기 땅(world.js)은 예전처럼 localStorage의 'math50.v1'(가방·점수)과 'math50.world.v1'(땅)을 읽고 쓴다.
// 이 파일이 먼저 일해요:
//   1) 블록 마당에 로그인했는지 확인 (아니면 첫 화면으로)
//   2) 계정의 저장(bm_saves 'math50')을 localStorage에 깔아 둔다
//      - 이 브라우저에 아직 계정에 못 올린 내 저장이 있으면 그것을 쓴다 (창을 닫기 직전에 한 일도 잃지 않게)
//   3) 페이지 스크립트를 불러온다
//   그다음 15초마다, 그리고 "저장하고 끝내기"를 누를 때 바뀐 저장을 계정에 올린다.
// 💎 에메랄드: 수학 문제를 맞히면 블록 마당 지갑(profile.points)에 더한다. (수학 게임의 '점수'는 그 게임 안에서만 쓰는 돈)
// 🧱 블록: 블록 마당 공용 가방의 블록을 만들기 땅으로 보낼 수 있다 (한 방향만. 만들기 땅은 끝없이 캘 수 있어서 거꾸로는 안 돼요)
const M50 = (() => {
  const SK = 'math50.v1', WK = 'math50.world.v1', META = 'm50.meta', OWN = 'm50.owner', PUSHED = 'm50.pushed';
  // 🌍 세상 여러 개: 'math50' 줄 = { s: 가방·점수, meta: { active, worlds: [{ id, name, seed, t }] } }, 세상마다 'm50w_<id>' 줄 = { w }
  const MAX_WORLDS = 5;
  const wrow = (id) => 'm50w_' + id;
  // 블록 마당 블록 id → 만들기 땅 아이템 id, 이름
  const BRIDGE = {
    grass: ['grass', '잔디'], dirt: ['dirt', '흙'], log: ['wood', '나무'], leaves: ['leaf', '나뭇잎'], stone: ['stone', '돌'], cobble: ['cobble', '조약돌'],
    sand: ['sand', '모래'], coal: ['coal', '석탄'], planks: ['planks', '나무 판자'], brick: ['bricks', '벽돌'], iron: ['iron', '철'], gold: ['gold', '금'],
    diamond: ['diamond', '다이아몬드'], emerald: ['emerald', '에메랄드'], lapis: ['lapis', '청금석'], glass: ['glass', '유리'],
    crafting_table: ['crafting', '제작대'], furnace: ['furnace', '화로'],
  };
  let prof = null, gemsPending = 0, pushing = null;
  const made = new Set(); // 이번에 줄이 있는지 확인한 세상
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + s.length; };
  const snap = () => [SK, WK, META].map((k) => localStorage.getItem(k) || '').join('\u0000');
  const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src + ' 불러오기 실패')); document.body.appendChild(s); });
  function getMeta() {
    try { const m = JSON.parse(localStorage.getItem(META)); if (m && Array.isArray(m.worlds) && m.worlds.length) return m; } catch {}
    return { active: 'w1', worlds: [{ id: 'w1', name: '나의 첫 세상', t: Date.now() }] };
  }
  const setMeta = (m) => localStorage.setItem(META, JSON.stringify(m));
  async function worldRow(id) { const r = await API.loadGame(wrow(id)); made.add(id); return (r.data || {}).w || null; }

  // 🌐 같이하기 손님: 다른 사람 세상에 들어간 동안은 그 세상을 보여 줘요 (내 세상 저장은 그대로)
  let guest = null;
  try { guest = JSON.parse(sessionStorage.getItem('m50.guest') || 'null'); } catch {}
  function setGuest(g) { if (g) sessionStorage.setItem('m50.guest', JSON.stringify(g)); else sessionStorage.removeItem('m50.guest'); }
  async function boot(scripts) {
    try { prof = await API.restore(); } catch (e) { prof = null; }
    if (!prof) { location.href = '../index.html'; return; }
    try {
      const d = (await API.loadGame('math50')).data || {};
      const unsynced = localStorage.getItem(OWN) === prof.id && hash(snap()) !== localStorage.getItem(PUSHED);
      if (!unsynced) { // 계정에 있는 저장을 깐다 (다른 아이디가 남긴 저장은 덮어쓴다)
        if (d.s) localStorage.setItem(SK, d.s); else localStorage.removeItem(SK);
        let meta = d.meta, w;
        if (meta) w = await worldRow(meta.active);
        else { meta = getMetaDefault(); w = d.w || null; } // 예전 저장(세상 하나)은 '나의 첫 세상'이 된다
        setMeta(meta);
        if (w) localStorage.setItem(WK, w); else localStorage.removeItem(WK);
        localStorage.setItem(OWN, prof.id);
        localStorage.setItem(PUSHED, d.meta ? hash(snap()) : '');
      }
    } catch (e) {
      console.warn('수학 50단계 저장 불러오기 실패', e);
      if (localStorage.getItem(OWN) !== prof.id) { alert('저장을 불러오지 못했어요. 잠시 뒤에 다시 들어와 주세요.'); location.href = '../index.html'; return; }
    }
    for (const src of scripts) await load(src);
    showGems();
    setInterval(() => push().catch((e) => console.warn('수학 50단계 저장 올리기 실패', e)), 15000);
    setInterval(() => flushGems(), 3000);
    addEventListener('pagehide', () => { flushGems(); push().catch(() => {}); });
  }
  const getMetaDefault = () => { localStorage.removeItem(META); return getMeta(); };

  // 바뀐 저장을 계정에 올린다 (지금 세상은 그 세상의 줄에)
  function push() {
    if (pushing) return pushing.then(() => push());
    if (hash(snap()) === localStorage.getItem(PUSHED)) return Promise.resolve();
    const meta = getMeta(), cur = meta.worlds.find((x) => x.id === meta.active) || meta.worlds[0];
    meta.active = cur.id; cur.t = Date.now();
    try { cur.seed = cur.seed || JSON.parse(localStorage.getItem(WK) || '{}').seed; } catch {}
    setMeta(meta);
    const h = hash(snap()), w = localStorage.getItem(WK);
    pushing = (async () => {
      if (!made.has(meta.active)) await worldRow(meta.active);
      if (w) await API.saveData(wrow(meta.active), { w });
      await API.saveData('math50', { s: localStorage.getItem(SK), meta, t: Date.now() });
      localStorage.setItem(PUSHED, h);
    })().finally(() => { pushing = null; });
    return pushing;
  }

  // ----- 🌍 세상 고르기·만들기 (world.js가 부른다. 바꾼 뒤에는 페이지를 새로 연다) -----
  const lock = () => { M50.locked = true; }; // 다시 열 때 world.js가 옛 세상을 덮어쓰지 않게
  async function switchTo(id) {
    await push();
    const meta = getMeta();
    if (!meta.worlds.some((x) => x.id === id)) throw new Error('없는 세상이에요');
    const w = await worldRow(id);
    lock();
    if (w) localStorage.setItem(WK, w); else localStorage.removeItem(WK);
    meta.active = id; setMeta(meta);
    await push();
    location.reload();
  }
  async function create({ name, seed, mode, difficulty }) {
    const meta0 = getMeta();
    if (meta0.worlds.length >= MAX_WORLDS) throw new Error(`세상은 ${MAX_WORLDS}개까지예요. 안 쓰는 세상을 지우고 만들어요.`);
    await push();
    const meta = getMeta(), id = 'w' + Date.now().toString(36);
    lock();
    localStorage.setItem(WK, JSON.stringify({ seed, edits: {}, crops: {}, mobs: [], player: null, spawn: null, rules: { mode, difficulty } }));
    meta.worlds.push({ id, name, seed, t: Date.now() }); meta.active = id; setMeta(meta);
    await push();
    location.reload();
  }
  async function remove(id) {
    const meta = getMeta();
    if (id === meta.active) throw new Error('지금 있는 세상은 지울 수 없어요. 다른 세상으로 간 뒤에 지워요.');
    meta.worlds = meta.worlds.filter((x) => x.id !== id); setMeta(meta);
    await API.loadGame(wrow(id)); await API.saveData(wrow(id), {});
    await push();
  }
  async function rename(id, name) {
    const meta = getMeta(), x = meta.worlds.find((w) => w.id === id);
    if (x) { x.name = name; setMeta(meta); await push(); }
  }

  // 💎 에메랄드는 모았다가 3초마다 지갑에 더한다 (다른 놀이가 바꾼 지갑을 덮어쓰지 않게, 새로 읽어서 더한다)
  function gems(n) { gemsPending += n; showGems(); }
  async function flushGems() {
    if (!gemsPending) return;
    const n = gemsPending;
    gemsPending = 0;
    try { const p = await API.restore(); p.points += n; await API.saveProfile(p); prof = p; }
    catch (e) { gemsPending += n; console.warn('에메랄드 저장 실패', e); }
    showGems();
  }
  function showGems() {
    const el = document.getElementById('gems');
    if (el && prof) el.textContent = (prof.points + gemsPending).toLocaleString('ko-KR');
  }

  // 🧱 블록 마당 공용 가방 → 만들기 땅
  async function sharedBlocks() {
    prof = await API.restore();
    const inv = (prof.data && prof.data.inv) || {};
    return Object.entries(BRIDGE).filter(([k]) => (inv[k] || 0) > 0).map(([k, [to, name]]) => ({ from: k, to, name, n: inv[k] }));
  }
  async function takeShared(from, n) { // 실제로 가져온 개수
    await flushGems();
    const p = await API.restore();
    p.data.inv = p.data.inv || {};
    const have = p.data.inv[from] || 0, k = Math.min(n, have);
    if (!k || !BRIDGE[from]) return 0;
    p.data.inv[from] = have - k;
    await API.saveProfile(p);
    prof = p;
    return k;
  }

  // 저장을 다 올리고 다른 화면으로 간다 ("저장하고 끝내기")
  async function go(url) {
    if (window.Net) Net.leave(true);
    setGuest(null);
    try { await flushGems(); await push(); } catch (e) {
      if (!confirm('계정에 저장하지 못했어요 (인터넷 확인). 이 컴퓨터에는 저장돼 있어서 다음에 들어오면 다시 올려요. 그래도 나갈까요?')) return false;
    }
    location.href = url;
    return true;
  }

  return { boot, push, gems, go, guest, setGuest, get profileId() { return prof && prof.id; }, sharedBlocks, takeShared, BRIDGE, worlds: getMeta, switchTo, create, remove, rename, MAX_WORLDS, locked: false,
    get nickname() { return prof && prof.nickname; } };
})();
