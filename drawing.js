'use strict';
/* Môn DRAWING — Vẽ & Màu sắc.
   Free Draw (vẽ tự do, bút/cầu vồng/tẩy/tem, lưu vào Gallery) · Colouring (tô màu 7 tranh + Quest tô theo tên màu bằng tiếng Anh)
   Trace (tập rê nét: đường thẳng, zigzag, hình tròn…) · Draw Along (vẽ theo từng bước: mặt trời, nhà, hoa, cá, người tuyết, mèo)
   Colour Lab (trộn màu, tên màu, màu nóng/lạnh) · My Gallery (tranh đã lưu, trong IndexedDB qua Store, khoá 'd:<thời gian>').
   Tiến độ: S.drawing = { fills, quest, trace, along, lab, made }. */

const DCOLS = [['Red', '#ef4444'], ['Orange', '#fb923c'], ['Yellow', '#facc15'], ['Green', '#22c55e'], ['Blue', '#3b82f6'], ['Sky blue', '#7dd3fc'],
['Purple', '#a855f7'], ['Pink', '#f472b6'], ['Brown', '#92400e'], ['Black', '#1f2937'], ['Grey', '#9ca3af'], ['White', '#ffffff']];
const colHex = n => DCOLS.find(c => c[0] === n)[1];
function dstate() {
  const d = S.drawing = S.drawing || {};
  d.fills = d.fills || {}; d.quest = d.quest || {}; d.trace = d.trace || {}; d.along = d.along || {}; d.lab = d.lab || { best: 0, plays: 0 }; d.shade = d.shade || { best: 0, plays: 0 }; d.shapes = d.shapes || { best: 0, plays: 0 }; d.made = d.made || 0; d.paper = d.paper || {};
  return d;
}
const starsOf = n => n > 0 ? '⭐'.repeat(n) : '';

/* ---------- tiện ích chung ---------- */
function palHTML(id) { return `<div class="dpal" id="${id}">${DCOLS.map((c, i) => `<button class="dsw ${c[0] === 'White' ? 'wh' : ''}" data-i="${i}" style="background:${c[1]}" aria-label="${c[0]}"></button>`).join('')}</div>`; }
function wirePal(id, init, cb) {
  const root = $('#' + id); const set = i => { root.querySelectorAll('.dsw').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); cb(DCOLS[i]); };
  root.querySelectorAll('.dsw').forEach(b => b.onclick = () => set(+b.dataset.i)); set(init);
}
const canvasBlob = c => new Promise(r => c.toBlob(r, 'image/png'));
function svgToPng(svgEl, w, h) {
  return new Promise((res, rej) => {
    const c = svgEl.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w); c.setAttribute('height', h);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml' }));
    const im = new Image();
    im.onload = () => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h); URL.revokeObjectURL(url); canvasBlob(cv).then(res); };
    im.onerror = rej; im.src = url;
  });
}
async function saveToGallery(blob, msgEl) {
  try {
    await Store.putClip('d:' + Date.now(), blob);
    const d = dstate(); d.made++; let extra = '';
    if (d.starDay !== today()) { d.starDay = today(); addStar(); extra = ' +1 ⭐'; }
    save(); sfx.ok(); if (msgEl) msgEl.textContent = 'Saved to My Gallery! 🖼️' + extra;
  } catch (e) { if (msgEl) msgEl.textContent = 'Could not save here (private browsing?)'; }
}


/* ================= 1. FREE DRAW ================= */
function freeDraw() {
  setTop({ back: true, icon: '⬅', onBack: drawingHome });
  const W = 960, H = 600, st = { tool: 'pen', col: DCOLS[0][1], size: 10, stamp: null, strokes: [], cur: null };
  const STAMPS = ['⭐', '❤️', '🌸', '🦋', '🐟', '☀️', '🌈', '🐶'];
  stage.innerHTML = `<div class="card dfree"><div class="drow" id="dtools">
      <button class="dbtn on" data-t="pen">✏️ Pen</button><button class="dbtn" data-t="rainbow">🌈 Rainbow</button><button class="dbtn" data-t="eraser">🧽 Eraser</button>
      ${STAMPS.map(s => `<button class="dbtn stp" data-s="${s}">${s}</button>`).join('')}</div>
    <canvas id="dc" class="dcanvas" width="${W}" height="${H}"></canvas>
    ${palHTML('dpal')}
    <div class="drow"><span class="dlab">Size</span>${[['Thin', 4], ['Medium', 10], ['Thick', 20]].map(([l, v]) => `<button class="dbtn sz ${v === 10 ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}
      <button class="dbtn" id="dundo">↩ Undo</button><button class="dbtn" id="dclear">🗑 Clear</button><button class="dbtn save" id="dsave">💾 Save</button></div>
    <div class="dmsg" id="dmsg"></div></div>`;
  const cv = $('#dc'), cx = cv.getContext('2d'); cx.lineCap = 'round'; cx.lineJoin = 'round';
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const seg = (s, i) => {
    const a = s.pts[i - 1], b = s.pts[i]; cx.lineWidth = s.size;
    cx.strokeStyle = s.rainbow ? `hsl(${(s.h0 + i * 6) % 360} 90% 55%)` : s.col;
    cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
  };
  const drawStroke = s => {
    if (s.stamp) { cx.font = `${s.size * 8}px serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#000'; cx.fillText(s.stamp, s.pts[0][0], s.pts[0][1]); return; }
    if (s.pts.length === 1) { cx.fillStyle = s.rainbow ? `hsl(${s.h0} 90% 55%)` : s.col; cx.beginPath(); cx.arc(s.pts[0][0], s.pts[0][1], s.size / 2, 0, 7); cx.fill(); return; }
    for (let i = 1; i < s.pts.length; i++) seg(s, i);
  };
  const redraw = () => { cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); st.strokes.forEach(drawStroke); };
  redraw();
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { }
    const p = pos(e), s = { pts: [p], size: st.tool === 'eraser' ? st.size * 2.5 : st.size, col: st.tool === 'eraser' ? '#fff' : st.col, rainbow: st.tool === 'rainbow', h0: Math.random() * 360 | 0, stamp: st.stamp };
    st.strokes.push(s); if (st.strokes.length > 400) st.strokes.shift();
    if (s.stamp) { redraw(); sfx.ok(); } else { st.cur = s; drawStroke(s); }
  });
  cv.addEventListener('pointermove', e => { const s = st.cur; if (!s) return; e.preventDefault(); const p = pos(e), l = s.pts[s.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 1.5) return; s.pts.push(p); seg(s, s.pts.length - 1); });
  const end = () => { st.cur = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  const tools = $('#dtools');
  const sel = () => tools.querySelectorAll('.dbtn').forEach(b => b.classList.toggle('on', st.stamp ? b.dataset.s === st.stamp : b.dataset.t === st.tool));
  tools.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.tool = b.dataset.t; st.stamp = null; sel(); });
  tools.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { st.stamp = b.dataset.s; sel(); });
  document.querySelectorAll('.sz').forEach(b => b.onclick = () => { st.size = +b.dataset.v; document.querySelectorAll('.sz').forEach(x => x.classList.toggle('on', x === b)); });
  wirePal('dpal', 0, c => { st.col = c[1]; if (st.tool === 'eraser' || st.stamp) { st.tool = st.tool === 'eraser' ? 'pen' : st.tool; st.stamp = null; sel(); } });
  $('#dundo').onclick = () => { st.strokes.pop(); redraw(); };
  $('#dclear').onclick = () => { if (!st.strokes.length || confirm('Clear the whole picture?')) { st.strokes = []; redraw(); } };
  $('#dsave').onclick = async () => { if (!st.strokes.length) { $('#dmsg').textContent = 'Draw something first! ✏️'; return; } await saveToGallery(await canvasBlob(cv), $('#dmsg')); };
}

