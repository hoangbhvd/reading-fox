'use strict';
/* SKILL TRAINER lớp 2: luyện từng kỹ năng riêng lẻ, chia theo nhóm như danh sách kỹ năng của sách.
   Mỗi kỹ năng = 10 câu (dùng lại engine mathAsk của math.js). Đạt ≥ 80% (câu đúng ngay lần đầu) thì kỹ năng được đánh dấu "mastered".
   Tiến độ lưu ở S.math.skills[id] = { plays, best, done }. Câu hỏi do ứng dụng tự soạn (không sao chép từ sách). */

Object.assign(MT, { t: '{t}' });
const Q10 = fn => Array.from({ length: 10 }, (_, i) => fn(i));
const PAD = (ans, t, vis, hint, expr) => ({ type: 'pad', pk: 't', vars: { t }, vis, ans, hint, expr });
const CHO = (ans, t, opts, vis, hint, expr) => ({ type: 'choice', pk: 't', vars: { t }, vis, ans, opts: shuffle(opts), hint, expr });
function PICK(t, good, bads, hint, meta) {                                  // chọn hình: 1 đúng + các hình sai
  const all = shuffle([good, ...bads]);
  return { type: 'pickvis', pk: 't', vars: { t }, optsHTML: all, ans: all.indexOf(good), hint, meta };
}
const NAMES = ['Mia', 'Sam', 'Ana', 'Ben', 'Lily', 'Tom', 'Zoe', 'Max'], THINGS = ['apples', 'stickers', 'marbles', 'pencils', 'cards', 'balloons', 'shells', 'blocks'];
const nm = () => NAMES[ri(0, NAMES.length - 1)], th = () => THINGS[ri(0, THINGS.length - 1)];
const uniqNums = (n, lo, hi, step = 1) => { const s = new Set(); while (s.size < n) s.add(ri(lo / step, hi / step) * step); return [...s]; };

/* ---------- hình dùng riêng cho Skill Trainer ---------- */
function markLine(lo, hi, step, pts) {                                       // tia số có đánh dấu điểm
  const W = 620, x = v => 30 + (v - lo) * (W - 60) / (hi - lo); let h = `<line x1="${x(lo)}" y1="100" x2="${x(hi)}" y2="100" stroke="#3b2a1a" stroke-width="4" stroke-linecap="round"/>`;
  for (let v = lo; v <= hi; v += step) h += `<line x1="${x(v)}" y1="92" x2="${x(v)}" y2="108" stroke="#3b2a1a" stroke-width="2.5"/><text x="${x(v)}" y="130" text-anchor="middle" font-size="16" font-weight="700">${v}</text>`;
  pts.forEach(p => { h += `<circle cx="${x(p.v)}" cy="100" r="9" fill="#ef5b5b" stroke="#3b2a1a" stroke-width="2.5"/><text x="${x(p.v)}" y="70" text-anchor="middle" font-size="22" font-weight="700" fill="#e06d20">${p.l}</text>`; });
  return `<svg class="nline" viewBox="0 0 ${W} 150" width="${W}" height="150">${h}</svg>`;
}
function hopLine(lo, hi, step, hops) {                                       // tia số có các bước nhảy [a,b,nhãn]
  const W = 620, x = v => 30 + (v - lo) * (W - 60) / (hi - lo); let h = `<line x1="${x(lo)}" y1="120" x2="${x(hi)}" y2="120" stroke="#3b2a1a" stroke-width="4" stroke-linecap="round"/>`;
  for (let v = lo; v <= hi; v += step) h += `<line x1="${x(v)}" y1="112" x2="${x(v)}" y2="128" stroke="#3b2a1a" stroke-width="2.5"/><text x="${x(v)}" y="150" text-anchor="middle" font-size="15" font-weight="700">${v}</text>`;
  hops.forEach(([a, b, l]) => { const mx = (x(a) + x(b)) / 2, up = 70; h += `<path d="M${x(a)},116 Q${mx},${116 - up} ${x(b)},116" fill="none" stroke="${b > a ? '#3fbf7f' : '#ef5b5b'}" stroke-width="4"/><text x="${mx}" y="${116 - up / 2 - 8}" text-anchor="middle" font-size="20" font-weight="700" fill="#3b2a1a">${l}</text>`; });
  return `<svg class="nline" viewBox="0 0 ${W} 170" width="${W}" height="170">${h}</svg>`;
}
const tally = n => { let h = ''; for (let g = 0; g < Math.floor(n / 5); g++) h += '<span class="tg"><i></i><i></i><i></i><i></i><u></u></span>'; if (n % 5) h += `<span class="tg">${'<i></i>'.repeat(n % 5)}</span>`; return `<span class="tally">${h || '—'}</span>`; };
function barG(d, step = 1) {                                                 // bar graph có thang đo (mỗi vạch = step)
  const H = 26, top = Math.ceil(Math.max(...d.counts) / step) + 1; let y = '';
  for (let v = top; v >= 0; v--) y += `<div class="yl" style="height:${H}px">${v * step}</div>`;
  return `<div class="bgraph"><div class="yaxis">${y}</div><div class="plot" style="height:${top * H}px;background-size:100% ${H}px">${d.counts.map(c => `<div class="bcol"><div class="bar" style="height:${c / step * H}px"></div></div>`).join('')}</div></div>
    <div class="bgl">${d.cats.map(c => `<span>${c[0]}<small>${c[1]}</small></span>`).join('')}</div>`;
}
const pictoS = (d, k) => `<div class="pgraph">${d.cats.map((c, i) => `<div class="prow2"><span class="pn">${c[0]} ${c[1]}</span><span class="pe">${c[0].repeat(d.counts[i] / k)}</span></div>`).join('')}</div><p class="pkey">Each ${d.cats[0][0]} = ${k}</p>`;
const dtable = (d, k = 1) => `<div class="dtab">${d.cats.map((c, i) => `<span>${c[0]} ${c[1]}: <b>${d.counts[i] * k}</b></span>`).join('')}</div>`;
function mkD(nc = 3, hi = 8, k = 1) {                                        // số liệu: nc nhóm, số đếm khác nhau, bội của k
  const ds = DATASETS[ri(0, DATASETS.length - 1)], idx = shuffle([0, 1, 2, 3]).slice(0, nc);
  return { cats: idx.map(i => ds[i]), counts: uniqNums(nc, 1, hi).map(v => v * k) };
}
const altCounts = d => { const c1 = [...d.counts]; [c1[0], c1[1]] = [c1[1], c1[0]]; const c2 = d.counts.map((v, i) => i === d.counts.length - 1 ? v + (v > 2 ? -1 : 2) : v); return [{ ...d, counts: c1 }, { ...d, counts: c2 }]; };
function solid(kind) {                                                       // khối 3D đơn giản (SVG)
  const s = 34, ex = [.866 * s, -.5 * s], ey = [-.866 * s, -.5 * s], ez = [0, -s];
  const box = (a, b, c) => {
    const P = [60, 100], add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k], Q = add(P, ez, c);
    const pts = l => l.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
    return `<polygon points="${pts([P, add(P, ex, a), add(add(P, ex, a), ez, c), Q])}" fill="#7fb4ee" stroke="#245fa8" stroke-width="3"/><polygon points="${pts([P, add(P, ey, b), add(add(P, ey, b), ez, c), Q])}" fill="#9ed0ff" stroke="#245fa8" stroke-width="3"/><polygon points="${pts([Q, add(Q, ex, a), add(add(Q, ex, a), ey, b), add(Q, ey, b)])}" fill="#d6ebff" stroke="#245fa8" stroke-width="3"/>`;
  };
  const body = kind === 'cube' ? box(1.3, 1.3, 1.3) : kind === 'prism' ? box(2.2, 1, 1) : kind === 'cylinder' ? '<rect x="28" y="40" width="64" height="60" fill="#ffd9a8" stroke="#e06d20" stroke-width="3"/><ellipse cx="60" cy="100" rx="32" ry="12" fill="#ffd9a8" stroke="#e06d20" stroke-width="3"/><ellipse cx="60" cy="40" rx="32" ry="12" fill="#ffe9c9" stroke="#e06d20" stroke-width="3"/>' : '<polygon points="60,12 108,92 60,112 12,92" fill="#e9fbf1" stroke="#2a9a63" stroke-width="3"/><polygon points="60,12 108,92 60,112" fill="#9be0b8" stroke="#2a9a63" stroke-width="3"/>';
  return `<svg class="shape" viewBox="0 0 120 125" width="130" height="135">${body}</svg>`;
}
function rectGrid(r, c, kind = 'eq') {                                       // chia hình chữ nhật thành r hàng × c cột; kind 'un' = lệch
  const w = 150, h = 100; let L = '';
  for (let i = 1; i < c; i++) { const f = kind === 'un' && i === 1 ? (c === 2 ? .3 : .2) : i / c; L += `<line x1="${3 + f * (w - 6)}" y1="3" x2="${3 + f * (w - 6)}" y2="${h - 3}" stroke="#e06d20" stroke-width="4"/>`; }
  for (let i = 1; i < r; i++) { const f = kind === 'un' && c === 1 && i === 1 ? (r === 2 ? .3 : .2) : i / r; L += `<line x1="3" y1="${3 + f * (h - 6)}" x2="${w - 3}" y2="${3 + f * (h - 6)}" stroke="#e06d20" stroke-width="4"/>`; }
  return `<svg class="shape" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="#ffe0b3" stroke="#e06d20" stroke-width="4"/>${L}</svg>`;
}
const rectShade = n => { const w = 150, h = 100; let L = ''; for (let i = 1; i < n; i++) L += `<line x1="${3 + i / n * (w - 6)}" y1="3" x2="${3 + i / n * (w - 6)}" y2="${h - 3}" stroke="#e06d20" stroke-width="4"/>`; return `<svg class="shape" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect x="3" y="3" width="${(w - 6) / n}" height="${h - 6}" fill="#ff8a3d"/><rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="none" stroke="#e06d20" stroke-width="4"/>${L}</svg>`; };
const circleOff = () => `<svg class="shape" viewBox="0 0 120 120" width="140" height="140"><circle cx="60" cy="60" r="52" fill="#ffe0b3" stroke="#e06d20" stroke-width="4"/><line x1="86" y1="10" x2="86" y2="110" stroke="#e06d20" stroke-width="4"/></svg>`;
const circleShape = () => `<svg class="shape" viewBox="0 0 120 120" width="150" height="150"><circle cx="60" cy="60" r="50" fill="#9ed0ff" stroke="#3b82d6" stroke-width="4"/></svg>`;
function symShape(kind, ok) {                                                // hình có đường kẻ (đối xứng hoặc không)
  const sh = kind === 'rect' ? '<rect x="20" y="25" width="100" height="70" fill="#ffe0b3" stroke="#e06d20" stroke-width="4"/>' : '<polygon points="70,12 120,98 20,98" fill="#ffe0b3" stroke="#e06d20" stroke-width="4"/>';
  const D = 'stroke="#3b82d6" stroke-width="4" stroke-dasharray="7 5"';
  const ln = kind === 'rect' ? (ok === 1 ? `<line x1="70" y1="12" x2="70" y2="108" ${D}/>` : ok === 0 ? `<line x1="45" y1="12" x2="45" y2="108" ${D}/>` : `<line x1="20" y1="25" x2="120" y2="95" ${D}/>`)
    : (ok === 1 ? `<line x1="70" y1="8" x2="70" y2="104" ${D}/>` : ok === 0 ? `<line x1="20" y1="70" x2="120" y2="70" ${D}/>` : `<line x1="20" y1="98" x2="95" y2="55" ${D}/>`);
  return `<svg class="shape" viewBox="0 0 140 115" width="150" height="124">${sh}${ln}</svg>`;
}
function rectLab(w, h) { const s = 22; return `<svg class="shape" viewBox="0 0 ${w * s + 70} ${h * s + 60}" width="${w * s + 70}" height="${h * s + 60}"><rect x="35" y="30" width="${w * s}" height="${h * s}" fill="#ffe0b3" stroke="#e06d20" stroke-width="4"/><text x="${35 + w * s / 2}" y="20" text-anchor="middle" font-size="20" font-weight="700">${w} cm</text><text x="${w * s + 42}" y="${30 + h * s / 2 + 6}" font-size="20" font-weight="700">${h} cm</text></svg>`; }
function polyLab(n, sides) {                                                 // đa giác có ghi độ dài từng cạnh
  const pts = Array.from({ length: n }, (_, i) => { const a = (i * 360 / n - 90) * Math.PI / 180; return [110 + 70 * Math.cos(a), 100 + 70 * Math.sin(a)]; });
  let t = ''; pts.forEach((p, i) => { const q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = mx - 110, dy = my - 100, L = Math.hypot(dx, dy) || 1; t += `<text x="${(mx + dx / L * 18).toFixed(1)}" y="${(my + dy / L * 18 + 6).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="700" fill="#3b2a1a">${sides[i]}</text>`; });
  return `<svg class="shape" viewBox="0 0 220 200" width="240" height="220"><polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="#9ed0ff" stroke="#3b82d6" stroke-width="4"/>${t}</svg>`;
}
function ruler2(unit, max, a, b, la, lb) {                                   // hai vật đặt trên cùng thước (từ số 0)
  const ppu = 46, x0 = 26, W = max * ppu + 52; let t = '';
  for (let i = 0; i <= max; i++) { const x = x0 + i * ppu; t += `<line x1="${x}" y1="108" x2="${x}" y2="130" stroke="#3b2a1a" stroke-width="2.5"/><text x="${x}" y="150" text-anchor="middle" font-size="17" font-weight="700">${i}</text>`; }
  const bar = (v, y, c, l) => `<rect x="${x0}" y="${y}" width="${v * ppu}" height="28" rx="7" fill="${c}" stroke="#3b2a1a" stroke-width="2.5"/><text x="${x0 + v * ppu / 2}" y="${y + 20}" text-anchor="middle" font-size="16" font-weight="700">${l}</text>`;
  return `<svg class="ruler" viewBox="0 0 ${W} 160" width="${W}" height="160"><rect x="${x0 - 14}" y="102" width="${max * ppu + 28}" height="34" rx="6" fill="#fff0d6" stroke="#e06d20" stroke-width="3"/>${t}${bar(a, 12, '#ffb84d', la)}${bar(b, 52, '#9ed0ff', lb)}<text x="${W - 6}" y="14" text-anchor="end" font-size="15" font-weight="700" fill="#e06d20">${unit}</text></svg>`;
}
const arithT = (a, op, b) => `<div class="eq">${a} ${op} ${b} = <span class="qm">?</span></div>`;
const hundredsBlocks = n => base10(Math.floor(n / 10) % 10, n % 10, Math.floor(n / 100));

