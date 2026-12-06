'use strict';
// multi.js — 만들기 땅 🌐 친구와 같이하기 (멀티플레이)
// 세상 주인(호스트)이 "내 세상 열기"를 하면, 다른 아이디의 친구가 목록에서 골라 들어와요 (4명까지).
//  · 주고받는 것: 위치(1초에 5번), 블록 바뀜, 채팅, 몬스터가 때림, 서로 때리기
//  · 세상 주인이 정하는 것: 몹·몬스터(주인 컴퓨터가 움직여서 모두에게 보내요), 보물 상자, 농작물, 시간·날씨·난이도
//  · 손님은 자기 가방을 가지고 와요. 캔 것·몹이 떨어뜨린 것은 손님 가방에 들어가고, 세상(땅)은 주인 것으로 저장돼요.
// 온라인: Supabase Realtime (broadcast + presence). 이 컴퓨터 전용 모드: 같은 브라우저의 다른 탭끼리 (BroadcastChannel)
var Net = (() => {
  const SID = Math.random().toString(36).slice(2, 10);       // 이번 접속 번호
  const MAX = 4, myColor = parseInt(SID.slice(0, 4), 36) % 4;
  const nm = () => M50.nickname || '친구';
  const guest = M50.guest;
  let room = null, ch = null, hosting = false, applying = false, ready = !guest, hostSid = null;
  const peers = new Map();                                     // 같이 하는 사람: id → { id, n, c, x, y, z, yaw, s, ... }
  let posT = 0, mobT = 0, stateT = 0, flushT = 0, helloT = 0, trackT = 0, joinT = 0;
  let blockQ = [], snapParts = null, snapBuf = [];
  const sending = new Map();                                   // 세상을 보내는 중인 손님
  let lobby = null, lobbyInfo = null;
  const lobbyList = new Map();
  const netMobs = new Map(), TYPES = Object.keys(MOB);

  // ---------- 주고받는 길 ----------
  function open(name, onMsg, onPresence) {
    if (API.online && API.channel) {
      const c = API.channel(name, { config: { broadcast: { self: false }, presence: { key: SID } } });
      c.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload));
      if (onPresence) c.on('presence', { event: 'sync' }, () => onPresence(c.presenceState()));
      const ok = new Promise((res) => c.subscribe((st) => { if (st === 'SUBSCRIBED') res(); }));
      return { send: (p) => c.send({ type: 'broadcast', event: 'm', payload: p }), track: (i) => ok.then(() => c.track(i)), untrack: () => ok.then(() => c.untrack()), close: () => c.unsubscribe() };
    }
    const bc = new BroadcastChannel(name);
    bc.onmessage = (e) => onMsg(e.data);
    return { send: (p) => bc.postMessage(p), track: () => {}, untrack: () => {}, close: () => bc.close() };
  }
  function send(m) { if (ch) ch.send({ ...m, from: SID }); }

  // ---------- 열린 세상 목록 (로비) ----------
  function openLobby() {
    if (lobby) return;
    lobby = open('m50-lobby', (m) => {
      if (m.k === 'host' && m.info) lobbyList.set(m.info.room, { ...m.info, last: Date.now() });
      if (m.k === 'closed') lobbyList.delete(m.room);
      if (m.k === 'who' && hosting && lobbyInfo) lobby.send({ k: 'host', info: lobbyInfo });
      refresh();
    }, (state) => {
      lobbyList.clear();
      for (const arr of Object.values(state)) for (const i of arr) if (i.room) lobbyList.set(i.room, { ...i, last: Date.now() });
      refresh();
    });
    if (!API.online) lobby.send({ k: 'who' });
  }
  setInterval(() => {
    if (API.online || !lobby) return;
    if (hosting && lobbyInfo) lobby.send({ k: 'host', info: lobbyInfo });
    let changed = false;
    for (const [k, v] of lobbyList) if (Date.now() - v.last > 6000) { lobbyList.delete(k); changed = true; }
    if (changed) refresh();
  }, 2000);

  // ---------- 세상 열기 · 들어가기 · 나가기 ----------
  function joinRoom(r) { room = r; ch = open('m50r-' + r, onMsg); tagLine(); }
  function host() {
    if (room) return;
    hosting = true;
    joinRoom((M50.profileId || 'x').slice(0, 8) + '-' + SID);
    const meta = M50.worlds(), w = meta.worlds.find((x) => x.id === meta.active);
    lobbyInfo = { room, sid: SID, host: nm(), world: w ? w.name : '세상', seed: W.seed, n: 1 };
    openLobby(); lobby.track(lobbyInfo);
    if (!API.online) lobby.send({ k: 'host', info: lobbyInfo });
    log('🌐 세상을 열었어요! 친구가 [🌐 친구와 같이하기]에서 들어올 수 있어요', 'ok');
  }
  function join(info) {
    if (room || !info) return;
    M50.setGuest({ room: info.room, seed: info.seed, host: info.host, world: info.world });
    saveNow();
    M50.push().catch(() => {}).finally(() => location.reload());   // 내 세상을 저장하고 친구 세상으로
  }
  function leave(quiet) {
    if (!room) return;
    send({ k: 'bye', n: nm() });
    if (hosting && lobby) { lobby.untrack(); lobby.send({ k: 'closed', room }); }
    ch.close(); room = null; ch = null; hosting = false; lobbyInfo = null; peers.clear();
    tagLine();
    if (guest && !quiet) { M50.setGuest(null); location.reload(); }   // 내 세상으로 돌아가요
  }
  addEventListener('pagehide', () => leave(true));
  setInterval(() => { if (document.hidden && room) tick(1); }, 1000);   // 다른 창을 보고 있어도 연결은 이어 가요

  // ---------- 세상 보내기 (주인 → 들어온 손님) ----------
  function sendSnapshot(to) {
    if (sending.has(to) && Date.now() - sending.get(to) < 15000) return;
    sending.set(to, Date.now());
    const data = JSON.stringify({ edits: W.edits, chests: W.chests || {}, spawn: W.spawn,
      rules: { time: RULES.time, weather: RULES.weather, difficulty: RULES.difficulty, pvp: RULES.pvp !== false }, at: [P.x, P.y, P.z] });
    const size = 60000, n = Math.ceil(data.length / size) || 1;
    let i = 0;
    const next = () => { if (!room) return; send({ k: 'snap', to, i, n, d: data.slice(i * size, (i + 1) * size) }); if (++i < n) setTimeout(next, 150); };
    next();
  }
  function recvSnap(m) {
    if (ready) return;
    hostSid = m.from;
    if (!snapParts || snapParts.n !== m.n) snapParts = { n: m.n, got: 0, parts: [] };
    if (snapParts.parts[m.i] === undefined) { snapParts.parts[m.i] = m.d; snapParts.got++; }
    $('netTag').textContent = `🌐 세상을 받는 중… ${snapParts.got}/${m.n}`;
    if (snapParts.got < m.n) return;
    const s = JSON.parse(snapParts.parts.join(''));
    W.edits = s.edits || {}; W.chests = s.chests || {}; W.spawn = s.spawn;
    rebuildLights();
    Object.assign(RULES, { time: s.rules.time, weather: s.rules.weather, difficulty: s.rules.difficulty, pvp: s.rules.pvp });
    for (const c of chunks.values()) { if (c.mesh) gl.deleteBuffer(c.mesh.buf); if (c.water) gl.deleteBuffer(c.water.buf); }
    chunks.clear(); urgent.clear(); lastPC = '';                // 주인이 고친 땅으로 다시 만들어요
    P.x = s.at[0] + 1.5; P.y = s.at[1] + .5; P.z = s.at[2]; P.vy = 0; fallTop = P.y;
    ready = true; snapParts = null;
    snapBuf.forEach(applyBlocks); snapBuf = [];
    drawDiff(); tagLine();
    log(`🌐 ${guest.host}님의 세상 '${guest.world}'에 들어왔어요!`, 'ok');
  }

  // ---------- 블록 바뀜 ----------
  function blockChanged(x, y, z, id) { blockQ.push([x, y, z, id]); }
  function applyBlocks(list) {
    applying = true;
    for (const [x, y, z, id] of list) {
      setBlock(x, y, z, id);
      if (hosting) { // 손님이 심은 것도 주인이 키워요
        const d = BDEF[id], key = `${x},${y},${z}`;
        if (d.crop && d.stage === 0) W.crops[key] = { type: d.crop, t: Date.now() };
        else if (d.key === 'sapling' || d.key === 'birch_sapling') W.crops[key] = { type: 'tree', kind: d.key === 'sapling' ? 'oak' : 'birch', t: Date.now() };
        else if (!id) delete W.crops[key];
      }
    }
    applying = false;
  }

  // ---------- 받은 메시지 ----------
  function onMsg(m) {
    if (!m || (m.to && m.to !== SID)) return;
    switch (m.k) {
      case 'hello':
        if (!hosting) return;
        if (!peers.has(m.from) && peers.size >= MAX - 1) return send({ k: 'full', to: m.from });
        notePeer(m); sendSnapshot(m.from); break;
      case 'full': if (guest) { alert('그 세상은 꽉 찼어요 (4명까지)'); leave(false); } break;
      case 'snap': if (guest) recvSnap(m); break;
      case 'pos': notePeer(m); break;
      case 'blocks': if (!ready) snapBuf.push(m.b); else applyBlocks(m.b); break;
      case 'chat': log(`<${m.n}> ${m.text}`); break;
      case 'bye':
        if (peers.has(m.from)) log(`👋 ${m.n || '친구'}님이 나갔어요`);
        peers.delete(m.from); sending.delete(m.from);
        if (guest && m.from === hostSid) { toast('🏠 세상 주인이 세상을 닫았어요. 내 세상으로 돌아가요'); setTimeout(() => leave(false), 2000); }
        break;
      case 'mobs': if (guest && ready) recvMobs(m); break;
      case 'state': if (guest) { Object.assign(RULES, { time: m.time, weather: m.weather, difficulty: m.diff, pvp: m.pvp }); drawDiff(); } break;
      case 'hurt':
        if (m.why === 'pvp' && RULES.pvp === false) return;
        if (m.why === 'creeper') safeUntil = 0;
        hurt(m.dmg, m.why); knockPlayer(m.fx, m.fz, m.p);
        break;
      case 'hitmob': if (hosting) hostHitMob(m); break;
      case 'give': (m.items || []).forEach(([id, n]) => give(id, n)); break;
      case 'spawn': if (hosting && MOB[m.type] && !MOB[m.type].noSpawn) spawnMob(m.type, m.x, m.y, m.z, m.pet); break;
      // 📦 상자 보관: 세상 주인 것을 같이 써요
      case 'chestOpen': if (hosting) send({ k: 'chestInv', to: m.from, key: m.key, inv: chestInv(m.key, m.cave) }); break;
      case 'chestPut':
        if (!hosting) return;
        { const inv = chestInv(m.key); inv[m.id] = (inv[m.id] || 0) + m.n; dirtyW = true; send({ k: 'chestInv', to: m.from, key: m.key, inv, refresh: true }); }
        break;
      case 'chestTake':
        if (!hosting) return;
        { const inv = chestInv(m.key), k = Math.min(m.n, inv[m.id] || 0);
          if (k) { inv[m.id] -= k; if (!inv[m.id]) delete inv[m.id]; dirtyW = true; send({ k: 'give', to: m.from, items: [[m.id, k]] }); }
          send({ k: 'chestInv', to: m.from, key: m.key, inv, refresh: true }); }
        break;
      case 'chestInv':
        if (m.refresh && !(panel === 'chest' && chestView && chestView.key === m.key)) return;
        if (m.refresh) { chestView.inv = m.inv; refreshPanel(); } else openChestStore(m.key, m.inv);
        break;
    }
  }
  function notePeer(m) {
    let p = peers.get(m.from);
    if (!p) {
      p = { id: m.from, x: m.x || 0, y: m.y || 0, z: m.z || 0, yaw: 0 };
      peers.set(m.from, p);
      log(`👋 ${m.n || '친구'}님이 들어왔어요`, 'ok');
      tagLine(); refresh();
    }
    p.n = m.n || p.n; p.last = Date.now();
    if (m.k === 'pos') {
      if (p.tx === undefined) { p.x = m.x; p.y = m.y; p.z = m.z; }
      Object.assign(p, { tx: m.x, ty: m.y, tz: m.z, yaw: m.yaw, s: m.s, c: m.c });
    }
  }
  // 손님이 때린 몹 (주인이 계산해요)
  function hostHitMob(m) {
    const o = mobs.find((x) => x.id === m.id);
    if (!o) return;
    o.hp -= m.dmg; o.hurt = .3; o.panic = 4; o.kx = m.dx * 6; o.kz = m.dz * 6; o.vy = 5;
    if (o.hp <= 0) { o.dead = true; send({ k: 'give', to: m.from, items: MOB[o.type].drops().filter(([, n]) => n > 0) }); }
  }
  // 손님이 보는 몹: 주인이 보낸 자리로 부드럽게 옮겨요
  function recvMobs(m) {
    const seen = new Set();
    for (const a of m.m) {
      seen.add(a[0]);
      let o = netMobs.get(a[0]);
      if (!o) { o = { id: a[0], type: TYPES[a[1]], x: a[2], y: a[3], z: a[4], yaw: a[5], vy: 0, hp: 1, kx: 0, kz: 0, net: true }; netMobs.set(a[0], o); }
      Object.assign(o, { tx: a[2], ty: a[3], tz: a[4], yaw: a[5], hurt: a[6] ? .3 : Math.max(0, (o.hurt || 0)), fuse: a[7], walk: !!a[8] });
    }
    for (const k of [...netMobs.keys()]) if (!seen.has(k)) netMobs.delete(k);
    mobs = [...netMobs.values()];
    arrows = (m.a || []).map(([x, y, z, vx, vz]) => ({ x, y, z, vx, vy: 0, vz, life: 1 }));
  }
  function guestMobs(dt) {
    const f = Math.min(1, dt * 10);
    for (const o of mobs) { o.x += (o.tx - o.x) * f; o.y += (o.ty - o.y) * f; o.z += (o.tz - o.z) * f; o.hurt = Math.max(0, (o.hurt || 0) - dt); }
  }

  // ---------- 매 프레임 ----------
  const r2 = (v) => Math.round(v * 100) / 100;
  function tick(dt) {
    if (!room) return;
    const now = Date.now(), f = Math.min(1, dt * 10);
    for (const p of peers.values()) {
      if (p.tx !== undefined) { p.x += (p.tx - p.x) * f; p.y += (p.ty - p.y) * f; p.z += (p.tz - p.z) * f; }
      p.hurt = Math.max(0, (p.hurt || 0) - dt);
      if (now - p.last > 12000) { peers.delete(p.id); log(`👋 ${p.n || '친구'}님의 연결이 끊겼어요`); tagLine(); if (guest && p.id === hostSid) { toast('🏠 세상 주인과 연결이 끊겼어요'); setTimeout(() => leave(false), 2000); } }
    }
    if (guest && !ready) { // 들어가기: 주인에게 인사하고 세상을 기다려요
      if ((helloT -= dt) <= 0 && !snapParts) { helloT = 3; send({ k: 'hello', n: nm() }); }
      if ((joinT += dt) > 30) { alert('세상에 들어가지 못했어요. 세상 주인이 세상을 닫았을 수 있어요.'); leave(false); }
      return;
    }
    if ((posT -= dt) <= 0) { posT = .2; send({ k: 'pos', n: nm(), c: myColor, x: r2(P.x), y: r2(P.y), z: r2(P.z), yaw: r2(P.yaw), s: survivalLike() && !dead }); }
    if ((flushT -= dt) <= 0 && blockQ.length) { flushT = .1; while (blockQ.length) send({ k: 'blocks', b: blockQ.splice(0, 1500) }); }
    if (hosting && peers.size) {
      if ((mobT -= dt) <= 0) { // 손님 근처의 몹을 보내요
        mobT = .2;
        const near = mobs.filter((o) => [...peers.values()].some((p) => (p.x - o.x) ** 2 + (p.z - o.z) ** 2 < 64 * 64)).slice(0, 60);
        send({ k: 'mobs', m: near.map((o) => [o.id, TYPES.indexOf(o.type), r2(o.x), r2(o.y), r2(o.z), r2(o.yaw), o.hurt > 0 ? 1 : 0, r2(o.fuse || 0), o.walk || o.panic > 0 ? 1 : 0]),
          a: arrows.slice(0, 30).map((a) => [r2(a.x), r2(a.y), r2(a.z), r2(a.vx), r2(a.vz)]) });
      }
      if ((stateT -= dt) <= 0) { stateT = 3; send({ k: 'state', time: RULES.time, weather: RULES.weather, diff: RULES.difficulty, pvp: RULES.pvp !== false }); }
    }
    if (hosting && (trackT -= dt) <= 0) { // 로비에 몇 명인지 알려요
      trackT = 5;
      if (lobbyInfo && lobbyInfo.n !== peers.size + 1) { lobbyInfo.n = peers.size + 1; lobby.track(lobbyInfo); }
    }
  }

  // ---------- 서로 때리기 ----------
  function pvp(p) {
    if (attackCD > 0 || RULES.mode === 'spectator') return;
    attackCD = .4;
    if (RULES.pvp === false) return toast('이 세상은 서로 때리기가 꺼져 있어요');
    const t = toolOf(held()), dmg = t ? t.dmg : 1;
    SFX.hit(); p.hurt = .3;
    send({ k: 'hurt', to: p.id, dmg, why: 'pvp', fx: P.x, fz: P.z, p: 5 });
  }

  // ---------- 그리기: 같이 하는 사람과 이름표 ----------
  function draw(ent, mvp) {
    let html = '';
    for (const p of peers.values()) {
      if (p.tx === undefined) continue;
      mobBoxes({ type: 'player' + (p.c || 0), x: p.x, y: p.y, z: p.z, yaw: Math.PI - p.yaw, hurt: p.hurt || 0 }, ent);
      const v = [p.x, p.y + 2.25, p.z];
      const cx = mvp[0] * v[0] + mvp[4] * v[1] + mvp[8] * v[2] + mvp[12], cy = mvp[1] * v[0] + mvp[5] * v[1] + mvp[9] * v[2] + mvp[13], cw = mvp[3] * v[0] + mvp[7] * v[1] + mvp[11] * v[2] + mvp[15];
      if (cw > .1 && (p.x - P.x) ** 2 + (p.z - P.z) ** 2 < 80 * 80)
        html += `<div style="left:${Math.round((cx / cw * .5 + .5) * canvas.clientWidth)}px;top:${Math.round((.5 - cy / cw * .5) * canvas.clientHeight)}px">${esc(p.n || '친구')}</div>`;
    }
    const tags = $('tags');
    if (tags.innerHTML !== html) tags.innerHTML = html;
  }
  function tagLine() {
    const el = $('netTag');
    el.classList.toggle('hidden', !room);
    if (!room) return;
    el.textContent = guest ? (ready ? `🌐 ${guest.host}님의 세상 '${guest.world}' · ${peers.size + 1}명` : '🌐 세상에 들어가는 중…') : `🌐 내 세상을 열었어요 · ${peers.size + 1}명`;
  }

  // ---------- 🌐 친구와 같이하기 창 ----------
  function showPanel() {
    openLobby();
    const others = [...lobbyList.values()].filter((x) => x.sid !== SID && x.room !== (guest && guest.room));
    const who = [`${nm()} (나)`].concat([...peers.values()].map((p) => p.n || '친구'));
    let body = '';
    if (guest) body = `<div class="note">🌐 지금 <b>${esc(guest.host)}</b>님의 세상 '<b>${esc(guest.world)}</b>'에 있어요 · 함께: ${who.map(esc).join(', ')}</div>
      <div class="row"><button class="go" data-net="leave">🏠 내 세상으로 돌아가기</button></div>`;
    else if (hosting) body = `<div class="note">🌐 내 세상을 열어 두었어요 (4명까지) · 함께: ${who.map(esc).join(', ')}</div>
      <div class="row"><button data-net="pvp">⚔️ 서로 때리기: ${RULES.pvp === false ? '꺼짐' : '켜짐'}</button><button data-net="close">🔒 세상 닫기</button></div>`;
    else body = `<p>내 세상을 열면 다른 아이디의 친구가 들어와서 같이 할 수 있어요 (4명까지).</p>
      <div class="row"><button class="go" data-net="host">🌐 내 세상 열기</button></div>
      <h2 style="margin-top:14px">열린 세상</h2>` + (others.length ? `<div class="recipes">${others.map((x) => `<div class="rec"><div class="out">🌍 ${esc(x.world)}</div>
        <span>${esc(x.host)}님 · ${x.n || 1}명</span><span class="btns"><button class="go" data-net="join" data-id="${esc(x.room)}">들어가기</button></span></div>`).join('')}</div>`
      : '<p>지금 열린 세상이 없어요. (친구가 세상을 열면 여기에 저절로 나타나요)</p>');
    body += `<p style="font-size:13px">같이 하는 동안: 몬스터·상자·농작물·시간·날씨·난이도는 세상 주인이 정해요. 손님은 자기 가방을 가지고 오고, 캔 것도 자기 가방에 들어가요. 땅은 세상 주인 것으로 저장돼요.</p>`;
    if (!API.online) body += '<p class="note">💻 이 컴퓨터 전용 모드에서는 같은 브라우저의 다른 탭끼리만 같이할 수 있어요.</p>';
    openPanel('together', '🌐 친구와 같이하기', body);
  }
  function refresh() { if (panel === 'together') showPanel(); }
  function action(act, id) {
    if (act === 'host') host();
    else if (act === 'close') { leave(true); log('🔒 세상을 닫았어요', 'ok'); }
    else if (act === 'leave') leave(false);
    else if (act === 'join') return join(lobbyList.get(id));
    else if (act === 'pvp') { RULES.pvp = RULES.pvp === false; dirtyW = true; stateT = 0; }
    showPanel();
  }

  if (guest) joinRoom(guest.room);   // 손님으로 다시 열렸으면 바로 들어가요
  return {
    send, tick, draw, pvp, action, leave, blockChanged, guestMobs, openPanel: showPanel,
    peers: () => [...peers.values()].filter((p) => p.tx !== undefined),
    get room() { return room; }, get guest() { return !!guest; }, get applying() { return applying; }, get hosting() { return hosting; },
  };
})();