/* ================= 2. COLOURING ================= */
// reg(tên nhóm, màu cần tô trong Quest, svg)
const reg = (n, w, s) => ({ n, w, s });
const PETAL = [0, 60, 120, 180, 240, 300].map(a => reg('petals', 'Pink', `<ellipse cx="200" cy="62" rx="22" ry="34" transform="rotate(${a} 200 110)"/>`));
const ROW = k => `<rect x="0" y="0" width="400" height="${k}"/>`;
const BANDS = [['Red', 'red'], ['Orange', 'orange'], ['Yellow', 'yellow'], ['Green', 'green'], ['Blue', 'blue'], ['Purple', 'purple']].map(([w, n], k) => {
  const ro = 175 - 22 * k, ri = ro - 22; return reg(n + ' stripe', w, `<path d="M${200 - ro} 250 A${ro} ${ro} 0 0 1 ${200 + ro} 250 L${200 + ri} 250 A${ri} ${ri} 0 0 0 ${200 - ri} 250 Z"/>`);
});
const PICS = [
  {
    id: 'house', title: 'House', icon: '🏠', regs: [reg('sky', 'Sky blue', ROW(300)), reg('grass', 'Green', '<rect x="0" y="230" width="400" height="70"/>'), reg('sun', 'Yellow', '<circle cx="335" cy="55" r="30"/>'), reg('cloud', 'White', '<ellipse cx="80" cy="55" rx="42" ry="18"/>'),
    reg('wall', 'Orange', '<rect x="110" y="140" width="180" height="120"/>'), reg('chimney', 'Grey', '<rect x="245" y="80" width="26" height="55"/>'), reg('roof', 'Red', '<polygon points="95,145 200,60 305,145"/>'), reg('door', 'Brown', '<rect x="180" y="195" width="45" height="65"/>'), reg('window', 'Blue', '<rect x="130" y="165" width="38" height="38"/>')]
  },
  {
    id: 'flower', title: 'Flower', icon: '🌸', regs: [reg('sky', 'Sky blue', ROW(300)), reg('soil', 'Brown', '<rect x="0" y="250" width="400" height="50"/>'), reg('stem', 'Green', '<rect x="192" y="140" width="16" height="115"/>'),
    reg('leaves', 'Green', '<ellipse cx="160" cy="205" rx="34" ry="14" transform="rotate(-25 160 205)"/>'), reg('leaves', 'Green', '<ellipse cx="240" cy="190" rx="34" ry="14" transform="rotate(25 240 190)"/>'), ...PETAL, reg('centre', 'Yellow', '<circle cx="200" cy="110" r="28"/>')]
  },
  {
    id: 'fish', title: 'Fish', icon: '🐟', regs: [reg('water', 'Sky blue', ROW(300)), reg('sand', 'Yellow', '<rect x="0" y="250" width="400" height="50"/>'), reg('seaweed', 'Green', '<path d="M60 255 Q40 215 62 185 Q90 215 74 255Z"/>'),
    reg('tail', 'Red', '<polygon points="270,140 350,90 350,190"/>'), reg('body', 'Orange', '<ellipse cx="190" cy="140" rx="90" ry="55"/>'), reg('fin', 'Yellow', '<path d="M160 95 Q190 45 230 98 Z"/>'),
    reg('eye', 'White', '<circle cx="140" cy="125" r="12"/>'), reg('pupil', 'Black', '<circle cx="137" cy="125" r="5"/>'), reg('bubbles', 'White', '<circle cx="85" cy="90" r="9"/>'), reg('bubbles', 'White', '<circle cx="68" cy="62" r="6"/>'), reg('bubbles', 'White', '<circle cx="95" cy="45" r="5"/>')]
  },
  {
    id: 'butterfly', title: 'Butterfly', icon: '🦋', lines: '<path d="M196 82 Q180 40 160 30 M204 82 Q220 40 240 30" fill="none" stroke="#3b2a1a" stroke-width="3" stroke-linecap="round"/>', regs: [reg('sky', 'Sky blue', ROW(300)),
    reg('wings', 'Purple', '<ellipse cx="140" cy="110" rx="70" ry="52" transform="rotate(-20 140 110)"/>'), reg('wings', 'Purple', '<ellipse cx="260" cy="110" rx="70" ry="52" transform="rotate(20 260 110)"/>'),
    reg('wings', 'Purple', '<ellipse cx="152" cy="195" rx="50" ry="38" transform="rotate(20 152 195)"/>'), reg('wings', 'Purple', '<ellipse cx="248" cy="195" rx="50" ry="38" transform="rotate(-20 248 195)"/>'),
    reg('spots', 'Yellow', '<circle cx="130" cy="105" r="16"/>'), reg('spots', 'Yellow', '<circle cx="270" cy="105" r="16"/>'), reg('spots', 'Yellow', '<circle cx="150" cy="196" r="12"/>'), reg('spots', 'Yellow', '<circle cx="250" cy="196" r="12"/>'),
    reg('body', 'Brown', '<ellipse cx="200" cy="150" rx="13" ry="72"/>')]
  },
  {
    id: 'rainbow', title: 'Rainbow', icon: '🌈', regs: [reg('sky', 'Sky blue', ROW(300)), ...BANDS, reg('grass', 'Green', '<rect x="0" y="250" width="400" height="50"/>'), reg('clouds', 'White', '<ellipse cx="40" cy="250" rx="48" ry="22"/>'), reg('clouds', 'White', '<ellipse cx="365" cy="250" rx="48" ry="22"/>'), reg('sun', 'Yellow', '<circle cx="345" cy="50" r="28"/>')]
  },
  {
    id: 'tree', title: 'Tree', icon: '🌳', regs: [reg('sky', 'Sky blue', ROW(300)), reg('sun', 'Yellow', '<circle cx="60" cy="55" r="30"/>'), reg('grass', 'Green', '<rect x="0" y="230" width="400" height="70"/>'), reg('trunk', 'Brown', '<rect x="180" y="130" width="40" height="115"/>'),
    reg('leaves', 'Green', '<circle cx="200" cy="90" r="55"/>'), reg('leaves', 'Green', '<circle cx="150" cy="125" r="42"/>'), reg('leaves', 'Green', '<circle cx="250" cy="125" r="42"/>'),
    reg('apples', 'Red', '<circle cx="185" cy="80" r="9"/>'), reg('apples', 'Red', '<circle cx="230" cy="105" r="9"/>'), reg('apples', 'Red', '<circle cx="145" cy="130" r="9"/>')]
  },
  {
    id: 'car', title: 'Car', icon: '🚗', regs: [reg('sky', 'Sky blue', ROW(300)), reg('sun', 'Yellow', '<circle cx="335" cy="50" r="28"/>'), reg('road', 'Grey', '<rect x="0" y="215" width="400" height="85"/>'),
    reg('car', 'Red', '<path d="M115 150 L148 98 L262 98 L292 150 Z"/>'), reg('car', 'Red', '<rect x="65" y="148" width="270" height="62" rx="14"/>'),
    reg('windows', 'Sky blue', '<polygon points="130,148 153,108 198,108 198,148"/>'), reg('windows', 'Sky blue', '<polygon points="212,148 212,108 257,108 278,148"/>'),
    reg('headlight', 'Yellow', '<circle cx="324" cy="170" r="9"/>'), reg('wheels', 'Black', '<circle cx="125" cy="212" r="30"/>'), reg('wheels', 'Black', '<circle cx="275" cy="212" r="30"/>'), reg('hubcaps', 'Grey', '<circle cx="125" cy="212" r="12"/>'), reg('hubcaps', 'Grey', '<circle cx="275" cy="212" r="12"/>')]
  },
];
function picSVG(p, fills, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><g stroke="#3b2a1a" stroke-width="3" stroke-linejoin="round">${p.regs.map((r, i) => r.s.replace(/^<(\w+)/, `<$1 data-i="${i}" fill="${fills[i] || '#fff'}"`)).join('')}</g>${p.lines || ''}</svg>`;
}
function colourList() {
  setTop({ back: true, icon: '⬅', onBack: drawingHome });
  const d = dstate();
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox">🎨</div><div><h1>Colouring</h1><p>Pick a picture!</p></div></div>
    <div class="munits dpics">${PICS.map(p => `<button class="mu ${d.quest[p.id] ? 'done' : ''}" data-id="${p.id}"><div class="dthumb">${picSVG(p, d.fills[p.id] || {})}</div><b>${p.title}</b>${d.quest[p.id] ? '<small>Quest ✅</small>' : ''}</button>`).join('')}</div></div>`;
  stage.querySelectorAll('.mu').forEach(b => b.onclick = () => colourPic(PICS.find(p => p.id === b.dataset.id)));
}
function colourPic(pic) {
  setTop({ back: true, icon: '⬅', onBack: colourList });
  const d = dstate(), fills = d.fills[pic.id] = d.fills[pic.id] || {}, st = { col: DCOLS[0], quest: false, tasks: [], ti: 0 };
  stage.innerHTML = `<div class="card dcol"><div class="dprompt" id="dprompt">Pick a colour and tap the picture! 🎨</div>
    <div class="dsvg" id="dsvgw">${picSVG(pic, fills, 'dsvgel')}</div>${palHTML('dpal')}
    <div class="drow"><button class="dbtn" id="dquest">🎯 Colour Quest</button><button class="dbtn" id="dreset">↺ Start again</button><button class="dbtn save" id="dsave">💾 Save</button></div><div class="dmsg" id="dmsg"></div></div>`;
  const wrap = $('#dsvgw'), P = $('#dprompt'), M = $('#dmsg');
  const redraw = () => { wrap.innerHTML = picSVG(pic, fills, 'dsvgel'); };
  wirePal('dpal', 0, c => { st.col = c; });
  const task = () => {
    const T = st.tasks[st.ti];
    P.innerHTML = `Colour the <b>${escH(T.n)}</b> <span class="dchip" style="background:${colHex(T.w)};${T.w === 'White' ? 'border:2px solid #ccc;' : ''}"></span> <b>${T.w}</b>! <small>${st.ti + 1}/${st.tasks.length}</small>`;
    speak(`Colour the ${T.n} ${T.w}`, .85);
  };
  wrap.onclick = e => {
    const t = e.target.closest('[data-i]'); if (!t) return; const i = +t.dataset.i, rg = pic.regs[i]; M.textContent = '';
    if (st.quest) {
      const T = st.tasks[st.ti]; if (!T) return;
      if (rg.n !== T.n) { M.textContent = `That is the ${rg.n}. Find the ${T.n}!`; sfx.no(); return; }
      if (st.col[0] !== T.w) { M.textContent = `Try the ${T.w} colour!`; sfx.no(); return; }
      fills[i] = st.col[1]; t.setAttribute('fill', st.col[1]); save();
      if (T.idx.every(k => fills[k] === st.col[1])) {
        sfx.ok(); st.ti++;
        if (st.ti >= st.tasks.length) {
          P.textContent = '🎉 Quest complete! Great colouring!'; sfx.win(); burst(P);
          if (!d.quest[pic.id]) { d.quest[pic.id] = true; addStar(); } save(); st.quest = false; $('#dquest').classList.remove('on');
        } else task();
      }
    } else { fills[i] = st.col[1]; t.setAttribute('fill', st.col[1]); save(); }
  };
  $('#dquest').onclick = () => {
    const g = []; pic.regs.forEach((r, i) => { let t = g.find(x => x.n === r.n); if (!t) g.push(t = { n: r.n, w: r.w, idx: [] }); t.idx.push(i); });
    Object.keys(fills).forEach(k => delete fills[k]); redraw(); save(); st.tasks = g; st.ti = 0; st.quest = true; $('#dquest').classList.add('on'); M.textContent = 'The picture was cleared for the quest.'; task();
  };
  $('#dreset').onclick = () => { Object.keys(fills).forEach(k => delete fills[k]); redraw(); save(); st.quest = false; $('#dquest').classList.remove('on'); P.textContent = 'Pick a colour and tap the picture! 🎨'; M.textContent = ''; };
  $('#dsave').onclick = async () => { await saveToGallery(await svgToPng($('.dsvgel'), 800, 600), M); };
}