/* ---------- các kỹ năng ---------- */
// COMPARING
const gCompare = () => Q10(i => { const a = ri(100, 999); let b = i % 5 === 4 ? a : (Math.random() < .5 ? a + ri(1, 60) : a - ri(1, 60)); if (b < 100 || b > 999) b = a; return { type: 'choice', pk: 'compare', vis: () => `<div class="cmprow"><span>${a}</span><span class="qm">?</span><span>${b}</span></div>`, ans: a > b ? '>' : a < b ? '<' : '=', opts: ['<', '=', '>'], hint: 'Compare the hundreds first. If they match, compare the tens, then the ones.', meta: { a, b } }; });
const gPlotCompare = () => Q10(i => {
  if (i < 5) { const [a, b] = uniqNums(2, 100, 900, 50), more = i % 2 === 0; return CHO(more ? Math.max(a, b) : Math.min(a, b), `Look at the number line. Which number is ${more ? 'greater' : 'less'}?`, [a, b], () => markLine(0, 1000, 100, [{ v: a, l: a }, { v: b, l: b }]), 'The farther right on the number line, the greater the number.', null); }
  const vals = uniqNums(3, 100, 900, 50), L = ['A', 'B', 'C'], k = ri(0, 2); return CHO(L[k], `Which point shows ${vals[k]}?`, L, () => markLine(0, 1000, 100, vals.map((v, j) => ({ v, l: L[j] }))), 'Each tick is 100. Halfway between ticks is 50 more.');
});
const gOrder = () => Q10(i => { const arr = uniqNums(3, 100, 999), asc = i % 2 === 0, s = [...arr].sort((x, y) => asc ? x - y : y - x), f = a => a.join(', ');
  const bads = [[s[1], s[0], s[2]], [s[2], s[1], s[0]]].filter(b => f(b) !== f(s)); if (bads.length < 2) bads.push([s[0], s[2], s[1]]);
  return CHO(f(s), `Put the numbers in order from ${asc ? 'least to greatest' : 'greatest to least'}.`, [f(s), f(bads[0]), f(bads[1])], () => `<div class="cmprow">${arr.map(v => `<span>${v}</span>`).join('')}</div>`, 'Compare the hundreds digits first.'); });
// COUNTING
const gSkip = s => () => Q10(i => { const start = s === 100 ? ri(0, 6) * 100 : s === 10 ? ri(0, 90) * 10 : ri(0, 190) * 5, arr = [0, 1, 2, 3, 4].map(k => start + k * s), m = ri(1, 4);
  const q = { type: i % 2 ? 'pad' : 'choice', pk: 'skip', vars: { s }, vis: () => seq(arr, m), ans: arr[m], hint: `Add ${s} each time.`, meta: { s } }; if (q.type === 'choice') q.opts = choices(arr[m], 0, 1000); return q; });
// DATA ANALYSIS

const gMakePicture2 = () => Q10(() => { const d = mkD(3, 6), [b1, b2] = altCounts(d), q = PICK('Which picture graph matches the data?', pictureGraph(d), [pictureGraph(b1), pictureGraph(b2)], 'Each picture is 1. Count the pictures in each row.'); q.vis = () => dtable(d); return q; });
const gReadBar = () => Q10(i => { const d = mkD(4, 9), k = i % 5, g = () => barGraph({ cats: d.cats, counts: d.counts });
  if (k === 0 || k === 1) { const j = ri(0, 3); return { ...PAD(d.counts[j], `Look at the bar graph. How many ${d.cats[j][1]}?`, g, 'Find the bar, then read the number on the side.'), meta: { d, j, read: 1 } }; }
  if (k === 2) { const most = i % 2 === 0, t = d.counts.indexOf(most ? Math.max(...d.counts) : Math.min(...d.counts)); return CHO(d.cats[t][1], `Which has the ${most ? 'most' : 'least'}?`, d.cats.map(c => c[1]), g, 'Compare the heights of the bars.'); }
  if (k === 3) { const [a, b] = shuffle([0, 1, 2, 3]).slice(0, 2).sort((x, y) => d.counts[y] - d.counts[x]); return { ...PAD(d.counts[a] - d.counts[b], `How many more ${d.cats[a][1]} than ${d.cats[b][1]}?`, g, 'Subtract the smaller number from the bigger one.'), meta: { d, a, b, more: 1 } }; }
  return { ...PAD(tsum(d.counts), 'How many in all?', g, 'Add all the numbers.'), meta: { d, total: 1 } }; });
