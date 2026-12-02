'use strict';
/* Công cụ tương tác (Interactive Tools) cho môn Toán: các đồ dùng học Toán ảo để bé tự khám phá bằng cách chạm.
   Balance Scale · Flash Cards · Four Function Calculator · Fraction Models · Geoboard · Linking Cubes ·
   Money · Number Frames · Number Line · Pattern Blocks · Place Value · Rekenrek.
   Mỗi công cụ là một hàm riêng (xxxTool) vẽ vào #stage. Mở từ màn hình Math → "Interactive Tools". */

const TOOLS = [
  { id: 'balance', name: 'Balance Scale', icon: '⚖️', run: () => balanceTool() },
  { id: 'flash', name: 'Flash Cards', icon: '🃏', run: () => flashTool() },
  { id: 'calc', name: 'Four Function Calculator', icon: '🔢', run: () => calcTool() },
  { id: 'fraction', name: 'Fraction Models', icon: '🍕', run: () => fractionTool() },
  { id: 'geo', name: 'Geoboard', icon: '📌', run: () => geoTool() },
  { id: 'cubes', name: 'Linking Cubes', icon: '🧊', run: () => cubesTool() },
  { id: 'money', name: 'Money', icon: '💵', run: () => moneyTool() },
  { id: 'frames', name: 'Number Frames', icon: '🔟', run: () => framesTool() },
  { id: 'line', name: 'Number Line', icon: '📏', run: () => lineTool() },
  { id: 'pattern', name: 'Pattern Blocks', icon: '🔷', run: () => patternTool() },
  { id: 'place', name: 'Place Value', icon: '🧱', run: () => placeTool() },
  { id: 'rek', name: 'Rekenrek', icon: '🧮', run: () => rekenrekTool() },
];

