'use strict';
/* Môn DRAWING — hướng dẫn vẽ trên GIẤY THẬT theo giáo án biên soạn từ ebook của phụ huynh.
   Giáo án (bài, lời hướng dẫn, hình, giọng đọc) nằm trong GÓI RIÊNG artcourse.json nhập ở Admin → Sao lưu → "Nhập sách riêng"
   (lưu ở Store.custom().artCourse, hình khoá db:<trang>.<thứ tự>, giọng t:<câu>). Không nằm trong mã nguồn, không đưa lên web.
   Bé xem hình + nghe lời, vẽ trên giấy, rồi có thể chụp ảnh bài vẽ lưu vào My Gallery (khoá d:<thời gian>). */

function dstate() { const d = S.drawing = S.drawing || {}; d.course = d.course || {}; d.made = d.made || 0; return d; }
const course = () => Store.custom().artCourse || null;
const lessonList = () => (course() ? course().parts.flatMap(p => p.lessons) : []);
const canvasBlob = c => new Promise(r => c.toBlob(r, 'image/jpeg', .85));
async function saveToGallery(blob, msgEl) {
  try {
    await Store.putClip('d:' + Date.now(), blob);
    const d = dstate(); d.made++; let extra = '';
    if (d.starDay !== today()) { d.starDay = today(); addStar(); extra = ' +1 ⭐'; }
    save(); sfx.ok(); if (msgEl) msgEl.textContent = 'Saved to My Gallery! 🖼️' + extra;
  } catch { if (msgEl) msgEl.textContent = 'Could not save here (private browsing?)'; }
}
// đọc từng câu bằng giọng AI đã có trong gói, nếu thiếu thì giọng máy
async function sayLine(t, alive = async () => true) { for (const s of splitSents(t)) { if (!(await alive())) return; if (!(await Store.play(sentKey(s))) && (await alive())) await speak(s, .85); } }
const pic = key => Store.url('db:' + key) ? `<img class="bkimg" src="${Store.url('db:' + key)}" alt="">` : '<div class="bkmiss">🖼️<small>Picture not on this device</small></div>';