const gMakeBar = () => Q10(() => { const d = mkD(3, 7), [b1, b2] = altCounts(d), q = PICK('Which bar graph matches the data?', barGraph(d), [barGraph(b1), barGraph(b2)], 'Check each bar against the numbers in the table.'); q.vis = () => dtable(d); return q; });
const gMakeLine = () => Q10(() => { const n = ri(7, 9), vals = Array.from({ length: n }, () => ri(5, 9)).sort((a, b) => a - b), alt = (f) => { const v = [...vals]; f(v); return linePlot(v, 4, 10); };
  const bad1 = alt(v => { v[0] = v[0] === 9 ? 8 : v[0] + 1; }), bad2 = alt(v => { v.pop(); }), good = linePlot(vals, 4, 10); const q = PICK('Which line plot shows these lengths (cm)?', good, [bad1, bad2], 'Put one X above each length. Count the Xs.'); q.vis = () => `<div class="dtab"><span>${vals.join(', ')}</span></div>`; return q; });
const gTally = () => Q10(i => { const d = mkD(3, 9), vis = () => `<div class="pgraph">${d.cats.map((c, k) => `<div class="prow2"><span class="pn">${c[0]} ${c[1]}</span>${tally(d.counts[k])}</div>`).join('')}</div>`, k = i % 3;
  if (k === 0) { const j = ri(0, 2); return { ...PAD(d.counts[j], `How many ${d.cats[j][1]}? Count the tally marks.`, vis, 'Each group of 5 has a slash. Count by 5s, then add the extras.'), meta: { d, j, read: 1 } }; }
  if (k === 1) { const t = d.counts.indexOf(Math.max(...d.counts)); return CHO(d.cats[t][1], 'Which has the most tally marks?', d.cats.map(c => c[1]), vis, 'Count each row.'); }
  return { ...PAD(tsum(d.counts), 'How many in all?', vis, 'Count each row, then add.'), meta: { d, total: 1 } }; });
const gReadPicto = () => Q10(i => { const d = mkD(3, 5, 2), vis = () => pictoS(d, 2), k = i % 3;
  if (k === 0) { const j = ri(0, 2); return { ...PAD(d.counts[j], `Each picture is 2. How many ${d.cats[j][1]}?`, vis, 'Count by 2s.'), meta: { d, j, read: 1 } }; }
  if (k === 1) { const [a, b] = shuffle([0, 1, 2]).slice(0, 2).sort((x, y) => d.counts[y] - d.counts[x]); return { ...PAD(d.counts[a] - d.counts[b], `How many more ${d.cats[a][1]} than ${d.cats[b][1]}?`, vis, 'Find each total by counting by 2s, then subtract.'), meta: { d, a, b, more: 1 } }; }
  return { ...PAD(tsum(d.counts), 'How many in all?', vis, 'Count by 2s for every row.'), meta: { d, total: 1 } }; });
const gReadScaled = () => Q10(i => { const st = i % 2 ? 5 : 2, d = mkD(4, 6, st), g = () => barG(d, st), k = i % 3;
  if (k === 0) { const j = ri(0, 3); return { ...PAD(d.counts[j], `Look at the scaled bar graph. How many ${d.cats[j][1]}?`, g, `Each line counts by ${st}s.`), meta: { d, j, read: 1 } }; }
  if (k === 1) { const [a, b] = shuffle([0, 1, 2, 3]).slice(0, 2).sort((x, y) => d.counts[y] - d.counts[x]); return { ...PAD(d.counts[a] - d.counts[b], `How many more ${d.cats[a][1]} than ${d.cats[b][1]}?`, g, 'Read both bars, then subtract.'), meta: { d, a, b, more: 1 } }; }
  return { ...PAD(tsum(d.counts), 'How many in all?', g, 'Read every bar, then add.'), meta: { d, total: 1 } }; });
const gMakeScaled = () => Q10(i => { const st = i % 2 ? 5 : 2, d = mkD(3, 5, st), [b1, b2] = altCounts(d), q = PICK(`Which graph matches the data? (each line counts by ${st}s)`, barG(d, st), [barG(b1, st), barG(b2, st)], 'Divide each number by the scale to find the bar height.'); q.vis = () => dtable(d); return q; });
const gMakePicto = () => Q10(() => { const d = mkD(3, 5, 2), [b1, b2] = altCounts(d), q = PICK('Which pictograph matches the data? (each picture = 2)', pictoS(d, 2), [pictoS(b1, 2), pictoS(b2, 2)], 'Each picture is 2, so use half as many pictures.'); q.vis = () => dtable(d); return q; });
// EQUATIONS
const gEq4 = max => () => Q10(i => { let a, b, c; do { a = ri(2, max - 2); b = ri(1, max - a); c = ri(1, a + b - 1); } while (a + b > max || c >= a + b); const T = a + b, v = i % 3;
  const t = v === 0 ? `${a} + ${b} = ${c} + ?` : v === 1 ? `${c} + ? = ${a} + ${b}` : `? + ${c} = ${a} + ${b}`; return PAD(T - c, 'Find the unknown number.', () => `<div class="eq">${t.replace('?', '<span class="qm">?</span>')}</div>`, 'Both sides must be equal. Find the total of the full side first.', `${a}+${b}-${c}`); });
// GEOMETRY
const gSidesVert = () => Q10(() => { const n = ri(3, 6), k = n === 4 ? ri(1, 3) : 0, bad = shuffle([3, 4, 5, 6].filter(x => x !== n)).slice(0, 2), f = x => `${x} sides, ${x} vertices`; return CHO(f(n), 'How many sides and vertices does this shape have?', [n, ...bad].map(f), () => poly(n, k), 'Count the straight sides and the corners (vertices).'); });
const gAngles = () => Q10(() => { const n = ri(3, 6), k = n === 4 ? ri(1, 3) : 0; return CHO(n, 'How many angles does this shape have?', [3, 4, 5, 6], () => poly(n, k), 'An angle is formed at each corner. A polygon has as many angles as sides.'); });
const gCube = () => Q10(() => { const o = shuffle(['prism', 'cylinder', 'pyramid']).slice(0, 2); return PICK('Which solid is a cube?', solid('cube'), o.map(solid), 'A cube has 6 square faces that are all the same size.'); });
const gRectShares = () => Q10(() => { const n = ri(2, 4), W = { 2: 'halves', 3: 'thirds', 4: 'fourths' }, horiz = Math.random() < .5, mk = (k, kind) => horiz ? rectGrid(k, 1, kind) : rectGrid(1, k, kind), m = [2, 3, 4].filter(x => x !== n)[ri(0, 1)];
  return PICK(`Which rectangle is split into ${n} equal shares? (${W[n]})`, mk(n, 'eq'), [mk(n, 'un'), mk(m, 'eq')], 'Equal shares are exactly the same size.', { n }); });
const gPartition = () => Q10(i => { const n = ri(2, 4), W = { 2: 'halves', 3: 'thirds', 4: 'fourths' };
  if (i < 5) { const m = [2, 3, 4].filter(x => x !== n)[ri(0, 1)]; return PICK(`Which shape is divided into ${W[n]}?`, rectParts([[.5], [1 / 3, 2 / 3], [.25, .5, .75]][n - 2]), [rectParts([[.3], [.2, .7], [.15, .45, .8]][n - 2]), rectParts([[.5], [1 / 3, 2 / 3], [.25, .5, .75]][m - 2])], 'Count the parts and check that they are equal.', { n }); }
  const circle = Math.random() < .5; return CHO(n, 'Into how many equal shares is the shape divided?', [2, 3, 4], () => circle ? circleParts(n) : rectParts([[.5], [1 / 3, 2 / 3], [.25, .5, .75]][n - 2]), 'Count the equal parts.'); });
const gTwoFour = () => Q10(i => { const n = i % 2 ? 4 : 2, good = circleParts(n), other = circleParts(n === 2 ? 4 : 2), bad = n === 2 ? circleOff() : rectGrid(2, 2, 'un');
  return PICK(`Which shape is divided into ${n === 2 ? 'two' : 'four'} equal shares?`, good, [other, bad], 'Equal shares are the same size.', { n }); });