/* ================= 3 & 4. TRACE + DRAW ALONG ================= */
const dline = (x1, y1, x2, y2) => { const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 8)); return Array.from({ length: n + 1 }, (_, i) => [x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]); };
const dpoly = (pts, close) => { const p = close ? [...pts, pts[0]] : pts, o = []; for (let i = 1; i < p.length; i++) { const l = dline(...p[i - 1], ...p[i]); o.push(...(i > 1 ? l.slice(1) : l)); } return o; };
const dell = (cx, cy, rx, ry, a0 = -90, a1 = 270) => { const n = Math.max(8, Math.ceil(Math.PI * (rx + ry) * Math.abs(a1 - a0) / 360 / 6)); return Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }); };
const dparam = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const TRACES = [
  { id: 'line', icon: '➖', title: 'Straight line', steps: [{ t: 'Trace the straight line', s: [dline(80, 225, 520, 225)] }] },
  { id: 'zig', icon: '⚡', title: 'Zigzag', steps: [{ t: 'Trace the zigzag', s: [dpoly([[60, 300], [130, 150], [200, 300], [270, 150], [340, 300], [410, 150], [480, 300], [540, 150]])] }] },
  { id: 'wave', icon: '🌊', title: 'Wave', steps: [{ t: 'Trace the wave', s: [dparam(90, t => [60 + 480 * t, 225 + 80 * Math.sin(t * 4 * Math.PI)])] }] },
  { id: 'arc', icon: '🌈', title: 'Rainbow curve', steps: [{ t: 'Trace the curve', s: [dell(300, 360, 220, 230, 180, 360)] }] },
  { id: 'circle', icon: '⭕', title: 'Circle', steps: [{ t: 'Trace the circle', s: [dell(300, 225, 130, 130)] }] },
  { id: 'square', icon: '🟦', title: 'Square', steps: [{ t: 'Trace the square', s: [dpoly([[190, 115], [410, 115], [410, 335], [190, 335]], true)] }] },
  { id: 'tri', icon: '🔺', title: 'Triangle', steps: [{ t: 'Trace the triangle', s: [dpoly([[300, 90], [470, 340], [130, 340]], true)] }] },
  { id: 'spiral', icon: '🌀', title: 'Spiral', steps: [{ t: 'Trace the spiral', s: [dparam(120, t => { const a = t * 4 * Math.PI, r = 10 + 125 * t; return [300 + r * Math.cos(a - Math.PI / 2), 225 + r * Math.sin(a - Math.PI / 2)]; })] }] },
  { id: 'star', icon: '⭐', title: 'Star', steps: [{ t: 'Trace the star', s: [dpoly([0, 1, 2, 3, 4].map(k => [300 + 160 * Math.cos((-90 + 144 * k) * Math.PI / 180), 235 + 160 * Math.sin((-90 + 144 * k) * Math.PI / 180)]), true)] }] },
  { id: 'hatch', icon: '🖊️', title: 'Hatching', steps: [{ t: 'Draw the slanted lines side by side', s: [0, 1, 2, 3, 4].map(k => dline(110 + k * 85, 340, 170 + k * 85, 110)) }] },
  { id: 'cross', icon: '#️⃣', title: 'Cross-hatching', steps: [{ t: 'Draw lines one way, then across them', s: [...[0, 1, 2, 3].map(k => dline(120 + k * 90, 110, 160 + k * 90, 340)), ...[0, 1, 2, 3].map(k => dline(130, 140 + k * 60, 480, 140 + k * 60 + 24))] }] },
  { id: 'loops', icon: '➰', title: 'Loops', steps: [{ t: 'Trace the loopy line', s: [dparam(160, t => { const a = t * 10 * Math.PI; return [70 + 460 * t - 45 * Math.sin(a), 225 - 45 * Math.cos(a)]; })] }] },
  { id: 'heart', icon: '❤️', title: 'Heart', steps: [{ t: 'Trace the heart', s: [dparam(90, t => { const a = t * 2 * Math.PI; return [300 + 9.5 * 16 * Math.sin(a) ** 3, 225 - 9.5 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; })] }] },
];
const ray = k => { const a = k * Math.PI / 4; return dline(300 + 95 * Math.cos(a), 225 + 95 * Math.sin(a), 300 + 140 * Math.cos(a), 225 + 140 * Math.sin(a)); };
const ALONG = [
  {
    id: 'sun', icon: '☀️', title: 'Sun', steps: [{ t: 'Draw the big circle', s: [dell(300, 225, 70, 70)] }, { t: 'Add the rays', s: [0, 1, 2, 3, 4, 5, 6, 7].map(ray) },
    { t: 'Add two eyes and a smile', s: [dell(275, 205, 7, 7), dell(325, 205, 7, 7), dell(300, 235, 34, 26, 20, 160)] }]
  },
  {
    id: 'house', icon: '🏠', title: 'House', steps: [{ t: 'Draw the square for the walls', s: [dpoly([[170, 230], [430, 230], [430, 400], [170, 400]], true)] }, { t: 'Draw the roof', s: [dpoly([[150, 235], [300, 110], [450, 235]])] },
    { t: 'Draw the door', s: [dpoly([[270, 400], [270, 320], [330, 320], [330, 400]])] }, { t: 'Draw two windows', s: [dpoly([[195, 260], [245, 260], [245, 310], [195, 310]], true), dpoly([[355, 260], [405, 260], [405, 310], [355, 310]], true)] },
    { t: 'Draw the chimney', s: [dpoly([[380, 178], [380, 120], [420, 120], [420, 205]])] }]
  },
  {
    id: 'flower', icon: '🌼', title: 'Flower', steps: [{ t: 'Draw a circle in the middle', s: [dell(300, 150, 35, 35)] },
    { t: 'Draw six round petals', s: [0, 1, 2, 3, 4, 5].map(k => { const a = (k * 60 - 90) * Math.PI / 180; return dell(300 + 66 * Math.cos(a), 150 + 66 * Math.sin(a), 30, 30); }) },
    { t: 'Draw the long stem', s: [dline(300, 250, 300, 420)] }, { t: 'Draw two leaves', s: [dell(245, 350, 45, 20), dell(355, 315, 45, 20)] }]
  },
  {
    id: 'fish', icon: '🐠', title: 'Fish', steps: [{ t: 'Draw the oval body', s: [dell(270, 225, 120, 70, 180, 540)] }, { t: 'Draw the tail', s: [dpoly([[390, 225], [500, 160], [500, 290]], true)] },
    { t: 'Draw the fin on top', s: [dpoly([[250, 160], [285, 110], [325, 165]])] }, { t: 'Draw an eye', s: [dell(205, 205, 11, 11)] }, { t: 'Draw a smile', s: [dell(185, 240, 25, 18, 20, 100)] }]
  },
  {
    id: 'snowman', icon: '⛄', title: 'Snowman', steps: [{ t: 'Draw the big bottom circle', s: [dell(300, 335, 95, 95)] }, { t: 'Draw the middle circle', s: [dell(300, 205, 70, 70)] }, { t: 'Draw the head', s: [dell(300, 95, 50, 50)] },
    { t: 'Draw the hat', s: [dline(240, 52, 360, 52), dpoly([[265, 52], [265, 8], [335, 8], [335, 52]])] }, { t: 'Add eyes and a nose', s: [dell(282, 85, 5, 5), dell(318, 85, 5, 5), dpoly([[300, 98], [335, 105], [300, 112]], true)] },
    { t: 'Add three buttons', s: [dell(300, 180, 6, 6), dell(300, 205, 6, 6), dell(300, 230, 6, 6)] }]
  },
  {
    id: 'cat', icon: '🐱', title: 'Cat', steps: [{ t: 'Draw the round head', s: [dell(300, 250, 130, 110)] }, { t: 'Draw two pointy ears', s: [dpoly([[190, 200], [185, 90], [270, 150]]), dpoly([[410, 200], [415, 90], [330, 150]])] },
    { t: 'Draw two eyes', s: [dell(250, 230, 14, 18), dell(350, 230, 14, 18)] }, { t: 'Draw the nose', s: [dpoly([[285, 270], [315, 270], [300, 288]], true)] },
    { t: 'Draw the mouth', s: [dell(285, 290, 15, 12, 0, 160), dell(315, 290, 15, 12, 20, 180)] }, { t: 'Draw the whiskers', s: [dline(205, 265, 130, 252), dline(205, 285, 130, 295), dline(395, 265, 470, 252), dline(395, 285, 470, 295)] }]
  },
];
const PEN_COLS = ['#7c4dff', '#3b82f6', '#fb923c', '#22c55e', '#f472b6', '#ef4444'];
function traceList(kind) {
  const d = dstate(), items = kind === 'trace' ? TRACES : ALONG, rec = d[kind];
  setTop({ back: true, icon: '⬅', onBack: drawingHome });
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox">${kind === 'trace' ? '✏️' : '🐱'}</div><div><h1>${kind === 'trace' ? 'Trace' : 'Draw Along'}</h1><p>${kind === 'trace' ? 'Follow the dotted line with your finger!' : 'Draw step by step!'}</p></div></div>
    <div class="munits">${items.map(it => `<button class="mu ${rec[it.id] ? 'done' : ''}" data-id="${it.id}"><span class="mi">${it.icon}</span><b>${it.title}</b>${rec[it.id] ? `<small>${starsOf(rec[it.id])}</small>` : ''}</button>`).join('')}</div></div>`;
  stage.querySelectorAll('.mu').forEach(b => b.onclick = () => traceRun(kind, items.find(i => i.id === b.dataset.id)));
}
function scoreStep(guide, drawn) {
  const G = guide.flat(), D = [];
  drawn.forEach(s => { for (let i = 0; i < s.length; i++) { D.push(s[i]); if (i) { const a = s[i - 1], b = s[i], n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let k = 1; k < n; k++) D.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } } });
  if (!D.length) return 0;
  const near = (p, L, t) => L.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < t);
  const cov = G.filter(g => near(g, D, 26)).length / G.length, stray = D.filter(p => !near(p, G, 46)).length / D.length;
  return Math.max(0, cov * (1 - .6 * stray));
}
const starsFor = s => s >= .85 ? 3 : s >= .65 ? 2 : s >= .4 ? 1 : 0;
function traceRun(kind, item) {
  const d = dstate(), W = 600, H = 450, back = () => traceList(kind), items = kind === 'trace' ? TRACES : ALONG;
  setTop({ back: true, icon: '⬅', onBack: back, progress: 0 });
  const st = { si: 0, done: [], cur: [], scores: [], locked: false };
  stage.innerHTML = `<div class="card dtrace"><div class="dprompt" id="dprompt"></div><canvas id="dc" class="dcanvas" width="${W}" height="${H}"></canvas>
    <div class="drow" id="dctl"><button class="dbtn" id="dundo">↩ Undo</button><button class="dbtn" id="dclr">🗑 Clear</button><button class="dbtn save" id="dok">✓ Done</button></div><div class="dmsg" id="dmsg"></div></div>`;
  const cv = $('#dc'), cx = cv.getContext('2d'), P = $('#dprompt'), M = $('#dmsg'); cx.lineCap = 'round'; cx.lineJoin = 'round';
  const stepGuide = () => item.steps[st.si].s;
  const path = pts => { cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); };
  const drawn = (strokes, col) => { cx.strokeStyle = col; cx.lineWidth = 9; strokes.forEach(s => { if (s.length === 1) s = [s[0], [s[0][0] + .1, s[0][1]]]; path(s); cx.stroke(); }); };
  const redraw = () => {
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
    st.done.forEach((s, i) => drawn(s, PEN_COLS[i % 6]));
    if (!st.locked) {
      stepGuide().forEach(g => { cx.strokeStyle = '#e2e7ff'; cx.lineWidth = 26; path(g); cx.stroke(); cx.setLineDash([9, 11]); cx.strokeStyle = '#6b7be8'; cx.lineWidth = 3; path(g); cx.stroke(); cx.setLineDash([]); });
      stepGuide().forEach(g => { cx.fillStyle = '#3fbf7f'; cx.beginPath(); cx.arc(g[0][0], g[0][1], 11, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.font = 'bold 14px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('▶', g[0][0] + 1, g[0][1] + 1); });
    }
    drawn(st.cur, PEN_COLS[st.si % 6]);
  };
  const prompt = () => { const n = item.steps.length; P.innerHTML = `${n > 1 ? `<small>Step ${st.si + 1} of ${n}</small> ` : ''}<b>${escH(item.steps[st.si].t)}</b> <button class="dbtn" id="dsay" aria-label="Listen">🔊</button>`; $('#dsay').onclick = () => speak(item.steps[st.si].t, .85); setProgress(st.si / n); };
  prompt(); redraw();
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  let line = null;
  cv.addEventListener('pointerdown', e => { if (st.locked) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { } line = [pos(e)]; st.cur.push(line); redraw(); });
  cv.addEventListener('pointermove', e => { if (!line) return; e.preventDefault(); const p = pos(e), l = line[line.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 2) return; line.push(p); redraw(); });
  const up = () => { line = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $('#dundo').onclick = () => { st.cur.pop(); redraw(); M.textContent = ''; };
  $('#dclr').onclick = () => { st.cur = []; redraw(); M.textContent = ''; };
  const finish = async () => {
    st.locked = true; redraw(); const avg = st.scores.reduce((a, b) => a + b, 0) / st.scores.length, stars = starsFor(avg), prev = d[kind][item.id] || 0;
    if (stars > prev) { d[kind][item.id] = stars; if (!prev) addStar(); save(); }
    setProgress(1); sfx.win(); burst(cv);
    const idx = items.indexOf(item), nxt = items[idx + 1];
    $('#dctl').innerHTML = `${kind === 'along' ? '<button class="dbtn save" id="dsv">💾 Save</button>' : ''}<button class="dbtn" id="dagain">↻ Again</button>${nxt ? '<button class="dbtn on" id="dnxt">Next ➜</button>' : ''}<button class="dbtn" id="dlist">⬅ Back</button>`;
    P.innerHTML = `<b>${stars === 3 ? 'Amazing!' : stars === 2 ? 'Great job!' : 'Good try!'}</b> ${starsOf(stars) || '🙂'}`; M.textContent = '';
    $('#dagain').onclick = () => traceRun(kind, item); $('#dlist').onclick = back; if (nxt) $('#dnxt').onclick = () => traceRun(kind, nxt);
    if (kind === 'along') $('#dsv').onclick = async () => { const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(cv, 0, 0); await saveToGallery(await canvasBlob(t), M); };
  };
  $('#dok').onclick = () => {
    if (!st.cur.length) { M.textContent = 'Draw with your finger first! ☝️'; return; }
    const s = scoreStep(stepGuide(), st.cur), multi = item.steps.length > 1;
    if (s < (multi ? .45 : .4)) { sfx.no(); M.textContent = 'Almost! Follow the dotted line and try again.'; st.cur = []; redraw(); return; }
    sfx.ok(); st.scores.push(s); st.done.push(st.cur); st.cur = []; M.textContent = '';
    if (st.si + 1 >= item.steps.length) finish(); else { st.si++; prompt(); redraw(); }
  };
}

/* ================= 0. DRAW ON PAPER (hướng dẫn vẽ trên giấy thật) =================
   Màn hình chỉ DẠY: nét vẽ được "vẽ mẫu" từng bước, bé nhìn rồi vẽ trên giấy bằng bút chì. Cuối bài có thể chụp ảnh bài vẽ giấy để lưu vào Gallery. */
const TONE = { id: 'tone', icon: '🌓', title: 'Light to dark', steps: [
  { t: 'Draw five boxes in a row. Make them the same size.', s: [0, 1, 2, 3, 4].map(k => dpoly([[60 + k * 100, 170], [140 + k * 100, 170], [140 + k * 100, 290], [60 + k * 100, 290]], true)), f: [] },
  { t: 'Shade the first box very, very lightly. Hold the pencil softly.', s: [], f: [.12] },
  { t: 'Press a little harder in each box. Go over it again if you want.', s: [], f: [.12, .3, .5, .7] },
  { t: 'Make the last box very dark. Now you can see light, middle and dark!', s: [], f: [.12, .3, .5, .7, .92] }] };
const PAPER_WARM = TRACES.filter(t => ['line', 'zig', 'wave', 'circle', 'hatch', 'cross', 'loops', 'spiral'].includes(t.id)).map(t => ({ ...t, paper: true, steps: [{ t: `Draw the ${t.title.toLowerCase()} on your paper. Go slowly, then try it again!`, s: t.steps[0].s }] }));
const PAPER_TIPS = ['Draw lightly at first. You can rub out light lines.', 'Look at the shape. Is it round, pointy or straight?', 'Take your time. Slow lines are neat lines.', 'Keep your wrist relaxed and your hand loose.', 'Check your drawing against the picture.'];
const pathD = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
const pathLen = pts => pts.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
function paperSVG(item, upto) {
  let o = '<defs><filter id="blr" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter></defs>';
  item.steps.forEach((st, k) => {
    if (k > upto) return; const cur = k === upto, fl = st.f;
    (st.x || []).forEach(x => { o += cur ? `<g class="pfade">${x}</g>` : x; });
    if (fl && fl.length) o += fl.map((op, i) => `<rect x="${60 + i * 100}" y="170" width="80" height="120" fill="#1f2937" fill-opacity="${op}"${cur && i === fl.length - 1 ? ' class="pfade"' : ''}/>`).join('');
    const col = st.g ? '#b4b9d6' : st.c || (cur ? PEN_COLS[k % 6] : '#3b2a1a'), wd = st.w || (st.g ? 3 : cur ? 7 : 5), many = st.s.length > 6;
    st.s.forEach((g, i) => { const L = Math.ceil(pathLen(g)) + 4; o += `<path d="${pathD(g)}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round" ${cur ? `style="stroke-dasharray:${L};stroke-dashoffset:${L};animation:pdraw ${Math.min(3, .8 + L / 700).toFixed(1)}s ease ${many ? (i * .05).toFixed(2) : 0}s forwards"` : ''}/>`; });
  });
  return `<svg class="psvg" viewBox="0 0 600 450" xmlns="http://www.w3.org/2000/svg">${o}</svg>`;
}
// Các cấp học vẽ trên giấy. Cấp 2 và 3 nằm trong drawing2.js (đẩy thêm vào PAPER_LEVELS).
const PAPER_LEVELS = [{ id: 1, title: 'Level 1 · First lines and shapes', groups: [{ h: 'Draw step by step', items: ALONG }, { h: 'Warm-ups: pencil marks', items: [TONE, ...PAPER_WARM] }] }];
const paperAll = () => PAPER_LEVELS.flatMap(L => L.groups.flatMap(g => g.items));
function paperList() {
  setTop({ back: true, icon: '⬅', onBack: drawingHome }); const d = dstate();
  const card = it => `<button class="mu ${d.paper[it.id] ? 'done' : ''}" data-id="${it.id}"><span class="mi">${it.icon}</span><b>${it.title}</b>${d.paper[it.id] ? '<small>✅ drawn</small>' : ''}</button>`;
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox">📝</div><div><h1>Draw on Paper</h1><p>Watch, then draw with your pencil!</p></div></div>
    <button class="next alt" id="pready">✏️ Get ready to draw</button>
    ${PAPER_LEVELS.map(L => { const its = L.groups.flatMap(g => g.items), n = its.filter(i => d.paper[i.id]).length; return `<h2 class="dlv">${L.title} <small>${n}/${its.length}</small></h2>${L.groups.map(g => `${g.h ? `<h3 class="dh">${g.h}</h3>` : ''}<div class="munits">${g.items.map(card).join('')}</div>`).join('')}`; }).join('')}</div>`;
  const all = paperAll();
  stage.querySelectorAll('.mu').forEach(b => b.onclick = () => paperLesson(all.find(i => i.id === b.dataset.id), all));
  $('#pready').onclick = paperReady;
}
function paperReady() {
  setTop({ back: true, icon: '⬅', onBack: paperList });
  const tips = [['📄', 'Put a clean sheet of paper in front of you.'], ['✏️', 'Use a soft pencil (HB or 2B) and an eraser.'], ['🤏', 'Hold the pencil with your thumb and two fingers, not too tight.'], ['🪑', 'Sit up tall. Rest your other hand on the paper.'], ['☀️', 'Make sure you have good light, with no shadow from your hand.'], ['🙂', 'Mistakes are okay! Rub out and try again.']];
  stage.innerHTML = `<div class="card"><h2>Get ready to draw ✏️</h2><ul class="ptips">${tips.map(t => `<li><span>${t[0]}</span>${t[1]}</li>`).join('')}</ul><button class="next" id="pgo">Let's draw! ➜</button></div>`;
  $('#pgo').onclick = paperList; speak('Get ready to draw. Paper, pencil and eraser. Sit up tall. Mistakes are okay!', .85);
}
function paperLesson(item, all) {
  setTop({ back: true, icon: '⬅', onBack: paperList, progress: 0 }); let k = 0; const N = item.steps.length;
  const W = (typeof PAPER_WORDS !== 'undefined' && PAPER_WORDS[item.id]) || [];
  // tô sáng từ vựng trong câu hướng dẫn: chạm vào để nghe và xem nghĩa
  const hiW = t => { let h = escH(t); W.forEach((w, i) => { h = h.replace(new RegExp(`\\b(${w[0]}(?:s|es)?)\\b`, 'i'), `<u class="vw" data-i="${i}">$1</u>`); }); return h; };
  const wordsCard = (cb, intro) => {
    stage.innerHTML = `<div class="card dpaper"><div class="em huge">${item.icon}</div><h2>${intro ? 'New words' : 'Words you learned'}</h2><p class="hint">${intro ? 'Tap a word to hear it.' : 'Say each word out loud!'}</p>
      <div class="vwlist">${W.map((w, i) => `<button class="vwcard" data-i="${i}"><span>${w[2]}</span><b>${w[0]}</b><small>${w[1]}</small></button>`).join('')}</div>
      <div class="drow"><button class="dbtn on" id="vgo">${intro ? '✏️ Start drawing ➜' : 'OK ➜'}</button></div></div>`;
    stage.querySelectorAll('.vwcard').forEach(b => b.onclick = () => { const w = W[b.dataset.i]; speak(w[0], .8); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 400); });
    $('#vgo').onclick = cb; if (intro) speak('New words. ' + W.map(w => w[0]).join(', '), .8);
  };
  const show = () => {
    const st = item.steps[k]; setProgress(k / N);
    stage.innerHTML = `<div class="card dpaper"><div class="dprompt"><small>${item.paper ? 'Warm-up' : `Step ${k + 1} of ${N}`}</small> <b>${hiW(st.t)}</b> <button class="dbtn" id="dsay">🔊</button></div>
      <div class="pwrap">${paperSVG(item, k)}</div><div class="dhint" id="dhint">💡 ${PAPER_TIPS[(k + item.id.length) % PAPER_TIPS.length]}</div>
      <div class="drow">${k ? '<button class="dbtn" id="pprev">⬅ Back</button>' : ''}<button class="dbtn" id="preplay">↻ Watch again</button><button class="dbtn on" id="pnext">${k + 1 < N ? 'I drew it! Next ➜' : 'I drew it! ✓'}</button></div></div>`;
    $('#dsay').onclick = () => speak(st.t, .85); speak(st.t, .85);
    stage.querySelectorAll('.vw').forEach(u => u.onclick = () => { const w = W[u.dataset.i]; speak(w[0], .8); $('#dhint').innerHTML = `${w[2]} <b>${w[0]}</b> = ${w[1]}`; });
    $('#preplay').onclick = show; if (k) $('#pprev').onclick = () => { k--; show(); };
    $('#pnext').onclick = () => { if (k + 1 < N) { k++; show(); } else paperDone(); };
  };
  const paperDone = () => {
    const d = dstate(), first = !d.paper[item.id]; d.paper[item.id] = true; if (first) addStar(); save(); setProgress(1); sfx.win();
    const idx = all.indexOf(item), nxt = all[idx + 1];
    stage.innerHTML = `<div class="card dpaper"><div class="em huge">🎉</div><h2>Great drawing!</h2><div class="pwrap small">${paperSVG({ steps: item.steps.map(s => ({ ...s, t: '' })) }, 99).replace(/style="[^"]*"/g, '')}</div>
      ${W.length ? `<div class="vwrow">${W.map(w => `<button class="vwchip" data-w="${w[0]}">${w[2]} ${w[0]}</button>`).join('')}</div>` : ''}
      ${item.check ? `<div class="pcheck"><b>Check your drawing</b>${item.check.map(c => `<label><input type="checkbox"> ${escH(c)}</label>`).join('')}</div>` : ''}
      <p class="hint">${item.paper || item.id === 'tone' ? 'Try it a few more times. Practice makes it better!' : item.hint || 'Now add colour with your coloured pencils! 🖍️'}</p>
      <div class="drow"><label class="dbtn save" for="pphoto">📷 Photo of my drawing</label><input type="file" id="pphoto" accept="image/*" capture="environment" hidden>${nxt ? '<button class="dbtn on" id="pnxt">Next drawing ➜</button>' : ''}<button class="dbtn" id="pback">⬅ Back</button></div><div class="dmsg" id="dmsg"></div></div>`;
    stage.querySelectorAll('.vwchip').forEach(b => b.onclick = () => speak(b.dataset.w, .8));
    burst($('.em')); $('#pback').onclick = paperList; if (nxt) $('#pnxt').onclick = () => paperLesson(nxt, all);
    $('#pphoto').onchange = async e => {
      const f = e.target.files[0]; if (!f) return; const M = $('#dmsg'); M.textContent = 'Saving…';
      try { const bm = await createImageBitmap(f), sc = Math.min(1, 1000 / Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = bm.width * sc; c.height = bm.height * sc; c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); await saveToGallery(await canvasBlob(c), M); }
      catch { M.textContent = 'Could not open that photo.'; }
    };
  };
  if (W.length && !item.paper) wordsCard(show, true); else show();
}

