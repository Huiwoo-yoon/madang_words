// ===== 플레이 기록 저장소 =====
// 온라인: Supabase winter_records 테이블 (REST). 인터넷이 안 되면 "올릴 기록" 목록에 쌓아 두었다가 다음에 올린다.
// 이 브라우저에도 기록 사본을 남겨, 오프라인일 때는 그것으로 순위를 보여 준다.
const DB = (() => {
  const cfg = window.CONFIG || {};
  const online = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  const url = online ? cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/winter_records' : '';
  const headers = { apikey: cfg.supabaseAnonKey, 'Content-Type': 'application/json' };
  const LOCAL = 'winter_db_local_v1', PENDING = 'winter_db_pending_v1';
  const load = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const newId = () => (crypto.randomUUID ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));

  let state = online ? 'online' : 'local';   // online | offline | local
  let flushing = null;

  // 쌓아 둔 기록을 서버로 올린다 (같은 id는 무시되므로 두 번 올려도 안전)
  function flush() {
    if (!online) return Promise.resolve();
    if (flushing) return flushing;
    const rows = load(PENDING);
    if (!rows.length) return Promise.resolve();
    flushing = fetch(url + '?on_conflict=id', {
      method: 'POST', headers: { ...headers, Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: JSON.stringify(rows),
    }).then(r => {
      if (!r.ok) throw new Error('save ' + r.status);
      const sent = new Set(rows.map(x => x.id));
      save(PENDING, load(PENDING).filter(x => !sent.has(x.id)));
      state = 'online';
    }).catch(() => { state = 'offline'; }).finally(() => { flushing = null; });
    return flushing;
  }

  // 기록 한 줄 추가: {player, event, value, place, medal, note}
  async function add(rec) {
    const row = { id: newId(), player: rec.player, event: rec.event, value: rec.value,
      place: rec.place ?? null, medal: rec.medal ?? null, note: rec.note || null, played_at: new Date().toISOString() };
    save(LOCAL, load(LOCAL).concat(row));
    if (online) { save(PENDING, load(PENDING).concat(row)); await flush(); }
    return row;
  }

  // 한 선수의 기록 전부 (event를 주면 그 종목만)
  async function list(player, event) {
    const mine = r => r.player === player && (!event || r.event === event);
    if (online) {
      try {
        await flush();
        let q = `${url}?select=id,player,event,value,place,medal,note,played_at&player=eq.${encodeURIComponent(player)}&order=played_at.desc&limit=10000`;
        if (event) q += `&event=eq.${encodeURIComponent(event)}`;
        const r = await fetch(q, { headers });
        if (!r.ok) throw new Error('load ' + r.status);
        const rows = await r.json();
        state = 'online';
        const have = new Set(rows.map(x => x.id));
        return rows.concat(load(PENDING).filter(x => mine(x) && !have.has(x.id)));   // 아직 못 올린 것도 포함
      } catch (e) { state = 'offline'; }
    }
    return load(LOCAL).filter(mine);
  }

  function status() {
    const n = load(PENDING).length;
    if (state === 'local') return { icon: '💾', text: '이 브라우저에 저장' };
    if (state === 'offline') return { icon: '📴', text: `오프라인 — 기록 ${n}개를 나중에 올려요` };
    return { icon: '☁️', text: n ? `온라인 저장 (올릴 기록 ${n}개)` : '온라인 저장됨' };
  }

  // ---------- 통계 ----------
  const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  function periods(now = new Date()) {
    const today = dayStart(now);
    const week = new Date(today); week.setDate(today.getDate() - ((today.getDay() + 6) % 7));   // 월요일부터
    const month = new Date(now.getFullYear(), now.getMonth(), 1);
    return { today, week, month };
  }
  // records: 한 종목의 기록들, lower: 작을수록 좋은지, cur: 방금 기록(선택)
  function stats(records, lower, cur) {
    const better = (a, b) => lower ? a < b : a > b;
    const bestOf = rs => rs.reduce((b, r) => (!b || better(r.value, b.value)) ? r : b, null);
    const p = periods();
    const since = t => records.filter(r => new Date(r.played_at) >= t);
    const part = rs => ({ best: bestOf(rs), count: rs.length });
    const out = { total: records.length, all: part(records), today: part(since(p.today)), week: part(since(p.week)), month: part(since(p.month)) };
    if (cur) {
      const rankIn = rs => rs.filter(r => better(r.value, cur.value)).length + 1;
      out.rank = { all: rankIn(records), today: rankIn(since(p.today)), week: rankIn(since(p.week)), month: rankIn(since(p.month)) };
    }
    return out;
  }

  flush();
  return { online, add, list, flush, status, stats };
})();