const gPerimRect = () => Q10(() => { const w = ri(3, 9), h = ri(2, 7); return PAD(2 * (w + h), 'What is the perimeter of the rectangle? (in cm)', () => rectLab(w, h), 'Add all four sides: width + height + width + height.', `2*(${w}+${h})`); });
const gSym = () => Q10(() => { const k = Math.random() < .5 ? 'rect' : 'tri'; return PICK('Which picture shows a line of symmetry?', symShape(k, 1), [symShape(k, 0), symShape(k, 2)], 'A line of symmetry splits the shape into two matching halves.'); });
const gHalves = () => Q10(() => { const n = ri(2, 4), W = { 2: 'one half', 3: 'one third', 4: 'one fourth' }; return CHO(W[n], 'What part of the shape is shaded?', Object.values(W), () => rectShade(n), 'The shape has equal parts. Count them all.'); });
const gEqualShares = () => Q10(i => { const eqv = i % 2 === 0, n = ri(2, 4), r = Math.random() < .5; return CHO(eqv ? 'Yes' : 'No', 'Are the shares equal?', ['Yes', 'No'], () => r ? rectGrid(1, n, eqv ? 'eq' : 'un') : rectGrid(n === 3 ? 1 : 2, n === 3 ? 3 : n === 2 ? 1 : 2, eqv ? 'eq' : 'un'), 'Equal shares are exactly the same size.'); });
const gShapes2D = () => Q10(i => { const NAME = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon' };
  if (i < 5) { const n = ri(3, 6), k = n === 4 ? ri(1, 3) : 0, bad = shuffle([3, 4, 5, 6].filter(x => x !== n)).slice(0, 2); return CHO(NAME[n], 'What is the name of this shape?', [n, ...bad].map(x => NAME[x]), () => poly(n, k), 'tri = 3, quad = 4, penta = 5, hexa = 6.'); }
  const ns = shuffle([3, 4, 5, 6]).slice(0, 3), t = ns[0]; return PICK(`Which shape has ${t} sides?`, poly(t, t === 4 ? 1 : 0), ns.slice(1).map(x => poly(x, x === 4 ? 1 : 0)), 'Count the sides of each shape.'); });
const gPerimPoly = () => Q10(() => { const n = ri(3, 5), sides = Array.from({ length: n }, () => ri(2, 9)); return PAD(tsum(sides), 'What is the perimeter of the polygon?', () => polyLab(n, sides), 'Add the lengths of all the sides.', sides.join('+')); });
// MEASUREMENT
const gCm = () => Q10(i => { const L = ri(3, 11), s = i % 3 === 2 ? ri(1, 4) : 0, e = s + (s ? ri(3, 7) : L), len = e - s, o = ['pencil', 'crayon', 'ribbon', 'leaf', 'key'][ri(0, 4)]; return PAD(len, `How long is the ${o}? (in centimeters)`, () => ruler('cm', 12, s, e, o), s ? `It starts at ${s}: count the units, ${e} − ${s}.` : 'Line up the left end with 0. Read the number at the right end.', `${e}-${s}`); });
const gIn = () => Q10(i => { const s = i % 3 === 2 ? ri(1, 3) : 0, e = s + ri(2, s ? 6 : 10), len = e - s, o = ['pencil', 'crayon', 'ribbon', 'leaf', 'key'][ri(0, 4)]; return PAD(len, `How long is the ${o}? (in inches)`, () => ruler('in', 12, s, e, o), s ? `It starts at ${s}: ${e} − ${s}.` : 'Line up the left end with 0. Read the number at the right end.', `${e}-${s}`); });
const EST_M = [['crayon', '9 centimeters', ['90 centimeters', '9 meters']], ['paper clip', '3 centimeters', ['30 centimeters', '3 meters']], ['classroom', '10 meters', ['10 centimeters', '1 meter']], ['bike', '2 meters', ['2 centimeters', '20 meters']], ['finger', '6 centimeters', ['60 centimeters', '6 meters']], ['bus', '10 meters', ['10 centimeters', '100 meters']]];
const EST_C = [['pencil', '7 inches', ['7 feet', '70 inches']], ['door', '7 feet', ['7 inches', '70 feet']], ['bed', '6 feet', ['6 inches', '60 feet']], ['book', '10 inches', ['10 feet', '100 inches']], ['table', '3 feet', ['3 inches', '30 feet']], ['football field', '100 yards', ['100 inches', '10 yards']]];
const gEst = T => () => Q10(i => { const [thing, ans, bad] = T[i % T.length]; return CHO(ans, `About how long is a ${thing}?`, [ans, ...bad], null, 'Think about something you know: your hand, a door, a bus.'); });
const gDiffUnits = () => Q10(i => { const SZ = { centimeters: 1, inches: 2.54, feet: 30.48, meters: 100 }, PAIRS = [['inches', 'centimeters'], ['feet', 'inches'], ['meters', 'centimeters']], [u1, u2] = PAIRS[i % 3], [a, b] = i % 2 ? [u1, u2] : [u2, u1], wantLarger = i % 4 < 2, pickUnit = ((SZ[a] < SZ[b]) === wantLarger) ? a : b;
  return CHO(pickUnit, `You measure the same ribbon in ${a} and in ${b}. Which unit gives the ${wantLarger ? 'larger' : 'smaller'} number?`, [a, b], null, 'A smaller unit needs more of them to cover the same length.'); });
const gCompareLen = unit => () => Q10(() => { const max = unit === 'cm' ? 12 : 12, a = ri(4, 11), b = ri(2, a - 1), o = ['pencil', 'crayon', 'ribbon', 'stick', 'straw']; const o1 = o[ri(0, 4)]; let o2 = o[ri(0, 4)]; if (o2 === o1) o2 = 'leaf';
  return PAD(a - b, `How much longer is the ${o1} than the ${o2}? (in ${unit === 'cm' ? 'centimeters' : 'inches'})`, () => ruler2(unit, max, a, b, o1, o2), 'Read both lengths, then subtract.', `${a}-${b}`); });
