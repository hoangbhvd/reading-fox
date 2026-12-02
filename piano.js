'use strict';
/* Môn PIANO cho bé 7 tuổi.
   · Chơi tự do trên bàn phím ảo (đa chạm) · 8 bài học (làm quen phím → tên nốt → đọc nốt trên khuông → nghe → nhịp)
   · Tập chơi 5 bài hát (nghe mẫu + học từng nốt, đèn dẫn) · Trò gõ nhịp theo máy đếm nhịp.
   Âm thanh: Web Audio (tổng hợp giống piano), không cần file. Tiến độ ở S.piano (shared.js). */

/* ---------- nốt nhạc ---------- */
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const midiOf = n => { const m = n.match(/^([A-G]#?)(\d)$/); return (+m[2] + 1) * 12 + NOTE_NAMES.indexOf(m[1]); };
const noteOf = m => NOTE_NAMES[m % 12] + (Math.floor(m / 12) - 1);
const freqOf = n => 440 * Math.pow(2, (midiOf(n) - 69) / 12);
const isBlackKey = n => n.includes('#');
const letterOf = n => n.replace(/\d/g, '');
const noteRange = (a, b) => { const out = []; for (let m = midiOf(a); m <= midiOf(b); m++) out.push(noteOf(m)); return out; };
const pri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const DIAT = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
const dstep = n => (+n.slice(-1)) * 7 + DIAT[n[0]];

/* ---------- âm thanh ---------- */
let pwave = null;
function ensureAudio() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { }
  return ac;
}
function playNote(n, dur = 1.3, vol = .32, when = 0) {
  const a = ensureAudio(); if (!a) return;
  try {
    if (!pwave) { const re = new Float32Array(9), im = new Float32Array(9); [0, 1, .55, .32, .2, .12, .08, .05, .03].forEach((v, i) => im[i] = v); pwave = a.createPeriodicWave(re, im); }
    const t = a.currentTime + when, f = freqOf(n), o = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter();
    o.setPeriodicWave(pwave); o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * 7);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(vol * .35, t + .28); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(lp); lp.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
  } catch { }
}
const metroClick = (strong = false) => { const a = ensureAudio(); if (!a) return; try { const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = strong ? 1500 : 1000; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .06); } catch { } };

/* ---------- bàn phím ---------- */
function keyboard(from, to) {
  const notes = noteRange(from, to), whites = notes.filter(n => !isBlackKey(n)), N = whites.length;
  const wk = whites.map(n => `<div class="wk" data-n="${n}"><b class="kl"></b></div>`).join('');
  const bk = notes.filter(isBlackKey).map(n => { const i = whites.indexOf(noteOf(midiOf(n) - 1)); return `<div class="bk" data-n="${n}" style="left:${((i + 1) / N * 100 - .32 / N * 100).toFixed(3)}%;width:${(.64 / N * 100).toFixed(3)}%"><b class="kl"></b></div>`; }).join('');
  return `<div class="kb" style="--n:${N}">${wk}${bk}</div>`;
}
const kbEl = (root, n) => root.querySelector(`[data-n="${n}"]`);
function setKeyLabels(root, fn) { root.querySelectorAll('[data-n]').forEach(k => { k.querySelector('.kl').textContent = fn(k.dataset.n) || ''; }); }
const glowKeys = (root, notes, cls = 'glow') => { root.querySelectorAll('[data-n]').forEach(k => k.classList.toggle(cls, notes.includes(k.dataset.n))); };
function wireKeys(root, onPress) {
  root.querySelectorAll('[data-n]').forEach(k => k.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation(); const n = k.dataset.n; ensureAudio(); playNote(n);
    k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 180); if (onPress) onPress(n, k);
  }));
}

