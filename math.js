'use strict';
/* Môn TOÁN LỚP 2 (Grade 2), bằng tiếng Anh với thuật ngữ như trong sách giáo khoa Mỹ (Big Ideas Math).
   15 chương theo mục lục sách Big Ideas Math Grade 2 (phụ huynh cung cấp) + 1 bài ôn tổng hợp; câu hỏi do ứng dụng tự soạn.
   Tên chương ở MT.units, biểu tượng/sticker ở MUNITS.
   Mỗi bài 12 câu: nhìn hình → tính; trả lời bằng chọn đáp án · bàn phím số · chạm vào hình.
   Sai lần 2 hiện gợi ý; sai lần 3 hiện đáp án. Tiến độ ở S.math (shared.js); các phép tính ≤ 20 được ôn lại giãn cách. */

const MT = {
  code: 'en-US', title: 'Math', pick: 'Grade 2 · Big Ideas Math — pick a chapter!', check: 'Check', next: 'Next ➜', again: 'Play again', menu: 'Lessons 🏠', nextUnit: 'Next lesson ➜',
  ok: ['Yes!', 'Great job!', 'Awesome!', 'Correct!'], retry: 'Try again 💪', look: "Let's check the picture: look at the numbers!", answerIs: 'The answer is',
  amazing: 'Amazing!', goodTry: 'Good try!', practiceMore: "Let's practise a little more!", sticker: 'You got a new sticker!',
  count: 'How many are there?', what: 'What number is shown?', evenOdd: 'Is {n} even or odd?', groups: '{g} equal groups of {k}. How many in all?',
  arrayTotal: 'How many are in the array?', arrayEq: 'Which equation matches the array?',
  add: 'Add. {a} + {b}', sub: 'Subtract. {a} − {b}', missing: 'Find the missing number.', doubles: 'Doubles! {a} + {a}', nearDoubles: 'Near doubles. {a} + {b}', makeTen: 'Make a ten. {a} + {b}',
  digitAt: 'What digit is in the {place} place of {n}?', expanded: 'Complete the expanded form.', digitValue: 'What is the value of the digit {d} in {n}?',
  skip: 'Count by {s}s. Which number is missing?', compare: 'Compare using <, >, or =.', greatest: 'Which number is the greatest?', least: 'Which number is the least?', moreLess: 'What is {w} {n}?',
  time: 'What time does the clock show?', money: 'How much money is shown? (in cents)', ampm: '{s} Is it a.m. or p.m.?',
  add3: 'Add. {a} + {b} + {c}', missingAdd: 'Find the missing number.', lengthIs: 'How long is the {o}? (in {u})', unitBest: 'Which unit is best to measure the length of a {thing}?', estimate: 'About how long is a {thing}?',
  wp: '{t}', dataRead: 'Look at the graph. How many {name}?', dataMost: 'Which has the most?', dataLeast: 'Which has the least?', dataMore: 'How many more {a} than {b}?', dataTotal: 'How many in all?',
  plotRead: 'How many are {v} centimeters long?', plotCommon: 'Which length is the most common?',
  sides: 'How many sides does this shape have?', vertices: 'How many vertices (corners) does this shape have?', shapeName: 'What is the name of this shape?',
  equalParts: 'Which shape is divided into {w}? (equal parts)', partName: 'The shape is divided into equal parts. What are the parts called?', squares: 'How many equal squares cover the rectangle?',
  units: ['Numbers and Arrays', 'Fluency and Strategies within 20', 'Addition to 100 Strategies', 'Fluently Add within 100', 'Subtraction to 100 Strategies', 'Fluently Subtract within 100',
    'Understand Place Value to 1,000', 'Count and Compare Numbers to 1,000', 'Add Numbers within 1,000', 'Subtract Numbers within 1,000', 'Measure and Estimate Lengths',
    'Solve Length Problems', 'Represent and Interpret Data', 'Money and Time', 'Identify and Partition Shapes', 'Mixed Review'],
};
const MUNITS = [
  { id: 1, icon: '🔲', sticker: '🐣' }, { id: 2, icon: '🔟', sticker: '🐥' }, { id: 3, icon: '➕', sticker: '🦆' }, { id: 4, icon: '⚡', sticker: '🦢' },
  { id: 5, icon: '➖', sticker: '🐸' }, { id: 6, icon: '🏃', sticker: '🦊' }, { id: 7, icon: '🧱', sticker: '🐲' }, { id: 8, icon: '⚖️', sticker: '🦄' },
  { id: 9, icon: '🚀', sticker: '🌟' }, { id: 10, icon: '🛰️', sticker: '🪐' }, { id: 11, icon: '📏', sticker: '🐛' }, { id: 12, icon: '🧵', sticker: '🦒' },
  { id: 13, icon: '📊', sticker: '🦉' }, { id: 14, icon: '🕒', sticker: '🏅' }, { id: 15, icon: '🔷', sticker: '💎' }, { id: 16, icon: '🏆', sticker: '👑' },
];