const gMissingMeas = () => Q10(() => { const t = ri(20, 90), p = ri(6, t - 6), u = ['cm', 'in', 'ft', 'm'][ri(0, 3)]; return PAD(t - p, `The whole length is ${t} ${u}. One part is ${p} ${u}. What is the missing length? (${u})`, () => barRows([{ parts: [{ v: t, t: `${t} ${u}`, c: 'a' }] }, { parts: [{ v: p, t: `${p} ${u}`, c: 'b' }, { v: t - p, t: '?', c: 'q' }] }], t), 'The whole minus one part is the other part.', `${t}-${p}`); });
const gNumLineLen = () => Q10(i => { const sub = i % 2 === 1, a = ri(4, 24), d = ri(5, 20), b = a + d; return PAD(d, sub ? `A worm crawls back from ${b} cm to ${a} cm. How far did it crawl? (cm)` : `A snail crawls from ${a} cm to ${b} cm. How far did it crawl? (cm)`, () => hopLine(0, 50, 5, [sub ? [b, a, '?'] : [a, b, '?']]), 'Count the jump on the number line, or subtract: bigger − smaller.', `${b}-${a}`); });
// MONEY
const rndCoins = (n, pool) => Array.from({ length: n }, () => pool[ri(0, pool.length - 1)]).sort((a, b) => b - a);
const gCoinTotal = () => Q10(i => { const l = rndCoins(ri(3, 6), i < 4 ? [10, 5, 1] : [25, 10, 5, 1]); return PAD(tsum(l), 'How much money is shown? (in cents)', () => coins(l), 'Start with the biggest coin and count on.', l.join('+')); });
const CN = { 25: ['quarter', 'quarters'], 10: ['dime', 'dimes'], 5: ['nickel', 'nickels'], 1: ['penny', 'pennies'] };
const gCoinWP = () => Q10(() => { const k = shuffle([25, 10, 5, 1]).slice(0, 2), n1 = ri(1, 4), n2 = ri(1, 4), who = nm(); return PAD(k[0] * n1 + k[1] * n2, `${who} has ${n1} ${CN[k[0]][n1 === 1 ? 0 : 1]} and ${n2} ${CN[k[1]][n2 === 1 ? 0 : 1]}. How many cents does ${who} have?`, null, 'Multiply is not needed: skip count each coin, then add.', `${k[0]}*${n1}+${k[1]}*${n2}`); });
const gMakeDollarTotal = () => Q10(() => { const t = ri(1, 19) * 5; return PAD(100 - t, `You have ${t}¢. How many more cents do you need to make $1?`, null, '$1 = 100¢. Count up from your amount to 100.', `100-${t}`); });
const gMakeDollarCoins = () => Q10(() => { const l = rndCoins(ri(2, 4), [25, 10, 5]), t = tsum(l); if (t >= 100) l.pop(); const T = tsum(l); return PAD(100 - T, 'How many more cents make $1?', () => coins(l), 'Add the coins, then count up to 100¢.', `100-${T}`); });
const gChange = () => Q10(() => { const c = ri(1, 19) * 5; return PAD(100 - c, `A toy costs ${c}¢. You pay with $1. How much change do you get? (in cents)`, null, 'Change = 100¢ − the price.', `100-${c}`); });
const gDollarWP = () => Q10(() => { const b = shuffle([1, 5, 10]).slice(0, 2), n1 = ri(1, 4), n2 = ri(1, 4), who = nm(); return PAD(b[0] * n1 + b[1] * n2, `${who} has ${n1} $${b[0]} bill${n1 > 1 ? 's' : ''} and ${n2} $${b[1]} bill${n2 > 1 ? 's' : ''}. How many dollars does ${who} have?`, null, 'Skip count each kind of bill, then add.', `${b[0]}*${n1}+${b[1]}*${n2}`); });
const gPurchase = () => Q10(() => { const cost = ri(8, 40), have = ri(3, cost - 2); return PAD(cost - have, `A book costs $${cost}. You have $${have}. How many more dollars do you need?`, null, 'Subtract what you have from the cost.', `${cost}-${have}`); });
const gDollars = () => Q10(() => { const bills = Array.from({ length: ri(2, 5) }, () => [1, 5, 10][ri(0, 2)]).sort((a, b) => b - a); return PAD(tsum(bills), 'How many dollars are shown?', () => `<div class="coins">${bills.map(bill).join('')}</div>`, 'Count the $10 bills first, then $5, then $1.', bills.join('+')); });
const gCoinRelate = () => Q10(i => { const P = [[25, 5, 5], [10, 5, 2], [25, 10, 'x'], [10, 1, 10], [5, 1, 5], [25, 1, 25]].filter(p => p[2] !== 'x'), [big, small, n] = P[i % P.length]; return PAD(n, `How many ${CN[small][1]} are worth the same as 1 ${CN[big][0]}?`, () => coins([big]), `${big}¢ ÷ ${small}¢: count by ${small}s to ${big}.`, `${big}/${small}`); });
const gCoinDollar = () => Q10(i => { const k = [25, 10, 5, 1][i % 4]; return PAD(100 / k, `How many ${CN[k][1]} make $1?`, () => coins([k]), `Count by ${k}s up to 100.`, `100/${k}`); });
const gBillsCoins = () => Q10(() => { const bills = [[1], [5], [5, 1], [10]][ri(0, 3)], l = rndCoins(ri(2, 4), [25, 10, 5, 1]), t = bills.reduce((a, b) => a + b * 100, 0) + tsum(l); return PAD(t, 'How much money is shown? (in cents)', () => `<div class="coins">${bills.map(bill).join('')}</div>` + coins(l), '$1 = 100¢. Count the dollars first, then the coins.', `${bills.map(b => b * 100).join('+')}+${l.join('+')}`); });
const gBillProblems = () => Q10(() => { const d = [1, 5][ri(0, 1)], k = [25, 10][ri(0, 1)], n = ri(1, 3), who = nm(); return PAD(d * 100 + k * n, `${who} has $${d} and ${n} ${CN[k][n === 1 ? 0 : 1]}. How many cents does ${who} have?`, null, '$1 = 100¢. Add the dollars in cents and the coins.', `${d * 100}+${k}*${n}`); });
// NUMBERS
const gEvenOdd = () => Q10(() => { const n = ri(2, 99); return CHO(n % 2 ? 'Odd' : 'Even', `Is ${n} even or odd?`, ['Even', 'Odd'], null, 'Look at the ones digit: 0, 2, 4, 6, 8 means even.'); });
const gEvenSum = () => Q10(() => { const a = ri(2, 20), n = a * 2; return PAD(a, `Write ${n} as the sum of two equal numbers: ${n} = ? + ?`, () => `<div class="eq">${n} = <span class="qm">?</span> + <span class="qm">?</span></div>`, 'Split the number into two equal groups (half).', `${n}/2`); });
const gTensHundreds = () => Q10(() => { const h = ri(1, 9); return PAD(h, `${h * 10} tens = ? hundreds`, () => `<div class="eq">${h * 10} tens = <span class="qm">?</span> hundreds</div>`, '10 tens make 1 hundred.', `${h * 10}/10`); });
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const numName = n => { const h = Math.floor(n / 100), r = n % 100, t = Math.floor(r / 10), o = r % 10; let s = h ? ONES[h] + ' hundred' : ''; if (r) { s += (s ? ' ' : '') + (t === 1 ? TEENS[o] : TENS[t] + (t && o ? '-' : '') + (o && t !== 1 ? ONES[o] : '')); } return s; };
const gNameToNum = () => Q10(() => { const n = ri(1, 9) * 100 + ri(0, 9) * 10 + ri(0, 9), bad = [n + 10, n - 10, n + 100, n + 1].filter(v => v > 100 && v < 1000 && v !== n).slice(0, 2); return CHO(n, `Which number is "${numName(n)}"?`, [n, ...bad], null, 'Write the hundreds, then the tens, then the ones.'); });
const gExpanded = () => Q10(() => { const h = ri(1, 9), t = ri(0, 9), o = ri(0, 9), n = h * 100 + t * 10 + o; return i10() ? PAD(n, 'Write the number.', () => `<div class="eq">${h * 100} + ${t * 10} + ${o} = <span class="qm">?</span></div>`, 'Add the hundreds, tens, and ones together.', `${h * 100}+${t * 10}+${o}`) : CHO(`${h * 100} + ${t * 10} + ${o}`, `Write ${n} in expanded form.`, [`${h * 100} + ${t * 10} + ${o}`, `${h * 10} + ${t * 100} + ${o}`, `${h} + ${t} + ${o}`], null, 'Each digit keeps its place value.'); });
const i10 = () => Math.random() < .5;
const gPlaceValue = () => Q10(i => { const h = ri(1, 9), t = ri(0, 9), o = ri(0, 9), n = h * 100 + t * 10 + o, p = i % 3, pl = ['hundreds', 'tens', 'ones'][p]; return PAD([h, t, o][p], `What digit is in the ${pl} place of ${n}?`, () => `<div class="eq">${n}</div>`, `Hundreds, tens, ones go from left to right.`, null); });
const gEvenOddEq = () => Q10(() => { const a = ri(2, 9); return CHO(`${a} + ${a} = ${2 * a}`, 'Which equation shows an even number as a sum of two equal numbers?', [`${a} + ${a} = ${2 * a}`, `${a} + ${a + 1} = ${2 * a + 1}`, `${a} + ${a + 3} = ${2 * a + 3}`], null, 'Even numbers can be split into two equal groups.'); });
const gRound10 = () => Q10(() => { const n = ri(11, 98), r = Math.round(n / 10) * 10, ones = n % 10, ans = ones >= 5 ? n - ones + 10 : n - ones; return PAD(ans, `Round ${n} to the nearest ten.`, () => markLine(Math.floor(n / 10) * 10, Math.floor(n / 10) * 10 + 10, 1, [{ v: n, l: n }]), 'Look at the ones digit: 5 or more rounds up; less than 5 rounds down.', null); });
const gModel1000 = () => Q10(i => { const h = ri(1, 9), t = ri(0, 9), o = ri(0, 9), n = h * 100 + t * 10 + o; return i % 2 ? PAD(n, 'What number is shown?', () => base10(t, o, h), 'Count the hundreds, tens, and ones.', null) : CHO(n, 'What number is shown?', nearChoices(n), () => base10(t, o, h), 'Count the hundreds, tens, and ones.'); });
const gRepresent = () => Q10(() => { const h = ri(1, 9), t = ri(1, 9), o = ri(1, 9), n = h * 100 + t * 10 + o;
  return CHO(`${h} hundreds ${t} tens ${o} ones`, `Which shows the same number as ${n}?`, [`${h} hundreds ${t} tens ${o} ones`, `${h} hundreds ${o} tens ${t} ones`, `${t} hundreds ${h} tens ${o} ones`].filter((v, i, a) => a.indexOf(v) === i).concat(t === o ? [`${h + 1} hundreds ${t} tens ${o} ones`] : []).slice(0, 3), null, 'Read each digit by its place.'); });
// OPERATIONS
const gArrays = () => Q10(i => { const r = ri(2, 5), c = ri(2, 5), good = Array(r).fill(c).join(' + '), b2 = r * c === r + c ? `${r} + ${c} + 1` : `${r} + ${c}`;
  return i % 2 ? PAD(r * c, `How many are in the array? (${r} rows of ${c})`, n => arrayDots(r, c, n), `Add ${good}.`, `${r}*${c}`) : CHO(good, 'Which equation matches the array?', [good, Array(r + 1).fill(c).join(' + '), b2], n => arrayDots(r, c, n), 'Add the number in each row.'); });
const gAnyOrder = () => Q10(i => { const a = ri(2, 9), b = ri(2, 20 - a), ans = i % 2 ? a : b; return PAD(b, `${a} + ${b} = ? + ${a}`, () => `<div class="eq">${a} + ${b} = <span class="qm">?</span> + ${a}</div>`, 'You can add numbers in any order and the sum stays the same.', `${b}`); });
const gMakeTenAdd = () => Q10(() => { const a = ri(7, 9), b = ri(11 - a, 9); return PAD(a + b, `Make a ten to add. ${a} + ${b}`, n => mrow(tenFrame(a, n), OP('+'), tenFrame(b, n)) + eq(a, '+', b), `Move ${10 - a} from ${b} to ${a} to make 10.`, `${a}+${b}`); });
const gAdd3 = () => Q10(() => { const a = ri(2, 9), b = ri(2, 9), c = ri(1, 20 - a - b > 1 ? 20 - a - b : 2); return PAD(a + b + c, `Add. ${a} + ${b} + ${c}`, () => `<div class="eq">${a} + ${b} + ${c} = <span class="qm">?</span></div>`, 'Look for a pair that makes 10, or add two numbers first.', `${a}+${b}+${c}`); });
const gCountSub = () => Q10(() => { const b = ri(3, 9), a = ri(b + 2, 18); return PAD(a - b, `Count up to subtract. ${a} − ${b}`, () => hopLine(b, a, 1, [[b, a, '?']]), `Count up from ${b} to ${a}.`, `${a}-${b}`); });
const gMakeTenSub = () => Q10(() => { const a = ri(12, 18), b = ri(a - 9 > 2 ? a - 9 : 3, 9); return PAD(a - b, `Make a ten to subtract. ${a} − ${b}`, () => tenFrame(a) + eq(a, '−', b), `Subtract ${a - 10} to get to 10, then subtract ${b - (a - 10)} more.`, `${a}-${b}`); });
const wp1 = (max, k) => { const who = nm(), what = th(); let a, b, t, ans, expr;
  if (k === 0) { a = ri(3, max - 3); b = ri(2, max - a); t = `${who} has ${a} ${what}. ${who} gets ${b} more. How many ${what} does ${who} have now?`; ans = a + b; expr = `${a}+${b}`; }
  else if (k === 1) { a = ri(6, max); b = ri(2, a - 1); t = `${who} has ${a} ${what}. ${who} gives away ${b}. How many ${what} are left?`; ans = a - b; expr = `${a}-${b}`; }
  else if (k === 2) { a = ri(3, max - 3); b = ri(2, max - a); t = `There are ${a} red ${what} and ${b} blue ${what}. How many ${what} in all?`; ans = a + b; expr = `${a}+${b}`; }
  else if (k === 3) { a = ri(6, max); b = ri(2, a - 1); t = `${who} has ${a} ${what}. ${nm()} has ${b} ${what}. How many more does ${who} have?`; ans = a - b; expr = `${a}-${b}`; }
  else { a = ri(3, max - 3); b = ri(2, max - a); t = `${who} had some ${what}. ${who} got ${b} more. Now ${who} has ${a + b}. How many did ${who} have at first?`; ans = a; expr = `${a + b}-${b}`; }
  return PAD(ans, t, null, 'Draw a picture or a bar model. Is it adding or taking away?', expr); };
