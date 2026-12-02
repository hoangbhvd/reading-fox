'use strict';
const $ = (s, e = document) => e.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const main = $('#main');
let tab = 'rec', sub = 's', recording = null;
const newDraft = () => ({ id: null, title: '', text: '', pages: [''], level: 'A', analyzed: false });
let draft = newDraft();

/* ---------- gom mọi từ / mọi phần trong dữ liệu ---------- */
const textWords = t => [...new Set((t.toLowerCase().match(/[a-z']+/g) || []))];
const myStories = () => Store.custom().myStories || [];
function allWords() {
  const set = new Map(); // từ → nguồn
  LEVELS.forEach(L => { L.tricky.forEach(w => set.set(w.toLowerCase(), set.get(w.toLowerCase()) || `Level ${unitCode(L.id)}`)); L.words.forEach(w => set.set(w, set.get(w) || `Level ${unitCode(L.id)}`)); (L.sight || []).forEach(w => set.set(w, set.get(w) || `Level ${unitCode(L.id)} · từ cần nhớ`)); });
  Object.keys(HEART).forEach(w => set.has(w) || set.set(w, 'bất quy tắc'));
  myStories().forEach(st => textWords(st.text).forEach(w => set.has(w) || set.set(w, `đoạn "${st.title}"`)));
  return set;
}
// key → {key,t,s,words:[...]} cho mọi phần xuất hiện trong dữ liệu
function allParts(extraWords = []) {
  const m = new Map();
  const ws = [...allWords().keys(), ...extraWords];
  for (const w of new Set(ws)) for (const p of wordParts(w)) {
    if (p.s === null) continue;
    const e = m.get(p.key) || { key: p.key, t: p.t, s: p.s, g: p.g, unk: p.unk, words: [] };
    if (e.words.length < 4) e.words.push(w); m.set(p.key, e);
  }
  return m;
}

/* ---------- các mục cần ghi âm ---------- */
const wordItems = () => [...allWords()].map(([w, src]) => ({ key: 'w:' + w, label: w, max: 3500, hint: src }));

// Danh sách ÂM TÁCH duy nhất (theo khoá ghi âm), kèm toàn bộ từ có chứa âm đó.
let showAutoParts = false, showPos = true;
function partEntries() {
  const m = new Map();
  for (const w of allWords().keys()) {
    const auto = isAutoSplit(w);
    for (const p of wordParts(w)) {
      if (p.s === null) continue;                       // chữ câm không cần ghi
      let e = m.get(p.key);
      if (!e) { e = { key: p.key, t: p.t, s: p.s, unk: p.unk, words: [], reviewed: 0, pos: { i: [], f: [] } }; m.set(p.key, e); }
      if (p.pos !== 'm' && !e.pos[p.pos].includes(w)) e.pos[p.pos].push(w);
      if (!e.words.includes(w)) { e.words.push(w); if (!auto) e.reviewed++; }
    }
  }
  const all = [...m.values()]; all.forEach(e => { e.autoOnly = e.reviewed === 0; });
  const list = all.filter(e => showAutoParts || !e.autoOnly);
  const byLetters = {};
  list.forEach(e => (byLetters[e.t] = byLetters[e.t] || []).push(e));
  list.forEach(e => { e.variants = byLetters[e.t].length; });
  const order = []; LEVELS.forEach(L => L.graphemes.forEach(g => { if (!order.includes(g)) order.push(g); }));
  const rank = t => { const k = order.indexOf(t); return k < 0 ? 999 : k; };
  list.sort((a, b) => rank(a.t) - rank(b.t) || a.t.localeCompare(b.t) || a.key.localeCompare(b.key));
  list.hidden = showAutoParts ? 0 : all.filter(e => e.autoOnly).length;
  return list;
}
const exampleHTML = words => `<details class="ex"><summary>${words.length} từ: ${esc(words.slice(0, 6).join(', '))}${words.length > 6 ? '…' : ''}</summary><div class="exall">${words.map(w => `<span>${esc(w)}</span>`).join('')}</div></details>`;
// Ô ghi âm riêng theo vị trí: âm đứng đầu từ (mat) và cuối từ (ham) thường đọc khác nhau
const POSN = { i: 'đầu từ', f: 'cuối từ' };
function posRowHTML(e, pos) {
  const key = posKey(e.key, pos), has = Store.has(key), ex = e.pos[pos];
  return `<div class="item part sub ${has ? 'done' : ''}" data-key="${esc(key)}" data-max="2500">
    <span class="lab">${esc(e.t)}</span>
    <div class="pinfo"><div><span class="vb">${POSN[pos]}</span> ví dụ: ${esc(ex.slice(0, 5).join(', '))}${ex.length > 5 ? '…' : ''} <span class="vb">${has ? 'dùng bản ghi riêng' : 'chưa ghi riêng → dùng bản ghi chung'}</span></div></div>
    <button class="b rec" title="Ghi âm">●</button>
    <button class="b play" title="Nghe lại" ${has ? '' : 'disabled'}>▶</button>
    <button class="b del" title="Xoá bản ghi" ${has ? '' : 'disabled'}>🗑</button></div>`;
}
const partBlockHTML = e => partRowHTML(e) + (showPos ? ['i', 'f'].filter(k => e.pos && e.pos[k].length).map(k => posRowHTML(e, k)).join('') : '');
function partRowHTML(e) {
  const has = Store.has(e.key);
  return `<div class="item part ${has ? 'done' : ''}" data-key="${esc(e.key)}" data-max="2500">
    <span class="lab">${esc(e.t)}</span>
    <div class="pinfo"><div>đọc "<b>${esc(e.s)}</b>"${e.variants > 1 ? ` <span class="vb">chữ này có ${e.variants} cách đọc</span>` : ''}${e.unk ? ' <span class="vb red">chưa có trong bảng âm</span>' : ''}${e.autoOnly ? ' <span class="vb">chỉ có ở từ tách tự động chưa duyệt</span>' : ''}</div>${exampleHTML(e.words)}</div>
    <button class="b rec" title="Ghi âm">●</button>
    <button class="b play" title="Nghe lại" ${has ? '' : 'disabled'}>▶</button>
    <button class="b del" title="Xoá bản ghi" ${has ? '' : 'disabled'}>🗑</button></div>`;
}

function rowHTML(i) {
  const has = Store.has(i.key);
  return `<div class="item ${has ? 'done' : ''}" data-key="${esc(i.key)}" data-max="${i.max}">
    <span class="lab">${esc(i.label)}</span><span class="hint">${esc(i.hint)}${(Store.custom().srcs || {})[i.key] === 'wikimedia' ? ' <span class="vb">giọng Wikimedia</span>' : ''}</span>
    ${i.key.startsWith('w:') ? '<button class="b api" title="Tải giọng Mỹ từ Wikimedia">⬇</button>' : ''}
    <button class="b rec" title="Ghi âm">●</button>
    <button class="b play" title="Nghe lại" ${has ? '' : 'disabled'}>▶</button>
    <button class="b del" title="Xoá bản ghi" ${has ? '' : 'disabled'}>🗑</button></div>`;
}
function wireRows(root) {
  root.querySelectorAll('.item').forEach(row => {
    const key = row.dataset.key;
    row.querySelector('.rec').onclick = () => toggleRec(key, +row.dataset.max, row);
    const api = row.querySelector('.api');
    if (api) api.onclick = async () => {
      if (Store.has(key) && !confirm('Từ này đã có bản ghi. Thay bằng giọng Mỹ từ Wikimedia?')) return;
      api.disabled = true; api.textContent = '…'; const w = key.slice(2), b = await wikiAudio(w);
      if (!b) { alert(`Wikimedia chưa có giọng Mỹ cho "${w}". Bạn hãy tự ghi âm nhé.`); show(); return; }
      await Store.putClip(key, b); markSrc([key], 'wikimedia'); show(); Store.play(key);
    };
    row.querySelector('.play').onclick = () => Store.play(key);
    row.querySelector('.del').onclick = async () => { if (confirm(`Xoá bản ghi "${key}"?`)) { await Store.delClip(key); show(); } };
  });
}


/* ---------- tải giọng Mỹ cho CẢ TỪ từ Wikimedia Commons (file En-us-<từ>.ogg, có bản mp3) ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
function md5(str) {  // cần để tính đường dẫn file của Wikimedia (thư mục = chữ số hex đầu của md5 tên file)
  const b = unescape(encodeURIComponent(str)), n = b.length, len = (((n + 8) >>> 6) + 1) * 16, x = new Array(len).fill(0);
  for (let i = 0; i < n; i++) x[i >> 2] |= b.charCodeAt(i) << ((i % 4) * 8);
  x[n >> 2] |= 0x80 << ((n % 4) * 8); x[len - 2] = n * 8;
  const K = []; for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  const R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let o = 0; o < len; o += 16) {
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; } else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; } else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + x[o + g]) | 0; A = D; D = C; C = B; const r = R[(i >> 4) * 4 + (i % 4)]; B = (B + ((F << r) | (F >>> (32 - r)))) | 0;
    }
    a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
  }
  const hex = v => [0, 8, 16, 24].map(s => ((v >>> s) & 255).toString(16).padStart(2, '0')).join('');
  return hex(a0) + hex(b0) + hex(c0) + hex(d0);
}
// Trả về Blob âm thanh, hoặc null nếu Wikimedia không có giọng Mỹ cho từ này
async function wikiAudio(word) {
  const fn = `En-us-${word}.ogg`, h = md5(fn), base = 'https://upload.wikimedia.org/wikipedia/commons';
  const urls = [`${base}/transcoded/${h[0]}/${h.slice(0, 2)}/${fn}/${fn}.mp3`];                       // mp3: phát được trên Safari/iPad
  if (new Audio().canPlayType('audio/ogg; codecs="vorbis"')) urls.push(`${base}/${h[0]}/${h.slice(0, 2)}/${fn}`);
  for (const u of urls) {
    for (let t = 0; t < 3; t++) {
      let r; try { r = await fetch(u); } catch { return null; }
      if (r.status === 429) { await sleep(8000 * (t + 1)); continue; }   // bị giới hạn tốc độ → chờ rồi thử lại
      if (r.ok) { const b = await r.blob(); if (b.size > 500) return b; }
      break;
    }
    await sleep(700);
  }
  return null;
}
let wikiStop = false, notFound = [];
const markSrc = (keys, src) => { const c = Store.custom(); c.srcs = { ...c.srcs }; keys.forEach(k => { if (src) c.srcs[k] = src; else delete c.srcs[k]; }); Store.saveCustom(c); };
// Tải cho danh sách từ; không bao giờ ghi đè bản ghi đang có (của bạn hay đã tải)
async function wikiFetchWords(words, onStatus) {
  wikiStop = false; notFound = []; const got = [];
  for (let i = 0; i < words.length && !wikiStop; i++) {
    const w = words[i]; onStatus(`Đang tải ${i + 1}/${words.length}: ${w}`);
    if (Store.has('w:' + w)) continue;
    const b = await wikiAudio(w);
    if (b) { await Store.putClip('w:' + w, b); got.push('w:' + w); } else notFound.push(w);
    await sleep(1100);                                                   // ~1 yêu cầu/giây để tôn trọng Wikimedia
  }
  if (got.length) markSrc(got, 'wikimedia');
  return got.length;
}

/* ---------- ghi âm ---------- */
function banner() {
  const msgs = [];
  if (!window.isSecureContext || !navigator.mediaDevices) msgs.push('⚠️ Trình duyệt chỉ cho dùng micro khi trang mở bằng <b>https://</b> hoặc <b>localhost</b>. Mở trang theo cách đó để ghi âm; phần nhập dữ liệu vẫn dùng bình thường.');
  msgs.push('💡 Bản ghi lưu <b>trên thiết bị và trình duyệt đang dùng</b>. Hãy ghi âm ngay trên iPad, trong cùng nơi bé học (nếu bé học từ icon ngoài màn hình chính thì mở trang này từ trong app: Parents → Ghi âm). Muốn chuyển máy khác: dùng tab Sao lưu.');
  $('#banner').innerHTML = msgs.join('<br>');
}

async function toggleRec(key, max, row) {
  if (recording) { recording.stop(); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { alert('Không mở được micro: ' + (e.message || e) + '\nHãy cho phép dùng micro và mở trang bằng https hoặc localhost.'); return; }
  const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined), chunks = [];
  mr.ondataavailable = e => e.data.size && chunks.push(e.data);
  mr.onstop = async () => {
    stream.getTracks().forEach(t => t.stop()); recording = null;
    try { await Store.putClip(key, new Blob(chunks, { type: mr.mimeType || mime || 'audio/mp4' })); if ((Store.custom().srcs || {})[key]) markSrc([key], null); }
    catch (e) { alert('Không lưu được: ' + e.message); }
    show(); Store.play(key);
  };
  recording = { key, stop: () => mr.state === 'recording' && mr.stop() };
  mr.start();
  row.classList.add('recording'); row.querySelector('.rec').classList.add('on'); row.querySelector('.rec').textContent = '■';
  setTimeout(() => { if (recording && recording.key === key) recording.stop(); }, max);
}

let recFilter = 'all', recQ = '';
function renderRec() {
  const isWord = sub === 'w';
  const all = isWord ? wordItems() : partEntries();
  const done = all.filter(i => Store.has(i.key)).length;
  const q = recQ;
  const list = all.filter(i => (recFilter === 'all' || (recFilter === 'yes') === Store.has(i.key)) &&
    (!q || (isWord ? i.label.includes(q) : (i.t.includes(q) || i.words.some(w => w.includes(q))))));
  main.innerHTML = `
    <p class="note">Bấm <b>●</b> để bắt đầu, nói ngắn gọn, bấm <b>■</b> để dừng (tự dừng sau vài giây). Bản ghi mới tự phát lại để bạn nghe. Mục nào chưa ghi, app vẫn dùng giọng máy.
    ${isWord ? '' : `<b>Âm tách</b> là các phần mà app tách từ mọi từ trong dữ liệu. <b>Mỗi âm chỉ liệt kê một lần</b> và dùng chung cho mọi từ chứa nó; bấm vào dòng "từ:" để xem đủ các từ ví dụ. Nếu một chữ có nhiều cách đọc (vd <code>a</code> trong <i>cat</i> và trong <i>was</i>) thì mỗi cách đọc là một dòng riêng, xếp cạnh nhau. Hãy đọc âm thật (vd /s/, /t/) chứ không đọc tên chữ cái.`}</p>
    ${isWord ? `<div class="panel"><h2>Giọng Mỹ cho cả từ</h2>
      <p class="note">Tải giọng người thật (chuẩn Mỹ) từ <b>Wikimedia Commons</b>, chỉ cho những từ <b>chưa có bản ghi</b>: bản ghi của bạn không bao giờ bị ghi đè. Chỉ gửi đi <b>chữ của từ cần tra</b>. Đi chậm khoảng 1 từ/giây nên ${wikiNeed().length} từ mất khoảng ${Math.ceil(wikiNeed().length * 1.8 / 60)} phút; bạn giữ trang mở (có thể bấm Dừng rồi tải tiếp lần sau). Từ nào Wikimedia không có thì bạn tự ghi âm. Có nút ⬇ ở từng dòng để tải riêng từng từ.</p>
      <div class="row"><button class="btn pri" id="wk" ${wikiNeed().length ? '' : 'disabled'}>⬇️ Tải giọng Mỹ cho ${wikiNeed().length} từ chưa có</button><button class="btn" id="wkstop" hidden>Dừng</button><span id="wkst" class="ok"></span></div>
      <div id="wknf">${notFound.length ? `<div class="warn">Wikimedia chưa có giọng Mỹ cho <b>${notFound.length}</b> từ: ${notFound.map(esc).join(', ')}. Bạn hãy tự ghi âm các từ này.</div>` : ''}</div></div>` : ''}
    <div class="chips">${[['s', 'Âm tách'], ['w', 'Cả từ']].map(([k, n]) => `<button data-sub="${k}" class="${sub === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="chips">${[['all', 'Tất cả'], ['no', 'Chưa ghi'], ['yes', 'Đã ghi']].map(([k, n]) => `<button data-f="${k}" class="${recFilter === k ? 'on' : ''}">${n}</button>`).join('')}
      <input id="rq" placeholder="${isWord ? 'Tìm từ…' : 'Tìm âm hoặc từ ví dụ…'}" value="${esc(recQ)}" style="max-width:240px;padding:5px 12px;border-radius:18px"></div>
    ${!isWord ? `<label class="chk"><input type="checkbox" id="showpos" ${showPos ? 'checked' : ''}> Hiện ô ghi âm riêng cho âm <b>đầu từ</b> và <b>cuối từ</b> (vd m trong <i>mat</i> khác m trong <i>ham</i>)</label>` : ''}
    ${!isWord ? `<label class="chk"><input type="checkbox" id="autoparts" ${showAutoParts ? 'checked' : ''}> Hiện cả các âm chỉ có ở những từ <b>tách tự động chưa duyệt</b>${all.hidden ? ` (đang ẩn ${all.hidden} âm)` : ''}</label>` : ''}
    <div class="count">Đã ghi <b>${done}</b> / ${all.length} ${isWord ? 'từ' : 'âm tách khác nhau'}${list.length !== all.length ? ` · đang hiện ${list.length}` : ''}</div>
    ${list.length ? '' : '<p class="note">Không có mục nào.</p>'}
    <div class="list ${isWord ? '' : 'wide'}">${list.map(isWord ? rowHTML : partBlockHTML).join('')}</div>`;
  main.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { sub = b.dataset.sub; renderRec(); });
  main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { recFilter = b.dataset.f; renderRec(); });
  const sp = $('#showpos'); if (sp) sp.onchange = () => { showPos = sp.checked; renderRec(); };
  const ap = $('#autoparts'); if (ap) ap.onchange = () => { showAutoParts = ap.checked; renderRec(); };
  const rq = $('#rq'); rq.oninput = e => { recQ = e.target.value.trim().toLowerCase(); const pos = e.target.selectionStart; renderRec(); const n = $('#rq'); n.focus(); n.setSelectionRange(pos, pos); };
  wireRows(main);
  const wk = $('#wk');
  if (wk) {
    wk.onclick = async () => {
      wk.disabled = true; $('#wkstop').hidden = false;
      const n = await wikiFetchWords(wikiNeed(), t => { $('#wkst').textContent = t; });
      alert(`Xong. Đã tải ${n} từ${notFound.length ? `; ${notFound.length} từ Wikimedia chưa có.` : '.'}`); renderRec();
    };
    $('#wkstop').onclick = () => { wikiStop = true; $('#wkst').textContent = 'Đang dừng…'; };
  }
}
const wikiNeed = () => [...allWords().keys()].filter(w => /^[a-z]+$/.test(w) && !Store.has('w:' + w));

/* ---------- đoạn văn mới: tự tách, dùng lại, liệt kê phần cần ghi ---------- */
function chipClass(p) {
  if (p.s === null) return 'silent';
  if (Store.has(p.key)) return 'rec';
  return p.unk ? 'new' : 'def';
}
// Mã của đoạn văn đang soạn (cần có trước khi lưu để gắn ảnh từng trang)
const storyId = () => draft.id || draft.tmpId || (draft.tmpId = 'c' + Date.now().toString(36));
// ảnh của trang: giữ tỉ lệ, cạnh dài tối đa 900px
function imageToFit(file, max = 900) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob(b => b ? res(b) : rej(new Error('Không xử lý được ảnh')), 'image/jpeg', .85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Không đọc được ảnh này')); };
    img.src = url;
  });
}
// danh sách trang + ô chọn ảnh cho từng trang
function renderCover() {
  const box = $('#cov'); if (!box) return;
  const k = 'sc:' + storyId(), u = Store.url(k);
  box.innerHTML = `<div class="covrow"><div class="covimg">${u ? `<img src="${u}" alt="">` : '📕'}</div>
    <div><label class="btn sm">${u ? 'Đổi ảnh bìa' : '📷 Thêm ảnh bìa'}<input type="file" accept="image/*" hidden></label>${u ? ' <button class="btn sm" data-rm="1">Xoá</button>' : ''}
    <p class="note">Không có ảnh bìa thì app dùng ảnh trang 1, hoặc bìa màu có tên sách.</p></div></div>`;
  box.querySelector('input').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await Store.putClip(k, await imageToFit(f, 700)); renderCover(); } catch (err) { alert(err.message); } };
  const rm = box.querySelector('[data-rm]'); if (rm) rm.onclick = async () => { await Store.delClip(k); renderCover(); };
}
// văn bản của cả sách = các trang nối bằng dòng ---
const syncText = () => { draft.text = draft.pages.join('\n---\n'); draft.analyzed = false; };
// chuyển ảnh trang sau khi xoá một trang để ảnh vẫn đúng trang
async function shiftPageImages(id, from, total) {
  for (let n = from; n < total; n++) {
    const src = 'si:' + id + ':' + (n + 1), dst = 'si:' + id + ':' + n, b = Store.has(src) ? await Store.getBlob(src) : null;
    if (b) await Store.putClip(dst, b); else await Store.delClip(dst);
  }
  await Store.delClip('si:' + id + ':' + (total - 1));
}
// các trang: mỗi trang có ảnh ở trên, chữ ở dưới (giống cách bé đọc)
function renderPages() {
  const box = $('#pgs'); if (!box) return;
  const id = storyId(), pg = draft.pages;
  box.innerHTML = `${pg.map((t, n) => { const u = Store.url('si:' + id + ':' + n); return `<div class="pgcard" data-n="${n}">
      <div class="pgh"><b>Trang ${n + 1}</b>${pg.length > 1 ? '<button class="btn sm" data-del="1">Xoá trang</button>' : ''}</div>
      <div class="pgpic">${u ? `<img src="${u}" alt="">` : '<span>🖼️ Chưa có ảnh</span>'}</div>
      <div class="row"><label class="btn sm">${u ? 'Đổi ảnh' : '📷 Thêm ảnh'}<input type="file" accept="image/*" hidden></label>${u ? '<button class="btn sm" data-rm="1">Xoá ảnh</button>' : ''}</div>
      <textarea class="pgtext" rows="3" placeholder="Chữ của trang ${n + 1}…">${esc(t)}</textarea></div>`; }).join('')}
    <div class="row"><button class="btn pri" id="addpg">＋ Thêm trang</button><span class="note">${pg.length} trang</span></div>`;
  box.querySelectorAll('.pgcard').forEach(el => {
    const n = +el.dataset.n, k = 'si:' + id + ':' + n;
    el.querySelector('textarea').oninput = e => { draft.pages[n] = e.target.value; syncText(); };
    el.querySelector('input').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await Store.putClip(k, await imageToFit(f)); renderPages(); } catch (err) { alert(err.message); } };
    const rm = el.querySelector('[data-rm]'); if (rm) rm.onclick = async () => { await Store.delClip(k); renderPages(); };
    const dl = el.querySelector('[data-del]'); if (dl) dl.onclick = async () => {
      if (!confirm(`Xoá trang ${n + 1} (cả chữ và ảnh)?`)) return;
      const total = draft.pages.length; draft.pages.splice(n, 1); syncText(); await shiftPageImages(id, n, total); renderPages();
    };
  });
  $('#addpg').onclick = () => { draft.pages.push(''); syncText(); renderPages(); const t = box.querySelectorAll('.pgtext'); t[t.length - 1].focus(); };
}
function renderStory() {
  const saved = myStories();
  main.innerHTML = `<div class="panel"><h2>${draft.id ? 'Sửa sách' : 'Thêm sách mới'}</h2>
      <p class="note">Chọn level, nhập tên sách, rồi tạo từng trang: mỗi trang có <b>ảnh ở trên, chữ ở dưới</b>. Xong trang đầu thì bấm <b>＋ Thêm trang</b>. Bấm <b>Phân tích</b> để xem những âm/từ cần ghi âm. Sách xuất hiện trên kệ của level đã chọn.</p>
      <div class="row"><div style="flex:1"><label>Level</label><select id="slv">${READING_LEVELS.map(R => `<option value="${R.id}" ${draft.level === R.id ? 'selected' : ''}>Level ${R.id}</option>`).join('')}<option value="" ${draft.level === '' ? 'selected' : ''}>Không thuộc level nào (mục My stories)</option></select></div>
        <div style="flex:2"><label>Tên sách</label><input id="st" value="${esc(draft.title)}" placeholder="Ví dụ: My cat"></div></div>
      <label>Ảnh bìa sách (tùy chọn)</label><div id="cov"></div>
      <div id="pgs"></div>
      <div class="row"><button class="btn pri" id="an">Phân tích</button><button class="btn" id="sv">${draft.id ? 'Cập nhật sách' : 'Lưu sách vào app'}</button>${draft.id ? '<button class="btn" id="nw">Sách mới</button>' : ''}<span id="smsg" class="ok"></span></div>
      <div id="res"></div><div id="pedit2"></div></div>
    <div class="panel"><h2>Sách đã lưu</h2>${saved.length ? saved.map(s => `<div class="saved"><b>${esc(s.title)}</b><span class="note">${s.level ? 'Level ' + esc(s.level) : 'My stories'} · ${splitPages(s.text).length} trang · ${textWords(s.text).length} từ</span><button class="btn sm" data-edit="${esc(s.id)}">Sửa</button><button class="btn sm" data-del="${esc(s.id)}">Xoá</button></div>`).join('') : '<p class="note">Chưa có sách nào.</p>'}</div>`;
  $('#st').oninput = e => draft.title = e.target.value;
  $('#slv').onchange = e => draft.level = e.target.value;
  renderPages(); renderCover();
  $('#an').onclick = () => { draft.analyzed = true; analysis(); };
  $('#sv').onclick = () => {
    const pg = draft.pages.map(t => t.trim()); while (pg.length > 1 && !pg[pg.length - 1]) pg.pop();
    if (!draft.title.trim() || !pg[0]) { alert('Hãy nhập tên sách và chữ của trang đầu.'); return; }
    const empty = pg.findIndex(t => !t); if (empty >= 0) { alert(`Trang ${empty + 1} chưa có chữ. Hãy nhập chữ hoặc xoá trang đó.`); return; }
    draft.pages = pg; syncText();
    const c = Store.custom(), list = [...(c.myStories || [])];
    const id = storyId();
    const entry = { id, title: draft.title.trim(), text: draft.text.trim(), level: draft.level || '' }, i = list.findIndex(x => x.id === id);
    if (i >= 0) list[i] = entry; else list.push(entry);
    c.myStories = list; Store.saveCustom(c); draft.id = id; draft.analyzed = true; show();
    $('#smsg').textContent = '✓ Đã lưu — bé thấy trên kệ ' + (entry.level ? 'Level ' + entry.level : 'My stories');
  };
  const nw = $('#nw'); if (nw) nw.onclick = () => { draft = newDraft(); show(); };
  main.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => { const s = myStories().find(x => x.id === b.dataset.edit); draft = { ...s, level: s.level || '', pages: splitPages(s.text), analyzed: true }; show(); });
  main.querySelectorAll('.saved [data-del]').forEach(b => b.onclick = () => {
    if (!confirm('Xoá sách này? (Bản ghi âm và cách tách đã lưu vẫn được giữ.)')) return;
    const c = Store.custom(); c.myStories = (c.myStories || []).filter(x => x.id !== b.dataset.del); Store.saveCustom(c);
    Store.keysWithPrefix('si:' + b.dataset.del + ':').forEach(k => Store.delClip(k)); Store.delClip('sc:' + b.dataset.del);
    if (draft.id === b.dataset.del) draft = newDraft(); show();
  });
  if (draft.analyzed && draft.text.trim()) analysis();
}

function analysis() {
  const words = textWords(draft.text), res = $('#res');
  if (!words.length) { res.innerHTML = ''; return; }
  const rows = words.map(w => ({ w, parts: wordParts(w), auto: isAutoSplit(w) }));
  const need = new Map(), needW = [];
  rows.forEach(r => { r.parts.forEach(p => { if (p.s !== null && !Store.has(p.key) && !need.has(p.key)) need.set(p.key, { ...p, words: [r.w] }); else if (need.has(p.key) && !need.get(p.key).words.includes(r.w)) need.get(p.key).words.push(r.w); });
    if (!Store.has('w:' + r.w)) needW.push(r.w); });
  const totalParts = new Set(rows.flatMap(r => r.parts.filter(p => p.s !== null).map(p => p.key)));
  const reused = totalParts.size - need.size;
  res.innerHTML = `<h2>Kết quả phân tích</h2>
    <p class="note"><b>${words.length}</b> từ khác nhau · <b>${totalParts.size}</b> phần khác nhau: <b>${reused}</b> đã có bản ghi (dùng lại) · <b>${need.size}</b> cần ghi · <b>${needW.length}</b> từ chưa ghi cả từ</p>
    <div class="legend2"><span><i class="dot" style="background:#8bd9b0"></i>đã ghi âm (dùng lại)</span><span><i class="dot" style="background:#f2c48a"></i>đã có trong dữ liệu, chưa ghi âm</span><span><i class="dot" style="background:#ef9a9a"></i>phần mới (chưa có trong dữ liệu)</span><span><i class="dot" style="background:#ccc"></i>chữ câm</span></div>
    ${rows.map(r => `<div class="arow"><b class="aw">${esc(r.w)}</b><div class="parts">${r.parts.map(p => `<span class="pc ${chipClass(p)}" title="${p.s === null ? 'chữ câm' : 'đọc: ' + esc(p.s)}">${esc(p.t)}</span>`).join('')}${r.auto ? ' <span class="vb">tách tự động</span>' : ''}</div>
      <span class="wst">${Store.has('w:' + r.w) ? '✓ cả từ' : '○ cả từ'}</span><button class="btn sm" data-fix="${esc(r.w)}">Sửa tách</button></div>`).join('')}
    <p class="note">Bộ tách tự động theo quy tắc phonics nên có thể sai với từ bất quy tắc (vd <i>people</i>, <i>said</i>): hãy bấm <b>Sửa tách</b> để tự chia phần và nhập cách đọc.</p>
    <h2>Cần ghi âm: các phần (${need.size})</h2>${need.size ? `<div class="list">${[...need.values()].map(p => partRowHTML({ ...p, variants: 1 })).join('')}</div>` : '<p class="ok">✓ Tất cả các phần đã có bản ghi.</p>'}
    <h2>Cần ghi âm: cả từ (${needW.length})</h2>${needW.length ? `<div class="list">${needW.map(w => rowHTML({ key: 'w:' + w, label: w, max: 3500, hint: 'cả từ' })).join('')}</div>` : '<p class="ok">✓ Tất cả các từ đã có bản ghi.</p>'}`;
  wireRows(res);
  res.querySelectorAll('[data-fix]').forEach(b => b.onclick = () => { loadParts(b.dataset.fix, '#pedit2', analysis); $('#pedit2').scrollIntoView({ behavior: 'smooth' }); });
}

/* ---------- hình ảnh cho từng từ ---------- */
let picFilter = 'all', picQ = '';
// cắt vuông giữa + thu nhỏ còn 256px để nhẹ
function imageToBlob(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 256;
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
      URL.revokeObjectURL(url); c.toBlob(b => b ? res(b) : rej(new Error('Không xử lý được ảnh')), 'image/jpeg', .85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Không đọc được ảnh này')); };
    img.src = url;
  });
}
const setPics = fn => { const c = Store.custom(); c.pics = { ...c.pics }; fn(c.pics); Store.saveCustom(c); };
function picSource(w) { return Store.has('i:' + w) ? 'ảnh tải lên' : (Store.custom().pics || {})[w] !== undefined ? ((Store.custom().pics[w]) ? 'emoji bạn chọn' : 'đã tắt hình') : (Store.BASE.PIC[w] ? 'hình mặc định' : ''); }

function renderPics() {
  main.innerHTML = `<p class="note">Mỗi từ có thể có một hình: gõ/dán một <b>emoji</b>, hoặc <b>tải ảnh</b> lên (ảnh được cắt vuông và thu nhỏ tự động). Hình hiện trong popup khi bé chạm vào từ, và trong trò "tìm hình". Ảnh tải lên ưu tiên hơn emoji.</p>
    <div class="chips">${[['all', 'Tất cả'], ['no', 'Chưa có hình'], ['yes', 'Đã có hình']].map(([k, n]) => `<button data-f="${k}" class="${picFilter === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <input id="pq" placeholder="Tìm từ…" value="${esc(picQ)}" style="max-width:260px;margin-bottom:8px"><div id="plist"></div>`;
  main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { picFilter = b.dataset.f; renderPics(); });
  $('#pq').oninput = e => { picQ = e.target.value.trim().toLowerCase(); drawPicList(); };
  drawPicList();
}
function drawPicList() {
  const ws = [...allWords().keys()].sort().filter(w => (!picQ || w.includes(picQ)) && (picFilter === 'all' || (picFilter === 'no' ? !PIC[w] : !!PIC[w])));
  const list = $('#plist');
  list.innerHTML = `<div class="count">${ws.length} từ</div>` + ws.map(w => `<div class="pic-row" data-w="${esc(w)}">
      <span class="pv">${PIC[w] || '—'}</span><b>${esc(w)}</b>
      <input class="emo" maxlength="8" placeholder="emoji" value="${esc((Store.custom().pics || {})[w] || '')}" title="Gõ hoặc dán emoji rồi Enter">
      <label class="btn sm" style="margin:0;cursor:pointer;font-weight:400">📷 Tải ảnh<input type="file" accept="image/*" hidden></label>
      <button class="btn sm clr">Không hình</button><button class="btn sm rst">Mặc định</button>
      <span class="spacer"></span><span class="src">${picSource(w)}</span></div>`).join('');
  list.querySelectorAll('.pic-row').forEach(row => {
    const w = row.dataset.w, after = () => drawPicList();
    row.querySelector('.emo').onchange = async e => { const v = e.target.value.trim(); if (!v) return; await Store.delClip('i:' + w); setPics(p => { p[w] = v; }); after(); };
    row.querySelector('input[type=file]').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { await Store.putClip('i:' + w, await imageToBlob(f)); after(); } catch (err) { alert(err.message); }
    };
    row.querySelector('.clr').onclick = async () => { await Store.delClip('i:' + w); setPics(p => { p[w] = ''; }); after(); };
    row.querySelector('.rst').onclick = async () => { await Store.delClip('i:' + w); setPics(p => { delete p[w]; }); after(); };
  });
}

/* ---------- nhập dữ liệu ---------- */
const unitLabel = L => `${unitCode(L.id)} · ${L.graphemes.join(' ')}`;
const parseWords = t => [...new Set(t.toLowerCase().split(/[\s,;]+/).map(x => x.replace(/[^a-z']/g, '')).filter(Boolean))];
function unknownWords(words, id, tricky) {
  const g = new Set(), t = new Set(tricky.map(x => x.toLowerCase()));
  LEVELS.filter(l => l.id <= id).forEach(l => { l.graphemes.forEach(x => g.add(x)); if (l.id < id) l.tricky.forEach(x => t.add(x.toLowerCase())); });
  return [...new Set(words)].filter(w => !(t.has(w) || w === 'i') && splitG(w).some(x => !g.has(x)));
}
let curUnit = 1;

function renderData() {
  const L = LEVELS[curUnit - 1];
  main.innerHTML = `
    <div class="panel"><h2>Bài học &amp; đoạn văn của level</h2>
      <label>Chọn level</label>
      <select id="unit">${LEVELS.map(l => `<option value="${l.id}" ${l.id === curUnit ? 'selected' : ''}>Level ${esc(unitLabel(l))}</option>`).join('')}</select>
      <label>Danh sách từ (cách nhau bằng dấu phẩy hoặc xuống dòng)</label>
      <textarea id="words">${esc(L.words.join(', '))}</textarea>
      <label>Heart words (từ không theo quy tắc của level này)</label>
      <textarea id="tricky" style="min-height:60px">${esc(L.tricky.join(', '))}</textarea>
      <label>Đoạn văn</label>
      <textarea id="story" style="min-height:160px">${esc(STORIES[L.id] || '')}</textarea>
      <div id="chk"></div>
      <div class="row"><button class="btn pri" id="saveU">Lưu level này</button><button class="btn" id="resetU">Khôi phục mặc định</button><span id="msgU" class="ok"></span></div>
      <p class="note">Gợi ý: từ mới nên chỉ dùng chữ bé đã học đến level này; trang sẽ cảnh báo nếu có từ chưa học. Từ mới thêm vào chưa có hình minh hoạ (không xuất hiện trong trò "tìm hình"). Muốn thêm đoạn văn tự do, hãy dùng tab <b>Đoạn văn mới</b>.</p></div>

    <div class="panel"><h2>Tách từ &amp; cách đọc từng phần</h2>
      <p class="note">Ví dụ <b>people</b> → <code>p</code> = puh, <code>eo</code> = ee, <code>ple</code> = pul. Cột "cách đọc" là chữ cho giọng máy đọc (khi chưa có bản ghi); để trống nếu phần đó là chữ câm. Phần nào cùng chữ và cùng cách đọc với phần đã có thì tự dùng chung bản ghi.</p>
      <div class="row"><input id="pw" placeholder="Nhập từ, vd: people" style="max-width:260px"><button class="btn" id="pload">Tải</button></div>
      <div id="pedit"></div></div>
    <div class="panel" id="hpanel"></div>`;
  drawHeartPanel();
  $('#unit').onchange = e => { curUnit = +e.target.value; renderData(); };
  const check = () => {
    const ws = parseWords($('#words').value), tr = parseWords($('#tricky').value);
    const bad = unknownWords([...ws, ...textWords($('#story').value)], curUnit, tr);
    $('#chk').innerHTML = bad.length ? `<div class="warn">⚠️ Có từ dùng chữ chưa học tới level này: <b>${bad.map(esc).join(', ')}</b>. Nếu đó là từ bất quy tắc, hãy thêm vào "Heart words".</div>` : '<div class="ok">✓ Mọi từ đều dùng chữ đã học.</div>';
  };
  ['words', 'tricky', 'story'].forEach(id => $('#' + id).oninput = check); check();
  $('#saveU').onclick = () => {
    const c = Store.custom(); c.words = { ...c.words, [L.id]: parseWords($('#words').value) };
    c.tricky = { ...c.tricky, [L.id]: parseWords($('#tricky').value) };
    c.stories = { ...c.stories, [L.id]: $('#story').value.trim() };
    Store.saveCustom(c); $('#msgU').textContent = '✓ Đã lưu';
  };
  $('#resetU').onclick = () => {
    if (!confirm('Khôi phục từ, heart words và đoạn văn của level này về mặc định?')) return;
    const c = Store.custom(); ['words', 'tricky', 'stories'].forEach(k => { if (c[k]) delete c[k][L.id]; });
    Store.saveCustom(c); renderData();
  };
  $('#pload').onclick = () => loadParts($('#pw').value, '#pedit');
  $('#pw').onkeydown = e => e.key === 'Enter' && loadParts($('#pw').value, '#pedit');
}

// ---- Từ bất quy tắc (top 1000) chưa có cách tách: liệt kê kèm phiên âm CMU để bạn nhập cách tách
const ARPA = { AA: 'ɑ', AE: 'æ', AH: 'ʌ', AO: 'ɔ', AW: 'aʊ', AY: 'aɪ', B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', EH: 'ɛ', ER: 'ɝ', EY: 'eɪ', F: 'f', G: 'ɡ', HH: 'h', IH: 'ɪ', IY: 'i', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', OW: 'oʊ', OY: 'ɔɪ', P: 'p', R: 'ɹ', S: 's', SH: 'ʃ', T: 't', TH: 'θ', UH: 'ʊ', UW: 'u', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
const ipa = c => (c || '').split(' ').map(p => ARPA[p] || p.toLowerCase()).join(' ');
let hLevel = 'A', hShown = 40;
const approve = ws => { const c = Store.custom(); c.parts = { ...c.parts }; ws.forEach(w => { c.parts[w] = JSON.parse(JSON.stringify(HEART[w])); }); Store.saveCustom(c); };
function drawHeartPanel() {
  const box = $('#hpanel'); if (!box) return;
  const levelOf = u => READING_LEVELS.find(R => R.units.includes(u)).id;
  const all = Object.keys(HEART_AUTO).filter(w => TOPINFO[w]).map(w => ({ w, rank: TOPINFO[w].rank, cmu: TOPINFO[w].cmu, lv: levelOf(TOPINFO[w].unit), check: HEART_AUTO_CHECK.includes(w) }))
    .sort((a, b) => (b.check - a.check) || a.rank - b.rank);
  const todo = all.filter(e => isAutoSplit(e.w)), done = all.length - todo.length;
  const list = todo.filter(e => e.lv === hLevel), safe = list.filter(e => !e.check);
  box.innerHTML = `<h2>Heart words: duyệt cách tách tự động</h2>
    <p class="note">Với các từ bất quy tắc trong top 1000, app đã <b>tự tách</b> bằng cách so chữ với phiên âm chuẩn Mỹ (CMU), nên bé chạm vào là thấy các phần và nghe từng âm (giọng máy nếu bạn chưa ghi âm). Cách tách tự động thường đúng nhưng <b>chưa được kiểm chứng</b>: hãy xem và bấm <b>✓ Duyệt</b> nếu đúng, hoặc <b>Sửa</b> để chỉnh.
    Âm của từ đã duyệt mới được đưa vào danh sách <b>Ghi âm → Âm tách</b>. Đã duyệt <b>${done}</b> / ${all.length} từ. Các từ ⚠ có nhóm chữ phải đoán nên cần xem kỹ.</p>
    <div class="chips">${READING_LEVELS.map(R => `<button data-hl="${R.id}" class="${hLevel === R.id ? 'on' : ''}">Level ${R.id} (${todo.filter(e => e.lv === R.id).length})</button>`).join('')}</div>
    ${safe.length ? `<div class="row"><button class="btn" id="hall">✓ Duyệt cả Level ${hLevel} (${safe.length} từ, trừ các từ ⚠)</button></div>` : ''}
    ${list.slice(0, hShown).map(e => `<div class="arow"><b class="aw">${esc(e.w)}</b><span class="wst">#${e.rank}</span>
      <div class="parts">${HEART[e.w].map(([t, s]) => `<span class="pc ${s === null ? 'silent' : 'def'}" title="${s === null ? 'chữ câm' : 'đọc: ' + esc(s)}">${esc(t)}<small style="font-weight:400;font-size:11px;margin-left:4px;opacity:.7">${s === null ? '·' : esc(s)}</small></span>`).join('')}</div>
      <code>/${esc(ipa(e.cmu))}/</code>${e.check ? '<span class="vb red">⚠ kiểm tra kỹ</span>' : ''}
      <button class="btn sm" data-ok="${esc(e.w)}">✓ Duyệt</button><button class="btn sm" data-split="${esc(e.w)}">Sửa</button></div>`).join('') || '<p class="ok">✓ Level này đã duyệt xong.</p>'}
    ${list.length > hShown ? `<div class="row"><button class="btn" id="hmore">Hiện thêm (${list.length - hShown} từ nữa)</button></div>` : ''}
    <div id="pedit3"></div>`;
  box.querySelectorAll('[data-hl]').forEach(b => b.onclick = () => { hLevel = b.dataset.hl; hShown = 40; drawHeartPanel(); });
  const more = $('#hmore'); if (more) more.onclick = () => { hShown += 60; drawHeartPanel(); };
  const hall = $('#hall'); if (hall) hall.onclick = () => { if (confirm(`Duyệt ${safe.length} từ của Level ${hLevel}? Các âm của chúng sẽ xuất hiện trong danh sách Ghi âm.`)) { approve(safe.map(e => e.w)); drawHeartPanel(); } };
  box.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { approve([b.dataset.ok]); drawHeartPanel(); });
  box.querySelectorAll('[data-split]').forEach(b => b.onclick = () => { loadParts(b.dataset.split, '#pedit3', drawHeartPanel); $('#pedit3').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
}

const prow = ([t, s]) => `<div class="prow"><input class="t" value="${esc(t)}" placeholder="chữ"><input class="s" value="${esc(s)}" placeholder="cách đọc (để trống = câm)"><button class="b say" title="Nghe giọng máy">🔊</button><button class="b x" title="Xoá phần">✕</button></div>`;
function say(text) { if (!window.speechSynthesis || !text) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .6; speechSynthesis.speak(u); }

// Bộ sửa cách tách của một từ. mount: selector nơi hiển thị; after: gọi lại sau khi lưu/khôi phục.
function loadParts(raw, mount, after) {
  const w = cleanWord(raw); if (!w) return;
  const box = $(mount);
  const ps = wordParts(w).map(p => [p.t, p.s === null ? '' : p.s]);
  const isCustom = !!(Store.custom().parts || {})[w], isBase = !!Store.BASE.HEART[w];
  box.innerHTML = `<div class="panel"><p class="note"><b>${esc(w)}</b> — ${isCustom ? 'đang dùng bản bạn đã chỉnh' : isBase ? 'bản mặc định (bất quy tắc)' : 'tách tự động theo quy tắc phonics'}</p>
    <div class="prows">${ps.map(prow).join('')}</div>
    <div class="row"><button class="btn padd">+ Thêm phần</button><button class="btn pri psave">Lưu cách tách</button><button class="btn preset">Về mặc định</button><button class="btn pclose">Đóng</button><span class="pmsg ok"></span></div>
    <div class="pwarn"></div></div>`;
  const rows = () => [...box.querySelectorAll('.prow')];
  const wire = () => rows().forEach(r => {
    r.querySelector('.x').onclick = () => r.remove();
    r.querySelector('.say').onclick = () => say(r.querySelector('.s').value || r.querySelector('.t').value);
  });
  wire();
  box.querySelector('.padd').onclick = () => { box.querySelector('.prows').insertAdjacentHTML('beforeend', prow(['', ''])); wire(); };
  box.querySelector('.pclose').onclick = () => { box.innerHTML = ''; };
  box.querySelector('.psave').onclick = () => {
    const parts = rows().map(r => [r.querySelector('.t').value.trim(), r.querySelector('.s').value.trim() || null]).filter(p => p[0]);
    const joined = parts.map(p => p[0].replace(/_/g, '')).join('').toLowerCase();
    const mismatch = joined !== w && joined !== w.replace(/e$/, '');
    const c = Store.custom(); c.parts = { ...c.parts, [w]: parts }; Store.saveCustom(c);
    if (after) { after(); box.innerHTML = ''; return; }
    box.querySelector('.pmsg').textContent = '✓ Đã lưu. Bản ghi âm các phần nằm ở Ghi âm → Âm đơn / Phần ghép đặc biệt.';
    box.querySelector('.pwarn').innerHTML = mismatch ? `<div class="warn">⚠️ Ghép các phần ra "<b>${esc(joined)}</b>" khác với từ "<b>${esc(w)}</b>" (vẫn đã lưu, hãy kiểm tra lại nếu cần).</div>` : '';
  };
  box.querySelector('.preset').onclick = () => { const c = Store.custom(); if (c.parts) delete c.parts[w]; Store.saveCustom(c); if (after) { after(); box.innerHTML = ''; } else loadParts(w, mount, after); };
}

/* ---------- sao lưu ---------- */
const blobToDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
function renderBackup() {
  main.innerHTML = `<div class="panel"><h2>Sao lưu / chuyển sang thiết bị khác</h2>
    <p class="note">Tệp sao lưu gồm toàn bộ bản ghi âm, đoạn văn bạn thêm và dữ liệu bạn đã chỉnh (không gồm tiến độ học của bé). Dùng để giữ an toàn, hoặc chuyển từ máy tính sang iPad: xuất ở máy này, rồi mở trang này trên iPad và nhập vào.
    Lưu ý: nên ghi âm bằng Safari để iPad phát được tốt nhất.</p>
    <div class="row"><button class="btn pri" id="exp">⬇️ Xuất tệp sao lưu</button><label class="btn" style="margin:0;cursor:pointer">⬆️ Nhập tệp sao lưu<input type="file" id="imp" accept=".json,application/json" hidden></label><span id="bmsg" class="ok"></span></div>
    <div class="row" style="margin-top:10px"><label class="btn" style="margin:0;cursor:pointer">📚 Nhập sách riêng (gói sách)<input type="file" id="impb" accept=".json,application/json" hidden></label><span id="bmsg2" class="ok"></span></div>
    <p class="note"><b>Gói sách riêng</b> (tạo bằng <code>tools/import-books.py</code>) được <b>thêm vào</b> các sách hiện có, không ghi đè dữ liệu khác. Sách nhập kiểu này được đánh dấu riêng tư: <b>không bao giờ</b> được đưa vào gói đẩy lên web (<code>pack.js</code> bỏ qua), chỉ nằm trên máy này.</p>
    <p class="note">Hiện có <b>${Store.keys().length}</b> bản ghi âm trên máy này.</p>
    <p class="note"><b>Đưa lên server (GitHub Pages):</b> xuất tệp sao lưu, rồi trên Mac chạy <code>node tools/pack.js ~/Downloads/reading-fox-backup.json</code> và <code>git add -A &amp;&amp; git commit -m "ghi âm" &amp;&amp; git push</code>. Mọi máy sẽ tự dùng gói này (bản ghi trên máy vẫn được ưu tiên).</p></div>`;
  $('#exp').onclick = async () => {
    const clips = {}; for (const k of Store.keys()) { const b = await Store.getBlob(k); if (b) clips[k] = await blobToDataURL(b); }
    const blob = new Blob([JSON.stringify({ v: 2, custom: Store.custom(), clips })], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'reading-fox-backup.json'; a.click();
    $('#bmsg').textContent = '✓ Đã xuất';
  };
  $('#impb').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; const M = $('#bmsg2');
    try {
      M.textContent = 'Đang đọc tệp…'; const j = JSON.parse(await f.text());
      if (j.kind !== 'reading-fox-books') throw new Error('Đây không phải gói sách');
      const c = Store.custom(), list = [...(c.myStories || [])];
      for (const st of j.stories || []) { const i = list.findIndex(x => x.id === st.id); if (i >= 0) list[i] = st; else list.push(st); }
      c.myStories = list; if (j.artCourse) c.artCourse = j.artCourse; Store.saveCustom(c);
      const ks = Object.keys(j.clips || {}); let n = 0;
      for (const k of ks) { await Store.putClip(k, await (await fetch(j.clips[k])).blob()); if (++n % 20 === 0) M.textContent = `Đang nhập ảnh ${n}/${ks.length}…`; }
      renderBackup(); $('#bmsg2').textContent = `✓ Đã nhập ${j.artCourse ? 'giáo án vẽ, ' : ''}${(j.stories || []).length} sách, ${ks.length} tệp ảnh/giọng`;
    } catch (err) { alert('Không nhập được: ' + err.message); M.textContent = ''; }
  };
  $('#imp').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text()); if (!j || typeof j !== 'object') throw new Error('Tệp không hợp lệ');
      if (!confirm('Nhập tệp này sẽ ghi đè dữ liệu tùy chỉnh và các bản ghi trùng khoá. Tiếp tục?')) return;
      Store.saveCustom(j.custom || {});
      for (const [k, d] of Object.entries(j.clips || {})) await Store.putClip(k, await (await fetch(d)).blob());
      $('#bmsg').textContent = '✓ Đã nhập xong'; renderBackup();
    } catch (err) { alert('Không nhập được: ' + err.message); }
  };
}

/* ---------- khởi động ---------- */
function show() {
  ({ rec: renderRec, story: renderStory, pics: renderPics, data: renderData, backup: renderBackup })[tab]();
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { if (recording) recording.stop(); tab = b.dataset.tab; show(); });
banner();
Store.init().then(show);
