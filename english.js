'use strict';
/* Môn TIẾNG ANH — tập đọc bằng phonics tổng hợp có hệ thống cho bé 7 tuổi.
   Mỗi bài: nghe âm → ghép âm (blend) → xây từ → tìm hình → heart words → đọc câu → đoạn văn,
   + ôn tập giãn cách (Leitner). Dữ liệu: data.js, top1000.js, core.js, store.js. Trang admin: admin.html. */

/* ---------- tách từ thành các phần, mỗi phần có âm riêng (popup nhỏ gắn vào từ) ---------- */
// Ưu tiên bản ghi riêng theo vị trí (đầu/cuối từ), rồi bản ghi chung của âm, rồi giọng máy
const playPart = p => p.s === null ? sleep(350) : Store.play(posKey(p.key, p.pos)).then(ok => ok || (p.pos !== 'm' && Store.play(p.key))).then(ok => ok || (p.g ? soundFallback(p.g) : speak(p.s, .6)));

let pop = null;
function closePop() { if (pop) { window.speechSynthesis?.cancel(); pop.remove(); pop = null; } }
document.addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target)) closePop(); });

// phát một cụm: nếu cụm là từ thật thì đọc cả từ; có cách đọc đặc biệt (tion → shun) thì dùng; còn lại đọc nối các âm
async function playChunk(c, alive = async () => true) {
  if (c.plural && c.t === 's') return playPart({ ...c.parts[0], pos: 'f' });     // s số nhiều: dùng bản ghi âm s cuối từ nếu có
  if (c.word) return speak(c.t, .8);
  if (c.say) return speak(c.say, .8);
  for (const p of c.parts) { if (!(await alive())) return; await playPart(p); await sleep(60); }
}
function explore(raw, anchor) {
  closePop();
  const w = cleanWord(raw); if (!w) return;
  const shown = raw.replace(/[^A-Za-z']/g, '');
  const ps = wordParts(w), nSnd = ps.filter(p => p.s !== null).length;
  let ch = chunkWord(w); if (ch.length < 2) ch = onsetRime(w) || ch;
  const canChunk = ch.length >= 2 && ch.length < nSnd;          // chỉ dùng cụm khi thật sự ít phần hơn tách từng âm
  let mode = canChunk ? 'chunk' : 'sound';
  const el = pop = document.createElement('div'); el.className = 'pop';
  const pic = PIC[w] || PIC[w.replace(/es$/, '')] || PIC[w.replace(/s$/, '')];  // hình minh hoạ (nếu có), kể cả dạng số nhiều
  document.body.appendChild(el);
  const place = () => {
    // đặt popup ngay dưới (hoặc trên) từ được chạm, không che chính từ đó
    el.classList.remove('up', 'down');
    if (anchor) {
      const r = anchor.getBoundingClientRect(), pw = el.offsetWidth, ph = el.offsetHeight;
      const left = Math.max(8, Math.min(innerWidth - pw - 8, r.left + r.width / 2 - pw / 2));
      let top = r.bottom + 12, up = false;
      if (top + ph > innerHeight - 8) { top = r.top - ph - 12; up = true; }
      el.style.left = left + 'px'; el.style.top = Math.max(8, top) + 'px';
      el.style.setProperty('--ax', Math.max(18, Math.min(pw - 18, r.left + r.width / 2 - left)) + 'px');
      el.classList.add(up ? 'up' : 'down');
    } else { el.style.left = '50%'; el.style.top = '30%'; el.style.transform = 'translateX(-50%)'; }
  };
  const render = () => {
    el.innerHTML = `<div class="pop-head">${pic ? `<span class="pop-pic">${pic}</span>` : ''}<b>${shown}</b>
        <button class="pbtn" id="pall" aria-label="Hear word">🔊</button>
        ${canChunk ? `<button class="pbtn" id="pmode" aria-label="${mode === 'chunk' ? 'Show each sound' : 'Show chunks'}">${mode === 'chunk' ? '🔬' : '🧩'}</button>` : ''}
        <button class="pbtn" id="px" aria-label="Close">✕</button></div>
      ${mode === 'chunk'
        ? `<div class="ex-parts chunks">${ch.map((c, i) => `<button class="part chunk" data-i="${i}"><span class="t">${c.t}</span></button>`).join('')}</div><p class="chint">Tap a chunk · 🔬 for each sound</p>`
        : `<div class="ex-parts" id="exp">${ps.map((p, i) => `<button class="part ${p.s === null ? 'silent' : ''}" data-i="${i}"><span class="t">${p.t}</span><small>${p.s === null ? 'silent' : p.s}</small></button>`).join('')}</div>${canChunk ? '<p class="chint">🧩 back to chunks</p>' : ''}`}`;
    $('#px', el).onclick = closePop;
    $('#pall', el).onclick = () => Reader.toggle($('#pall', el), () => speak(w, .8));
    const pm = $('#pmode', el); if (pm) pm.onclick = () => { mode = mode === 'chunk' ? 'sound' : 'chunk'; render(); place(); };
    el.querySelectorAll('.part').forEach((b, k) => b.onclick = () => Reader.once(async alive => { el.querySelectorAll('.part.lit').forEach(x => x.classList.remove('lit')); b.classList.add('lit'); await (mode === 'chunk' ? playChunk(ch[k], alive) : playPart(ps[k])); b.classList.remove('lit'); }));
  };
  render(); place();
  Reader.once(() => speak(w, .8));       // chạm từ: dừng đoạn đang đọc, đọc từ này một lần
}

/* ---------- đoạn văn của mỗi unit: chạm từ để xem âm ---------- */
function storyHTML(text) {
  const sents = []; text.replace(/[^.!?]+[.!?]*"?\s*/g, m => { if (m.trim()) sents.push(m); return m; });
  return sents.map(sen => `<span class="sent">${sen.trim().split(/\s+/).map(tok => {
    const m = tok.match(/^([^A-Za-z']*)([A-Za-z']+)([^A-Za-z']*)$/);
    if (!m) return tok;
    return `${m[1]}<button class="w">${m[2]}</button>${m[3]}`;
  }).join(' ')}</span>`).join(' ');
}
function wireStory(root) {
  root.querySelectorAll('.w').forEach(b => b.onclick = () => explore(b.textContent, b));
  const rd = $('#rd', root);
  if (rd) rd.onclick = () => Reader.toggle(rd, async alive => {
    closePop();
    for (const sen of root.querySelectorAll('.sent')) {
      if (!(await alive())) break;
      sen.classList.add('lit'); if (!(await Store.play(sentKey(sen.textContent))) && (await alive())) await speak(sen.textContent, .75); sen.classList.remove('lit');
    }
    root.querySelectorAll('.sent.lit').forEach(x => x.classList.remove('lit'));
  });
}
// Đọc thử cả đoạn bằng mic (nhận giọng nói liên tục); từ nào nghe được sẽ được tô xanh
function listenLong(onText) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  const r = new SR(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
  let text = '';
  r.onresult = e => { text = [...e.results].map(x => x[0].transcript).join(' '); onText(text); };
  r.onerror = () => { }; 
  return { start() { try { r.start(); } catch { } }, stop() { try { r.stop(); } catch { } }, onend(cb) { r.onend = cb; }, get text() { return text; } };
}
/* ---------- danh sách từ của một level đọc (A–F): từ đọc được theo quy tắc + heart words ---------- */
const rankOf = w => (TOPINFO[w] ? TOPINFO[w].rank : 99999);
const byRank = (a, b) => rankOf(a) - rankOf(b) || a.localeCompare(b);
const levelWordSets = R => {
  const units = R.units.map(id => LEVELS[id - 1]);
  return {
    units,
    heart: [...new Set(units.flatMap(L => [...L.tricky.map(x => x.toLowerCase()), ...(L.sight || [])]))].sort(byRank),
  };
};
function levelWords(R) {
  setTop({ back: true });
  const { units, heart } = levelWordSets(R);
  const chip = (w, h) => `<button class="chip ${h ? 'heart' : ''}" data-w="${escH(w)}">${escH(w)}</button>`;
  stage.innerHTML = `<div class="card wide-card"><h2>Level ${R.id} words</h2>
    <p class="hint">Tap a word to see its sounds.</p>
    ${units.map(L => `<h3>${unitCode(L.id)} · ${L.graphemes.join(' ')} <small>(${L.words.length} words)</small></h3>
      <div class="chips">${[...L.words].sort(byRank).map(w => chip(w, false)).join('')}</div>`).join('')}
    <h3>❤️ Heart words — remember these! <small>(${heart.length} words)</small></h3>
    <div class="chips">${heart.map(w => chip(w, true)).join('')}</div></div>`;
  stage.querySelectorAll('.chip').forEach(c => c.onclick = () => explore(c.dataset.w, c));
}

const BOOKCOL = ['#ef6b5b', '#f4a63a', '#4aae8c', '#4f8fdb', '#8b6bd6', '#e0699b'];
// bìa sách: ảnh bìa (nếu có) hoặc bìa màu có biểu tượng và tên
const bookCoverHTML = (x, big) => `<div class="bk-cover ${big ? 'big' : ''}" style="--bc:${x.color || BOOKCOL[0]}">${x.cover ? `<img src="${x.cover}" alt="">` : `<span class="bk-emo">${x.emoji || '📖'}</span>`}<span class="bk-title">${escH(x.title)}</span>${x.lv ? `<span class="bk-lv">${escH(x.lv)}</span>` : ''}</div>`;
function storyScreen(title, text, sid, imgId, book) {
  setTop({ back: true });
  const pages = splitPages(text), canMic = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  let p = 0, starred = false;
  const reward = () => { if (starred) return; starred = true; sfx.ok(); burst($('#sdone')); if (sid && !(S.read || {})[sid]) { S.read = { ...S.read, [sid]: true }; addStar(); save(); } else if (!sid) addStar(); };
  const showCover = () => {
    Reader.stop();
    stage.innerHTML = `<div class="card bookcover"><div class="bk-wrap">${bookCoverHTML({ ...(book || {}), title }, true)}</div>
      <p class="hint">${pages.length} ${pages.length > 1 ? 'pages' : 'page'}</p><button class="next" id="open">Open the book 📖</button></div>`;
    $('#open').onclick = () => { p = 0; showPage(); }; speak(title, .8);
  };
  const showPage = () => {
    Reader.stop(); closePop();
    const last = p === pages.length - 1, img = imgId ? Store.url('si:' + imgId + ':' + p) : null;
    stage.innerHTML = `<div class="card bookcard"><div class="spread">
      <div class="bpage"><h2>${escH(title)}</h2>${img ? `<img class="spimg" src="${img}" alt="">` : ''}
        <p class="hint">Tap any word to see its sounds.</p>
        <div class="story">${storyHTML(pages[p])}</div><span class="pgno">${p + 1} / ${pages.length}</span></div></div>
      <div class="row">${'<button class="round small" id="pv" aria-label="Previous page">⬅</button>'}<button class="round small" id="rd" aria-label="Read to me">🔊</button>
        ${canMic ? '<button class="mic" id="mic">🎤 Read it!</button>' : ''}
        ${last ? '<button class="done-btn" id="sdone">I read it ✓</button>' : '<button class="done-btn" id="pn">Next page ➜</button>'}</div><p class="hint" id="fb"></p></div>`;
    wireStory(stage);
    $('#pv').onclick = () => { if (p) { p--; showPage(); } else showCover(); };
    if (!last) $('#pn').onclick = () => { p++; showPage(); }; else $('#sdone').onclick = () => { reward(); $('#fb').textContent = 'Great reading! 🌟'; };
    const words = [...stage.querySelectorAll('.w')], targets = words.map(b => cleanWord(b.textContent));
    const mic = $('#mic');
    if (mic) {
      let rec = null;
      mic.onclick = () => {
        closePop();
        if (rec) { rec.stop(); return; }
        words.forEach(b => b.classList.remove('good'));
        rec = listenLong(t => { const heard = new Set(norm(t)); words.forEach((b, i) => b.classList.toggle('good', heard.has(targets[i]))); });
        if (!rec) return;
        rec.onend(() => {
          mic.classList.remove('rec'); mic.textContent = '🎤 Read it!';
          const ok = words.filter(b => b.classList.contains('good')).length, ratio = ok / Math.max(1, words.length);
          $('#fb').textContent = ratio >= .6 ? 'Great reading! 🌟' : 'Nice try! Tap the words and try again 💪';
          if (ratio >= .6 && last) reward(); rec = null;
        });
        mic.classList.add('rec'); mic.textContent = '■ Stop'; $('#fb').textContent = 'Read the story out loud… 👂'; rec.start();
      };
    }
  };
  showCover();
}
async function storyStep(L, ctx) {
  stage.innerHTML = `<div class="card"><h2>📖 Story time!</h2>
    <p class="hint">Read the story. Tap a word if you need help.</p>
    <div class="story">${storyHTML(STORIES[L.id])}</div>
    <div class="row"><button class="round small" id="rd" aria-label="Read to me">🔊</button><button class="done-btn" id="sdone">I read it ✓</button></div></div>`;
  wireStory(stage);
  await new Promise(res => $('#sdone').onclick = res);
  closePop(); sfx.ok(); burst($('#sdone')); ctx.stars++; addStar();
  await sleep(700);
}

/* ---------- ôn tập giãn cách ---------- */
const BOX_DAYS = [1, 2, 4, 8, 16];
function record(key, ok) {
  const r = S.review[key] || { box: 0, due: 0 };
  r.box = ok ? Math.min(r.box + 1, 4) : 0;
  r.due = Date.now() + (ok ? BOX_DAYS[r.box] : 0.01) * DAY;
  S.review[key] = r; save();
}
const learnedUpTo = id => LEVELS.filter(l => l.id <= id);
const poolG = id => learnedUpTo(id).flatMap(l => l.graphemes);
const poolPic = id => learnedUpTo(id).flatMap(l => l.words).filter(w => PIC[w]);

/* ---------- câu hỏi chọn đáp án ---------- */
function choose(correct, ctx, key) {
  return new Promise(res => {
    let missed = false;
    const btns = stage.querySelectorAll('.choice');
    btns.forEach(b => b.onclick = () => {
      if (b.dataset.v === correct) {
        sfx.ok(); b.classList.add('good'); burst(b);
        btns.forEach(x => x.disabled = true);
        ctx.total++; if (missed) ctx.miss++; else { ctx.stars++; addStar(); }
        if (key) record(key, !missed);
        setTimeout(() => res(!missed), 900);
      } else { sfx.no(); b.classList.add('bad'); b.disabled = true; missed = true; }
    });
  });
}

async function soundQ(g, ctx, id, withKey = true) {
  const opts = shuffle([g, ...pick(poolG(id).filter(x => x !== g), 2)]);
  stage.innerHTML = `<div class="card"><p class="hint">Which letter says this sound?</p>
    <button class="round" id="rp">🔊</button>
    <div class="row">${opts.map(o => `<button class="choice letter" data-v="${o}">${o}</button>`).join('')}</div></div>`;
  $('#rp').onclick = () => sound(g);
  sound(g);
  await choose(g, ctx, withKey ? 'g:' + g : null);
}

async function matchQ(w, ctx, id, withKey = true) {
  const opts = shuffle([w, ...pick(poolPic(id).filter(x => x !== w && PIC[x] !== PIC[w]), 2)]);
  stage.innerHTML = `<div class="card"><p class="hint">Read the word. Find the picture!</p>
    <div class="bigword">${w}</div>
    <button class="round small" id="rp" aria-label="hear">🔊</button>
    <div class="row">${opts.map(o => `<button class="choice pic" data-v="${o}">${PIC[o]}</button>`).join('')}</div></div>`;
  $('#rp').onclick = () => speak(w);
  const ok = await choose(w, ctx, withKey ? 'w:' + w : null);
  await speak(w);
  return ok;
}

/* ---------- các hoạt động ---------- */
async function introG(L) {
  for (const g of L.graphemes) {
    const [kw, em] = KEY[g];
    stage.innerHTML = `<div class="card"><p class="hint">New sound! Tap the letter 👆</p>
      <button class="big-letter" id="bl">${g}</button>
      <div class="kw"><span class="em">${em}</span> <b>${kw}</b></div></div>`;
    const bl = $('#bl'); let shown = false;
    await new Promise(res => bl.onclick = async () => {
      bl.classList.remove('pulse'); void bl.offsetWidth; bl.classList.add('pulse');
      await sound(g); await speak(kw);
      if (!shown) { shown = true; next().then(res); }
    });
  }
}

async function blendW(w, id) {
  const gs = splitG(w);
  stage.innerHTML = `<div class="card"><p class="hint">Tap each sound, then blend!</p>
    <div class="tiles" id="tl">${gs.map((g, i) => `<button class="tile ${i ? '' : 'glow'}" data-i="${i}">${g}</button>`).join('')}</div>
    <div class="slide" id="sl"></div></div>`;
  const tiles = [...stage.querySelectorAll('.tile')];
  await new Promise(res => {
    let n = 0;
    tiles.forEach(t => t.onclick = async () => {
      if (+t.dataset.i !== n) return;
      n++; t.classList.remove('glow'); t.classList.add('lit');
      if (tiles[n]) tiles[n].classList.add('glow');
      await sound(gs[+t.dataset.i]);
      if (n === gs.length) res();
    });
  });
  $('#tl').classList.add('merge');
  await sleep(500);
  sfx.ok();
  await speak(w, .7);
  if (PIC[w]) stage.firstElementChild.insertAdjacentHTML('beforeend', `<div class="em huge">${PIC[w]}</div>`);
  await next();
}

async function buildW(w, ctx, id) {
  const gs = splitG(w);
  const extra = pick(poolG(id).filter(x => !gs.includes(x) && x.length === 1), 2);
  const bank = shuffle([...gs, ...extra]);
  stage.innerHTML = `<div class="card"><p class="hint">Listen. Build the word!</p>
    ${PIC[w] ? `<div class="em huge">${PIC[w]}</div>` : ''}
    <button class="round small" id="rp">🔊</button>
    <div class="boxes">${gs.map(() => `<div class="box"></div>`).join('')}</div>
    <div class="row bank">${bank.map(g => `<button class="tile bank-tile" data-v="${g}">${g}</button>`).join('')}</div></div>`;
  $('#rp').onclick = () => speak(w);
  speak(w);
  const boxes = [...stage.querySelectorAll('.box')];
  let pos = 0, missed = false;
  await new Promise(res => stage.querySelectorAll('.bank-tile').forEach(t => t.onclick = async () => {
    if (t.dataset.v === gs[pos]) {
      boxes[pos].textContent = gs[pos]; boxes[pos].classList.add('filled'); t.disabled = true; t.classList.add('used'); pos++;
      sound(t.dataset.v);
      if (pos === gs.length) res();
    } else { sfx.no(); t.classList.add('bad'); setTimeout(() => t.classList.remove('bad'), 500); missed = true; }
  }));
  sfx.ok(); burst(boxes[0]);
  ctx.total++; if (missed) ctx.miss++; else { ctx.stars++; addStar(); }
  await sleep(500); await speak(w, .8); await sleep(400);
}

async function heartWord(w) {
  stage.innerHTML = `<div class="card"><p class="hint">❤️ Heart word — tricky one! Tap to hear.</p>
    <button class="heart-word" id="hw">${w}</button></div>`;
  let shown = false;
  await new Promise(res => $('#hw').onclick = async () => { explore(w, $('#hw')); if (!shown) { shown = true; next().then(res); } });
}

// Nhận dạng giọng nói (nếu trình duyệt hỗ trợ + có HTTPS); không thì bé tự đánh dấu
function listen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  return () => new Promise(res => {
    const r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = e => res([...e.results[0]].map(x => x.transcript.toLowerCase()).join(' '));
    r.onerror = () => res(null); r.onnomatch = () => res(''); r.onend = () => res(undefined);
    try { r.start(); } catch { res(null); }
  });
}
const norm = s => s.toLowerCase().replace(/[^a-z' ]/g, '').split(/\s+/).filter(Boolean);

async function sentenceQ(s, ctx) {
  const words = s.split(' ');
  const rec = listen();
  stage.innerHTML = `<div class="card"><p class="hint">Read the sentence! Tap a word to split it into sounds.</p>
    <div class="sentence">${words.map((w, i) => `<button class="sw" data-i="${i}">${w}</button>`).join(' ')}</div>
    <div class="row">
      <button class="round small" id="hear">🔊</button>
      ${rec ? `<button class="mic" id="mic">🎤 Read it!</button>` : ''}
      <button class="done-btn" id="done">I read it ✓</button>
    </div><p class="hint" id="fb"></p></div>`;
  stage.querySelectorAll('.sw').forEach(b => b.onclick = () => explore(b.textContent, b));
  $('#hear').onclick = async () => {
    for (const b of stage.querySelectorAll('.sw')) { b.classList.add('lit'); await speak(b.textContent.replace(/[^\w']/g, ''), .8); b.classList.remove('lit'); }
  };
  await new Promise(res => {
    $('#done').onclick = res;
    const mic = $('#mic');
    if (mic) mic.onclick = async () => {
      mic.classList.add('rec'); $('#fb').textContent = 'Listening… 👂';
      const t = await rec(); mic.classList.remove('rec');
      if (t === null) { $('#fb').textContent = 'No microphone — tap "I read it" instead 😊'; return; }
      const heard = norm(t || ''), target = norm(s);
      const hits = target.map(w => heard.includes(w));
      stage.querySelectorAll('.sw').forEach((b, i) => b.classList.toggle('good', hits[i]));
      const ratio = hits.filter(Boolean).length / target.length;
      if (ratio >= .6) { $('#fb').textContent = 'Great reading! 🌟'; res(); } else $('#fb').textContent = 'Nice try! Tap the words and try again 💪';
    };
  });
  sfx.ok(); burst($('#done')); ctx.stars++; addStar();
  await sleep(700);
}

/* ---------- bài học ---------- */
async function lesson(L) {
  const ctx = { total: 0, miss: 0, stars: 0 };
  const id = L.id;
  const picW = L.words.filter(w => PIC[w]);
  const blendWords = pick(L.words, Math.min(4, L.words.length));
  const buildWords = pick(picW.length >= 4 ? picW : L.words, 4);
  const matchWords = pick(picW, Math.min(5, picW.length));
  const due = Object.entries(S.review).filter(([k, r]) => r.due <= Date.now() && !(k.startsWith('g:') ? L.graphemes.includes(k.slice(2)) : L.words.includes(k.slice(2)))).map(([k]) => k);
  const review = pick(due, 4);

  const steps = [
    ...review.map(k => () => k.startsWith('g:') ? soundQ(k.slice(2), ctx, id) : matchQ(k.slice(2), ctx, id)),
    () => introG(L),
    ...shuffle(L.graphemes).map(g => () => soundQ(g, ctx, id)),
    ...blendWords.map(w => () => blendW(w, id)),
    ...buildWords.map(w => () => buildW(w, ctx, id)),
    ...matchWords.map(w => () => matchQ(w, ctx, id)),
    ...L.tricky.map(w => () => heartWord(w)),
    ...pick(L.sentences, 3).map(s => () => sentenceQ(s, ctx)),
    () => storyStep(L, ctx),
  ];
  if (review.length) { stage.innerHTML = `<div class="card"><div class="em huge">🔁</div><h2>Let's remember!</h2></div>`; await sleep(900); }
  for (let i = 0; i < steps.length; i++) { closePop(); setProgress(i / steps.length); await steps[i](); }
  setProgress(1);
  await finish(L, ctx);
}

async function finish(L, ctx) {
  const acc = ctx.total ? 1 - ctx.miss / ctx.total : 1;
  const passed = acc >= .75;
  const prev = S.levels[L.id] || { plays: 0, best: 0 };
  S.levels[L.id] = { plays: prev.plays + 1, best: Math.max(prev.best, Math.round(acc * 100)), done: prev.done || passed };
  if (passed) {
    S.unlocked = Math.max(S.unlocked, Math.min(L.id + 1, LEVELS.length));
    [...L.graphemes.map(g => 'g:' + g), ...L.words.filter(w => PIC[w]).map(w => 'w:' + w)].forEach(k => { if (!S.review[k]) S.review[k] = { box: 0, due: Date.now() + DAY }; });
    const t = today(), y = new Date(Date.now() - DAY).toISOString().slice(0, 10);
    if (S.lastDay !== t) { S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = t; }
  }
  save();
  sfx.win();
  const hasNext = passed && L.id < LEVELS.length;
  stage.innerHTML = `<div class="card"><div class="em huge">${passed ? L.sticker : MASCOT}</div>
    <h1>${passed ? 'Amazing!' : 'Good try!'}</h1>
    <p class="big">${'⭐'.repeat(Math.max(1, Math.round(acc * 3)))}</p>
    <p class="hint">${passed ? `You got a new sticker! ${S.streak > 1 ? '🔥 ' + S.streak + ' days in a row!' : ''}` : "Let's practise a little more!"}</p>
    <div class="row">
      ${hasNext ? '<button class="next" id="nx">Next level ➜</button>' : ''}
      <button class="next alt" id="again">${passed ? 'Play again' : 'Try again'}</button>
      <button class="next alt" id="home">Home 🏠</button></div></div>`;
  burst($('.em.huge'));
  if (hasNext) $('#nx').onclick = () => { setTop({ back: true, progress: 0 }); lesson(LEVELS[L.id]); };
  $('#again').onclick = () => { setTop({ back: true, progress: 0 }); lesson(L); };
  $('#home').onclick = () => location.reload();
}

/* ---------- màn hình của môn Tiếng Anh ---------- */
const myStories = () => Store.custom().myStories || [];
const firstSent = t => { const m = (t || '').trim().match(/^[^.!?]+[.!?]?/); return m ? m[0].trim() : ''; };
// Danh sách bài đọc: các đoạn của từng level + đoạn bạn thêm trong trang Ghi âm (tự xuất hiện)
const storyList = () => {
  const rank = id => Math.max(0, READING_LEVELS.findIndex(R => R.id === id));
  const L = [
    ...READING_LEVELS.flatMap(R => R.units.filter(id => STORIES[id]).map(id => ({ id: 's' + id, group: '📘 Reading levels', lvRank: rank(R.id), title: 'Level ' + unitCode(id), text: STORIES[id], emoji: LEVELS[id - 1].sticker || '📖' }))),
    ...myStories().map(st => ({ id: 'c' + st.id, imgId: st.id, group: st.level ? '📘 Reading levels' : '📚 My stories', lvRank: rank(st.level), lv: st.level || '', title: st.title, text: st.text, emoji: '📖', cover: Store.url('sc:' + st.id) || Store.url('si:' + st.id + ':0') })),
  ];
  // trong kệ level: xếp theo level (sách có sẵn trước, sách tự thêm sau)
  L.sort((a, b) => (a.group === b.group ? a.lvRank - b.lvRank : 0));
  L.forEach((x, i) => { x.color = BOOKCOL[i % BOOKCOL.length]; });
  return L;
};
function englishHome() {
  setTop({ back: true, icon: '⬅', onBack: () => goto('') });
  const all = storyList(), rd = S.read || {};
  const fkey = x => x.lv || (x.group === '📚 My stories' ? 'my' : '');
  const lvls = [...new Set(all.map(fkey).filter(k => k && k !== 'my'))].sort(), hasMy = all.some(x => fkey(x) === 'my');
  let sel = S.shelfLv || 'all'; if (sel !== 'all' && !all.some(x => fkey(x) === sel)) sel = 'all';
  const list = sel === 'all' ? all : all.filter(x => fkey(x) === sel), groups = [...new Set(list.map(x => x.group))];
  const count = k => k === 'all' ? all.length : all.filter(x => fkey(x) === k).length;
  const chips = all.length > 12 ? `<div class="lvchips">${[['all', 'All'], ...lvls.map(k => [k, 'Level ' + k]), ...(hasMy ? [['my', '📚 Mine']] : [])].map(([k, n]) => `<button class="lvchip ${sel === k ? 'on' : ''}" data-lv="${k}">${n} <small>${count(k)}</small></button>`).join('')}</div>` : '';
  const book = x => `<button class="book" data-sid="${escH(x.id)}" aria-label="${escH(x.title)}">${bookCoverHTML(x)}${rd[x.id] ? '<span class="bk-done">✅</span>' : ''}</button>`;
  stage.innerHTML = `<div class="home">
    <div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>English</h1><p>Pick a book to read!</p></div></div>
    ${chips}
    ${list.length ? '' : '<p class="hint">No books yet. Ask a grown-up to add some! 📚</p>'}
    ${groups.map(g => `<h2 class="dlv">${escH(g)}</h2><div class="shelf">${list.filter(x => x.group === g).map(book).join('')}</div>`).join('')}
    <button class="scan-btn" id="scan">📷 Read my own book</button></div>`;
  stage.querySelectorAll('.lvchip').forEach(c => c.onclick = () => { S.shelfLv = c.dataset.lv; save(); englishHome(); });
  stage.querySelectorAll('[data-sid]').forEach(n => n.onclick = () => { const x = list.find(y => y.id === n.dataset.sid); if (x) storyScreen(x.title, x.text, x.id, x.imgId, x); });
  $('#scan').onclick = scanScreen;
}

// Phần của môn này trong màn Phụ huynh
function englishReport() {
  const list = storyList(), n = list.filter(x => (S.read || {})[x.id]).length;
  return `<h3>🔤 English</h3><ul class="stats">
      <li>📖 Bài đọc đã đọc xong: <b>${n}/${list.length}</b></li>
      ${list.filter(x => (S.read || {})[x.id]).slice(-5).map(x => `<li>✅ ${escH(x.title)}</li>`).join('')}
    </ul>
    <p class="note">Bé chọn bất kỳ bài đọc nào, chạm vào từng từ để nghe cách đọc từng phần, hoặc bấm 🔊 nghe cả đoạn. Bài đọc bạn thêm trong trang Ghi âm sẽ tự hiện ở đây.<br>
    Mẹo: thu âm giọng thật của bạn cho từng âm (có thể thu riêng âm ở đầu từ và cuối từ) để phát âm chuẩn hơn giọng máy.</p>
    <p class="note">Giọng đọc cả từ (nếu bạn tải từ Wikimedia) là giọng người thật của cộng đồng Wikimedia Commons / Wiktionary, giấy phép Creative Commons (CC BY hoặc CC BY-SA).</p>
    <a class="next alt" href="admin.html" style="text-decoration:none;text-align:center">🎤 Ghi âm &amp; nhập dữ liệu (English)</a>`;
}

registerSubject({ id: 'english', name: 'English', icon: '🔤', color: '#ffb84d', ready: true, start: englishHome, report: englishReport });