const wp2 = max => { const who = nm(), what = th(), a = ri(6, max - 6), b = ri(2, max - a), c = ri(2, a + b - 1); return PAD(a + b - c, `${who} has ${a} ${what}. ${who} gets ${b} more, then gives away ${c}. How many ${what} does ${who} have now?`, null, 'Solve one step at a time: first add, then subtract.', `${a}+${b}-${c}`); };
const gWP1_20 = () => Q10(i => wp1(20, i % 5)); const gWP2_20 = () => Q10(() => wp2(20));
const gAddMult10 = () => Q10(() => { const a = ri(11, 69), b = ri(1, Math.floor((99 - a) / 10)) * 10; return PAD(a + b, `Add. ${a} + ${b}`, () => arithT(a, '+', b), 'Add the tens and keep the ones the same.', `${a}+${b}`); });
const addPair = lt => { let a, b; do { a = ri(11, 88); b = ri(11, 88); } while (a + b > 100 || (lt ? a % 10 + b % 10 >= 10 : a % 10 + b % 10 < 10)); return [a, b]; };
const gAdd2LT = () => Q10(() => { const [a, b] = addPair(true); return PAD(a + b, `Add. ${a} + ${b}`, () => arithT(a, '+', b), 'Add the tens, then add the ones.', `${a}+${b}`); });
const gAdd2GT = () => Q10(() => { const [a, b] = addPair(false); return PAD(a + b, `Add. ${a} + ${b}`, () => arithT(a, '+', b), 'Add the ones, regroup 10 ones as 1 ten, then add the tens.', `${a}+${b}`); });
const wp100 = (lt, two) => { const who = nm(), what = th(), [a, b] = addPair(lt); if (!two) return PAD(a + b, `${who} has ${a} ${what}. ${who} gets ${b} more. How many ${what} does ${who} have now?`, null, 'Add the two numbers.', `${a}+${b}`);
  const c = ri(5, Math.min(40, a + b - 5)); return PAD(a + b - c, `${who} has ${a} ${what} and gets ${b} more. Then ${who} gives away ${c}. How many are left?`, null, 'First add, then subtract.', `${a}+${b}-${c}`); };
const gWP100 = (lt, two) => () => Q10(() => wp100(lt, two));
const gAdd3x2 = () => Q10(() => { let a, b, c; do { a = ri(10, 40); b = ri(10, 40); c = ri(10, 40); } while (a + b + c > 100); return PAD(a + b + c, `Add. ${a} + ${b} + ${c}`, () => `<div class="eq">${a} + ${b} + ${c} = <span class="qm">?</span></div>`, 'Add two numbers first, then add the third.', `${a}+${b}+${c}`); });
const gSubMult10 = () => Q10(() => { const a = ri(30, 99), b = ri(1, Math.floor(a / 10) - 1) * 10; return PAD(a - b, `Subtract. ${a} − ${b}`, () => arithT(a, '−', b), 'Subtract the tens and keep the ones the same.', `${a}-${b}`); });
const gSub1fromTwo = vert => () => Q10(() => { const a = ri(21, 99), b = ri(2, 9); return PAD(a - b, `Subtract. ${a} − ${b}`, () => vert ? vert_(a, '−', b) : arithT(a, '−', b), a % 10 < b ? 'Not enough ones? Regroup 1 ten as 10 ones.' : 'Subtract the ones.', `${a}-${b}`); });
const vert_ = (a, op, b) => `<div class="vert"><div>${a}</div><div>${op} ${b}</div><hr><div class="qm">?</div></div>`;
const gSub2 = vertical => () => Q10(() => { let a, b; do { a = ri(31, 99); b = ri(11, 89); } while (b >= a); return PAD(a - b, `Subtract. ${a} − ${b}`, () => vertical ? vert_(a, '−', b) : arithT(a, '−', b), a % 10 < b % 10 ? 'Regroup 1 ten as 10 ones, then subtract.' : 'Subtract the ones, then the tens.', `${a}-${b}`); });
// USING PLACE VALUE AND PROPERTIES
const gSubTens = () => Q10(() => { const a = ri(3, 99) * 10 % 1000 || 120, t = ri(1, Math.min(9, Math.floor(a / 10) - 1)) * 10; return PAD(a - t, `Subtract. ${a} − ${t}`, () => arithT(a, '−', t), 'Subtract the tens digits.', `${a}-${t}`); });
const gMoreLess = sign => () => Q10(i => { const d = i % 2 ? 100 : 10, n = ri(110, 890), v = d * sign; return PAD(n + v, `What is ${d} ${sign > 0 ? 'more' : 'less'} than ${n}?`, () => `<div class="eq">${d} ${sign > 0 ? 'more' : 'less'} than ${n}</div>`, d === 10 ? 'Only the tens digit changes (unless you regroup).' : 'Only the hundreds digit changes.', `${n}+${v}`); });
const gAddTenHundred = () => Q10(i => { const n = ri(100, 880), d = i % 2 ? 100 : 10; return PAD(n + d, `Add. ${n} + ${d}`, () => arithT(n, '+', d), d === 10 ? 'Add 1 to the tens digit.' : 'Add 1 to the hundreds digit.', `${n}+${d}`); });
const gSubTenHundred = () => Q10(i => { const n = ri(210, 990), d = i % 2 ? 100 : 10; return PAD(n - d, `Subtract. ${n} − ${d}`, () => arithT(n, '−', d), d === 10 ? 'Take 1 from the tens digit.' : 'Take 1 from the hundreds digit.', `${n}-${d}`); });
const gAdd3d = () => Q10(() => { let a, b; do { a = ri(101, 899); b = ri(101, 899); } while (a + b > 1000); return PAD(a + b, `Add. ${a} + ${b}`, () => vert_(a, '+', b), 'Add ones, then tens, then hundreds. Regroup when you reach 10.', `${a}+${b}`); });
const gAdd4x2 = () => Q10(() => { const v = Array.from({ length: 4 }, () => ri(10, 60)); return PAD(tsum(v), `Add. ${v.join(' + ')}`, () => `<div class="eq" style="font-size:44px">${v.join(' + ')} = <span class="qm">?</span></div>`, 'Add the ones first, then the tens. Look for pairs that make 10.', v.join('+')); });
const STRAT_ADD = [
  ['Break apart tens and ones', (a, b) => `${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10} = ${Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10}; ${a % 10} + ${b % 10} = ${a % 10 + b % 10}; ${Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10} + ${a % 10 + b % 10} = ${a + b}`],
  ['Make a ten', a => { const k = 10 - a % 10; return `${a} + ${k} = ${a + k}; then add the rest`; }],
  ['Count on', (a, b) => `${a}, ${a + 1}, ${a + 2}, ${a + 3}…`],
  ['Use a double', (a) => `${a} + ${a} = ${2 * a}; then add 1 more`],
];
const gStratAdd = () => Q10(i => { const k = i % 4; let sol; if (k === 0) { const a = ri(21, 48), b = ri(21, 48); sol = `${a} + ${b}: ` + STRAT_ADD[0][1](a, b); } else if (k === 1) { const a = ri(7, 9); sol = `${a} + 6: ${a} + ${10 - a} = 10; 10 + ${6 - (10 - a)} = ${a + 6}`; } else if (k === 2) { const a = ri(31, 77); sol = `${a} + 3: ${a + 1}, ${a + 2}, ${a + 3}`; } else { const a = ri(5, 9); sol = `${a} + ${a + 1}: ${a} + ${a} = ${2 * a}; ${2 * a} + 1 = ${2 * a + 1}`; }
  return CHO(STRAT_ADD[k][0], 'Which addition strategy is used?', STRAT_ADD.map(s => s[0]), () => `<div class="eq" style="font-size:34px;line-height:1.3">${sol}</div>`, 'Read each step. What did the person do first?'); });