function drawingHome() {
  setTop({ back: true, icon: '⬅', onBack: () => goto('') });
  const d = dstate(), C = course(), n = Store.keys().filter(k => k.startsWith('d:')).length;
  const card = it => `<button class="mu ${d.course[it.id] ? 'done' : ''}" data-id="${it.id}"><span class="mi">${it.icon}</span><b>${escH(it.title)}</b><small>${d.course[it.id] ? '✅ drawn' : it.steps.length + ' steps'}</small></button>`;
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Drawing</h1><p>Look, learn, and draw on real paper!</p></div></div>
    <div class="drow"><button class="next alt" id="pready">✏️ Get ready to draw</button><button class="next alt" id="gal">🖼️ My Gallery${n ? ' (' + n + ')' : ''}</button></div>
    ${C ? C.parts.map(p => `<h2 class="dlv">${escH(p.title)} <small>${p.lessons.filter(i => d.course[i.id]).length}/${p.lessons.length}</small></h2><div class="munits">${p.lessons.map(card).join('')}</div>`).join('')
      : '<div class="card"><h2>📖 Lessons are not on this device yet</h2><p class="hint">Grown-ups: open Admin → Sao lưu → “Nhập sách riêng” and choose <b>artcourse.json</b>.</p></div>'}</div>`;
  $('#pready').onclick = drawReady; $('#gal').onclick = gallery;
  const all = lessonList();
  stage.querySelectorAll('.mu').forEach(b => b.onclick = () => lessonIntro(all.find(i => i.id === b.dataset.id)));
}
function drawReady() {
  setTop({ back: true, icon: '⬅', onBack: drawingHome });
  const tips = [['📄', 'Put a clean sheet of paper on a board.'], ['📐', 'Tilt the board a little, so you look straight at your paper.'], ['✏️', 'Use a soft pencil and a kneaded or soft eraser.'], ['🗡️', 'For long lines, hold the pencil like a sword and move your arm.'], ['🪑', 'Sit tall. Look at the real thing more than at your paper.'], ['💡', 'Use good light from one side. Grown-ups sharpen pencils with a knife.']];
  stage.innerHTML = `<div class="card"><h2>Get ready to draw ✏️</h2><ul class="ptips">${tips.map(t => `<li><span>${t[0]}</span>${t[1]}</li>`).join('')}</ul><button class="next" id="pgo">Let's draw! ➜</button></div>`;
  $('#pgo').onclick = drawingHome;
}
function wordCards(W) { return `<div class="vwlist">${W.map((w, i) => `<button class="vwcard" data-i="${i}"><span>${w.emoji}</span><b>${escH(w.word)}</b><small>${escH(w.vi)}</small></button>`).join('')}</div>`; }
const wordsOf = L => (L.words || []).map(w => ({ word: w[0], vi: w[1], emoji: w[2] }));
function wireCards(W) { stage.querySelectorAll('.vwcard').forEach(b => b.onclick = () => { speak(W[b.dataset.i].word, .8); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 400); }); }
function lessonIntro(L) {
  setTop({ back: true, icon: '⬅', onBack: drawingHome }); const W = wordsOf(L);
  stage.innerHTML = `<div class="card dpaper"><div class="em huge">${L.icon}</div><h2>${escH(L.title)}</h2><p><b>Goal:</b> ${escH(L.goal)}</p><p class="hint"><b>You need:</b> ${escH(L.tools)}</p>
    <h3>New words</h3>${wordCards(W)}<div class="drow"><button class="dbtn on" id="lgo">✏️ Start ➜</button></div></div>`;
  wireCards(W); $('#lgo').onclick = () => lessonStep(L, 0); Reader.once(alive => sayLine(L.goal, alive));
}
function lessonStep(L, k) {
  const N = L.steps.length, st = L.steps[k], W = wordsOf(L);
  setTop({ back: true, icon: '⬅', onBack: drawingHome, progress: k / N });
  let h = escH(st.t); W.forEach((w, i) => { h = h.replace(new RegExp(`\\b(${w.word}(?:s|es)?)\\b`, 'i'), `<u class="vw" data-i="${i}">$1</u>`); });
  stage.innerHTML = `<div class="card dpaper"><small>Step ${k + 1} of ${N}</small><div class="pwrap">${pic(st.img)}</div>
    <div class="dprompt"><b>${h}</b> <button class="dbtn" id="dsay" aria-label="Listen">🔊</button></div><div class="dhint" id="dhint"></div>
    <div class="drow">${k ? '<button class="dbtn" id="pprev">⬅ Back</button>' : ''}<button class="dbtn on" id="pnext">${k + 1 < N ? 'I drew it! Next ➜' : 'I drew it! ✓'}</button></div></div>`;
  const say = () => Reader.toggle($('#dsay'), alive => sayLine(st.t, alive));
  $('#dsay').onclick = say; say();
  stage.querySelectorAll('.vw').forEach(u => u.onclick = () => { const w = W[u.dataset.i]; speak(w.word, .8); $('#dhint').innerHTML = `${w.emoji} <b>${escH(w.word)}</b> = ${escH(w.vi)}`; });
  if (k) $('#pprev').onclick = () => lessonStep(L, k - 1);
  $('#pnext').onclick = () => { if (k + 1 < N) lessonStep(L, k + 1); else lessonDone(L); };
}
function lessonDone(L) {
  setTop({ back: true, icon: '⬅', onBack: drawingHome, progress: 1 });
  const d = dstate(); if (!d.course[L.id]) addStar(); d.course[L.id] = true; save(); sfx.win();
  const all = lessonList(), nxt = all[all.findIndex(x => x.id === L.id) + 1], W = wordsOf(L);
  stage.innerHTML = `<div class="card dpaper"><div class="em huge">🎉</div><h2>Great work!</h2><div class="pwrap small">${pic(L.steps[L.steps.length - 1].img)}</div>
    <div class="pcheck"><b>Check your drawing</b>${L.check.map(c => `<label><input type="checkbox"> ${escH(c)}</label>`).join('')}</div>
    <div class="vwrow">${W.map((w, i) => `<button class="vwchip" data-i="${i}">${w.emoji} ${escH(w.word)}</button>`).join('')}</div>
    <div class="drow"><label class="dbtn save" for="pphoto">📷 Photo of my drawing</label><input type="file" id="pphoto" accept="image/*" capture="environment" hidden>${nxt ? '<button class="dbtn on" id="pnxt">Next lesson ➜</button>' : ''}<button class="dbtn" id="pback">⬅ Back</button></div><div class="dmsg" id="dmsg"></div></div>`;
  burst($('.em')); $('#pback').onclick = drawingHome; if (nxt) $('#pnxt').onclick = () => lessonIntro(nxt);
  stage.querySelectorAll('.vwchip').forEach(b => b.onclick = () => speak(W[b.dataset.i].word, .8));
  $('#pphoto').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; const M = $('#dmsg'); M.textContent = 'Saving…';
    try { const bm = await createImageBitmap(f), sc = Math.min(1, 1000 / Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = bm.width * sc; c.height = bm.height * sc; c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); await saveToGallery(await canvasBlob(c), M); }
    catch { M.textContent = 'Could not open that photo.'; }
  };
}

async function gallery() {
  setTop({ back: true, icon: '⬅', onBack: drawingHome });
  const keys = Store.keys().filter(k => k.startsWith('d:')).sort().reverse();
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox">🖼️</div><div><h1>My Gallery</h1><p>${keys.length ? `${keys.length} picture${keys.length > 1 ? 's' : ''}` : 'Nothing here yet. Draw on paper and take a photo!'}</p></div></div><div class="munits dgal" id="dgal"></div></div>`;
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

// Phần của môn này trong màn Phụ huynh
function drawingReport() {
  const d = dstate(), C = course(), n = Store.keys().filter(k => k.startsWith('d:')).length, all = lessonList();
  return `<h3>🎨 Drawing (vẽ trên giấy)</h3><ul class="stats"><li>📖 Bài đã vẽ: <b>${all.filter(i => d.course[i.id]).length}/${all.length}</b></li><li>📷 Ảnh bài vẽ trong Gallery: <b>${n}</b></li></ul>
    ${C ? `<details><summary><b>📘 Kiến thức từng bài (cho phụ huynh)</b></summary>${C.parts.map(p => `<h4>${escH(p.title)}</h4><ul class="stats">${p.lessons.map(l => `<li><b>${l.icon} ${escH(l.title)}</b> ${d.course[l.id] ? '✅' : ''}<br><small>${escH(l.vi)}</small></li>`).join('')}</ul>`).join('')}</details>
    <p class="note">Máy không chấm được bài vẽ trên giấy. Hãy xem tranh thật cùng bé và khen cụ thể.</p>` : '<p class="note">Chưa có giáo án: nhập artcourse.json ở Admin → Sao lưu → “Nhập sách riêng”.</p>'}`;
}

registerSubject({ id: 'drawing', name: 'Drawing', icon: '🎨', color: '#b58bff', ready: true, start: drawingHome, report: drawingReport });