/* ---------- khuông nhạc ---------- */
function staffSVG(items, { clef = true } = {}) {
  const yb = 100, W = Math.max(230, 96 + items.length * 62), yOf = n => yb - (dstep(n) - dstep('E4')) * 8; let h = '';
  for (let i = 0; i < 5; i++) h += `<line x1="8" y1="${yb - i * 16}" x2="${W - 8}" y2="${yb - i * 16}" stroke="#3b2a1a" stroke-width="2"/>`;
  if (clef) h += `<text x="14" y="${yb + 20}" font-size="96" font-family="'Apple Symbols','Noto Music','Segoe UI Symbol','Symbola',serif" fill="#3b2a1a">\u{1D11E}</text>`;
  items.forEach((it, i) => {
    const x = 96 + i * 62, y = yOf(it.n), d = it.d || 'q';
    if (y > yb) for (let ly = yb + 16; ly <= y + 1; ly += 16) h += `<line x1="${x - 18}" y1="${ly}" x2="${x + 18}" y2="${ly}" stroke="#3b2a1a" stroke-width="2.5"/>`;
    if (y < yb - 64) for (let ly = yb - 80; ly >= y - 1; ly -= 16) h += `<line x1="${x - 18}" y1="${ly}" x2="${x + 18}" y2="${ly}" stroke="#3b2a1a" stroke-width="2.5"/>`;
    const hollow = d === 'w' || d === 'h', up = y >= yb - 32;
    h += `<ellipse cx="${x}" cy="${y}" rx="11.5" ry="8" transform="rotate(-20 ${x} ${y})" fill="${hollow ? '#fff' : '#3b2a1a'}" stroke="#3b2a1a" stroke-width="3"/>`;
    if (d !== 'w') { const sx = up ? x + 10.5 : x - 10.5, ey = up ? y - 52 : y + 52; h += `<line x1="${sx}" y1="${y}" x2="${sx}" y2="${ey}" stroke="#3b2a1a" stroke-width="3"/>`; if (d === 'e') h += `<path d="M${sx},${ey} q${up ? 18 : 18},${up ? 10 : -10} ${up ? 6 : 6},${up ? 26 : -26}" fill="none" stroke="#3b2a1a" stroke-width="3.5"/>`; }
  });
  return `<svg class="staff" viewBox="0 0 ${W} 150" width="${W}" height="150">${h}</svg>`;
}
function noteIcon(d) {                                                  // hình nốt (không khuông) để học trường độ
  const hollow = d === 'w' || d === 'h';
  return `<svg class="nicon" viewBox="0 0 60 90" width="60" height="90"><ellipse cx="24" cy="68" rx="14" ry="10" transform="rotate(-20 24 68)" fill="${hollow ? '#fff' : '#3b2a1a'}" stroke="#3b2a1a" stroke-width="4"/>${d !== 'w' ? '<line x1="36" y1="64" x2="36" y2="12" stroke="#3b2a1a" stroke-width="4"/>' : ''}${d === 'e' ? '<path d="M36,12 q22,12 6,34" fill="none" stroke="#3b2a1a" stroke-width="4.5"/>' : ''}</svg>`;
}

/* ---------- câu hỏi cho các bài học ---------- */
// type: tap (chạm phím chấp nhận) | seq (chạm theo thứ tự) | choice (chọn nút)
const KB1 = ['C4', 'B4'], KB2 = ['C4', 'B5'], KB8 = ['C4', 'C5'];
const tapQ = (prompt, accept, kb, labelFn, hint) => ({ type: 'tap', prompt, accept, kb, labelFn: labelFn || (() => ''), hint });
const choiceQ = (prompt, ans, opts, extra = {}) => ({ type: 'choice', prompt, ans: String(ans), opts: shuffle(opts.map(String)), ...extra });
const LET = n => letterOf(n);