const STRAT_SUB = ['Break apart', 'Count up', 'Make a ten', 'Use a friendly number'];
const gStratSub = () => Q10(i => { const k = i % 4; let sol;
  if (k === 0) { const a = ri(41, 79), b = ri(11, 29), tb = Math.floor(b / 10) * 10; sol = `${a} − ${b}: ${a} − ${tb} = ${a - tb}; ${a - tb} − ${b % 10} = ${a - b}`; }
  else if (k === 1) { const b = ri(6, 9), a = ri(12, 17); sol = `${a} − ${b}: ${b} + ${10 - b} = 10; 10 + ${a - 10} = ${a}; ${10 - b} + ${a - 10} = ${a - b}`; }
  else if (k === 2) { const a = ri(13, 17), b = ri(a - 9, 9); sol = `${a} − ${b}: ${a} − ${a - 10} = 10; 10 − ${b - (a - 10)} = ${a - b}`; }
  else { const a = ri(5, 9) * 10; sol = `${a} − 29: ${a} − 30 = ${a - 30}; ${a - 30} + 1 = ${a - 29}`; }
  return CHO(STRAT_SUB[k], 'Which subtraction strategy is used?', STRAT_SUB, () => `<div class="eq" style="font-size:32px;line-height:1.3">${sol}</div>`, 'Read each step. What did the person do first?'); });
const gSub3d = () => Q10(() => { let a, b; do { a = ri(210, 999); b = ri(101, a - 20); } while (b >= a); return PAD(a - b, `Subtract. ${a} − ${b}`, () => vert_(a, '−', b), 'Subtract ones, then tens, then hundreds. Regroup if you need to.', `${a}-${b}`); });
const gSub3dZero = () => Q10(() => { const h = ri(3, 9), A = Math.random() < .5 ? h * 100 : h * 100 + ri(1, 9), b = ri(21, A - 11); return PAD(A - b, `Subtract. ${A} − ${b}`, () => vert_(A, '−', b), 'Zeros in the tens place? Regroup 1 hundred as 10 tens, then 1 ten as 10 ones.', `${A}-${b}`); });
const gAddTens = () => Q10(() => { const a = ri(1, 8) * 10, b = ri(1, 9 - a / 10 > 0 ? 9 - a / 10 : 1) * 10; return PAD(a + b, `Add. ${a} + ${b}`, () => mrow(base10(a / 10, 0), OP('+'), base10(b / 10, 0)) + eq(a, '+', b), 'Count the tens: add the number of tens.', `${a}+${b}`); });
const gTrueFalse = () => Q10(i => { const a = ri(3, 12), b = ri(2, 9), s = a + b, c = ri(2, s - 1), good = i % 2 === 0, lhs = `${a} + ${b}`, rhs = good ? `${c} + ${s - c}` : `${c} + ${s - c + ri(1, 2)}`; return CHO(good ? 'True' : 'False', 'Is the equation true or false?', ['True', 'False'], () => `<div class="eq">${lhs} = ${rhs}</div>`, 'Work out both sides. Are they equal?', null); });
const gMakeTrue = () => Q10(i => {
  if (i % 2) { const a = ri(8, 20), b = ri(3, 9), c = ri(2, a + b - 1); return PAD(a + b - c, 'Make the equation true. Find the number.', () => `<div class="eq">${a} + ${b} = ${c} + <span class="qm">?</span></div>`, 'Both sides must be equal.', `${a}+${b}-${c}`); }
  const a = ri(12, 20), b = ri(2, 9), c = ri(1, b); return PAD(a - b + c, 'Make the equation true. Find the number.', () => `<div class="eq">${a} − ${b} = <span class="qm">?</span> − ${c}</div>`, 'Find the difference on the left, then think: what minus the number gives it?', `${a}-${b}+${c}`); });
// PATTERN
const gPattern = () => Q10(i => { const op = i % 2 ? -1 : 1, d = [2, 3, 4, 5, 10][ri(0, 4)], start = op > 0 ? ri(1, 30) : ri(60, 99), arr = Array.from({ length: 5 }, (_, k) => start + op * d * k), k = i % 3;
  if (k === 0) return PAD(arr[4], `Find the next number in the pattern.`, () => seq([...arr.slice(0, 4), '?'], 4), `The rule is ${op > 0 ? 'add' : 'subtract'} ${d}.`, null);
  if (k === 1) return CHO(`${op > 0 ? 'Add' : 'Subtract'} ${d}`, 'What is the rule of the pattern?', [`Add ${d}`, `Subtract ${d}`, `Add ${d + 1}`], () => seq(arr.slice(0, 4), -1), 'Look at how much the numbers change each time.');
  return CHO(arr[3], `The rule is "${op > 0 ? 'add' : 'subtract'} ${d}". Which number comes next?`, [arr[3], arr[3] + d, arr[3] - d], () => seq(arr.slice(0, 3).concat(['?']), 3), 'Apply the rule to the last number.'); });
// TIME
const gTimeFive = () => Q10(() => { const h = ri(1, 12), m = ri(0, 11) * 5, ans = timeStr(h, m), set = new Set([ans]); [timeStr(h, (m + 5) % 60), timeStr(h, (m + 55) % 60), timeStr(h % 12 + 1, m), timeStr(m / 5 || 12, h * 5 % 60)].forEach(v => set.size < 3 && set.add(v)); return CHO(ans, 'What time does the clock show?', [...set], () => clock(h, m), 'The short hand shows the hour. The long hand shows the minutes (count by 5s).'); });
const gBeforeAfter = analog => () => Q10(i => { const h = ri(1, 12), before = i % 2 === 0, d = ri(1, 11) * 5, m = before ? 60 - d : d, hh = before ? (h === 1 ? 12 : h - 1) : h, t = timeStr(hh, m);
  return PAD(d, before ? `It is ${t}. How many minutes before ${h}:00?` : `It is ${t}. How many minutes after ${h}:00?`, analog ? () => clock(hh, m) : null, before ? `Count up from ${t} to ${h}:00.` : `Count the minutes after ${h}:00.`, null); });
const AMPM = [['You eat breakfast at 7:00.', 'a.m.'], ['You go to bed at 8:00 at night.', 'p.m.'], ['Recess is at 10:00 in the morning.', 'a.m.'], ['You eat dinner at 6:00 in the evening.', 'p.m.'], ['You wake up at 6:30 in the morning.', 'a.m.'], ['You see the stars at 9:00 at night.', 'p.m.'], ['School starts at 8:30 in the morning.', 'a.m.'], ['You eat lunch at 12:30 in the afternoon.', 'p.m.'], ['You brush your teeth at 7:30 at night.', 'p.m.'], ['The sun comes up at 6:15.', 'a.m.']];
const gAmPm = () => Q10(i => { const [s, a] = AMPM[i]; return CHO(a, `${s} Is it a.m. or p.m.?`, ['a.m.', 'p.m.'], null, 'a.m. is from midnight to noon. p.m. is from noon to midnight.'); });