/* ================= 5. COLOUR LAB ================= */
const MIX = [['Red', 'Yellow', 'Orange'], ['Blue', 'Yellow', 'Green'], ['Red', 'Blue', 'Purple'], ['Red', 'White', 'Pink'], ['Blue', 'White', 'Sky blue'], ['Black', 'White', 'Grey']];
const DCNAMES = DCOLS.map(c => c[0]);
const sw = (n, big) => `<span class="dsw ${big ? 'big' : ''} ${n === 'White' ? 'wh' : ''}" style="background:${colHex(n)}"></span>`;
function labQ(kind) {
  if (kind === 'mix') { const m = pick(MIX, 1)[0]; return { k: 'sw', prompt: `${m[0]} + ${m[1]} = ?`, vis: `${sw(m[0], 1)}<b class="dplus">+</b>${sw(m[1], 1)}<b class="dplus">=</b><span class="dsw big q">?</span>`, opts: shuffle([m[2], ...pick(DCNAMES.filter(n => n !== m[2] && n !== m[0] && n !== m[1]), 3)]), ans: m[2] }; }
  if (kind === 'rev') { const m = pick(MIX, 1)[0], wr = pick(MIX.filter(x => x !== m), 3); return { k: 'pair', prompt: `Which two colours make ${m[2]}?`, vis: sw(m[2], 1), opts: shuffle([m, ...wr].map(x => x[0] + '+' + x[1])), ans: m[0] + '+' + m[1] }; }
  if (kind === 'name') { const c = pick(DCOLS, 1)[0]; return { k: 'word', prompt: 'What colour is this?', vis: sw(c[0], 1), opts: shuffle([c[0], ...pick(DCNAMES.filter(n => n !== c[0]), 3)]), ans: c[0] }; }
  if (kind === 'temp') { const c = pick(DCOLS.filter(x => !['White', 'Black', 'Grey'].includes(x[0])), 1)[0][0], warm = ['Red', 'Orange', 'Yellow', 'Pink', 'Brown'].includes(c); return { k: 'word', prompt: `Is ${c} a warm or a cool colour?`, vis: sw(c, 1), opts: ['Warm', 'Cool'], ans: warm ? 'Warm' : 'Cool' }; }
  const c = pick(DCNAMES, 1)[0]; return { k: 'sw', prompt: `Tap the colour: ${c}`, vis: '', opts: shuffle([c, ...pick(DCNAMES.filter(n => n !== c), 5)]), ans: c };
}
async function colourLab() {
  setTop({ back: true, icon: '⬅', onBack: drawingHome, progress: 0 });
  const kinds = shuffle(['mix', 'mix', 'rev', 'rev', 'rev', 'name', 'name', 'find', 'temp', 'temp']), N = kinds.length; let right = 0;
  for (let i = 0; i < N; i++) {
    const q = labQ(kinds[i]); setProgress(i / N);
    const optHTML = o => q.k === 'sw' ? `${sw(o, 1)}<span>${o}</span>` : q.k === 'pair' ? o.split('+').map(n => sw(n)).join('<b class="dplus">+</b>') + `<span>${o.replace('+', ' + ')}</span>` : `<span class="wd">${o}</span>`;
    stage.innerHTML = `<div class="card dlab"><div class="dprompt"><b>${escH(q.prompt)}</b> <button class="dbtn" id="dsay">🔊</button></div><div class="dvis">${q.vis}</div>
      <div class="dopts ${q.k}">${q.opts.map(o => `<button class="dopt" data-o="${escH(o)}">${optHTML(o)}</button>`).join('')}</div></div>`;
    $('#dsay').onclick = () => speak(q.prompt.replace('+', 'plus').replace('= ?', 'equals what?'), .85);
    const pickd = await new Promise(res => stage.querySelectorAll('.dopt').forEach(b => b.onclick = () => res(b)));
    const ok = pickd.dataset.o === q.ans; if (ok) right++;
    stage.querySelectorAll('.dopt').forEach(b => { b.disabled = true; if (b.dataset.o === q.ans) b.classList.add('good'); }); if (!ok) pickd.classList.add('bad');
    ok ? sfx.ok() : sfx.no(); await sleep(ok ? 650 : 1300);
  }
  setProgress(1); const pct = Math.round(right / N * 100), d = dstate(), passed = pct >= 80; d.lab.plays++; d.lab.best = Math.max(d.lab.best, pct);
  if (passed && !d.lab.done) { d.lab.done = true; addStar(); } save(); passed ? sfx.win() : sfx.no();
  stage.innerHTML = `<div class="card"><div class="em huge">${passed ? '🏆' : '🙂'}</div><h1>${right} / ${N}</h1><p class="hint">${passed ? 'You know your colours!' : 'Nice try! Let us practise again.'}</p>
    <div class="drow"><button class="next" id="dagain">↻ Again</button><button class="next alt" id="dback">⬅ Back</button></div></div>`;
  if (passed) burst($('.em')); $('#dagain').onclick = colourLab; $('#dback').onclick = drawingHome;
}