function P1() {
  const q = [], K = KB2, blk2 = ['C#', 'D#'], blk3 = ['F#', 'G#', 'A#'];
  for (let i = 0; i < 2; i++) q.push(tapQ('Tap a BLACK key.', n => isBlackKey(n), K, null, 'Black keys are the short, dark ones.'));
  for (let i = 0; i < 2; i++) q.push(tapQ('Tap a WHITE key.', n => !isBlackKey(n), K, null, 'White keys are the long, light ones.'));
  for (let i = 0; i < 2; i++) q.push(tapQ('Tap a black key that is in a group of TWO.', n => blk2.includes(letterOf(n)), K, null, 'Look for two black keys side by side.'));
  for (let i = 0; i < 2; i++) q.push(tapQ('Tap a black key that is in a group of THREE.', n => blk3.includes(letterOf(n)), K, null, 'Look for three black keys side by side.'));
  for (let i = 0; i < 2; i++) q.push(tapQ('Find C! Tap a C: the white key just left of two black keys.', n => letterOf(n) === 'C', K, null, 'Find the group of two black keys. C is just to the left.'));
  return q;
}
function P2() {
  const q = [], L = ['C', 'D', 'E'], lab = n => ['C', 'D', 'E'].includes(letterOf(n)) ? letterOf(n) : '';
  for (let i = 0; i < 6; i++) { const t = L[i % 3]; q.push(tapQ(`Tap the note ${t}.`, n => letterOf(n) === t && !isBlackKey(n), KB1, i < 3 ? lab : null, `C is left of two black keys. D is next, then E.`)); }
  for (let i = 0; i < 4; i++) { const t = L[pri(0, 2)] + '4'; q.push(choiceQ('Which note is glowing?', letterOf(t), L, { kb: KB1, glow: [t], hint: 'Count from C: C, D, E.' })); }
  return q;
}
function P3() {
  const q = [], L = ['C', 'D', 'E', 'F', 'G'], FIN = { C: 1, D: 2, E: 3, F: 4, G: 5 };
  for (let i = 0; i < 5; i++) { const t = L[i]; q.push(tapQ(`Tap the note ${t}.`, n => letterOf(n) === t, KB1, null, 'C D E F G are five white keys in a row.')); }
  for (let i = 0; i < 3; i++) { const t = L[pri(0, 4)] + '4'; q.push(choiceQ('Which note is glowing?', letterOf(t), [letterOf(t), ...shuffle(L.filter(x => x !== letterOf(t))).slice(0, 3)], { kb: KB1, glow: [t], hint: 'Count up from C.' })); }
  for (let i = 0; i < 2; i++) { const t = L[pri(0, 4)]; q.push(choiceQ(`Which finger plays ${t}? (right hand)`, FIN[t], [1, 2, 3, 4, 5], { kb: KB1, glow: [t + '4'], hint: 'Thumb = 1 on C. Pinky = 5 on G.' })); }
  return q;
}
function P4() {
  const q = [], L = ['C', 'D', 'E', 'F', 'G'];
  for (let i = 0; i < 6; i++) { const n = L[pri(0, 4)] + '4'; q.push({ ...tapQ('Tap the key for this note.', k => k === n, KB1, null, 'Lines and spaces go up as the notes go higher. C sits on a little line below the staff.'), vis: staffSVG([{ n }]), target: n }); }
  for (let i = 0; i < 4; i++) { const n = L[pri(0, 4)] + '4'; q.push(choiceQ('What is the name of this note?', letterOf(n), L, { vis: staffSVG([{ n }]), hint: 'Middle C sits below the staff. D hangs under the bottom line. E is on the bottom line.' })); }
  return q;
}
function P5() {
  const q = [], L = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
  for (let i = 0; i < 4; i++) { const t = ['A', 'B', 'C', 'G'][i]; q.push(tapQ(`Tap the note ${t}${t === 'C' ? ' (high C)' : ''}.`, n => t === 'C' ? n === 'C5' : letterOf(n) === t && n.endsWith('4'), KB8, null, 'After G comes A, then B, then C again.')); }
  for (let i = 0; i < 4; i++) { const n = L[pri(0, 7)]; q.push({ ...tapQ('Tap the key for this note.', k => k === n, KB8, null, 'Notes go up in steps: line, space, line, space…'), vis: staffSVG([{ n }]), target: n }); }
  for (let i = 0; i < 2; i++) { const n = L[pri(5, 7)]; q.push(choiceQ('What is the name of this note?', letterOf(n), ['A', 'B', 'C', 'D', 'G'].slice(0, 5), { vis: staffSVG([{ n }]), hint: 'A is in the 2nd space… count up from E on the bottom line.' })); }
  return q;
}
function P6() {
  const q = [], R = noteRange('C4', 'C5').filter(n => !isBlackKey(n));
  for (let i = 0; i < 5; i++) { const [a, b] = shuffle(R).slice(0, 2); q.push(choiceQ('Listen. Which sound is HIGHER?', midiOf(a) > midiOf(b) ? 'First' : 'Second', ['First', 'Second'], { play: [[a, 0], [b, 800]], hint: 'Higher sounds are thinner and lighter. They sit on the right side of the piano.' })); }
  for (let i = 0; i < 5; i++) { const k = ['Up', 'Down', 'Same'][i % 3]; const s = pri(0, 3); let seq; if (k === 'Up') seq = [R[s], R[s + 1], R[s + 3]]; else if (k === 'Down') seq = [R[s + 4], R[s + 2], R[s]]; else seq = [R[s + 2], R[s + 2], R[s + 2]];
    q.push(choiceQ('Listen to the 3 notes. Does the tune go up, down, or stay the same?', k, ['Up', 'Down', 'Same'], { play: seq.map((n, j) => [n, j * 700]), hint: 'Up = each note is higher. Down = each note is lower.' })); }
  return q;
}
function P7() {
  const q = [], L = ['C', 'D', 'E', 'F', 'G'];
  for (let i = 0; i < 6; i++) { const t = L[pri(0, 4)]; q.push(choiceQ('Listen. Which note did you hear?', t, shuffle(L).filter(x => x !== t).slice(0, 2).concat(t), { play: [[t + '4', 0]], kb: KB1, hint: 'Play each key and compare the sounds.' })); }
  for (let i = 0; i < 4; i++) { const same = i % 2 === 0, a = L[pri(0, 4)], b = same ? a : L.filter(x => x !== a)[pri(0, 3)]; q.push(choiceQ('Listen to the two notes. Are they the same or different?', same ? 'Same' : 'Different', ['Same', 'Different'], { play: [[a + '4', 0], [b + '4', 800]], hint: 'Listen carefully: do both notes sound exactly alike?' })); }
  return q;
}
function P8() {
  const q = [], V = { w: '4', h: '2', q: '1', e: '1/2' }, NM = { w: 'whole note', h: 'half note', q: 'quarter note', e: 'eighth note' };
  ['w', 'h', 'q', 'e', 'q'].forEach(d => q.push(choiceQ(`How many beats does a ${NM[d]} get?`, V[d], ['4', '2', '1', '1/2'], { vis: noteIcon(d), hint: 'Whole = 4 beats, half = 2 beats, quarter = 1 beat, eighth = half a beat.' })));
  [true, false].forEach(long => { const order = shuffle(['w', 'h', 'q']), ans = long ? 'w' : 'q';
    q.push(choiceQ(long ? 'Which note is the LONGEST?' : 'Which note is the SHORTEST?', 'ABC'[order.indexOf(ans)], ['A', 'B', 'C'], { vis: `<div class="pnotes">${order.map((d, k) => `<span><b>${'ABC'[k]}</b>${noteIcon(d)}</span>`).join('')}</div>`, hint: 'A hollow note without a stem is the longest. A filled note with a stem is shorter.' })); });
  const BARS = [['h', 'q', 'q'], ['q', 'q', 'h'], ['h', 'h'], ['q', 'q', 'q'], ['q', 'h', 'q']];
  for (let i = 0; i < 3; i++) { const bars = BARS[pri(0, BARS.length - 1)], tot = bars.reduce((x, d) => x + { w: 4, h: 2, q: 1 }[d], 0), opts = [tot, tot + 1, tot > 1 ? tot - 1 : tot + 2];
    q.push(choiceQ('How many beats in all?', tot, opts, { vis: `<div class="pnotes">${bars.map(noteIcon).join('')}</div>`, hint: 'Add the beats of each note.' })); }
  return q;
}
const PUNITS = [
  { id: 1, icon: '🎹', sticker: '🐣', title: 'Meet the Keys', gen: P1 }, { id: 2, icon: '🔤', sticker: '🐥', title: 'Notes C D E', gen: P2 },
  { id: 3, icon: '🖐️', sticker: '🦆', title: 'Notes C to G', gen: P3 }, { id: 4, icon: '🎼', sticker: '🦢', title: 'Reading Notes on the Staff', gen: P4 },
  { id: 5, icon: '🔁', sticker: '🦄', title: 'The Octave: C to C', gen: P5 }, { id: 6, icon: '👂', sticker: '🐲', title: 'Listen: High or Low', gen: P6 },
  { id: 7, icon: '🎧', sticker: '🌟', title: 'Listen: Which Note?', gen: P7 }, { id: 8, icon: '⏱️', sticker: '👑', title: 'Rhythm: Note Values', gen: P8 },
];