/* ---------- danh mục (theo ảnh danh sách kỹ năng) ---------- */
const SK_CATS = [
  { id: 'comparing', name: 'Comparing', color: '#ff5fb0', skills: [['Comparing Two Numbers Up to 1000', gCompare], ['Plotting and Comparing Numbers Up to 1,000', gPlotCompare], ['Ordering Numbers Up to 1,000', gOrder]] },
  { id: 'counting', name: 'Counting', color: '#2f87e5', skills: [['Counting within 1000 by 5s', gSkip(5)], ['Counting within 1000 by 10s', gSkip(10)], ['Counting within 1000 by 100s', gSkip(100)]] },
  { id: 'data', name: 'Data Analysis', color: '#63aee8', skills: [['Making a Picture Graph', gMakePicture2], ['Reading and Interpreting a Bar Graph', gReadBar], ['Making a Bar Graph', gMakeBar], ['Making a Line Plot', gMakeLine], ['Using a Tally Chart to Understand Data', gTally], ['Reading and Interpreting Pictographs', gReadPicto], ['Reading and Interpreting Scaled Bar Graphs', gReadScaled], ['Making a Scaled Bar Graph', gMakeScaled], ['Making a Pictograph', gMakePicto]] },
  { id: 'equations', name: 'Equations', color: '#9fc95d', skills: [['Finding an Unknown in an Equation Relating Four or More Whole Numbers within 20', gEq4(20)], ['Finding an Unknown in an Equation Relating Four or More Whole Numbers within 100', gEq4(100)]] },
  { id: 'geometry', name: 'Geometry', color: '#eecb5a', skills: [['Identifying a Shape by the Number of Sides and Vertices', gSidesVert], ['Identifying a Shape by the Number of Angles', gAngles], ['Identifying a Cube', gCube], ['Showing Rectangles as Equal Shares', gRectShares], ['Partitioning Shapes Into Two, Three, or Four Equal Shares', gPartition], ['Partitioning Shapes Into Two or Four Equal Shares', gTwoFour], ['Finding Perimeters of Rectangles', gPerimRect], ['Identifying Lines of Symmetry', gSym], ['Describing Shapes as Halves, Thirds, or Fourths', gHalves], ['Identifying Equal Shares', gEqualShares], ['Identifying and Describing Two-Dimensional Shapes', gShapes2D], ['Finding the Perimeter of Polygon', gPerimPoly]] },
  { id: 'measurement', name: 'Measurement', color: '#e59350', skills: [['Measuring a Length in Centimeters', gCm], ['Estimating a Length in Metric Units', gEst(EST_M)], ['Measuring a Length in Inches', gIn], ['Estimating a Length in Customary Units', gEst(EST_C)], ['Measuring an Object Using Different Length Units', gDiffUnits], ['Measuring and Comparing Lengths (Metric)', gCompareLen('cm')], ['Measuring and Comparing Lengths (Customary)', gCompareLen('in')], ['Solving Length Word Problems', () => ULP().slice(0, 10)], ['Finding Missing Measurements', gMissingMeas], ['Using a Number Line to Add and Subtract Lengths', gNumLineLen]] },
  { id: 'money', name: 'Money', color: '#dc6a6a', skills: [['Finding Total Values of Coins', gCoinTotal], ['Finding Total Values of Coins (Word Problems)', gCoinWP], ['Making One Dollar Given a Total', gMakeDollarTotal], ['Making One Dollar Given a List of Coins', gMakeDollarCoins], ['Making Change From One Dollar', gChange], ['Finding Total Values of Dollars (Word Problems)', gDollarWP], ['Finding an Amount Needed to Make a Purchase', gPurchase], ['Finding Total Values of Dollars', gDollars], ['Relating the Values of Coins to Other Coins', gCoinRelate], ['Relating the Values of Coins to the Dollar', gCoinDollar], ['Identifying Total Value of Bills and Coins', gBillsCoins], ['Solve Problems Including Bills', gBillProblems]] },
  { id: 'numbers', name: 'Numbers', color: '#5bbfbf', skills: [['Determining Whether a Number is Even or Odd', gEvenOdd], ['Writing Even Numbers as the Sum of Two Equal Numbers', gEvenSum], ['Identifying Groups of Tens as Hundreds', gTensHundreds], ['Writing Three-Digit Numbers as Base-Ten Numerals Given Number Names', gNameToNum], ['Writing Three-Digit Numbers in Expanded Form', gExpanded], ['Understanding Place Value', gPlaceValue], ['Using Addition Equations to Model Even and Odd Numbers', gEvenOddEq], ['Rounding Numbers to the Nearest Ten', gRound10], ['Modeling and Writing Numbers to 1,000', gModel1000], ['Representing Numbers in Different Ways', gRepresent]] },
  { id: 'operations', name: 'Operations', color: '#9b9b9b', skills: [['Using Arrays', gArrays], ['Adding in Any Order to Find a Sum Up to 20', gAnyOrder], ['Making a 10 to Add', gMakeTenAdd], ['Adding Three Numbers', gAdd3], ['Counting to Subtract', gCountSub], ['Making a 10 to Subtract', gMakeTenSub], ['Solving One-Step Word Problems within 20', gWP1_20], ['Solving Two-Step Word Problems within 20', gWP2_20], ['Adding Multiples of 10 to Any Two-Digit Number', gAddMult10], ['Adding Two Two-Digit Numbers (Sum of Ones Less Than Ten)', gAdd2LT], ['Solving One-Step Word Problems within 100 (Sum of Ones Less Than Ten)', gWP100(true, false)], ['Solving Two-Step Word Problems within 100 (Sum of Ones Less Than Ten)', gWP100(true, true)], ['Adding Two Two-Digit Numbers (Sum of Ones Greater Than Ten)', gAdd2GT], ['Adding Three Two-Digit Numbers', gAdd3x2], ['Solving One-Step Word Problems within 100 (Sum of Ones Greater Than Ten)', gWP100(false, false)], ['Solving Two-Step Word Problems within 100 (Sum of Ones Greater Than Ten)', gWP100(false, true)], ['Subtracting a Multiple of Ten from a Two-Digit Number', gSubMult10], ['Subtracting a One-Digit Number from a Two-Digit Number (Horizontal)', gSub1fromTwo(false)], ['Subtracting Two-Digit Numbers (Horizontal)', gSub2(false)], ['Subtracting a One-Digit Number from a Two-Digit Number (Vertical)', gSub1fromTwo(true)], ['Subtracting Two-Digit Numbers (Vertical)', gSub2(true)]] },
  { id: 'properties', name: 'Using Place Values and Properties to Add and Subtract', color: '#e05bdc', skills: [['Subtracting Tens', gSubTens], ['Finding 10 or 100 More Than a Number', gMoreLess(1)], ['Finding 10 or 100 Less Than a Number', gMoreLess(-1)], ['Adding 10 or 100 to a Number', gAddTenHundred], ['Adding Two Three-Digit Numbers', gAdd3d], ['Adding Four Two-Digit Numbers', gAdd4x2], ['Identifying Addition Strategies', gStratAdd], ['Subtracting 10 or 100 from a Number', gSubTenHundred], ['Subtracting from a Three-Digit Number', gSub3d], ['Subtracting from a Three-Digit Number That Contains Zeros', gSub3dZero], ['Identifying Subtraction Strategies', gStratSub], ['Adding Tens', gAddTens], ['Determining Whether Equations Involving Addition and Subtraction are True or False', gTrueFalse], ['Making True Equations Involving Addition and Subtraction', gMakeTrue]] },
  { id: 'pattern', name: 'Pattern Analysis', color: '#2fddb8', skills: [['Identify, describe, and create a numerical pattern resulting from repeating an operation.', gPattern]] },
  { id: 'time', name: 'Time', color: '#4a94db', skills: [['Telling Time to the Nearest Five Minutes', gTimeFive], ['Telling Time Before and After the Hour (Analog)', gBeforeAfter(true)], ['Telling Time Before and After the Hour (Digital)', gBeforeAfter(false)], ['Understanding A.M. and P.M.', gAmPm]] },
];
SK_CATS.forEach(c => c.skills = c.skills.map(([title, gen], i) => ({ id: `${c.id}-${i + 1}`, title, gen, cat: c })));
const SK_ALL = SK_CATS.flatMap(c => c.skills);

/* ---------- màn hình ---------- */
const skState = () => (mstate().skills = mstate().skills || {});
function skillHome() {
  setTop({ back: true, icon: '⬅', onBack: mathHome });
  const st = skState(), total = SK_ALL.length, done = SK_ALL.filter(s => st[s.id]?.done).length;
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Skill Trainer</h1><p>${done} of ${total} skills mastered</p></div></div>
    <div class="skcats">${SK_CATS.map(c => { const d = c.skills.filter(s => st[s.id]?.done).length; return `<button class="skcat" data-id="${c.id}" style="--c:${c.color}"><b>${c.name}</b><small>${d} / ${c.skills.length} mastered</small></button>`; }).join('')}</div></div>`;
  stage.querySelectorAll('.skcat').forEach(b => b.onclick = () => skillList(SK_CATS.find(c => c.id === b.dataset.id)));
}
function skillList(c) {
  setTop({ back: true, icon: '⬅', onBack: skillHome });
  const st = skState();
  stage.innerHTML = `<div class="card wide-card sklist"><h2 style="background:${c.color};color:#fff;padding:10px 18px;border-radius:14px;align-self:stretch">${c.name}</h2>
    ${c.skills.map(s => { const r = st[s.id]; return `<button class="skrow ${r?.done ? 'done' : ''}" data-id="${s.id}"><span>${s.title}</span><small>${r ? (r.done ? '✅ ' : '') + r.best + '%' : ''}</small></button>`; }).join('')}</div>`;
  stage.querySelectorAll('.skrow').forEach(b => b.onclick = () => skillRun(SK_ALL.find(s => s.id === b.dataset.id)));
}
async function skillRun(sk) {
  const ctx = { total: 0, miss: 0, stars: 0 };
  setTop({ back: true, icon: '⬅', onBack: () => skillList(sk.cat), progress: 0 });
  const qs = sk.gen();
  stage.innerHTML = `<div class="card"><h2>${sk.title}</h2><p class="hint">Get ready!</p></div>`; await sleep(900);
  for (let i = 0; i < qs.length; i++) await mathAsk(qs[i], ctx, i, qs.length);
  setProgress(1); skillFinish(sk, ctx);
}
function skillFinish(sk, ctx) {
  const T = mT(), acc = ctx.total ? 1 - ctx.miss / ctx.total : 1, mastered = acc >= .8, st = skState(), prev = st[sk.id] || { plays: 0, best: 0 };
  st[sk.id] = { plays: prev.plays + 1, best: Math.max(prev.best, Math.round(acc * 100)), done: prev.done || mastered }; save(); sfx.win();
  const list = sk.cat.skills, idx = list.indexOf(sk), nxt = list[idx + 1];
  stage.innerHTML = `<div class="card"><div class="em huge">${mastered ? '🏅' : MASCOT}</div><h1>${mastered ? 'Skill mastered!' : T.goodTry}</h1><p class="hint">${sk.title}</p>
    <p class="big">${'⭐'.repeat(Math.max(1, Math.round(acc * 3)))} ${Math.round(acc * 100)}%</p><p class="hint">${mastered ? 'You got 80% or more.' : 'Get 80% or more to master this skill. Try again!'}</p>
    <div class="row">${nxt ? `<button class="next" id="sknx">Next skill ➜</button>` : ''}<button class="next alt" id="skagain">${T.again}</button><button class="next alt" id="sklist">Skills 📋</button></div></div>`;
  burst($('.em.huge'));
  if (nxt) $('#sknx').onclick = () => skillRun(nxt); $('#skagain').onclick = () => skillRun(sk); $('#sklist').onclick = () => skillList(sk.cat);
}