/* ================= 7. SHADE IT (tông đậm nhạt) ================= */
async function shadeIt() {
  const d = dstate(), W = 600, H = 300, N = 5, BX = 100, BY = 90, BW = 100, BH = 130;
  setTop({ back: true, icon: '⬅', onBack: drawingHome });
  stage.innerHTML = `<div class="card dtrace"><div class="dprompt"><b>Shade the boxes from light to dark!</b> <button class="dbtn" id="dsay">🔊</button></div>
    <div class="dhint">Press lightly in the first box. Go over it again and again to make the next boxes darker.</div>
    <canvas id="dc" class="dcanvas" width="${W}" height="${H}"></canvas>
    <div class="drow"><button class="dbtn" id="dclr">🗑 Clear</button><button class="dbtn save" id="dok">✓ Check</button></div><div class="dmsg" id="dmsg"></div></div>`;
  const cv = $('#dc'), cx = cv.getContext('2d'), M = $('#dmsg'); cx.lineCap = 'round';
  const base = () => { cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); cx.strokeStyle = '#3b2a1a'; cx.lineWidth = 3; cx.font = 'bold 20px sans-serif'; cx.textAlign = 'center'; cx.fillStyle = '#3b2a1a';
    for (let i = 0; i < N; i++) cx.strokeRect(BX * (i + .5) + 0, BY, BW, BH); cx.fillText('light', BX * .5 + BW / 2, 70); cx.fillText('dark', BX * (N - .5) + BW / 2, 70); };
  base();
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  let last = null;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { } last = pos(e); });
  cv.addEventListener('pointermove', e => { if (!last) return; e.preventDefault(); const p = pos(e); cx.strokeStyle = 'rgba(40,40,60,.16)'; cx.lineWidth = 16; cx.beginPath(); cx.moveTo(last[0], last[1]); cx.lineTo(p[0], p[1]); cx.stroke(); last = p; });
  const up = () => { last = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $('#dsay').onclick = () => speak('Shade the boxes from light to dark', .85);
  $('#dclr').onclick = () => { base(); M.textContent = ''; };
  $('#dok').onclick = () => {
    const tones = []; for (let i = 0; i < N; i++) { const x = BX * (i + .5) + 6, im = cx.getImageData(x, BY + 6, BW - 12, BH - 12).data; let sum = 0; for (let k = 0; k < im.length; k += 4) sum += 1 - (im[k] * .3 + im[k + 1] * .59 + im[k + 2] * .11) / 255; tones.push(sum / (im.length / 4)); }
    let steps = 0; for (let i = 1; i < N; i++) if (tones[i] > tones[i - 1] + .05) steps++;
    const wide = tones[N - 1] - tones[0] >= .3, stars = steps === 4 && wide ? 3 : steps >= 3 ? 2 : steps >= 2 ? 1 : 0;
    if (!stars) { sfx.no(); M.textContent = tones.every(t => t < .05) ? 'Shade the boxes with your finger first! ☝️' : 'Each box should be darker than the one before. Try again!'; return; }
    const prev = d.shade.best; d.shade.plays++; d.shade.best = Math.max(prev, stars); if (!prev) addStar(); save(); sfx.win(); burst(cv);
    M.textContent = stars === 3 ? `Perfect! Every box is darker. ${starsOf(3)}` : `Good! ${steps} of 4 steps got darker. ${starsOf(stars)}`;
  };
}

