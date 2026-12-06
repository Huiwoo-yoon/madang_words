// media.js — 🎨 그림판, 🎤 목소리 녹음, 📷 사진 줄이기 (우리 마당)
// 모두 data URL 문자열로 돌려줘요 (저장소 fr_media에 그대로 넣어요)
const Media = (() => {
  const $m = (id) => document.getElementById(id);
  const COLORS = ['#1b1b1b', '#e63946', '#f4a261', '#f9c74f', '#90be6d', '#2a9d8f', '#4361ee', '#9b5de5', '#f15bb5', '#8d6e63', '#ffffff'];

  // ---------- 🎨 그림판: 손가락·마우스로 그려요. bg가 있으면 그 위에 덧그려요 (이어 그리기) ----------
  // opt: { square: 정사각형(얼굴), guide: 얼굴 동그라미 안내선, title, tip }
  function draw(bg, opt = {}) {
    return new Promise((done) => {
      const box = $m('mbox');
      box.innerHTML = `<h2>${opt.title || '🎨 그림 그리기'}</h2>${opt.tip ? `<p class="hint">${opt.tip}</p>` : ''}
        <div class="padwrap ${opt.guide ? 'guide' : ''}"><canvas id="pad" width="${opt.square ? 360 : 480}" height="360"></canvas></div>
        <div class="tools">${COLORS.map((c, i) => `<button class="color ${i ? '' : 'on'}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
        <div class="tools"><button data-s="4">가는 붓</button><button data-s="10" class="on">보통 붓</button><button data-s="22">굵은 붓</button>
          <button data-undo="1">↩ 되돌리기</button><button data-clear="1">🧽 다 지우기</button></div>
        <div class="row"><button class="btn primary" data-ok="1">✅ 다 그렸어요</button><button class="btn" data-no="1">그만두기</button></div>`;
      $m('modal').classList.remove('hidden');
      const cv = $m('pad'), g = cv.getContext('2d');
      let color = COLORS[0], size = 10, drawing = false, last = null;
      const history = [];
      const paper = () => {
        g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
        if (opt.guide) { g.fillStyle = '#ffe3c8'; g.beginPath(); g.arc(180, 185, 150, 0, Math.PI * 2); g.fill(); }   // 얼굴 바탕 (살구색)
      };
      paper();
      if (bg) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, cv.width, cv.height); im.src = bg; }
      const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
      cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); drawing = true; history.push(g.getImageData(0, 0, cv.width, cv.height)); if (history.length > 20) history.shift(); last = pos(e); stroke(last, last); };
      cv.onpointermove = (e) => { if (!drawing) return; const p = pos(e); stroke(last, p); last = p; };
      cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
      function stroke(a, b) { g.strokeStyle = color; g.lineWidth = size; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] + .01, b[1]); g.stroke(); }
      box.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.c) { color = b.dataset.c; box.querySelectorAll('.color').forEach((x) => x.classList.toggle('on', x === b)); }
        if (b.dataset.s) { size = +b.dataset.s; box.querySelectorAll('[data-s]').forEach((x) => x.classList.toggle('on', x === b)); }
        if (b.dataset.undo && history.length) g.putImageData(history.pop(), 0, 0);
        if (b.dataset.clear) { history.push(g.getImageData(0, 0, cv.width, cv.height)); paper(); }
        if (b.dataset.ok) { box.onclick = null; $m('modal').classList.add('hidden'); done(cv.toDataURL('image/jpeg', .85)); }
        if (b.dataset.no) { box.onclick = null; $m('modal').classList.add('hidden'); done(null); }
      };
    });
  }

  // ---------- 🎤 목소리: 누르면 녹음 시작, 다시 누르면 멈춤 (30초까지) ----------
  function voice() {
    return new Promise((done) => {
      const box = $m('mbox');
      if (!navigator.mediaDevices || !window.MediaRecorder) { alert('이 브라우저에서는 목소리를 녹음할 수 없어요.'); return done(null); }
      box.innerHTML = `<h2>🎤 목소리 남기기</h2><p class="hint">버튼을 누르고 말한 다음, 다시 누르면 멈춰요. (30초까지)</p>
        <div class="rec"><button class="btn big" id="recBtn">🔴 녹음 시작</button><b id="recT">0초</b></div>
        <div id="recPrev"></div>
        <div class="row"><button class="btn primary" data-ok="1" disabled>✅ 이걸로 보내요</button><button class="btn" data-no="1">그만두기</button></div>`;
      $m('modal').classList.remove('hidden');
      let rec = null, stream = null, chunks = [], timer = null, url = null, sec = 0;
      const okBtn = box.querySelector('[data-ok]');
      const stop = () => { if (rec && rec.state === 'recording') rec.stop(); clearInterval(timer); if (stream) stream.getTracks().forEach((t) => t.stop()); };
      $m('recBtn').onclick = async () => {
        if (rec && rec.state === 'recording') return stop();
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { alert('마이크를 쓸 수 없어요. 브라우저에서 마이크를 허락해 주세요.'); return; }
        const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
        rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 32000 });
        chunks = []; sec = 0;
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = () => {
          const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }), fr = new FileReader();
          fr.onload = () => { url = fr.result; $m('recPrev').innerHTML = `<audio controls src="${url}"></audio>`; okBtn.disabled = false; };
          fr.readAsDataURL(blob);
          $m('recBtn').textContent = '🔴 다시 녹음';
        };
        rec.start();
        $m('recBtn').textContent = '⏹ 멈추기'; okBtn.disabled = true; $m('recPrev').innerHTML = '';
        timer = setInterval(() => { sec++; $m('recT').textContent = sec + '초'; if (sec >= 30) stop(); }, 1000);
      };
      box.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.ok && url) { box.onclick = null; stop(); $m('modal').classList.add('hidden'); done(url); }
        if (b.dataset.no) { box.onclick = null; stop(); $m('modal').classList.add('hidden'); done(null); }
      };
    });
  }

  // ---------- 📷 사진: 너무 크면 줄여서 JPEG로 ----------
  function photo() {
    return new Promise((done) => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*';
      inp.onchange = () => {
        const f = inp.files[0]; if (!f) return done(null);
        const im = new Image(), fr = new FileReader();
        fr.onload = () => { im.src = fr.result; };
        im.onload = () => {
          const k = Math.min(1, 1000 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
          cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
          cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
          done(cv.toDataURL('image/jpeg', .8));
        };
        fr.readAsDataURL(f);
      };
      inp.click();
    });
  }
  return { draw, voice, photo };
})();