/* ---------- hỏi một câu ---------- */
let pianoCur = null;
function pianoAsk(q, ctx, n, total) {
  pianoCur = q;
  return new Promise(resolve => {
    let wrong = 0, done = false;
    const kbHTML = q.kb ? keyboard(q.kb[0], q.kb[1]) : '';
    stage.innerHTML = `<div class="card pq"><p class="hint">${q.prompt} ${q.play ? '<button class="round small say" id="psay" aria-label="Listen again">🔊</button>' : ''}</p>
      <div class="mvis" id="pvis">${q.vis || ''}</div>
      ${q.type === 'choice' ? `<div class="row">${q.opts.map(o => `<button class="choice txt" data-v="${o}">${o}</button>`).join('')}</div>` : ''}
      ${kbHTML ? `<div class="kbwrap" id="kbw">${kbHTML}</div>` : ''}<div class="mfb" id="mfb"></div></div>`;
    setProgress(n / total);
    const kb = $('#kbw'), fb = t => { $('#mfb').textContent = t; };
    let busy = false;       // đang phát thì bấm thêm không chồng tiếng
    const playQ = () => { if (!q.play || busy) return; busy = true; q.play.forEach(([nt, ms]) => setTimeout(() => playNote(nt, 1.1), ms)); setTimeout(() => { busy = false; }, Math.max(...q.play.map(p => p[1])) + 900); };
    if (q.play) { $('#psay').onclick = () => { ensureAudio(); playQ(); }; setTimeout(playQ, 350); }
    if (kb) { setKeyLabels(kb, q.labelFn || (() => '')); if (q.glow) glowKeys(kb, q.glow); }
    const targets = () => { const all = noteRange(q.kb[0], q.kb[1]); return q.type === 'tap' ? all.filter(q.accept) : []; };
    const finish = ok => {
      if (done) return; done = true;
      if (ok) {
        sfx.ok(); burst($('#pvis').innerHTML ? $('#pvis') : stage); ctx.total++;
        if (wrong === 0) { ctx.stars++; addStar(); } else ctx.miss++;
        fb(['Yes!', 'Great job!', 'Awesome!', 'Correct!'][pri(0, 3)]); setTimeout(() => resolve(wrong === 0), 900);
      } else {
        ctx.total++; ctx.miss++; if (kb && q.type === 'tap') glowKeys(kb, targets()); fb(q.type === 'choice' ? `The answer is ${q.ans}` : 'Look at the glowing keys!');
        const b = document.createElement('button'); b.className = 'next'; b.textContent = 'Next ➜'; b.onclick = () => resolve(false); $('#mfb').after(b);
        if (q.type === 'choice') stage.querySelectorAll('.choice').forEach(x => x.dataset.v === q.ans && x.classList.add('good'));
      }
    };
    const miss = () => { wrong++; sfx.no(); if (wrong === 1) fb('Try again 💪'); else if (wrong === 2) { fb(q.hint || 'Look at the picture!'); if (kb && q.type === 'tap') glowKeys(kb, targets()); } else finish(false); };
    if (q.type === 'choice') stage.querySelectorAll('.choice').forEach(b => b.onclick = () => { if (done) return; if (b.dataset.v === q.ans) { b.classList.add('good'); finish(true); } else { b.classList.add('bad'); b.disabled = true; miss(); } });
    if (q.type === 'tap') wireKeys(kb, nt => { if (done) return; if (q.accept(nt)) { kbEl(kb, nt).classList.add('good'); finish(true); } else { kbEl(kb, nt).classList.add('bad'); setTimeout(() => kbEl(kb, nt)?.classList.remove('bad'), 400); miss(); } });
    if (q.type === 'choice' && kb) wireKeys(kb, null);
  });
}
async function pianoLesson(U) {
  const ctx = { total: 0, miss: 0, stars: 0 };
  setTop({ back: true, progress: 0 });
  const qs = U.gen();
  for (let i = 0; i < qs.length; i++) await pianoAsk(qs[i], ctx, i, qs.length);
  setProgress(1); pianoFinish(U, ctx);
}
function pianoFinish(U, ctx) {
  const st = pstate(), acc = ctx.total ? 1 - ctx.miss / ctx.total : 1, passed = acc >= .8, prev = st.lessons[U.id] || { plays: 0, best: 0 };
  st.lessons[U.id] = { plays: prev.plays + 1, best: Math.max(prev.best, Math.round(acc * 100)), done: prev.done || passed };
  if (passed) { const t = today(), y = new Date(Date.now() - DAY).toISOString().slice(0, 10); if (S.lastDay !== t) { S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = t; } }
  save(); sfx.win();
  const hasNext = passed && U.id < PUNITS.length;
  stage.innerHTML = `<div class="card"><div class="em huge">${passed ? U.sticker : MASCOT}</div><h1>${passed ? 'Amazing!' : 'Good try!'}</h1><p class="big">${'⭐'.repeat(Math.max(1, Math.round(acc * 3)))}</p>
    <p class="hint">${passed ? 'You got a new sticker!' : "Get 80% or more to pass. Let's practise again!"}</p>
    <div class="row">${hasNext ? '<button class="next" id="pnx">Next lesson ➜</button>' : ''}<button class="next alt" id="pagain">Play again</button><button class="next alt" id="pmenu">Piano 🏠</button></div></div>`;
  burst($('.em.huge')); if (hasNext) $('#pnx').onclick = () => pianoLesson(PUNITS[U.id]); $('#pagain').onclick = () => pianoLesson(U); $('#pmenu').onclick = pianoHome;
}

