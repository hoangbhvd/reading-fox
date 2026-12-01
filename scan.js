'use strict';
/* Chụp / chọn ảnh một đoạn sách → nhận chữ (OCR chạy ngay trên máy, ảnh không gửi đi đâu)
   → bé/bố mẹ kiểm tra chữ → lưu thành bài đọc trong 📚 và mở như các bài có sẵn. */

const TESS = 'vendor/tesseract';
const absUrl = p => new URL(p, location.href).href;
let tessLoading = null;

function loadTesseract() {
  if (window.Tesseract) return Promise.resolve();
  return tessLoading = tessLoading || new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = TESS + '/tesseract.min.js';
    s.onload = res; s.onerror = () => { tessLoading = null; rej(new Error('The reading tool is missing')); };
    document.head.appendChild(s);
  });
}

async function ocrCanvas(canvas, onProgress) {
  await loadTesseract();
  const worker = await Tesseract.createWorker('eng', 1, {
    workerPath: absUrl(TESS + '/worker.min.js'), corePath: absUrl(TESS), langPath: absUrl(TESS),
    gzip: true, cacheMethod: 'none',
    logger: m => { if (onProgress && typeof m.progress === 'number') onProgress(m.status, m.progress); },
  });
  try { return (await worker.recognize(canvas)).data; } finally { await worker.terminate(); }
}

/* ---------- xử lý ảnh: thu nhỏ, chuyển xám, kéo giãn độ tương phản ---------- */
function loadImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('I could not open this photo')); };
    img.src = url;
  });
}
function prepCanvas(img, max = 1800) {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
  const im = ctx.getImageData(0, 0, c.width, c.height), d = im.data, hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) { const g = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000 | 0; d[i] = g; hist[g]++; }
  const total = c.width * c.height; let acc = 0, lo = 0, hi = 255;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= total * .02) { lo = v; break; } }
  acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc >= total * .15) { hi = v; break; } }   // nền giấy chiếm phần lớn → lấy mức sáng ở ~85%
  const span = Math.max(40, hi - lo);
  for (let i = 0; i < d.length; i += 4) { const v = Math.max(0, Math.min(255, (d[i] - lo) * 255 / span)) | 0; d[i] = d[i + 1] = d[i + 2] = v; }
  ctx.putImageData(im, 0, 0);
  return c;
}
const thumbURL = (c, w = 520) => { const t = document.createElement('canvas'); t.width = w; t.height = Math.round(c.height * w / c.width); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', .7); };

/* ---------- làm sạch chữ nhận được ---------- */
function cleanOCR(raw) {
  const lines = raw.replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/\r/g, '').replace(/-\n(?=[a-z])/g, '').split('\n');
  const keep = lines.map(l => l.replace(/\|/g, 'I').replace(/[^A-Za-z0-9 .,!?'":;\-]/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(l => { const letters = (l.match(/[A-Za-z]/g) || []).length; return l.length >= 2 && letters / l.length >= .5 && !/^\d+$/.test(l); });
  return keep.join(' ').replace(/\s+([.,!?;:])/g, '$1').replace(/\s+/g, ' ').trim();
}
const photoTitle = t => { const w = t.split(/\s+/).slice(0, 3).join(' '); return (w || 'My page').replace(/[.,!?;:"]+$/, '') + (t.split(/\s+/).length > 3 ? '…' : ''); };

/* ---------- màn hình ---------- */
function scanScreen() {
  setTop({ back: true });
  stage.innerHTML = `<div class="card"><h2>📷 Read my own book</h2>
    <p class="hint">Take a photo of the words you want to read.</p>
    <label class="next cam">📷 Take a photo<input id="cam" type="file" accept="image/*" capture="environment" hidden></label>
    <label class="next alt">🖼️ Choose a photo<input id="pick" type="file" accept="image/*" hidden></label>
    <p class="hint small">Tip: good light, hold the camera straight above the page, and only photograph a few lines.</p></div>`;
  const go = e => { const f = e.target.files[0]; if (f) scanFile(f); };
  $('#cam').onchange = go; $('#pick').onchange = go;
}

async function scanFile(file) {
  stage.innerHTML = `<div class="card"><div class="em huge">🔍</div><h2>Reading the picture…</h2>
    <div class="bar wide"><i id="sp" style="width:4%"></i></div><p class="hint" id="sm">Getting ready</p></div>`;
  const prog = (st, p) => { const el = $('#sp'); if (el) el.style.width = Math.max(4, p * 100) + '%'; const m = $('#sm'); if (m) m.textContent = /recogniz/i.test(st) ? 'Reading the words…' : 'Getting ready'; };
  try {
    const c = prepCanvas(await loadImage(file));
    const data = await ocrCanvas(c, prog);
    const text = cleanOCR(data.text || '');
    if (text.split(/\s+/).filter(w => /[A-Za-z]{2,}/.test(w)).length < 2) throw new Error('empty');
    checkScreen(thumbURL(c), text);
  } catch (e) {
    stage.innerHTML = `<div class="card"><div class="em huge">🤔</div><h2>I couldn't read that photo</h2>
      <p class="hint">${e.message === 'empty' ? 'I could not find any words. Try again with better light.' : escH(e.message)}</p>
      <div class="row"><button class="next" id="again">📷 Try again</button><button class="next alt" id="home2">Home 🏠</button></div></div>`;
    $('#again').onclick = scanScreen; $('#home2').onclick = () => location.reload();
  }
}

// Bước kiểm tra: hiện ảnh + chữ nhận được, cho sửa lỗi trước khi đọc
function checkScreen(img, text) {
  stage.innerHTML = `<div class="card wide-card"><h2>Check the words ✏️</h2>
    <p class="hint">Fix any mistakes, then press Start.</p>
    <img class="scan-thumb" src="${img}" alt="your photo">
    <textarea id="ocrtext" class="ocr-text" spellcheck="false" autocapitalize="off">${escH(text)}</textarea>
    <div class="row"><button class="next" id="start">▶ Start reading</button><button class="next alt" id="retake">📷 Retake</button></div></div>`;
  $('#retake').onclick = scanScreen;
  $('#start').onclick = () => {
    const t = $('#ocrtext').value.replace(/\s+/g, ' ').trim();
    if (!t) return;
    const c = Store.custom(), st = { id: 'c' + Date.now().toString(36), title: photoTitle(t), text: t, photo: true };
    c.myStories = [...(c.myStories || []), st]; Store.saveCustom(c);
    storyScreen(st.title, st.text);
  };
}