/* ---------- trạng thái ---------- */
const mstate = () => (S.math = S.math || { levels: {}, review: {} });
const mT = () => MT;
const fmt = (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const EM = ['🍎', '⭐', '🐟', '🚗', '🌸', '🐞', '🍪', '🎈', '🐥', '🍓', '🐢', '🍩'];
const emo = () => EM[ri(0, EM.length - 1)];
const MBOX = [1, 2, 4, 8, 16];
function mrecord(key, ok) {                                    // ôn tập giãn cách cho phép tính ≤ 20 (khoá m:a+b / m:a-b)
  const R = mstate().review, r = R[key] || { box: 0, due: 0 };
  r.box = ok ? Math.min(r.box + 1, 4) : 0; r.due = Date.now() + (ok ? MBOX[r.box] : 0.01) * DAY; R[key] = r; save();
}
const fkey = (a, op, b) => (a <= 20 && b <= 20 ? `m:${a}${op}${b}` : undefined);

/* ---------- hình minh hoạ ---------- */
function items(n, e, { numbered = false, crossed = 0, start = 0 } = {}) {
  let h = '';
  for (let i = 1; i <= n; i++) {
    const x = i > n - crossed;
    h += `<span class="mitem ${x ? 'x' : ''}">${e}${numbered && !x ? `<small>${start + i}</small>` : ''}</span>`;
  }
  return `<div class="group">${h}</div>`;
}
function tenFrame(n, numbered = false) {
  const frames = Math.max(1, Math.ceil(n / 10)); let h = '';
  for (let f = 0; f < frames; f++) {
    let cells = '';
    for (let c = 0; c < 10; c++) { const k = f * 10 + c + 1; cells += `<i class="tfc ${k <= n ? 'on' : ''}">${numbered && k <= n ? k : ''}</i>`; }
    h += `<div class="tf">${cells}</div>`;
  }
  return `<div class="tfs">${h}</div>`;
}
const base10 = (t, o, h = 0) => `<div class="b10"><div class="flats">${'<i class="flat"></i>'.repeat(h)}</div><div class="rods">${'<i class="rod"></i>'.repeat(t)}</div><div class="cubes">${'<i class="cube"></i>'.repeat(o)}</div></div>`;
const seq = (arr, miss) => `<div class="seq">${arr.map((v, i) => `<span class="sq ${i === miss ? 'q' : ''}">${i === miss ? '?' : v}</span>`).join('')}</div>`;
const eq = (a, op, b, r = '?') => `<div class="eq">${a} ${op} ${b} = ${r}</div>`;
const mrow = (...p) => `<div class="mrow">${p.join('')}</div>`;
const OP = s => `<span class="op">${s}</span>`;
const vert = (a, op, b) => `<div class="vert"><div>${a}</div><div>${op} ${b}</div><hr><div class="qm">?</div></div>`;
function pairs(n, e, numbered) {                                    // xếp thành cặp: số chẵn không thừa, số lẻ thừa 1
  let h = '';
  for (let i = 1; i <= n; i++) h += `<span class="mitem ${i === n && n % 2 ? 'odd1' : ''}">${e}${numbered ? `<small>${i}</small>` : ''}</span>`;
  return `<div class="pairs">${h}</div>`;
}
function groupsOf(g, k, e, numbered) {
  let h = '';
  for (let i = 0; i < g; i++) h += items(k, e, { numbered, start: i * k });
  return `<div class="mrow">${h}</div>`;
}
function arrayDots(r, c, numbered) {
  let h = '';
  for (let i = 0; i < r * c; i++) h += `<i class="adot">${numbered ? i + 1 : ''}</i>`;
  return `<div class="array" style="grid-template-columns:repeat(${c},38px)">${h}</div>`;
}
function clock(h, m) {
  const hr = ((h % 12) + m / 60) * 30, mn = m * 6, rad = d => d * Math.PI / 180;
  let nums = '', ticks = '';
  for (let i = 1; i <= 12; i++) { const a = rad(i * 30); nums += `<text x="${110 + 80 * Math.sin(a)}" y="${110 - 80 * Math.cos(a) + 8}" text-anchor="middle" font-size="24" font-weight="700" fill="#3b2a1a">${i}</text>`; }
  for (let i = 0; i < 60; i++) { const a = rad(i * 6), l = i % 5 ? 4 : 9; ticks += `<line x1="${110 + 100 * Math.sin(a)}" y1="${110 - 100 * Math.cos(a)}" x2="${110 + (100 - l) * Math.sin(a)}" y2="${110 - (100 - l) * Math.cos(a)}" stroke="#3b2a1a" stroke-width="${i % 5 ? 1.5 : 3}"/>`; }
  return `<svg class="clock" viewBox="0 0 220 220" width="230" height="230"><circle cx="110" cy="110" r="106" fill="#fff" stroke="#e06d20" stroke-width="6"/>${ticks}${nums}
    <line x1="110" y1="110" x2="${110 + 50 * Math.sin(rad(hr))}" y2="${110 - 50 * Math.cos(rad(hr))}" stroke="#3b2a1a" stroke-width="9" stroke-linecap="round"/>
    <line x1="110" y1="110" x2="${110 + 74 * Math.sin(rad(mn))}" y2="${110 - 74 * Math.cos(rad(mn))}" stroke="#ef5b5b" stroke-width="6" stroke-linecap="round"/><circle cx="110" cy="110" r="7" fill="#3b2a1a"/></svg>`;
}
const COIN = { 25: ['quarter', 'c25'], 10: ['dime', 'c10'], 5: ['nickel', 'c5'], 1: ['penny', 'c1'] };
const coins = list => `<div class="coins">${list.map(v => `<span class="coin ${COIN[v][1]}"><b>${v}¢</b><small>${COIN[v][0]}</small></span>`).join('')}</div>`;
const timeStr = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

function choices(ans, lo, hi, k = 3) {
  const set = new Set([ans]); let guard = 0;
  while (set.size < k && guard++ < 50) { const d = ri(1, 3) * (Math.random() < .5 ? -1 : 1), v = ans + d; if (v >= lo && v <= hi) set.add(v); }
  while (set.size < k) set.add(ri(lo, hi));
  return shuffle([...set]);
}
function nearChoices(n, k = 3) {                                    // đáp án gây nhầm: lệch 1 / 10 / 100
  const c = new Set([n]), cand = shuffle([n + 1, n - 1, n + 10, n - 10, n + 100, n - 100, n + 20]);
  for (const v of cand) { if (c.size >= k) break; if (v > 0 && v <= 999) c.add(v); }
  return shuffle([...c]);
}

/* ---------- bộ sinh câu hỏi ---------- */
// type: choice | pad | tapn | cmp ; pk: khoá prompt ; vis(numbered) ; ans (số hoặc chữ) ; opts ; key (ôn tập) ; hint (chữ gợi ý khi sai lần 2)
const padQ = (pk, vars, vis, ans, key, hint) => ({ type: 'pad', pk, vars, vis, ans, key, hint });
function U1() {
  const q = [];
  for (let i = 0; i < 4; i++) { const n = ri(2, 18), e = emo(); q.push({ type: 'choice', pk: 'evenOdd', vars: { n }, vis: num => pairs(n, e, num), ans: n % 2 ? 'Odd' : 'Even', opts: ['Even', 'Odd'], hint: 'Make pairs. If one is left over, the number is odd.' }); }
  for (let i = 0; i < 4; i++) { const g = ri(2, 5), k = [2, 3, 5][ri(0, 2)], e = emo(); q.push(padQ('groups', { g, k }, num => groupsOf(g, k, e, num), g * k, undefined, `Count by ${k}s: ${Array.from({ length: g }, (_, j) => (j + 1) * k).join(', ')}.`)); }
  for (let i = 0; i < 2; i++) { const r = ri(2, 4), c = ri(2, 5); q.push(padQ('arrayTotal', { r, c }, num => arrayDots(r, c, num), r * c, undefined, `${r} rows of ${c}: ${Array(r).fill(c).join(' + ')}.`)); }
  for (let i = 0; i < 2; i++) {
    const r = ri(2, 4), c = ri(2, 5), good = Array(r).fill(c).join(' + ');
    const bad = new Set([Array(r - 1).fill(c).join(' + ') || `${c}`, Array(r + 1).fill(c).join(' + '), `${r} + ${c}`]); bad.delete(good);
    q.push({ type: 'choice', pk: 'arrayEq', vis: num => arrayDots(r, c, num), ans: good, opts: shuffle([good, ...[...bad].slice(0, 2)]), hint: 'Add the number in each row.' });
  }
  return q;
}
function U2() {
  const q = [];
  for (let i = 0; i < 3; i++) { const a = ri(2, 9); q.push(padQ('doubles', { a }, num => mrow(tenFrame(a, num), OP('+'), tenFrame(a, num)) + eq(a, '+', a), 2 * a, fkey(a, '+', a))); }
  for (let i = 0; i < 3; i++) { const a = ri(3, 9), b = a + 1; q.push(padQ('nearDoubles', { a, b }, num => mrow(tenFrame(a, num), OP('+'), tenFrame(b, num)) + eq(a, '+', b), a + b, fkey(a, '+', b), `${a} + ${a} = ${2 * a}, then add 1 more.`)); }
  for (let i = 0; i < 3; i++) { const a = ri(7, 9), b = ri(11 - a, 9); q.push(padQ('makeTen', { a, b }, num => mrow(tenFrame(a, num), OP('+'), tenFrame(b, num)) + eq(a, '+', b), a + b, fkey(a, '+', b), `Move ${10 - a} to make a ten: 10 + ${b - (10 - a)}.`)); }
  for (let i = 0; i < 3; i++) { const a = ri(11, 18), b = ri(a - 9 > 2 ? a - 9 : 3, 9); q.push(padQ('sub', { a, b }, () => tenFrame(a) + eq(a, '−', b), a - b, fkey(a, '-', b), `Subtract to 10 first, then subtract the rest.`)); }
  const m = ri(0, 2);
  const a = ri(5, 9), c = ri(a + 4, 18); q[9 + m] = padQ('missing', {}, () => `<div class="eq">${a} + <span class="qm">?</span> = ${c}</div>`, c - a, fkey(a, '+', c - a));
  return q;
}
// cộng/trừ nhiều chữ số: dạng cột dọc như trong sách
function addP(a, b, withBlocks, regroupHint) {
  return padQ('add', { a, b }, () => (withBlocks ? mrow(base10(Math.floor(a / 10) % 10, a % 10, Math.floor(a / 100)), OP('+'), base10(Math.floor(b / 10) % 10, b % 10, Math.floor(b / 100))) : '') + vert(a, '+', b), a + b, fkey(a, '+', b),
    regroupHint ? 'Add the ones first. Regroup 10 ones as 1 ten.' : 'Add the ones first, then add the tens.');
}
function subP(a, b, withBlocks, regroupHint) {
  return padQ('sub', { a, b }, () => (withBlocks ? base10(Math.floor(a / 10) % 10, a % 10, Math.floor(a / 100)) : '') + vert(a, '−', b), a - b, fkey(a, '-', b),
    regroupHint ? 'Not enough ones? Regroup 1 ten as 10 ones.' : 'Subtract the ones first, then subtract the tens.');
}
function U3() {
  const q = [];
  for (let i = 0; i < 2; i++) { const t = ri(1, 8), o = ri(0, 8), b = ri(1, 9 - o); q.push(addP(t * 10 + o, b, true)); }
  for (let i = 0; i < 2; i++) { const a = ri(1, 5) * 10, b = ri(1, (90 - a) / 10) * 10; q.push(addP(a, b, true)); }
  for (let i = 0; i < 3; i++) { const a = ri(1, 4) * 10 + ri(0, 4), b = ri(1, 4) * 10 + ri(0, 4); q.push(addP(a, b, true)); }
  for (let i = 0; i < 5; i++) { let a, b; do { a = ri(11, 79); b = ri(11, 79); } while (a % 10 + b % 10 < 10 || a + b > 100); q.push(addP(a, b, true, true)); }
  return q;
}
function U4() {
  const q = [];
  for (let i = 0; i < 2; i++) { const t = ri(1, 9), o = ri(2, 9), b = ri(1, o); q.push(subP(t * 10 + o, b, true)); }
  for (let i = 0; i < 2; i++) { const a = ri(2, 9) * 10, b = ri(1, a / 10 - 1) * 10; q.push(subP(a, b, true)); }
  for (let i = 0; i < 3; i++) { const a = ri(4, 9) * 10 + ri(3, 9), b = ri(1, Math.floor(a / 10) - 1) * 10 + ri(0, a % 10); q.push(subP(a, b, true)); }
  for (let i = 0; i < 5; i++) { let a, b; do { a = ri(21, 99); b = ri(11, 89); } while (b >= a || a % 10 >= b % 10); q.push(subP(a, b, true, true)); }
  return q;
}
function U5() {
  const q = [], mk = () => [ri(1, 9), ri(0, 9), ri(0, 9)];
  for (let i = 0; i < 4; i++) { const [h, t, o] = mk(), n = h * 100 + t * 10 + o; q.push({ type: 'choice', pk: 'what', vis: () => base10(t, o, h), ans: n, opts: nearChoices(n), hint: 'Count the hundreds, then the tens, then the ones.' }); }
  for (let i = 0; i < 3; i++) {
    const [h, t, o] = mk(), n = h * 100 + t * 10 + o, pl = ['hundreds', 'tens', 'ones'][i], ans = [h, t, o][i];
    q.push(padQ('digitAt', { place: pl, n }, () => `<div class="eq">${n}</div>`, ans, undefined, `${pl} place: ${['first digit', 'middle digit', 'last digit'][i]}.`));
  }
  for (let i = 0; i < 3; i++) { const [h, t, o] = mk(), n = h * 100 + t * 10 + o; q.push(padQ('expanded', {}, () => `<div class="eq">${h * 100} + ${t * 10} + ${o} = <span class="qm">?</span></div>`, n, undefined, 'Put the hundreds, tens and ones together.')); }
  for (let i = 0; i < 2; i++) {
    const h = ri(1, 9), t = ri(1, 9), o = ri(1, 9), n = h * 100 + t * 10 + o, p = ri(0, 2), d = [h, t, o][p];
    q.push({ type: 'choice', pk: 'digitValue', vars: { d, n }, vis: () => `<div class="eq">${n}</div>`, ans: d * [100, 10, 1][p], opts: shuffle([d, d * 10, d * 100]), hint: 'Is the digit in the hundreds, tens, or ones place?' });
  }
  return q;
}
function U6() {
  const q = [];
  [5, 10, 100].forEach(s => {
    const start = s === 100 ? ri(1, 6) * 100 : s === 10 ? ri(1, 90) * 10 : ri(1, 150) * 5, arr = [0, 1, 2, 3].map(k => start + k * s), m = ri(1, 3);
    q.push({ type: 'choice', pk: 'skip', vars: { s }, vis: () => seq(arr, m), ans: arr[m], opts: choices(arr[m], 1, 999) });
  });
  for (let i = 0; i < 4; i++) {
    let a = ri(100, 999), b = i === 3 ? a : (Math.random() < .5 ? a + ri(1, 40) : a - ri(1, 40)); if (b < 100 || b > 999) b = a + 7 > 999 ? a - 7 : a + 7;
    q.push({ type: 'choice', pk: 'compare', vis: () => `<div class="cmprow"><span>${a}</span><span class="qm">?</span><span>${b}</span></div>`, ans: a > b ? '>' : a < b ? '<' : '=', opts: ['<', '=', '>'], hint: 'Compare the hundreds first. If they match, compare the tens.' });
  }
  for (let i = 0; i < 2; i++) {
    const s = new Set(); while (s.size < 3) s.add(ri(100, 999)); const arr = [...s], g = i === 0;
    q.push({ type: 'choice', pk: g ? 'greatest' : 'least', vis: () => `<div class="cmprow">${arr.map(v => `<span>${v}</span>`).join('')}</div>`, ans: g ? Math.max(...arr) : Math.min(...arr), opts: arr, hint: 'Compare the hundreds digit first.' });
  }
  for (let i = 0; i < 3; i++) {
    const kind = [['10 more than', 10], ['10 less than', -10], ['100 more than', 100], ['100 less than', -100]][ri(0, 3)];
    const n = ri(200, 800) + ri(0, 9); q.push(padQ('moreLess', { w: kind[0], n }, () => `<div class="eq">${kind[0]} ${n}</div>`, n + kind[1], undefined, kind[1] % 100 === 0 ? 'Only the hundreds digit changes.' : 'Only the tens digit changes.'));
  }
  return q;
}
function U7() {
  const q = [];
  for (let i = 0; i < 3; i++) { const a = ri(1, 5) * 100, b = ri(1, 4) * 100; q.push(addP(a, b)); }
  for (let i = 0; i < 3; i++) { const a = ri(1, 7) * 100 + ri(1, 5) * 10 + ri(0, 4), b = ri(0, 2) * 100 + ri(1, 3) * 10 + ri(0, 4); q.push(addP(a, b)); }
  for (let i = 0; i < 6; i++) { let a, b; do { a = ri(101, 899); b = ri(11, 599); } while (a + b > 1000 || (a % 10 + b % 10 < 10 && Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 < 10)); q.push(addP(a, b, false, true)); }
  return q;
}
function U8() {
  const q = [];
  for (let i = 0; i < 3; i++) { const a = ri(3, 9) * 100, b = ri(1, a / 100 - 1) * 100; q.push(subP(a, b)); }
  for (let i = 0; i < 3; i++) { const a = ri(3, 9) * 100 + ri(4, 9) * 10 + ri(4, 9), b = ri(1, 2) * 100 + ri(1, 3) * 10 + ri(0, 3); q.push(subP(a, b)); }
  for (let i = 0; i < 6; i++) { let a, b; do { a = ri(201, 999); b = ri(11, 799); } while (b >= a || (a % 10 >= b % 10 && Math.floor(a / 10) % 10 >= Math.floor(b / 10) % 10)); q.push(subP(a, b, false, true)); }
  return q;
}
/* ---------- hình mới: thước kẻ, mô hình thanh, biểu đồ, line plot, tiền giấy, hình học ---------- */
function ruler(unit, max, start, end, label) {
  const ppu = 46, x0 = 26, W = max * ppu + 52; let t = '';
  for (let i = 0; i <= max; i++) { const x = x0 + i * ppu; t += `<line x1="${x}" y1="72" x2="${x}" y2="96" stroke="#3b2a1a" stroke-width="2.5"/><text x="${x}" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#3b2a1a">${i}</text>`; }
  const bx = x0 + start * ppu, bw = (end - start) * ppu;
  return `<svg class="ruler" viewBox="0 0 ${W} 126" width="${W}" height="126"><rect x="${x0 - 14}" y="66" width="${max * ppu + 28}" height="42" rx="6" fill="#fff0d6" stroke="#e06d20" stroke-width="3"/>${t}
    <rect x="${bx}" y="20" width="${bw}" height="34" rx="8" fill="#ffb84d" stroke="#e06d20" stroke-width="3"/><text x="${bx + bw / 2}" y="43" text-anchor="middle" font-size="18" font-weight="700" fill="#3b2a1a">${label}</text>
    <text x="${W - 6}" y="16" text-anchor="end" font-size="15" font-weight="700" fill="#e06d20">${unit}</text></svg>`;
}
// mô hình thanh: mỗi hàng gồm các đoạn {v, t, c}; độ rộng theo tỉ lệ so với scale
const barRows = (rows, scale) => `<div class="bars">${rows.map(r => `<div class="brow"><span class="bname">${r.name || ''}</span>${r.parts.map(p => `<div class="bseg ${p.c || ''}" style="width:${Math.max(8, p.v / scale * 100)}%">${p.t}</div>`).join('')}</div>`).join('')}</div>`;
const DATASETS = [
  [['🍎', 'apples'], ['🍌', 'bananas'], ['🍇', 'grapes'], ['🍊', 'oranges']],
  [['🐶', 'dogs'], ['🐱', 'cats'], ['🐟', 'fish'], ['🐰', 'rabbits']],
  [['⚽', 'soccer balls'], ['🏀', 'basketballs'], ['⚾', 'baseballs'], ['🎾', 'tennis balls']],
];
function mkData() {
  const ds = DATASETS[ri(0, DATASETS.length - 1)], counts = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
  return { cats: ds, counts };
}
function barGraph(d) {
  const H = 22, max = Math.max(...d.counts) + 1; let y = '';
  for (let v = max; v >= 0; v--) y += `<div class="yl" style="height:${H}px">${v}</div>`;
  return `<div class="bgraph"><div class="yaxis">${y}</div><div class="plot" style="height:${max * H}px;background-size:100% ${H}px">${d.counts.map((c, i) => `<div class="bcol"><div class="bar" style="height:${c * H}px"></div></div>`).join('')}</div></div>
    <div class="bgl">${d.cats.map(c => `<span>${c[0]}<small>${c[1]}</small></span>`).join('')}</div>`;
}
const pictureGraph = d => `<div class="pgraph">${d.cats.map((c, i) => `<div class="prow2"><span class="pn">${c[0]} ${c[1]}</span><span class="pe">${c[0].repeat(d.counts[i])}</span></div>`).join('')}</div><p class="pkey">Each ${d.cats[0][0]} = 1</p>`;
function linePlot(vals, lo, hi) {
  const cnt = {}; vals.forEach(v => cnt[v] = (cnt[v] || 0) + 1);
  const n = hi - lo + 1, W = n * 58 + 40; let t = '';
  for (let v = lo; v <= hi; v++) { const x = 30 + (v - lo) * 58; t += `<line x1="${x}" y1="146" x2="${x}" y2="156" stroke="#3b2a1a" stroke-width="2.5"/><text x="${x}" y="178" text-anchor="middle" font-size="20" font-weight="700">${v}</text>`; for (let j = 0; j < (cnt[v] || 0); j++) t += `<text x="${x}" y="${136 - j * 26}" text-anchor="middle" font-size="26" font-weight="700" fill="#e06d20">X</text>`; }
  return `<svg class="lplot" viewBox="0 0 ${W} 200" width="${W}" height="200"><line x1="12" y1="148" x2="${W - 12}" y2="148" stroke="#3b2a1a" stroke-width="3"/>${t}<text x="${W / 2}" y="198" text-anchor="middle" font-size="16" fill="#6b5b4a">Length (cm)</text></svg>`;
}
const bill = n => `<span class="bill b${n}"><b>$${n}</b></span>`;
function poly(n, k) {                                                  // đa giác (k: kiểu cho hình 4 cạnh)
  const cx = 60, cy = 60, r = 48, rot = ri(0, 359); let pts;
  if (n === 4) pts = [[22, 36], [98, 36], [98, 84], [22, 84]].map(p => k ? p : [p[0] + (p[1] - 60) * 0, p[1]]);
  if (n === 4 && k === 2) pts = [[36, 22], [84, 22], [84, 98], [36, 98]];
  if (n === 4 && k === 3) pts = [[60, 12], [108, 60], [60, 108], [12, 60]];
  if (n !== 4) pts = Array.from({ length: n }, (_, i) => { const a = (rot + i * 360 / n) * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; });
  return `<svg class="shape" viewBox="0 0 120 120" width="150" height="150"><polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="#9ed0ff" stroke="#3b82d6" stroke-width="4" stroke-linejoin="round"/></svg>`;
}
function rectParts(cuts, w = 150, h = 100) {
  return `<svg class="shape" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="#ffe0b3" stroke="#e06d20" stroke-width="4"/>${cuts.map(f => `<line x1="${3 + f * (w - 6)}" y1="3" x2="${3 + f * (w - 6)}" y2="${h - 3}" stroke="#e06d20" stroke-width="4"/>`).join('')}</svg>`;
}
function circleParts(n) {
  const ang = { 2: [90], 3: [90, 210, 330], 4: [0, 90] }[n]; const L = ang.map(a => { const r = a * Math.PI / 180; return `<line x1="60" y1="60" x2="${60 + 52 * Math.sin(r)}" y2="${60 - 52 * Math.cos(r)}" stroke="#e06d20" stroke-width="4"/>` + (n !== 3 ? `<line x1="60" y1="60" x2="${60 - 52 * Math.sin(r)}" y2="${60 + 52 * Math.cos(r)}" stroke="#e06d20" stroke-width="4"/>` : ''); }).join('');
  return `<svg class="shape" viewBox="0 0 120 120" width="140" height="140"><circle cx="60" cy="60" r="52" fill="#ffe0b3" stroke="#e06d20" stroke-width="4"/>${L}</svg>`;
}
const gridSquares = (r, c) => `<div class="sqgrid" style="grid-template-columns:repeat(${c},44px)">${'<i></i>'.repeat(r * c)}</div>`;

/* ---------- các chương còn lại ---------- */
function addFluent(a, b) { return padQ('add', { a, b }, () => eq(a, '+', b), a + b, fkey(a, '+', b), a % 10 + b % 10 >= 10 ? 'Add the ones, regroup, then add the tens.' : 'Add the tens, then add the ones.'); }
function subFluent(a, b) { return padQ('sub', { a, b }, () => eq(a, '−', b), a - b, fkey(a, '-', b), a % 10 < b % 10 ? 'Regroup 1 ten as 10 ones, then subtract.' : 'Subtract the tens, then subtract the ones.'); }
function UFA() {                                                       // Chapter 4: Fluently Add within 100
  const q = [];
  for (let i = 0; i < 4; i++) { let a, b; do { a = ri(11, 79); b = ri(11, 79); } while (a % 10 + b % 10 > 9 || a + b > 100); q.push(addFluent(a, b)); }
  for (let i = 0; i < 4; i++) { let a, b; do { a = ri(11, 79); b = ri(11, 79); } while (a % 10 + b % 10 < 10 || a + b > 100); q.push(addFluent(a, b)); }
  for (let i = 0; i < 2; i++) { const a = ri(10, 60), c = ri(a + 10, 99); q.push({ type: 'pad', pk: 'missingAdd', vars: {}, vis: () => `<div class="eq">${a} + <span class="qm">?</span> = ${c}</div>`, ans: c - a, hint: 'Think: what do I add to get there? Subtract to check.', meta: { a, c } }); }
  for (let i = 0; i < 2; i++) { const a = ri(10, 40), b = ri(10, 30), c = ri(5, 25); q.push({ type: 'pad', pk: 'add3', vars: { a, b, c }, vis: () => `<div class="eq">${a} + ${b} + ${c} = <span class="qm">?</span></div>`, ans: a + b + c, hint: 'Add two numbers first, then add the third.' }); }
  return q;
}
function UFS() {                                                       // Chapter 6: Fluently Subtract within 100
  const q = [];
  for (let i = 0; i < 4; i++) { let a, b; do { a = ri(31, 99); b = ri(11, 89); } while (b >= a || a % 10 < b % 10); q.push(subFluent(a, b)); }
  for (let i = 0; i < 4; i++) { let a, b; do { a = ri(31, 99); b = ri(11, 89); } while (b >= a || a % 10 >= b % 10); q.push(subFluent(a, b)); }
  for (let i = 0; i < 2; i++) { const a = ri(40, 99), c = ri(5, a - 10); q.push({ type: 'pad', pk: 'missingAdd', vars: {}, vis: () => `<div class="eq">${a} − <span class="qm">?</span> = ${c}</div>`, ans: a - c, hint: 'Think: how much do I take away? Add to check.', meta: { a, c, sub: 1 } }); }
  for (let i = 0; i < 2; i++) { const a = ri(5, 9) * 10, b = ri(1, a / 10 - 1) * 10 + ri(0, 9); q.push(subFluent(a, b)); }
  return q;
}
function ULEN() {                                                      // Chapter 11: Measure and Estimate Lengths
  const q = [], O = ['pencil', 'crayon', 'ribbon', 'leaf', 'key', 'worm', 'straw', 'stick'], pk = () => O[ri(0, O.length - 1)];
  for (let i = 0; i < 3; i++) { const o = pk(), L = ri(3, 11); q.push(padQ('lengthIs', { o, u: 'centimeters' }, () => ruler('cm', 12, 0, L, o), L, undefined, 'Line up the left end with 0. Read the number at the right end.')); }
  for (let i = 0; i < 2; i++) { const o = pk(), L = ri(2, 10); q.push(padQ('lengthIs', { o, u: 'inches' }, () => ruler('in', 12, 0, L, o), L, undefined, 'Line up the left end with 0. Read the number at the right end.')); }
  for (const [u, un] of [['cm', 'centimeters'], ['in', 'inches']]) { const o = pk(), s = ri(1, 4), L = ri(3, 7); q.push(padQ('lengthIs', { o, u: un }, () => ruler(u, 12, s, s + L, o), L, undefined, `It starts at ${s}, not 0. Count the units from the left end: ${s + L} − ${s}.`)); }
  const UQ = [['pencil', 'inches', ['inches', 'feet', 'yards']], ['football field', 'yards', ['inches', 'feet', 'yards']], ['door', 'feet', ['inches', 'feet', 'yards']], ['crayon', 'centimeters', ['centimeters', 'meters']], ['classroom', 'meters', ['centimeters', 'meters']], ['bus', 'meters', ['centimeters', 'meters']]];
  shuffle(UQ).slice(0, 2).forEach(([thing, ans, opts]) => q.push({ type: 'choice', pk: 'unitBest', vars: { thing }, ans, opts: shuffle(opts), hint: 'Small things use small units. Big things use big units.' }));
  const EST = [['crayon', '9 centimeters', ['90 centimeters', '9 meters']], ['pencil', '7 inches', ['7 feet', '70 inches']], ['door', '7 feet', ['7 inches', '70 feet']], ['classroom', '10 meters', ['10 centimeters', '1 meter']], ['paper clip', '3 centimeters', ['30 centimeters', '3 meters']], ['bed', '6 feet', ['6 inches', '60 feet']]];
  shuffle(EST).slice(0, 3).forEach(([thing, ans, bad]) => q.push({ type: 'choice', pk: 'estimate', vars: { thing }, ans, opts: shuffle([ans, ...bad]), hint: 'Think about how big your hand or a door is.' }));
  return q;
}
function ULP() {                                                       // Chapter 12: Solve Length Problems
  const q = [], U = [['centimeters', 40], ['inches', 40], ['feet', 30], ['meters', 30]], N = ['ribbon', 'rope', 'string', 'snake', 'path', 'board'];
  const pu = () => U[ri(0, 3)], pn = () => N[ri(0, N.length - 1)];
  for (let i = 0; i < 4; i++) { const [u, m] = pu(), p1 = ri(8, m), p2 = ri(8, m), o = pn(); q.push({ type: 'pad', pk: 'wp', vars: { t: `A ${o} has two parts. One part is ${p1} ${u} long and the other is ${p2} ${u} long. How long is the ${o} in all?` }, vis: () => barRows([{ parts: [{ v: p1, t: p1, c: 'a' }, { v: p2, t: p2, c: 'b' }] }, { parts: [{ v: p1 + p2, t: '?', c: 'q' }] }], p1 + p2), ans: p1 + p2, hint: 'Put the parts together: add.', meta: { k: 'sum', p1, p2 } }); }
  for (let i = 0; i < 4; i++) { const [u, m] = pu(), s = ri(8, m), d = ri(5, 25), l = s + d, a = pn(); let b = pn(); if (b === a) b = 'stick'; q.push({ type: 'pad', pk: 'wp', vars: { t: `The ${a} is ${l} ${u} long. The ${b} is ${s} ${u} long. How much longer is the ${a}?` }, vis: () => barRows([{ name: a, parts: [{ v: l, t: l, c: 'a' }] }, { name: b, parts: [{ v: s, t: s, c: 'b' }, { v: d, t: '?', c: 'q' }] }], l), ans: d, hint: 'Compare the two lengths: subtract the shorter from the longer.', meta: { k: 'diff', l, s } }); }
  for (let i = 0; i < 2; i++) { const [u, m] = pu(), t = ri(30, 90), c = ri(8, t - 8), o = pn(); q.push({ type: 'pad', pk: 'wp', vars: { t: `A ${o} is ${t} ${u} long. You cut off ${c} ${u}. How long is the ${o} now?` }, vis: () => barRows([{ parts: [{ v: t, t, c: 'a' }] }, { parts: [{ v: t - c, t: '?', c: 'q' }, { v: c, t: c, c: 'cut' }] }], t), ans: t - c, hint: 'Take away the piece you cut off: subtract.', meta: { k: 'cut', t, c } }); }
  for (let i = 0; i < 2; i++) { const [u, m] = pu(), t = ri(30, 90), p = ri(8, t - 8), o = pn(); q.push({ type: 'pad', pk: 'wp', vars: { t: `A ${o} is ${t} ${u} long. One piece is ${p} ${u}. How long is the other piece?` }, vis: () => barRows([{ parts: [{ v: t, t, c: 'a' }] }, { parts: [{ v: p, t: p, c: 'b' }, { v: t - p, t: '?', c: 'q' }] }], t), ans: t - p, hint: 'The whole minus one part is the other part.', meta: { k: 'cut', t, c: p } }); }
  return q;
}
function UDATA() {                                                     // Chapter 13: Represent and Interpret Data
  const q = [], nm = (d, i) => d.cats[i][1];
  const mkRead = (d, graph) => { const i = ri(0, 3); return { type: 'pad', pk: 'dataRead', vars: { name: nm(d, i) }, vis: () => graph(d), ans: d.counts[i], hint: 'Find the name, then read the number.', meta: { d, i } }; };
  const mkMost = (d, graph, most) => { const k = d.counts.indexOf(most ? Math.max(...d.counts) : Math.min(...d.counts)); return { type: 'choice', pk: most ? 'dataMost' : 'dataLeast', vis: () => graph(d), ans: nm(d, k), opts: shuffle(d.cats.map(c => c[1])), hint: most ? 'Find the tallest bar (or the longest row).' : 'Find the shortest bar (or the shortest row).', meta: { d, most } }; };
  const mkMore = (d, graph) => { const [i, j] = shuffle([0, 1, 2, 3]).slice(0, 2).sort((a, b) => d.counts[b] - d.counts[a]); return { type: 'pad', pk: 'dataMore', vars: { a: nm(d, i), b: nm(d, j) }, vis: () => graph(d), ans: d.counts[i] - d.counts[j], hint: 'Subtract the smaller number from the bigger number.', meta: { d, i, j } }; };
  const mkTotal = (d, graph) => ({ type: 'pad', pk: 'dataTotal', vars: {}, vis: () => graph(d), ans: d.counts.reduce((x, y) => x + y, 0), hint: 'Add all the numbers.', meta: { d, total: 1 } });
  let d;
  for (let i = 0; i < 2; i++) { d = mkData(); q.push(mkRead(d, barGraph)); }
  d = mkData(); q.push(mkMost(d, barGraph, true)); d = mkData(); q.push(mkMost(d, barGraph, false));
  d = mkData(); q.push(mkMore(d, barGraph)); d = mkData(); q.push(mkTotal(d, barGraph));
  d = mkData(); q.push(mkRead(d, pictureGraph)); d = mkData(); q.push(mkMore(d, pictureGraph)); d = mkData(); q.push(mkTotal(d, pictureGraph));
  const lp = () => { const n = ri(9, 12), vals = Array.from({ length: n }, () => ri(5, 9)); return vals; };
  let vals = lp(), v = vals[ri(0, vals.length - 1)]; q.push({ type: 'pad', pk: 'plotRead', vars: { v }, vis: () => linePlot(vals, 4, 10), ans: vals.filter(x => x === v).length, hint: `Count the X marks above ${v}.`, meta: { vals, v } });
  do { vals = lp(); const c = {}; vals.forEach(x => c[x] = (c[x] || 0) + 1); var top = Object.entries(c).sort((a, b) => b[1] - a[1]); } while (top.length > 1 && top[0][1] === top[1][1]);
  const V = vals.slice(), t0 = +top[0][0]; q.push({ type: 'choice', pk: 'plotCommon', vis: () => linePlot(V, 4, 10), ans: t0, opts: shuffle([...new Set([t0, ...shuffle([4, 5, 6, 7, 8, 9, 10].filter(x => x !== t0)).slice(0, 2)])]), hint: 'The tallest stack of X marks is the most common.', meta: { vals: V, common: t0 } });
  vals = lp(); const V2 = vals.slice(); q.push({ type: 'pad', pk: 'dataTotal', vars: {}, vis: () => linePlot(V2, 4, 10), ans: V2.length, hint: 'Count every X.', meta: { vals: V2, count: 1 } });
  return q;
}
function UMT() {                                                       // Chapter 14: Money and Time
  const q = [], H = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const tq = (h, m) => {
    const ans = timeStr(h, m), set = new Set([ans]);
    [timeStr(h, (m + 5) % 60), timeStr(h, (m + 55) % 60), timeStr(h % 12 + 1, m), timeStr((h + 10) % 12 + 1, m), timeStr(h, m === 0 ? 30 : 0), timeStr(m / 5 || 12, h * 5 % 60)].forEach(v => set.size < 3 && set.add(v));
    return { type: 'choice', pk: 'time', vis: () => clock(h, m), ans, opts: shuffle([...set]), hint: 'The short hand shows the hour. The long hand shows the minutes (count by 5s).' };
  };
  q.push(tq(H[ri(0, 11)], 0), tq(H[ri(0, 11)], 30), tq(H[ri(0, 11)], ri(1, 5) * 5), tq(H[ri(0, 11)], ri(6, 11) * 5));
  const AM = [['You eat breakfast at 7:00.', 'a.m.'], ['You go to bed at 8:00 at night.', 'p.m.'], ['Recess is at 10:00 in the morning.', 'a.m.'], ['You eat dinner at 6:00 in the evening.', 'p.m.'], ['You wake up at 6:30 in the morning.', 'a.m.'], ['You see the stars at 9:00 at night.', 'p.m.']];
  shuffle(AM).slice(0, 2).forEach(([s, ans]) => q.push({ type: 'choice', pk: 'ampm', vars: { s }, ans, opts: ['a.m.', 'p.m.'], hint: 'a.m. is from midnight to noon. p.m. is from noon to midnight.' }));
  for (let i = 0; i < 3; i++) {
    const pool = i === 0 ? [10, 5, 1] : [25, 10, 5, 1], n = ri(3, 6), list = Array.from({ length: n }, () => pool[ri(0, pool.length - 1)]).sort((a, b) => b - a), tot = list.reduce((x, y) => x + y, 0);
    q.push(padQ('money', {}, () => coins(list), tot, undefined, 'Start with the biggest coin and count on: ' + list.map(v => v + '¢').join(', ') + '.'));
  }
  for (let i = 0; i < 3; i++) {
    const bills = i === 0 ? [1] : [5, 1].slice(0, ri(1, 2)), list = Array.from({ length: ri(2, 4) }, () => [25, 10, 5][ri(0, 2)]).sort((a, b) => b - a), tot = bills.reduce((x, y) => x + y * 100, 0) + list.reduce((x, y) => x + y, 0);
    q.push(padQ('money', {}, () => `<div class="coins">${bills.map(bill).join('')}</div>` + coins(list), tot, undefined, '$1 = 100¢. Count the dollars first, then the coins.'));
  }
  return q;
}
function USHAPE() {                                                    // Chapter 15: Identify and Partition Shapes
  const q = [], NAME = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon' };
  for (let i = 0; i < 2; i++) { const n = ri(3, 6), k = n === 4 ? ri(1, 3) : 0; q.push({ type: 'choice', pk: 'sides', vis: () => poly(n, k), ans: n, opts: [3, 4, 5, 6], hint: 'Count each straight side. Mark where you start.' }); }
  { const n = ri(3, 6), k = n === 4 ? ri(1, 3) : 0; q.push({ type: 'choice', pk: 'vertices', vis: () => poly(n, k), ans: n, opts: [3, 4, 5, 6], hint: 'A vertex is a corner. A polygon has as many corners as sides.' }); }
  for (let i = 0; i < 2; i++) { const n = ri(3, 6), k = n === 4 ? ri(1, 3) : 0, bad = shuffle([3, 4, 5, 6].filter(x => x !== n)).slice(0, 2); q.push({ type: 'choice', pk: 'shapeName', vis: () => poly(n, k), ans: NAME[n], opts: shuffle([n, ...bad].map(x => NAME[x])), hint: 'tri = 3, quad = 4, penta = 5, hexa = 6.' }); }
  const W = { 2: 'halves', 3: 'thirds', 4: 'fourths' }, EQ = { 2: [.5], 3: [1 / 3, 2 / 3], 4: [.25, .5, .75] }, UN = { 2: [.3], 3: [.2, .7], 4: [.15, .45, .8] };
  for (let i = 0; i < 3; i++) {
    const n = ri(2, 4), others = [2, 3, 4].filter(x => x !== n), m = others[ri(0, 1)];
    const opts = shuffle([rectParts(EQ[n]), rectParts(UN[n]), rectParts(EQ[m])]);
    q.push({ type: 'pickvis', pk: 'equalParts', vars: { w: W[n] }, optsHTML: opts, ans: opts.indexOf(rectParts(EQ[n])), hint: 'Equal parts are the same size. Count the parts too.', meta: { n } });
  }
  for (let i = 0; i < 2; i++) { const n = ri(2, 4), circle = Math.random() < .5; q.push({ type: 'choice', pk: 'partName', vis: () => circle ? circleParts(n) : rectParts(EQ[n]), ans: W[n], opts: ['halves', 'thirds', 'fourths'], hint: '2 equal parts = halves, 3 = thirds, 4 = fourths.' }); }
  for (let i = 0; i < 2; i++) { const r = ri(2, 4), c = ri(2, 5); q.push(padQ('squares', { r, c }, num => gridSquares(r, c), r * c, undefined, `${r} rows of ${c}: ${Array(r).fill(c).join(' + ')}.`)); }
  return q;
}
function UMIX() {
  const pool = [...U2(), ...U3(), ...UFA(), ...U4(), ...UFS(), ...U5(), ...U6(), ...U7(), ...U8(), ...ULEN(), ...ULP(), ...UDATA(), ...UMT(), ...USHAPE()];
  return shuffle(pool).slice(0, 12);
}
const MGEN = { 1: U1, 2: U2, 3: U3, 4: UFA, 5: U4, 6: UFS, 7: U5, 8: U6, 9: U7, 10: U8, 11: ULEN, 12: ULP, 13: UDATA, 14: UMT, 15: USHAPE, 16: UMIX };

function qFromKey(k) {
  const m = k.match(/^m:(\d+)([+-])(\d+)$/); if (!m) return null; const a = +m[1], b = +m[3];
  return m[2] === '+' ? padQ('add', { a, b }, () => eq(a, '+', b), a + b, k) : padQ('sub', { a, b }, () => eq(a, '−', b), a - b, k);
}

/* ---------- hỏi một câu ---------- */
let mathCur = null;
function mathAsk(q, ctx, n, total) {
  mathCur = q;
  return new Promise(resolve => {
    const T = mT(), prompt = fmt(T[q.pk], q.vars);
    let wrong = 0, numbered = false, val = '', done = false; const sel = new Set();
    const say = () => speak(prompt.replace(/<[^>]+>/g, '').replace(/\+/g, ' plus ').replace(/−/g, ' minus ').replace(/</g, ' less than ').replace(/>/g, ' greater than ').replace(/¢/g, ' cents'), .85, T.code);
    const tapGrid = () => {
      const { total: tt, pre, emoji } = q.tap; let h = '';
      for (let i = 0; i < tt; i++) h += i < pre ? `<span class="tapc pre">${emoji === '●' ? '' : emoji}</span>` : `<button class="tapc ${sel.has(i) ? 'on' : ''}" data-i="${i}">${emoji === '●' ? '' : emoji}</button>`;
      return `<div class="tapgrid ${emoji === '●' ? 'frame' : ''}">${h}</div>`;
    };
    const visHTML = () => q.type === 'tapn' ? tapGrid() : (q.vis ? q.vis(numbered) : '');
    const answerHTML = () => {
      if (q.type === 'choice') return `<div class="row">${q.opts.map(o => `<button class="choice ${typeof o === 'number' ? 'num' : 'txt'}" data-v="${String(o).replace(/"/g, '&quot;')}">${o}</button>`).join('')}</div>`;
      if (q.type === 'cmp') return `<div class="row">${q.groups.map((g, i) => `<button class="choice cmpbox" data-v="${i}">${items(g, q.e)}</button>`).join('')}</div>`;
      if (q.type === 'pickvis') return `<div class="row">${q.optsHTML.map((h, i) => `<button class="choice cmpbox" data-v="${i}"><span class="optl">${'ABC'[i]}</span>${h}</button>`).join('')}</div>`;
      if (q.type === 'pad') return `<div class="mval" id="mval">&nbsp;</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}">${d}</button>`).join('')}<button data-d="del">⌫</button><button data-d="0">0</button><button class="go" data-d="go">✓</button></div>`;
      return `<button class="next" id="mcheck">${T.check}</button>`;
    };
    stage.innerHTML = `<div class="card mq"><p class="hint">${prompt} <button class="round small say" id="msay" aria-label="Listen">🔊</button></p>
      <div class="mvis" id="mvis">${visHTML()}</div><div id="mans">${answerHTML()}</div><div class="mfb" id="mfb"></div></div>`;
    setProgress(n / total); $('#msay').onclick = () => Reader.toggle($('#msay'), () => say()); say();
    const fb = t => { $('#mfb').textContent = t; };
    const finish = ok => {
      if (done) return; done = true;
      if (ok) {
        sfx.ok(); burst($('#mvis') || stage); ctx.total++;
        if (wrong === 0) { ctx.stars++; addStar(); } else ctx.miss++;
        if (q.key) mrecord(q.key, wrong === 0);
        const w = T.ok[ri(0, T.ok.length - 1)]; fb(w); speak(w, .9, T.code);
        setTimeout(() => resolve(wrong === 0), 1000);
      } else {                                              // sai quá 2 lần: hiện đáp án rồi cho bé bấm tiếp
        ctx.total++; ctx.miss++; if (q.key) mrecord(q.key, false);
        fb(`${T.answerIs} ${q.type === 'cmp' ? (q.pk === 'more' ? Math.max(...q.groups) : Math.min(...q.groups)) : q.type === 'pickvis' ? 'ABC'[q.ans] : q.ans}`);
        const b = document.createElement('button'); b.className = 'next'; b.textContent = T.next; b.onclick = () => resolve(false); $('#mfb').after(b);
        if (q.type === 'cmp' || q.type === 'pickvis') stage.querySelectorAll('.choice')[q.ans].classList.add('good');
        else if (q.type === 'choice') stage.querySelectorAll('.choice').forEach(x => x.dataset.v === String(q.ans) && x.classList.add('good'));
      }
    };
    const miss = () => {
      wrong++; sfx.no();
      if (wrong === 1) fb(T.retry);
      else if (wrong === 2) { numbered = true; fb(q.hint || T.look); const v = $('#mvis'); if (v) v.innerHTML = visHTML(); if (q.type === 'tapn') wireTap(); }
      else finish(false);
    };
    if (q.type === 'choice' || q.type === 'cmp' || q.type === 'pickvis') stage.querySelectorAll('.choice').forEach(b => b.onclick = () => {
      if (done) return; const ok = q.type === 'choice' ? b.dataset.v === String(q.ans) : +b.dataset.v === q.ans;
      if (ok) { b.classList.add('good'); finish(true); } else { b.classList.add('bad'); b.disabled = true; miss(); }
    });
    if (q.type === 'pad') {
      const show = () => { $('#mval').textContent = val || ' '; };
      stage.querySelectorAll('.pad button').forEach(b => b.onclick = () => {
        if (done) return; const d = b.dataset.d;
        if (d === 'del') val = val.slice(0, -1);
        else if (d === 'go') { if (val === '') return; if (+val === q.ans) { $('#mval').classList.add('good'); finish(true); } else { val = ''; miss(); } }
        else if (val.length < 4) val += d;
        show();
      });
    }
    function wireTap() {
      stage.querySelectorAll('.tapc[data-i]').forEach(b => b.onclick = () => {
        if (done) return; const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle('on', sel.has(i)); speak(String(sel.size), 1, T.code);
      });
    }
    if (q.type === 'tapn') {
      wireTap();
      $('#mcheck').onclick = () => { if (done) return; if (sel.size === q.tap.target) finish(true); else { sel.clear(); stage.querySelectorAll('.tapc.on').forEach(x => x.classList.remove('on')); miss(); } };
    }
  });
}

/* ---------- bài học ---------- */
async function mathLesson(U) {
  const ctx = { total: 0, miss: 0, stars: 0 };
  setTop({ back: true, progress: 0 });
  let qs = MGEN[U.id]();
  // thay vài câu cuối bằng phép tính (≤ 20) đã học đang đến hạn ôn
  const due = Object.entries(mstate().review).filter(([, r]) => r.due <= Date.now()).map(([k]) => k).filter(k => !qs.some(q => q.key === k));
  const rev = pick(due, U.id >= 2 ? 2 : 0).map(qFromKey).filter(Boolean);
  if (rev.length) qs = [...qs.slice(0, qs.length - rev.length), ...rev];
  for (let i = 0; i < qs.length; i++) await mathAsk(qs[i], ctx, i, qs.length);
  setProgress(1); mathFinish(U, ctx);
}

function mathFinish(U, ctx) {
  const T = mT(), acc = ctx.total ? 1 - ctx.miss / ctx.total : 1, passed = acc >= .75, st = mstate();
  const prev = st.levels[U.id] || { plays: 0, best: 0 };
  st.levels[U.id] = { plays: prev.plays + 1, best: Math.max(prev.best, Math.round(acc * 100)), done: prev.done || passed };
  if (passed) { const t = today(), y = new Date(Date.now() - DAY).toISOString().slice(0, 10); if (S.lastDay !== t) { S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = t; } }
  save(); sfx.win();
  const hasNext = passed && U.id < MUNITS.length;
  stage.innerHTML = `<div class="card"><div class="em huge">${passed ? U.sticker : MASCOT}</div><h1>${passed ? T.amazing : T.goodTry}</h1>
    <p class="big">${'⭐'.repeat(Math.max(1, Math.round(acc * 3)))}</p><p class="hint">${passed ? T.sticker : T.practiceMore}</p>
    <div class="row">${hasNext ? `<button class="next" id="mnx">${T.nextUnit}</button>` : ''}<button class="next alt" id="magain">${T.again}</button><button class="next alt" id="mmenu">${T.menu}</button></div></div>`;
  burst($('.em.huge'));
  if (hasNext) $('#mnx').onclick = () => mathLesson(MUNITS[U.id]);
  $('#magain').onclick = () => mathLesson(U); $('#mmenu').onclick = mathHome;
}

/* ---------- màn hình của môn Toán ---------- */
function mathHome() {
  const T = mT(), st = mstate();
  setTop({ back: true, icon: '⬅', onBack: () => goto('') });
  stage.innerHTML = `<div class="home">
    <div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>${T.title}</h1><p>${T.pick}</p></div></div>
    <div class="tl-row mhead"><button class="next alt" id="mstrat">🧩 Strategy Practice</button><button class="next alt" id="mtrain">🎯 Skill Trainer</button><button class="next alt" id="mtools">🧰 Interactive Tools</button></div>
    <div class="munits">${MUNITS.map(u => { const r = st.levels[u.id]; return `<button class="mu ${r?.done ? 'done' : ''}" data-id="${u.id}">
      <span class="mi">${r?.done ? u.sticker : u.icon}</span><span class="mn">${u.id === 16 ? 'Review' : 'Chapter ' + u.id}</span><b>${T.units[u.id - 1]}</b>${r ? `<small>${r.best}%</small>` : ''}</button>`; }).join('')}</div></div>`;
  stage.querySelectorAll('.mu').forEach(b => b.onclick = () => mathLesson(MUNITS[b.dataset.id - 1]));
  $('#mstrat').onclick = strategyHome; $('#mtools').onclick = mathTools; $('#mtrain').onclick = skillHome;
}

function mathReport() {
  const T = mT(), st = mstate(), due = Object.values(st.review).filter(r => r.due <= Date.now()).length;
  return `<h3>➕ Math · Grade 2</h3><ul class="stats">
    <li>🔁 Phép tính (≤ 20) đang chờ ôn tập: <b>${due}</b></li>
    <li>🎯 Skill Trainer: <b>${typeof SK_ALL !== 'undefined' ? SK_ALL.filter(k => st.skills?.[k.id]?.done).length : 0} / ${typeof SK_ALL !== 'undefined' ? SK_ALL.length : 0}</b> kỹ năng đã mastered</li>
    ${MUNITS.map(u => { const r = st.levels[u.id]; return `<li>${u.id === 16 ? 'Mixed Review' : 'Chapter ' + u.id}: ${T.units[u.id - 1]}: ${r ? `đã học ${r.plays} lần, chính xác cao nhất <b>${r.best}%</b> ${r.done ? '✅' : ''}` : 'chưa học'}</li>`; }).join('')}
    </ul>${typeof strategyReport === 'function' ? strategyReport() : ''}<p class="note">Mỗi bài 12 câu bằng tiếng Anh, thuật ngữ như sách giáo khoa Mỹ; đạt ≥ 75% chính xác (không tính câu có gợi ý) thì bài được đánh dấu hoàn thành. Tên và thứ tự 15 chương theo mục lục sách Big Ideas Math Grade 2 do phụ huynh cung cấp; nội dung câu hỏi do ứng dụng soạn (không sao chép từ sách).</p>`;
}

registerSubject({ id: 'math', name: 'Math', icon: '➕', color: '#6fb7ff', ready: true, start: mathHome, report: mathReport });