/* ---------- bài hát ---------- */
const parseSong = s => s.trim().split(/\s+/).map(t => { const [n, b] = t.split(':'); return [n, +b]; });
const FINGER = { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 };
const SONGS = [
  { id: 'buns', title: 'Hot Cross Buns', icon: '🍞', range: ['C4', 'G4'], bpm: 80, fingers: true, notes: parseSong('E4:1 D4:1 C4:2 E4:1 D4:1 C4:2 C4:.5 C4:.5 C4:.5 C4:.5 D4:.5 D4:.5 D4:.5 D4:.5 E4:1 D4:1 C4:2') },
  { id: 'mary', title: 'Mary Had a Little Lamb', icon: '🐑', range: ['C4', 'G4'], bpm: 90, fingers: true, notes: parseSong('E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:2 D4:1 D4:1 D4:2 E4:1 G4:1 G4:2 E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:1 E4:1 D4:1 D4:1 E4:1 D4:1 C4:4') },
  { id: 'ode', title: 'Ode to Joy', icon: '🎶', range: ['C4', 'G4'], bpm: 92, fingers: true, notes: parseSong('E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2') },
  { id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', icon: '⭐', range: ['C4', 'A4'], bpm: 90, fingers: false, notes: parseSong('C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2') },
  { id: 'row', title: 'Row, Row, Row Your Boat', icon: '🚣', range: ['C4', 'C5'], bpm: 90, fingers: false, notes: parseSong('C4:1 C4:1 C4:1 D4:.5 E4:.5 E4:1 D4:.5 E4:.5 F4:.5 G4:.5 G4:2 C5:.5 C5:.5 C5:.5 G4:.5 G4:.5 G4:.5 E4:.5 E4:.5 E4:.5 C4:.5 C4:.5 C4:.5 G4:.5 F4:.5 E4:.5 D4:.5 C4:2') },
];
let songToken = 0;
const pstate = () => (S.piano = S.piano || { lessons: {}, songs: {}, rhythm: {} });
function songScreen(song) {
  songToken++;
  setTop({ back: true, icon: '⬅', onBack: songList });
  const noteSet = [...new Set(song.notes.map(x => x[0]))];
  stage.innerHTML = `<div class="card psong"><h2>${song.icon} ${song.title}</h2>
    <div class="ribbon" id="ribbon">${song.notes.map((n, i) => `<span class="rn" data-i="${i}">${letterOf(n[0])}</span>`).join('')}</div>
    <div class="kbwrap" id="kbw">${keyboard(song.range[0], song.range[1])}</div><div class="mfb" id="mfb"></div>
    <div class="tl-row"><button class="next alt" id="slisten">▶ Listen</button><button class="next" id="slearn">🎹 Learn it</button></div>
    <div class="chips tl-chips" id="stempo">${[['0.7', 'Slow'], ['1', 'Normal']].map(([v, l]) => `<button class="chip ${v === '1' ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
  const kb = $('#kbw'), rib = $('#ribbon'); let speed = 1;
  const lab = (n, fin) => setKeyLabels(kb, k => (noteSet.includes(k) && (n === null || n === k)) ? (letterOf(k) + (fin && song.fingers && FINGER[k] ? ' ' + FINGER[k] : '')) : '');
  lab(null, false);
  const mark = i => { rib.querySelectorAll('.rn').forEach(r => r.classList.toggle('now', +r.dataset.i === i)); rib.querySelectorAll('.rn').forEach(r => r.classList.toggle('past', +r.dataset.i < i)); const el = rib.querySelector(`[data-i="${i}"]`); if (el) rib.scrollLeft = el.offsetLeft - rib.clientWidth / 2; };
  wireKeys(kb, null);
  $('#stempo').querySelectorAll('.chip').forEach(b => b.onclick = () => { speed = +b.dataset.v; $('#stempo').querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  $('#slisten').onclick = async () => {
    const tok = ++songToken, beat = 60000 / (song.bpm * speed); ensureAudio();
    for (let i = 0; i < song.notes.length && tok === songToken; i++) { const [n, b] = song.notes[i]; mark(i); glowKeys(kb, [n]); playNote(n, Math.max(.5, b * beat / 1000 * 1.4)); await sleep(b * beat); }
    if (tok === songToken) { glowKeys(kb, []); mark(-1); }
  };
  $('#slearn').onclick = () => {
    const tok = ++songToken; let i = 0, wrong = 0; const total = song.notes.length;
    const show = () => { const n = song.notes[i][0]; mark(i); glowKeys(kb, [n]); lab(n, true); $('#mfb').textContent = `Play ${letterOf(n)}${song.fingers && FINGER[n] ? ' with finger ' + FINGER[n] : ''}`; };
    show();
    kb.querySelectorAll('[data-n]').forEach(k => k.addEventListener('pointerdown', () => {
      if (tok !== songToken || i >= total) return; const n = k.dataset.n;
      if (n === song.notes[i][0]) { i++; if (i >= total) { learnDone(song, wrong, kb, rib); } else show(); } else { wrong++; sfx.no(); k.classList.add('bad'); setTimeout(() => k.classList.remove('bad'), 350); }
    }));
  };
}
function learnDone(song, wrong, kb, rib) {
  glowKeys(kb, []); const stars = wrong <= 1 ? 3 : wrong <= 5 ? 2 : 1, st = pstate(), prev = st.songs[song.id] || { best: 0 };
  st.songs[song.id] = { best: Math.max(prev.best, stars), plays: (prev.plays || 0) + 1 }; save(); sfx.win();
  $('#mfb').innerHTML = `🎉 You played it! ${'⭐'.repeat(stars)}`; burst($('#mfb')); songToken++; rib.querySelectorAll('.rn').forEach(r => r.classList.add('past'));
}
function songList() {
  songToken++;
  setTop({ back: true, icon: '⬅', onBack: pianoHome });
  const st = pstate();
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Songs</h1><p>Listen, then learn each note!</p></div></div>
    <div class="songs">${SONGS.map(s => `<button class="song" data-id="${s.id}"><span class="si">${s.icon}</span><b>${s.title}</b><small>${st.songs[s.id] ? '⭐'.repeat(st.songs[s.id].best) : 'new'}</small></button>`).join('')}</div></div>`;
  stage.querySelectorAll('.song').forEach(b => b.onclick = () => songScreen(SONGS.find(s => s.id === b.dataset.id)));
}

/* ---------- trò gõ nhịp ---------- */
const RPAT = [[[1, 1, 1, 1], [2, 1, 1], [1, 1, 2], [2, 2]], [[4], [1, .5, .5, 1, 1], [.5, .5, 1, 2], [1, 1, .5, .5, 1]]];
const dOf = b => b >= 4 ? 'w' : b >= 2 ? 'h' : b >= 1 ? 'q' : 'e';
function rhythmList() {
  setTop({ back: true, icon: '⬅', onBack: pianoHome });
  const st = pstate();
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Rhythm</h1><p>Tap the drum with the beat!</p></div></div>
    <div class="songs">${RPAT.flatMap((lv, li) => lv.map((p, pi) => ({ p, id: `${li}-${pi}`, li }))).map(o => `<button class="song" data-id="${o.id}"><span class="rpat">${o.p.map(b => noteIcon(dOf(b))).join('')}</span><small>${st.rhythm[o.id] ? '⭐'.repeat(st.rhythm[o.id]) : 'new'}</small></button>`).join('')}</div></div>`;
  stage.querySelectorAll('.song').forEach(b => b.onclick = () => { const [li, pi] = b.dataset.id.split('-').map(Number); rhythmPlay(RPAT[li][pi], b.dataset.id); });
}
function rhythmPlay(pat, id) {
  songToken++;
  setTop({ back: true, icon: '⬅', onBack: rhythmList });
  const bpm = 72, beat = 60000 / bpm, onsets = []; let c = 0; pat.forEach(b => { onsets.push(c); c += b; });
  stage.innerHTML = `<div class="card rh"><h2>Tap the drum with the beat</h2><div class="rhrow" id="rhrow">${pat.map((b, i) => `<span class="rhn" data-i="${i}">${noteIcon(dOf(b))}</span>`).join('')}</div>
    <div class="rhcount" id="rhcount">Ready?</div><button class="drum" id="drum" aria-label="Drum">🥁</button><button class="next" id="rhgo">▶ Start</button></div>`;
  let t0 = 0, running = false; const taps = [];
  $('#drum').addEventListener('pointerdown', e => { e.preventDefault(); ensureAudio(); playNote('C3', .3, .4); $('#drum').classList.add('hit'); setTimeout(() => $('#drum').classList.remove('hit'), 120); if (running) taps.push(performance.now()); });
  $('#rhgo').onclick = async () => {
    const tok = ++songToken; $('#rhgo').hidden = true; running = false; taps.length = 0; ensureAudio();
    for (let i = 0; i < 4 && tok === songToken; i++) { $('#rhcount').textContent = String(i + 1); metroClick(i === 0); await sleep(beat); }
    if (tok !== songToken) return; $('#rhcount').textContent = 'Go!'; t0 = performance.now(); running = true;
    const total = c; for (let b = 0; b < total && tok === songToken; b++) { metroClick(b % 4 === 0); await sleep(beat); }
    await sleep(beat * .4); if (tok !== songToken) return; running = false; rhythmScore(pat, id, onsets, taps, t0, beat);
  };
  window.__rh = { pat, onsets, beat, taps, get t0() { return t0; } };
}
function rhythmScore(pat, id, onsets, taps, t0, beat) {
  const used = new Set(); let hits = 0; const tol = beat * .38;
  onsets.forEach((o, i) => { const exp = t0 + o * beat; let best = -1, bd = 1e9; taps.forEach((t, k) => { if (used.has(k)) return; const d = Math.abs(t - exp); if (d < bd) { bd = d; best = k; } }); if (best >= 0 && bd <= tol) { used.add(best); hits++; document.querySelector(`.rhn[data-i="${i}"]`)?.classList.add('ok'); } });
  const extra = taps.length - hits, score = Math.max(0, (hits - extra * .5) / onsets.length), stars = score >= .9 ? 3 : score >= .7 ? 2 : score >= .4 ? 1 : 0;
  const st = pstate(); st.rhythm[id] = Math.max(st.rhythm[id] || 0, stars); save(); if (stars) sfx.win(); else sfx.no();
  $('#rhcount').innerHTML = `${hits} of ${onsets.length} on the beat ${'⭐'.repeat(stars) || '🙂'}`;
  $('#rhgo').hidden = false; $('#rhgo').textContent = '↻ Try again'; $('#rhgo').onclick = () => rhythmPlay(pat, id); if (stars) burst($('#drum'));
}

/* ---------- chơi tự do ---------- */
function freePlay() {
  setTop({ back: true, icon: '⬅', onBack: pianoHome });
  const st = { oct: 1, names: true };
  stage.innerHTML = `<div class="card pfree"><h2>Free Play 🎹</h2><div class="tl-row"><div class="chips tl-chips" id="foct">${[[1, '1 octave'], [2, '2 octaves']].map(([v, l]) => `<button class="chip ${v === 1 ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
    <label class="chk2"><input type="checkbox" id="fnames" checked> Show note names</label></div><div class="kbwrap" id="kbw"></div><p class="hint">Tap the keys. You can press more than one at a time!</p></div>`;
  const draw = () => { const kbw = $('#kbw'); kbw.innerHTML = st.oct === 1 ? keyboard('C4', 'C5') : keyboard('C4', 'B5'); const kb = kbw; setKeyLabels(kb, n => st.names && !isBlackKey(n) ? letterOf(n) : ''); wireKeys(kb, null); };
  $('#foct').querySelectorAll('.chip').forEach(b => b.onclick = () => { st.oct = +b.dataset.v; $('#foct').querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); draw(); });
  $('#fnames').onchange = e => { st.names = e.target.checked; draw(); };
  draw();
}

/* ---------- màn hình của môn Piano ---------- */
function pianoHome() {
  songToken++;
  setTop({ back: true, icon: '⬅', onBack: () => goto('') });
  const st = pstate();
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Piano</h1><p>Let's make music!</p></div></div>
    <div class="tl-row phead"><button class="next" id="pfree">🎹 Free Play</button><button class="next alt" id="psongs">🎵 Songs</button><button class="next alt" id="prhythm">🥁 Rhythm</button></div>
    <div class="munits">${PUNITS.map(u => { const r = st.lessons[u.id]; return `<button class="mu ${r?.done ? 'done' : ''}" data-id="${u.id}"><span class="mi">${r?.done ? u.sticker : u.icon}</span><span class="mn">Lesson ${u.id}</span><b>${u.title}</b>${r ? `<small>${r.best}%</small>` : ''}</button>`; }).join('')}</div></div>`;
  stage.querySelectorAll('.mu').forEach(b => b.onclick = () => pianoLesson(PUNITS[b.dataset.id - 1]));
  $('#pfree').onclick = freePlay; $('#psongs').onclick = songList; $('#prhythm').onclick = rhythmList;
}
function pianoReport() {
  const st = pstate(), songs = SONGS.filter(s => st.songs[s.id]).length, rh = Object.values(st.rhythm).filter(v => v > 0).length;
  return `<h3>🎹 Piano</h3><ul class="stats">
    ${PUNITS.map(u => { const r = st.lessons[u.id]; return `<li>Lesson ${u.id}: ${u.title}: ${r ? `đã học ${r.plays} lần, chính xác cao nhất <b>${r.best}%</b> ${r.done ? '✅' : ''}` : 'chưa học'}</li>`; }).join('')}
    <li>🎵 Bài hát đã chơi được: <b>${songs} / ${SONGS.length}</b></li><li>🥁 Mẫu nhịp đã qua: <b>${rh} / ${RPAT.flat().length}</b></li></ul>
    <p class="note">Âm thanh piano được tạo trực tiếp trên máy (không cần mạng). Nếu iPad không có tiếng: kiểm tra công tắc tắt tiếng/ âm lượng và bấm vào bàn phím một lần để mở âm thanh.</p>`;
}
registerSubject({ id: 'piano', name: 'Piano', icon: '🎹', color: '#4fcf9a', ready: true, start: pianoHome, report: pianoReport });