function mathTools() {
  setTop({ back: true, icon: '⬅', onBack: mathHome });
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Interactive Tools</h1><p>Tap to explore math!</p></div></div>
    <div class="tools">${TOOLS.map(t => `<button class="tool-tile" data-id="${t.id}"><span class="ti">${t.icon}</span><b>${t.name}</b></button>`).join('')}</div></div>`;
  stage.querySelectorAll('.tool-tile').forEach(b => b.onclick = () => TOOLS.find(t => t.id === b.dataset.id).run());
}
function toolScreen(title, html, cls = '') {
  setTop({ back: true, icon: '⬅', onBack: mathTools });
  stage.innerHTML = `<div class="card tool ${cls}"><h2>${title}</h2>${html}</div>`;
}
const tsum = a => a.reduce((x, y) => x + y, 0);
const chipRow = (id, items, cur) => `<div class="chips tl-chips" id="${id}">${items.map(([v, l]) => `<button class="chip ${String(v) === String(cur) ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>`;
function wireChips(id, fn) { const row = $('#' + id); row.querySelectorAll('.chip').forEach(b => b.onclick = () => { row.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); fn(b.dataset.v); }); }

/* ---------- 1. Balance Scale ---------- */
function balanceTool() {
  const st = { L: [], R: [], active: 'L' };
  toolScreen('Balance Scale', `<div class="bal"><div class="bstand"></div><div class="bbeam" id="bbeam">
      <div class="bpan" id="pL"><div class="bw" id="wL"></div><b id="tL">0</b></div><div class="bpan" id="pR"><div class="bw" id="wR"></div><b id="tR">0</b></div></div><div class="bsym" id="bsym">=</div></div>
    <p class="hint">Tap a pan to choose it, then tap a weight to put it on. Tap a weight on a pan to take it off.</p>
    <div class="tl-row" id="btray">${[1, 2, 3, 5, 10].map(v => `<button class="wt w${v}" data-v="${v}">${v}</button>`).join('')}</div>
    <div class="tl-row"><button class="next alt" id="bclr">Clear</button></div>`);
  function draw() {
    const l = tsum(st.L), r = tsum(st.R), a = Math.max(-18, Math.min(18, (r - l) * 3));
    $('#bbeam').style.setProperty('--a', a + 'deg');
    for (const s of ['L', 'R']) {
      $('#w' + s).innerHTML = st[s].map((v, i) => `<button class="wt w${v} sm" data-s="${s}" data-i="${i}">${v}</button>`).join('');
      $('#p' + s).classList.toggle('on', st.active === s); $('#t' + s).textContent = tsum(st[s]);
    }
    $('#bsym').textContent = l === r ? '=' : l > r ? '>' : '<'; $('#bsym').classList.toggle('same', l === r && l > 0);
    stage.querySelectorAll('.wt.sm').forEach(b => b.onclick = e => { e.stopPropagation(); st[b.dataset.s].splice(+b.dataset.i, 1); draw(); });
  }
  $('#pL').onclick = () => { st.active = 'L'; draw(); }; $('#pR').onclick = () => { st.active = 'R'; draw(); };
  $('#btray').querySelectorAll('.wt').forEach(b => b.onclick = () => { if (st[st.active].length < 12) { st[st.active].push(+b.dataset.v); draw(); } });
  $('#bclr').onclick = () => { st.L = []; st.R = []; draw(); };
  draw();
}

/* ---------- 2. Flash Cards ---------- */
function flashTool() {
  const st = { op: '+', max: 10, got: 0, again: 0, card: null, flip: false };
  toolScreen('Flash Cards', `${chipRow('fops', [['+', 'add +'], ['−', 'subtract −'], ['±', 'mixed']], '+')}${chipRow('fmax', [[10, 'to 10'], [20, 'to 20']], 10)}
    <button class="fcard" id="fc"><span id="fq"></span><small id="fa">Tap to flip</small></button>
    <div class="tl-row"><button class="next alt" id="fagain">✗ Try again</button><button class="next" id="fgot">✓ Got it</button></div><p class="hint" id="fsc"></p>`);
  function gen() {
    const op = st.op === '±' ? ['+', '−'][ri(0, 1)] : st.op; let a, b;
    if (op === '+') { a = ri(0, st.max); b = ri(0, st.max - a); } else { a = ri(1, st.max); b = ri(0, a); }
    st.card = { a, b, op, ans: op === '+' ? a + b : a - b }; st.flip = false; show();
  }
  function show() {
    const c = st.card; $('#fq').textContent = `${c.a} ${c.op} ${c.b}`; $('#fa').textContent = st.flip ? `= ${c.ans}` : 'Tap to flip';
    $('#fc').classList.toggle('flip', st.flip); $('#fsc').textContent = `Got it: ${st.got} · Try again: ${st.again}`;
  }
  $('#fc').onclick = () => { st.flip = !st.flip; show(); if (!st.flip) return; speak(`${st.card.a} ${st.card.op === '+' ? 'plus' : 'minus'} ${st.card.b} equals ${st.card.ans}`, .9); };
  $('#fgot').onclick = () => { st.got++; sfx.ok(); gen(); }; $('#fagain').onclick = () => { st.again++; gen(); };
  wireChips('fops', v => { st.op = v; gen(); }); wireChips('fmax', v => { st.max = +v; gen(); });
  gen();
}

/* ---------- 3. Four Function Calculator ---------- */
function calcTool() {
  let cur = '0', acc = null, op = null, fresh = true;
  const KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'];
  toolScreen('Four Function Calculator', `<div class="cdisp" id="cdisp">0</div><div class="ckeys"><button class="ck clr" data-k="C">C</button>${KEYS.map(k => `<button class="ck ${/[÷×−+]/.test(k) ? 'op' : k === '=' ? 'eqk' : ''}" data-k="${k}">${k}</button>`).join('')}</div>`, 'calc');
  const fmtN = n => { if (!Number.isFinite(n)) return 'Error'; let s = String(+n.toFixed(8)); return s.length > 12 ? n.toExponential(5) : s; };
  const run = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : b === 0 ? NaN : a / b;
  const press = k => {
    if (cur === 'Error' && k !== 'C') return;
    if (k === 'C') { cur = '0'; acc = null; op = null; fresh = true; }
    else if (/\d/.test(k)) { cur = fresh || cur === '0' ? k : (cur.length < 12 ? cur + k : cur); fresh = false; }
    else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
    else if (k === '=') { if (op !== null && acc !== null) { cur = fmtN(run(acc, op, +cur)); acc = null; op = null; fresh = true; } }
    else { if (op !== null && !fresh) cur = fmtN(run(acc, op, +cur)); acc = cur === 'Error' ? null : +cur; op = k; fresh = true; }
    $('#cdisp').textContent = cur;
  };
  stage.querySelectorAll('.ck').forEach(b => b.onclick = () => press(b.dataset.k));
}

/* ---------- 4. Fraction Models ---------- */
function fractionTool() {
  const st = { d: 4, shape: 'circle', on: new Set() };
  const NAME = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 8: 'eighth', 10: 'tenth', 12: 'twelfth' };
  toolScreen('Fraction Models', `${chipRow('fshape', [['circle', 'Circle'], ['bar', 'Bar']], 'circle')}${chipRow('fden', [2, 3, 4, 5, 6, 8, 10, 12].map(d => [d, `1/${d}`]), 4)}
    <div id="fsvg" class="fmodel"></div><div class="fread" id="fread"></div><div class="tl-row"><button class="next alt" id="fclr">Clear</button><button class="next alt" id="fall">Shade all</button></div>`);
  function draw() {
    const d = st.d; let h = '';
    if (st.shape === 'circle') {
      const P = (a, r) => `${(60 + r * Math.cos(a)).toFixed(2)},${(60 + r * Math.sin(a)).toFixed(2)}`;
      for (let i = 0; i < d; i++) { const a0 = -Math.PI / 2 + i * 2 * Math.PI / d, a1 = a0 + 2 * Math.PI / d; h += `<path data-i="${i}" class="fseg ${st.on.has(i) ? 'on' : ''}" d="M60,60 L${P(a0, 54)} A54,54 0 0 1 ${P(a1, 54)} Z"/>`; }
      $('#fsvg').innerHTML = `<svg viewBox="0 0 120 120" width="300" height="300">${h}</svg>`;
    } else {
      const w = 360 / d; for (let i = 0; i < d; i++) h += `<rect data-i="${i}" class="fseg ${st.on.has(i) ? 'on' : ''}" x="${(i * w).toFixed(2)}" y="0" width="${w.toFixed(2)}" height="90"/>`;
      $('#fsvg').innerHTML = `<svg viewBox="-2 -2 364 94" width="520" height="130">${h}</svg>`;
    }
    $('#fsvg').querySelectorAll('.fseg').forEach(s => s.onclick = () => { const i = +s.dataset.i; st.on.has(i) ? st.on.delete(i) : st.on.add(i); draw(); });
    const n = st.on.size; $('#fread').innerHTML = `<span class="frac"><b>${n}</b><i></i><b>${d}</b></span> <span>${n} ${NAME[d]}${n === 1 ? '' : 's'}${n === d ? ' = 1 whole' : ''}</span>`;
  }
  wireChips('fshape', v => { st.shape = v; draw(); }); wireChips('fden', v => { st.d = +v; st.on = new Set(); draw(); });
  $('#fclr').onclick = () => { st.on = new Set(); draw(); }; $('#fall').onclick = () => { st.on = new Set([...Array(st.d).keys()]); draw(); };
  draw();
}

/* ---------- 5. Geoboard ---------- */
function geoTool() {
  const N = 7, G = 58, M = 40, COL = ['#ef5b5b', '#3b82d6', '#3fbf7f', '#f0a02c'];
  const st = { bands: [], cur: null, color: 0 };
  toolScreen('Geoboard', `<svg class="geo" id="geo" viewBox="0 0 ${M * 2 + G * (N - 1)} ${M * 2 + G * (N - 1)}" width="440" height="440"></svg>
    <div class="tl-row" id="gcol">${COL.map((c, i) => `<button class="gcol ${i === 0 ? 'on' : ''}" data-i="${i}" style="background:${c}"></button>`).join('')}</div>
    <div class="tl-row"><button class="next alt" id="gnew">New band</button><button class="next alt" id="gundo">Undo</button><button class="next alt" id="gclr">Clear</button></div><p class="hint" id="ginfo">Tap pegs to stretch a band. Tap the first peg again to close the shape.</p>`);
  const X = i => M + i * G;
  function draw() {
    let h = '';
    for (const b of st.bands) {
      const pts = b.pts.map(p => `${X(p[0])},${X(p[1])}`).join(' ');
      h += b.closed ? `<polygon points="${pts}" fill="${b.color}" fill-opacity=".3" stroke="${b.color}" stroke-width="7" stroke-linejoin="round"/>` : `<polyline points="${pts}" fill="none" stroke="${b.color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h += `<circle cx="${X(x)}" cy="${X(y)}" r="7" fill="#3b2a1a"/><circle class="gpeg" data-x="${x}" data-y="${y}" cx="${X(x)}" cy="${X(y)}" r="22" fill="transparent"/>`;
    $('#geo').innerHTML = h;
    $('#geo').querySelectorAll('.gpeg').forEach(c => c.onclick = () => tap(+c.dataset.x, +c.dataset.y));
    const done = st.bands.filter(b => b.closed); $('#ginfo').textContent = done.length ? `Shapes: ${done.map(b => b.pts.length + ' sides').join(', ')}` : 'Tap pegs to stretch a band. Tap the first peg again to close the shape.';
  }
  function tap(x, y) {
    let b = st.cur; if (!b || b.closed) { b = { pts: [[x, y]], closed: false, color: COL[st.color] }; st.bands.push(b); st.cur = b; }
    else if (b.pts.length >= 3 && b.pts[0][0] === x && b.pts[0][1] === y) b.closed = true;
    else { const l = b.pts[b.pts.length - 1]; if (l[0] !== x || l[1] !== y) b.pts.push([x, y]); }
    draw();
  }
  $('#gcol').querySelectorAll('.gcol').forEach(b => b.onclick = () => { st.color = +b.dataset.i; $('#gcol').querySelectorAll('.gcol').forEach(x => x.classList.remove('on')); b.classList.add('on'); st.cur = null; });
  $('#gnew').onclick = () => { st.cur = null; }; $('#gclr').onclick = () => { st.bands = []; st.cur = null; draw(); };
  $('#gundo').onclick = () => { const b = st.cur || st.bands[st.bands.length - 1]; if (!b) return; if (b.closed) b.closed = false; else b.pts.pop(); if (!b.pts.length) { st.bands.splice(st.bands.indexOf(b), 1); st.cur = null; } else st.cur = b; draw(); };
  draw();
}

/* ---------- 6. Linking Cubes ---------- */
function cubesTool() {
  const COL = ['#ef5b5b', '#3b82d6', '#3fbf7f', '#f0a02c', '#a56bff', '#ff7bb0'];
  const st = { towers: [[]], sel: 0, color: 0 };
  toolScreen('Linking Cubes', `<div class="tl-row" id="ccol">${COL.map((c, i) => `<button class="gcol ${i === 0 ? 'on' : ''}" data-i="${i}" style="background:${c}"></button>`).join('')}</div>
    <div class="towers" id="towers"></div><div class="fread" id="cread"></div>
    <div class="tl-row"><button class="next alt" id="cadd">+ cube</button><button class="next alt" id="csub">− cube</button><button class="next alt" id="cnew">New tower</button><button class="next alt" id="cten">+ 10 stick</button><button class="next alt" id="cclr">Clear</button></div>`);
  const total = () => tsum(st.towers.map(t => t.length));
  function draw() {
    $('#towers').innerHTML = st.towers.map((t, i) => `<div class="tower ${i === st.sel ? 'sel' : ''}" data-i="${i}">${[...t].reverse().map((c, k) => `<button class="cube3" data-i="${i}" data-k="${t.length - 1 - k}" style="background:${COL[c]}"></button>`).join('')}</div>`).join('');
    $('#towers').querySelectorAll('.tower').forEach(el => el.onclick = () => { st.sel = +el.dataset.i; draw(); });
    $('#towers').querySelectorAll('.cube3').forEach(c => c.onclick = e => { e.stopPropagation(); st.towers[+c.dataset.i].splice(+c.dataset.k, 1); draw(); });
    const n = total(); $('#cread').textContent = `${n} cube${n === 1 ? '' : 's'} = ${Math.floor(n / 10)} ten${Math.floor(n / 10) === 1 ? '' : 's'} and ${n % 10} one${n % 10 === 1 ? '' : 's'}`;
  }
  const add = (tw, k = 1) => { for (let j = 0; j < k && total() < 120; j++) tw.push(st.color); };
  $('#ccol').querySelectorAll('.gcol').forEach(b => b.onclick = () => { st.color = +b.dataset.i; $('#ccol').querySelectorAll('.gcol').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  $('#cadd').onclick = () => { if (st.towers[st.sel].length < 12) add(st.towers[st.sel]); draw(); };
  $('#csub').onclick = () => { st.towers[st.sel].pop(); draw(); };
  $('#cnew').onclick = () => { if (st.towers.length < 12) { st.towers.push([]); st.sel = st.towers.length - 1; draw(); } };
  $('#cten').onclick = () => { if (st.towers.length < 12 && total() + 10 <= 120) { const t = []; add(t, 10); st.towers.push(t); st.sel = st.towers.length - 1; } draw(); };
  $('#cclr').onclick = () => { st.towers = [[]]; st.sel = 0; draw(); };
  draw();
}

/* ---------- 7. Money ---------- */
function moneyTool() {
  const ITEMS = [[1, 'penny', 'c1'], [5, 'nickel', 'c5'], [10, 'dime', 'c10'], [25, 'quarter', 'c25'], [100, '$1', 'b1'], [500, '$5', 'b5'], [1000, '$10', 'b10']];
  const st = { table: [], hide: false };
  const piece = (v, i) => { const it = ITEMS.find(x => x[0] === v); return it[2][0] === 'c' ? `<button class="coin ${it[2]}" data-i="${i}"><b>${v}¢</b><small>${it[1]}</small></button>` : `<button class="bill ${it[2]}" data-i="${i}"><b>${it[1]}</b></button>`; };
  toolScreen('Money', `<div class="tl-row mtray" id="mtray">${ITEMS.map(it => piece(it[0], 'tray')).join('')}</div>
    <p class="hint">Tap money to put it on the table. Tap money on the table to take it away.</p>
    <div class="mtable" id="mtable"></div><div class="fread" id="mread"></div>
    <label class="chk2"><input type="checkbox" id="mhide"> Hide the total</label><div class="tl-row"><button class="next alt" id="mclr">Clear</button></div>`);
  function draw() {
    const sorted = [...st.table].sort((a, b) => b - a);
    $('#mtable').innerHTML = sorted.map((v, i) => piece(v, i)).join('') || '<span class="hint">The table is empty.</span>';
    $('#mtable').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const v = sorted[+b.dataset.i]; st.table.splice(st.table.indexOf(v), 1); draw(); });
    const c = tsum(st.table); $('#mread').textContent = st.hide ? 'Total: ?' : `Total: ${c}¢ = $${(c / 100).toFixed(2)}`;
  }
  $('#mtray').querySelectorAll('.coin,.bill').forEach((b, i) => b.onclick = () => { if (st.table.length < 30) { st.table.push(ITEMS[i][0]); draw(); } });
  $('#mhide').onchange = e => { st.hide = e.target.checked; draw(); }; $('#mclr').onclick = () => { st.table = []; draw(); };
  draw();
}

/* ---------- 8. Number Frames ---------- */
function framesTool() {
  const st = { n: 1, on: new Array(20).fill(false) };
  toolScreen('Number Frames', `${chipRow('nfn', [[1, 'Ten frame'], [2, 'Double ten frame']], 1)}<div class="nfs" id="nfs"></div><div class="fread" id="nfread"></div>
    <div class="tl-row"><button class="next alt" id="nfclr">Clear</button><button class="next alt" id="nffill">Fill</button></div>`);
  function draw() {
    const cells = st.n * 10; let h = '';
    for (let f = 0; f < st.n; f++) { h += '<div class="nf">'; for (let c = 0; c < 10; c++) { const i = f * 10 + c; h += `<button class="nfc ${st.on[i] ? 'on f' + f : ''}" data-i="${i}"></button>`; } h += '</div>'; }
    $('#nfs').innerHTML = h; $('#nfs').querySelectorAll('.nfc').forEach(b => b.onclick = () => { st.on[+b.dataset.i] = !st.on[+b.dataset.i]; draw(); });
    const n = st.on.slice(0, cells).filter(Boolean).length;
    $('#nfread').textContent = n > 10 ? `${n} = 10 + ${n - 10}` : `${n} counters · ${10 - n} more to make 10`;
  }
  wireChips('nfn', v => { st.n = +v; draw(); });
  $('#nfclr').onclick = () => { st.on.fill(false); draw(); }; $('#nffill').onclick = () => { for (let i = 0; i < st.n * 10; i++) st.on[i] = true; draw(); };
  draw();
}

/* ---------- 9. Number Line ---------- */
function lineTool() {
  const st = { max: 20, pos: 0, hops: [] };
  toolScreen('Number Line', `${chipRow('lmax', [[10, '0–10'], [20, '0–20'], [50, '0–50'], [100, '0–100']], 20)}<svg class="nline" id="nl" viewBox="0 0 640 190" width="640" height="190"></svg>
    <div class="fread" id="lread"></div>
    <div class="tl-row" id="lhop">${[-10, -5, -2, -1, 1, 2, 5, 10].map(s => `<button class="hopb" data-s="${s}">${s > 0 ? '+' + s : s}</button>`).join('')}</div>
    <div class="tl-row"><button class="next alt" id="lclr">Clear hops</button></div><p class="hint">Tap the line to set the start. Tap a hop button to jump.</p>`);
  const x = v => 30 + v * (580 / st.max);
  function draw() {
    const m = st.max, step = m <= 20 ? 1 : m <= 50 ? 5 : 5, lab = m <= 20 ? 1 : m <= 50 ? 5 : 10; let h = `<line x1="${x(0)}" y1="130" x2="${x(m)}" y2="130" stroke="#3b2a1a" stroke-width="4" stroke-linecap="round"/>`;
    for (let v = 0; v <= m; v += step) h += `<line x1="${x(v)}" y1="122" x2="${x(v)}" y2="138" stroke="#3b2a1a" stroke-width="2.5"/>` + (v % lab === 0 ? `<text x="${x(v)}" y="162" text-anchor="middle" font-size="${m > 50 ? 15 : 18}" font-weight="700">${v}</text>` : '');
    st.hops.forEach(([a, b]) => { const mx = (x(a) + x(b)) / 2, hh = 30 + Math.min(60, Math.abs(x(b) - x(a)) / 4); h += `<path d="M${x(a)},128 Q${mx},${128 - hh * 1.6} ${x(b)},128" fill="none" stroke="${b > a ? '#3fbf7f' : '#ef5b5b'}" stroke-width="4" marker-end="url(#ar)"/>`; });
    h += `<text x="${x(st.pos)}" y="124" text-anchor="middle" font-size="30">🐸</text><rect id="ltap" x="0" y="90" width="640" height="70" fill="transparent"/>`;
    $('#nl').innerHTML = h;
    $('#ltap').onclick = e => { const r = $('#nl').getBoundingClientRect(), px = (e.clientX - r.left) * 640 / r.width; st.pos = Math.max(0, Math.min(st.max, Math.round((px - 30) / (580 / st.max)))); st.hops = []; draw(); };
    const start = st.hops.length ? st.hops[0][0] : st.pos, ops = st.hops.map(([a, b]) => (b - a >= 0 ? `+ ${b - a}` : `− ${a - b}`)).join(' ');
    $('#lread').textContent = st.hops.length ? `${start} ${ops} = ${st.pos}` : `You are at ${st.pos}`;
  }
  wireChips('lmax', v => { st.max = +v; st.pos = 0; st.hops = []; draw(); });
  $('#lhop').querySelectorAll('.hopb').forEach(b => b.onclick = () => { const s = +b.dataset.s, to = Math.max(0, Math.min(st.max, st.pos + s)); if (to === st.pos) return; if (!st.hops.length) st.hops.push([st.pos, to]); else st.hops.push([st.pos, to]); st.pos = to; draw(); });
  $('#lclr').onclick = () => { if (st.hops.length) st.pos = st.hops[0][0]; st.hops = []; draw(); };
  draw();
}

/* ---------- 10. Pattern Blocks ---------- */
function patternTool() {
  const S = 44, H3 = S * 0.866;
  const SHAPES = {
    hexagon: { c: '#f6d14a', pts: Array.from({ length: 6 }, (_, i) => [S * Math.cos(i * Math.PI / 3), S * Math.sin(i * Math.PI / 3)]) },
    trapezoid: { c: '#e8554e', pts: [[-S, H3 / 2], [S, H3 / 2], [S / 2, -H3 / 2], [-S / 2, -H3 / 2]] },
    rhombus: { c: '#4aa8f0', pts: [[0, -H3], [S / 2, 0], [0, H3], [-S / 2, 0]] },
    triangle: { c: '#58b947', pts: [[-S / 2, H3 / 3], [S / 2, H3 / 3], [0, -2 * H3 / 3]] },
    square: { c: '#f08a2c', pts: [[-S / 2, -S / 2], [S / 2, -S / 2], [S / 2, S / 2], [-S / 2, S / 2]] },
    'thin rhombus': { c: '#e8d3a2', pts: [[0, -S * .966], [S * .259, 0], [0, S * .966], [-S * .259, 0]] },
  };
  const st = { blocks: [], sel: null, next: 1 };
  toolScreen('Pattern Blocks', `<svg class="pbsvg" id="pb" viewBox="0 0 640 380" width="640" height="380"></svg>
    <div class="tl-row" id="pbtray">${Object.entries(SHAPES).map(([n, s]) => `<button class="pbbtn" data-n="${n}" title="${n}"><svg viewBox="-50 -50 100 100" width="44" height="44"><polygon points="${s.pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${s.c}" stroke="#3b2a1a" stroke-width="3"/></svg></button>`).join('')}</div>
    <div class="tl-row"><button class="next alt" id="pbrot">↻ Turn</button><button class="next alt" id="pbdel">Delete</button><button class="next alt" id="pbclr">Clear</button></div><p class="hint">Tap a shape to add it. Drag to move. Select a block, then turn or delete it.</p>`);
  function draw() {
    $('#pb').innerHTML = `<rect width="640" height="380" fill="#fffaf0"/>` + st.blocks.map(b => `<g data-id="${b.id}" transform="translate(${b.x.toFixed(1)},${b.y.toFixed(1)}) rotate(${b.r})"><polygon points="${SHAPES[b.t].pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${SHAPES[b.t].c}" stroke="${b.id === st.sel ? '#3b2a1a' : '#8a7a62'}" stroke-width="${b.id === st.sel ? 5 : 2.5}" stroke-linejoin="round"/></g>`).join('');
  }
  let drag = null;
  const svg = $('#pb');
  const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 380 / r.height]; };
  svg.onpointerdown = e => { const g = e.target.closest('[data-id]'); if (!g) { st.sel = null; draw(); return; } const b = st.blocks.find(k => k.id === +g.dataset.id), p = pt(e); st.sel = b.id; st.blocks.splice(st.blocks.indexOf(b), 1); st.blocks.push(b); drag = { b, dx: b.x - p[0], dy: b.y - p[1] }; try { svg.setPointerCapture(e.pointerId); } catch { } draw(); };
  svg.onpointermove = e => { if (!drag) return; const p = pt(e); drag.b.x = Math.max(10, Math.min(630, p[0] + drag.dx)); drag.b.y = Math.max(10, Math.min(370, p[1] + drag.dy)); draw(); };
  svg.onpointerup = () => { drag = null; };
  $('#pbtray').querySelectorAll('.pbbtn').forEach(btn => btn.onclick = () => { if (st.blocks.length >= 60) return; const b = { id: st.next++, t: btn.dataset.n, x: 320 + ri(-30, 30), y: 190 + ri(-30, 30), r: 0 }; st.blocks.push(b); st.sel = b.id; draw(); });
  $('#pbrot').onclick = () => { const b = st.blocks.find(k => k.id === st.sel); if (b) { b.r = (b.r + 30) % 360; draw(); } };
  $('#pbdel').onclick = () => { st.blocks = st.blocks.filter(k => k.id !== st.sel); st.sel = null; draw(); }; $('#pbclr').onclick = () => { st.blocks = []; st.sel = null; draw(); };
  draw(); window.__pb = st;
}

/* ---------- 11. Place Value ---------- */
function placeTool() {
  const st = { h: 0, t: 0, o: 0 }, KEYS = ['h', 't', 'o'], NAMES = { h: 'Hundreds', t: 'Tens', o: 'Ones' }, LIM = { h: 9, t: 20, o: 30 };
  toolScreen('Place Value', `<div class="pvmat" id="pvmat"></div><div class="fread" id="pvread"></div><div class="tl-row" id="pvtrade"></div>
    <div class="tl-row"><label>Show a number: <input type="number" id="pvnum" min="0" max="999" value="0"></label><button class="next alt" id="pvset">Show</button><button class="next alt" id="pvclr">Clear</button></div>`);
  function draw() {
    $('#pvmat').innerHTML = KEYS.map(k => `<div class="pvcol"><h4>${NAMES[k]}</h4><div class="pvblocks ${k}">${'<i></i>'.repeat(st[k])}</div><div class="tl-row"><button class="hopb" data-k="${k}" data-d="-1">−</button><b class="pvn">${st[k]}</b><button class="hopb" data-k="${k}" data-d="1">+</button></div></div>`).join('');
    $('#pvmat').querySelectorAll('.hopb').forEach(b => b.onclick = () => { const k = b.dataset.k, v = st[k] + +b.dataset.d; if (v >= 0 && v <= LIM[k]) { st[k] = v; draw(); } });
    const n = st.h * 100 + st.t * 10 + st.o; $('#pvread').innerHTML = `<b class="pvbig">${n}</b> <span>${st.h * 100} + ${st.t * 10} + ${st.o}</span>`;
    const tr = []; if (st.o >= 10) tr.push(['o', 'Trade 10 ones for 1 ten']); if (st.t >= 10) tr.push(['t', 'Trade 10 tens for 1 hundred']); if (st.t >= 1) tr.push(['bt', 'Break 1 ten into 10 ones']); if (st.h >= 1) tr.push(['bh', 'Break 1 hundred into 10 tens']);
    $('#pvtrade').innerHTML = tr.map(([k, l]) => `<button class="next alt" data-t="${k}">${l}</button>`).join('');
    $('#pvtrade').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t; if (k === 'o') { st.o -= 10; st.t++; } else if (k === 't') { st.t -= 10; st.h++; } else if (k === 'bt') { st.t--; st.o += 10; } else { st.h--; st.t += 10; } draw(); });
  }
  $('#pvset').onclick = () => { const n = Math.max(0, Math.min(999, +$('#pvnum').value | 0)); st.h = Math.floor(n / 100); st.t = Math.floor(n / 10) % 10; st.o = n % 10; draw(); };
  $('#pvclr').onclick = () => { st.h = st.t = st.o = 0; draw(); };
  draw();
}

/* ---------- 12. Rekenrek ---------- */
function rekenrekTool() {
  const st = { rows: [0, 0] };
  toolScreen('Rekenrek', `<svg class="rek" id="rek" viewBox="0 0 640 220" width="640" height="220"></svg><div class="fread" id="rekread"></div><div class="tl-row"><button class="next alt" id="rkclr">Reset</button></div><p class="hint">Tap a bead to slide beads to the left. The first 5 are red and the next 5 are white.</p>`);
  function draw() {
    let h = `<rect x="14" y="10" width="612" height="200" rx="16" fill="#fff0d6" stroke="#e06d20" stroke-width="5"/>`;
    st.rows.forEach((k, r) => {
      const y = 60 + r * 90; h += `<line x1="30" y1="${y}" x2="610" y2="${y}" stroke="#8a7a62" stroke-width="5"/>`;
      for (let i = 0; i < 10; i++) { const left = i < k, cx = left ? 52 + i * 36 : 588 - (9 - i) * 36; h += `<circle class="bead" data-r="${r}" data-i="${i}" cx="${cx}" cy="${y}" r="17" fill="${i < 5 ? '#ef5b5b' : '#fff'}" stroke="#3b2a1a" stroke-width="3" style="cursor:pointer;transition:cx .25s"/>`; }
    });
    $('#rek').innerHTML = h;
    $('#rek').querySelectorAll('.bead').forEach(b => b.onclick = () => { const r = +b.dataset.r, i = +b.dataset.i; st.rows[r] = st.rows[r] === i + 1 ? i : i + 1; draw(); });
    const [a, b] = st.rows; $('#rekread').textContent = `Top row: ${a} · Bottom row: ${b} · Total: ${a + b}`;
  }
  $('#rkclr').onclick = () => { st.rows = [0, 0]; draw(); };
  draw();
}