/* ================= 8. SHAPE HUNT (nhìn ra hình cơ bản) ================= */
const SH = { circle: ['#ef4444', 'circle'], square: ['#3b82f6', 'square'], triangle: ['#facc15', 'triangle'], rectangle: ['#22c55e', 'rectangle'], oval: ['#a855f7', 'oval'] };
const shp = (t, svg) => ({ t, svg });
const sCi = (x, y, r) => shp('circle', `<circle cx="${x}" cy="${y}" r="${r}"/>`), sSq = (x, y, s) => shp('square', `<rect x="${x}" y="${y}" width="${s}" height="${s}"/>`),
  sRc = (x, y, w, h) => shp('rectangle', `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`), sTr = (x, y, w, h) => shp('triangle', `<polygon points="${x},${y + h} ${x + w / 2},${y} ${x + w},${y + h}"/>`), sOv = (x, y, rx, ry) => shp('oval', `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`);
const SHAPEPICS = [
  { title: 'robot', shapes: [sRc(60, 130, 40, 100), sRc(300, 130, 40, 100), sRc(150, 120, 100, 110), sRc(160, 230, 30, 55), sRc(210, 230, 30, 55), sSq(160, 30, 80), sCi(182, 60, 10), sCi(218, 60, 10), sTr(188, 78, 24, 22), sCi(200, 18, 8)] },
  { title: 'rocket', shapes: [sOv(200, 150, 45, 95), sTr(155, 15, 90, 55), sTr(110, 190, 55, 70), sTr(235, 190, 55, 70), sCi(200, 140, 20), sTr(180, 240, 40, 50)] },
  { title: 'castle', shapes: [sRc(100, 120, 200, 130), sSq(50, 90, 60), sSq(290, 90, 60), sTr(40, 40, 80, 50), sTr(280, 40, 80, 50), sRc(175, 170, 50, 80), sCi(130, 160, 16), sCi(270, 160, 16)] },
  { title: 'train', shapes: [sRc(40, 130, 150, 80), sRc(210, 150, 150, 60), sSq(100, 70, 60), sTr(40, 85, 50, 45), sCi(80, 225, 25), sCi(150, 225, 25), sCi(250, 225, 25), sCi(320, 225, 25)] },
  { title: 'fish', shapes: [sOv(180, 150, 100, 60), sTr(280, 100, 80, 100), sTr(150, 70, 60, 40), sCi(130, 135, 10), sCi(80, 250, 12), sCi(110, 270, 8)] },
];
const shapeSVG = (arr, w = 400, h = 300) => `<svg class="dshp" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g stroke="#3b2a1a" stroke-width="3" stroke-linejoin="round">${arr.map(x => x.svg.replace(/^<(\w+)/, `<$1 fill="${SH[x.t][0]}"`)).join('')}</g></svg>`;
function shapeQ(kind) {
  if (kind === 'count') {
    const P = pick(SHAPEPICS, 1)[0], cnt = {}; P.shapes.forEach(x => cnt[x.t] = (cnt[x.t] || 0) + 1);
    const t = pick(Object.keys(cnt), 1)[0], a = cnt[t], pool = [1, 2, 3, 4, 5, 6].filter(n => n !== a);
    return { prompt: `How many ${t === 'oval' ? 'ovals' : t + 's'} can you see?`, vis: shapeSVG(P.shapes), opts: shuffle([a, ...pick(pool, 3)]).map(String), ans: String(a), grid: 'word' };
  }
  const t = pick(Object.keys(SH), 1)[0], mk = { circle: sCi(100, 100, 70), square: sSq(30, 30, 140), triangle: sTr(20, 25, 160, 150), rectangle: sRc(10, 50, 180, 100), oval: sOv(100, 100, 90, 55) }[t];
  return { prompt: 'What shape is this?', vis: shapeSVG([mk], 200, 200), opts: null, ans: t, grid: 'word' };
}
async function shapeHunt() {
  setTop({ back: true, icon: '⬅', onBack: drawingHome, progress: 0 });
  const kinds = shuffle(['count', 'count', 'count', 'count', 'count', 'count', 'name', 'name', 'name', 'name']), N = kinds.length; let right = 0;
  for (let i = 0; i < N; i++) {
    const q = shapeQ(kinds[i]); if (!q.opts || !q.opts.includes(q.ans)) q.opts = shuffle([q.ans, ...pick(Object.keys(SH).filter(x => x !== q.ans), 3)]);
    setProgress(i / N);
    stage.innerHTML = `<div class="card dlab"><div class="dprompt"><b>${escH(q.prompt)}</b> <button class="dbtn" id="dsay">🔊</button></div><div class="dvis">${q.vis}</div>
      <div class="dopts word">${q.opts.map(o => `<button class="dopt" data-o="${escH(o)}"><span class="wd">${escH(o)}</span></button>`).join('')}</div></div>`;
    $('#dsay').onclick = () => speak(q.prompt, .85);
    const b = await new Promise(res => stage.querySelectorAll('.dopt').forEach(x => x.onclick = () => res(x))), ok = b.dataset.o === q.ans; if (ok) right++;
    stage.querySelectorAll('.dopt').forEach(x => { x.disabled = true; if (x.dataset.o === q.ans) x.classList.add('good'); }); if (!ok) b.classList.add('bad');
    ok ? sfx.ok() : sfx.no(); await sleep(ok ? 650 : 1300);
  }
  setProgress(1); const pct = Math.round(right / N * 100), d = dstate(), passed = pct >= 80; d.shapes.plays++; d.shapes.best = Math.max(d.shapes.best, pct);
  if (passed && !d.shapes.done) { d.shapes.done = true; addStar(); } save(); passed ? sfx.win() : sfx.no();
  stage.innerHTML = `<div class="card"><div class="em huge">${passed ? '🏆' : '🙂'}</div><h1>${right} / ${N}</h1><p class="hint">${passed ? 'You are a shape detective!' : 'Nice try! Let us hunt again.'}</p>
    <div class="drow"><button class="next" id="dagain">↻ Again</button><button class="next alt" id="dback">⬅ Back</button></div></div>`;
  if (passed) burst($('.em')); $('#dagain').onclick = shapeHunt; $('#dback').onclick = drawingHome;
}

/* ================= 6. GALLERY ================= */
async function gallery() {
  setTop({ back: true, icon: '⬅', onBack: drawingHome });
  const keys = Store.keys().filter(k => k.startsWith('d:')).sort().reverse();
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox">🖼️</div><div><h1>My Gallery</h1><p>${keys.length ? `${keys.length} picture${keys.length > 1 ? 's' : ''}` : 'Nothing here yet. Go and make some art!'}</p></div></div>
    <div class="munits dgal" id="dgal"></div></div>`;
  const box = $('#dgal');
  for (const k of keys) {
    const blob = await Store.getBlob(k); if (!blob) continue;
    const b = document.createElement('button'); b.className = 'mu'; b.innerHTML = `<img class="dimg" alt="" src="${URL.createObjectURL(blob)}">`; b.onclick = () => galleryView(k, blob); box.appendChild(b);
  }
}
function galleryView(k, blob) {
  setTop({ back: true, icon: '⬅', onBack: gallery });
  stage.innerHTML = `<div class="card"><img class="dbig" alt="" src="${URL.createObjectURL(blob)}"><div class="drow"><button class="dbtn" id="ddel">🗑 Delete</button><button class="dbtn on" id="dbk">⬅ Back</button></div></div>`;
  $('#dbk').onclick = gallery; $('#ddel').onclick = async () => { if (confirm('Delete this picture?')) { await Store.delClip(k); gallery(); } };
}

/* ================= màn hình của môn ================= */
function drawingHome() {
  setTop({ back: true, icon: '⬅', onBack: () => goto('') });
  const d = dstate(), n = Store.keys().filter(k => k.startsWith('d:')).length;
  const cards = [['paper', '📝', 'Draw on Paper', `${paperAll().filter(i => d.paper[i.id]).length}/${paperAll().length}`], ['free', '🖍️', 'Free Draw', ''], ['colour', '🎨', 'Colouring', `${Object.keys(d.quest).length}/${PICS.length} quests`], ['trace', '✏️', 'Trace', `${Object.keys(d.trace).length}/${TRACES.length}`],
  ['along', '🐱', 'Draw Along', `${Object.keys(d.along).length}/${ALONG.length}`], ['lab', '🧪', 'Colour Lab', d.lab.best ? `best ${d.lab.best}%` : ''], ['shade', '🌓', 'Shade It', d.shade.best ? starsOf(d.shade.best) : ''], ['shapes', '🔷', 'Shape Hunt', d.shapes.best ? `best ${d.shapes.best}%` : ''], ['gal', '🖼️', 'My Gallery', n ? `${n}` : '']];
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Drawing</h1><p>Let's make some art!</p></div></div>
    <div class="munits dhome">${cards.map(c => `<button class="mu" data-go="${c[0]}"><span class="mi">${c[1]}</span><b>${c[2]}</b>${c[3] ? `<small>${c[3]}</small>` : ''}</button>`).join('')}</div></div>`;
  const go = { paper: paperList, free: freeDraw, colour: colourList, trace: () => traceList('trace'), along: () => traceList('along'), lab: colourLab, shade: shadeIt, shapes: shapeHunt, gal: gallery };
  stage.querySelectorAll('[data-go]').forEach(b => b.onclick = go[b.dataset.go]);
}
function drawingReport() {
  const d = dstate(), n = Store.keys().filter(k => k.startsWith('d:')).length, sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  return `<h3>🎨 Drawing</h3><ul class="stats">
    <li>🖼️ Tranh đã lưu trong Gallery: <b>${n}</b> (đã lưu ${d.made} lần)</li>
    <li>🎨 Colour Quest (tô màu theo tên màu tiếng Anh): <b>${Object.keys(d.quest).length} / ${PICS.length}</b> tranh</li>
    <li>✏️ Trace (rê nét): <b>${Object.keys(d.trace).length} / ${TRACES.length}</b> bài, ${sum(d.trace)} sao</li>
    <li>🐱 Draw Along (vẽ theo bước): <b>${Object.keys(d.along).length} / ${ALONG.length}</b> bài, ${sum(d.along)} sao</li>
    <li>🌓 Shade It (đậm nhạt): ${d.shade.plays ? `<b>${starsOf(d.shade.best)}</b>` : 'chưa chơi'}</li>
    <li>🔷 Shape Hunt (nhận ra hình cơ bản): ${d.shapes.plays ? `cao nhất <b>${d.shapes.best}%</b> ${d.shapes.best >= 80 ? '✅' : ''}` : 'chưa chơi'}</li>
    <li>🧪 Colour Lab (trộn màu, tên màu, màu nóng/lạnh): ${d.lab.plays ? `chơi ${d.lab.plays} lần, cao nhất <b>${d.lab.best}%</b> ${d.lab.best >= 80 ? '✅' : ''}` : 'chưa chơi'}</li></ul>${typeof paperGuide === 'function' ? paperGuide() : ''}
    <p class="note">Tranh của bé được lưu trên chính chiếc iPad này (trong trình duyệt). Phần “Draw on Paper” hướng dẫn bé vẽ trên giấy thật bằng bút chì (có thể chụp ảnh bài vẽ để lưu vào Gallery). Các phần còn lại để bé luyện tay và chơi trên màn hình.</p>`;
}
registerSubject({ id: 'drawing', name: 'Drawing', icon: '🎨', color: '#b58bff', ready: true, start: drawingHome, report: drawingReport });
