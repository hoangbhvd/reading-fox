'use strict';
/* Cảnh động cho phần Ôn thi (Exam Prep). Mỗi hàm dựng cảnh trong `box` và trả về { play(alive, caption), reset() }.
   Mỗi bước có câu tiếng Anh đơn giản (chính, để bé nghĩ bằng tiếng Anh) và câu tiếng Việt (phần giúp, tắt được). */

const viSay = t => String(t).replace(/<[^>]+>/g, '').replace(/\s\+\s/g, ' cộng ').replace(/\+(\d)/g, 'cộng $1').replace(/\s−\s/g, ' trừ ').replace(/−(\d)/g, 'trừ $1').replace(/\s=\s/g, ' bằng ').replace(/[→⭐👉✔✘]/g, '');
const enMath = t => String(t).replace(/<[^>]+>/g, '').replace(/\s\+\s/g, ' plus ').replace(/\+(\d)/g, 'plus $1').replace(/\s−\s/g, ' minus ').replace(/−(\d)/g, 'minus $1').replace(/\s=\s/g, ' equals ').replace(/[→⭐👉✔✘]/g, '');
const viHelp = () => !(S.exam && S.exam.noVi);
// đọc một câu: tiếng Anh trước, rồi tiếng Việt nếu đang bật phần giúp
async function sayBoth(en, vi) { await speak(enMath(en), .85); if (vi && viHelp()) await speak(viSay(vi), 1, 'vi-VN'); }

function stepScene(box, reset, steps) {
  let used = false;
  reset();
  return {
    reset: () => { used = false; reset(); },
    async play(alive, caption) {
      if (used) reset(); used = true; await sleep(250);
      for (const s of steps) {
        if (!(await alive()) || !box.isConnected) return;
        caption(s.en, s.vi);
        await Promise.all([s.run ? s.run() : null, sayBoth(s.en, s.vi), sleep(1300)]);
        await sleep(350);
      }
    }
  };
}

/* ---------- tia số: bước lớn = chục, bước nhỏ = đơn vị ---------- */
function lineView(el, start) {
  const NS = 'http://www.w3.org/2000/svg';
  const widthOf = d => Math.abs(d) >= 10 ? (Math.abs(d) === 10 ? 66 : 120) : Math.abs(d) === 1 ? 34 : 96;
  let neg = false;
  async function draw(jumps, animate) {
    const total = jumps.reduce((s, d) => s + widthOf(d), 0), W = Math.max(620, total + 140), pad = (W - total) / 2;
    let x = neg ? W - Math.max(70, pad) : Math.max(70, pad), v = start;
    const pts = [{ x, v }], arcs = [];
    for (const d of jumps) {
      const x2 = x + (d < 0 ? -1 : 1) * widthOf(d), big = Math.abs(d) >= 10, h = big ? 105 : Math.abs(d) === 1 ? 48 : 72;
      arcs.push({ d, big, path: `M${x} 130 Q${(x + x2) / 2} ${130 - h * 1.5} ${x2} 130`, mx: (x + x2) / 2, ly: 130 - h * .75 - 9 });
      x = x2; v += d; pts.push({ x, v });
    }
    const tight = jumps.some(d => Math.abs(d) === 1);
    el.innerHTML = `<svg class="nl" viewBox="0 0 ${W} 200" xmlns="${NS}">
      <path class="axis" d="M14 130H${W - 14}M26 122L14 130l12 8M${W - 26} 122l12 8-12 8"/>
      ${arcs.map((a, i) => `<path class="arc ${a.big ? 'big' : 'sm'}" id="arc${i}" d="${a.path}"/><text class="al ${a.big ? 'big' : 'sm'}" x="${a.mx}" y="${a.ly}">${a.d > 0 ? '+' : '−'}${Math.abs(a.d)}</text>`).join('')}
      ${pts.map((p, i) => `<g class="pt ${i === 0 ? 'first' : ''}"><circle cx="${p.x}" cy="130" r="6"/><text x="${p.x}" y="${tight && i % 2 ? 182 : 160}">${p.v}</text></g>`).join('')}
      <text class="frog" x="${pts[pts.length - 1].x}" y="124">🐸</text></svg>`;
    if (!animate || !arcs.length) return;
    const i = arcs.length - 1, svg = el.firstElementChild, path = svg.querySelector('#arc' + i), frog = svg.querySelector('.frog');
    const label = svg.querySelectorAll('.al')[i], end = svg.querySelectorAll('.pt')[i + 1];
    const len = path.getTotalLength(); path.style.strokeDasharray = len; label.style.opacity = 0; end.style.opacity = 0;
    for (let k = 0; k <= 20 && el.isConnected; k++) {
      const p = path.getPointAtLength(len * k / 20); path.style.strokeDashoffset = len * (1 - k / 20); frog.setAttribute('x', p.x); frog.setAttribute('y', p.y - 6); await sleep(28);
    }
    label.style.opacity = 1; end.style.opacity = 1;
  }
  return { draw, setBack: v => { neg = v; } };
}
// start, op (+1/-1), parts: các bước nhảy dương (10, 10, 3…); intro/outro: [en, vi]
function lineScene(box, { start, op, parts, intro, outro }) {
  const wrap = document.createElement('div'); wrap.className = 'nlbox'; box.innerHTML = ''; box.appendChild(wrap);
  const lv = lineView(wrap, start), jumps = []; lv.setBack(op < 0);
  const word = op > 0 ? 'tới' : 'lùi', way = op > 0 ? 'forward' : 'backward', sign = op > 0 ? '+' : '−';
  let at = start, tens = 0;
  const first = intro || [`Start at ${start}. ${op > 0 ? 'Plus: jump forward, to the right.' : 'Minus: jump backward, to the left.'}`, `Chú ếch đứng ở số ${start}. Dấu ${op > 0 ? 'cộng: nhảy tới bên phải' : 'trừ: nhảy lùi bên trái'}.`];
  const steps = [{ en: first[0], vi: first[1] }];
  for (const n of parts) {
    const from = at, to = at + op * n; at = to; let en, vi;
    if (n >= 10) { tens += n; en = `Big jump ${way} ${n}. Now I am at ${to}.`; vi = `Bước LỚN ${sign}${n}: từ ${from} nhảy ${word} đến ${to}. Đã nhảy ${tens}.`; }
    else { en = `Small jump ${way} ${n}. Now I am at ${to}.`; vi = `Bước NHỎ ${sign}${n} (hàng đơn vị): từ ${from} nhảy ${word} đến ${to}.`; }
    steps.push({ en, vi, run: () => { jumps.push(op * n); return lv.draw(jumps, true); } });
  }
  const last = outro || [`I land on ${at}. The answer is ${at}.`, `Ếch đáp xuống số ${at}. Đáp án là ${at}.`];
  steps.push({ en: last[0], vi: last[1] });
  return stepScene(box, () => { jumps.length = 0; lv.draw(jumps, false); }, steps);
}
const jumpParts = n => [...Array(Math.floor(n / 10)).fill(10), ...(n % 10 ? [n % 10] : [])];

/* ---------- khung cố định có co giãn ---------- */
function fixedStage(box, W, H) {
  box.innerHTML = `<div class="anim" style="width:${W}px;height:${H}px"></div>`;
  const A = box.firstChild, fit = () => { const k = Math.min(1, (box.clientWidth || W) / W); A.style.transform = `scale(${k})`; box.style.height = H * k + 'px'; };
  fit(); return { A, fit };
}

/* ---------- cái cân: hai bên phải bằng nhau (missing number) ---------- */
function balanceScene(box, { a, b, c }) {
  const { A, fit } = fixedStage(box, 600, 330), total = a + b, miss = total - c;
  const dots = (n, cls) => Array.from({ length: n }, () => `<i class="${cls}"></i>`).join('');
  let L, R, beam, count;
  const tilt = diff => {                        // diff > 0: bên phải còn nhẹ
    const k = Math.max(-26, Math.min(26, diff * 4));
    L.style.transform = `translateY(${k}px)`; R.style.transform = `translateY(${-k}px)`;
    beam.style.transform = `rotate(${-Math.atan2(2 * k, 300) * 180 / Math.PI}deg)`;
  };
  const reset = () => {
    fit(); A.innerHTML = `<div class="pan l"><div class="dots">${dots(a, 'o')}${dots(b, 'b')}</div><div class="plate"></div><div class="plab">${a} + ${b}</div></div>
      <div class="pan r"><div class="dots">${dots(c, 'g')}</div><div class="plate"></div><div class="plab"><span class="q">?</span> + ${c}</div></div>
      <div class="beam"></div><div class="post">▲</div><div class="eq">=</div><div class="cnt"></div>`;
    L = A.querySelector('.pan.l'); R = A.querySelector('.pan.r'); beam = A.querySelector('.beam'); count = A.querySelector('.cnt'); tilt(total - c);
  };
  return stepScene(box, reset, [
    { en: `The equal sign is like a balance. Both sides must be the same.`, vi: `Dấu bằng giống cái cân. Hai bên phải nặng bằng nhau.` },
    { en: `The left side: ${a} + ${b} = ${total}.`, vi: `Bên trái có ${a} + ${b} = ${total}.`, run: async () => { A.querySelector('.pan.l .plab').innerHTML = `${a} + ${b} = <b>${total}</b>`; } },
    { en: `The right side only has ${c}. It is not balanced.`, vi: `Bên phải mới có ${c}, nên cân bị lệch.` },
    { en: `Count how many more we need.`, vi: `Thêm từng chấm cho đến khi cân bằng. Đếm số chấm thêm vào.`, run: async () => { const d = R.querySelector('.dots'); for (let i = 1; i <= miss; i++) { d.insertAdjacentHTML('beforeend', '<i class="y"></i>'); count.textContent = '+' + i; tilt(total - c - i); await sleep(380); } } },
    { en: `Balanced! The missing number is ${miss}.`, vi: `Cân bằng rồi! Số còn thiếu là ${miss}.`, run: async () => { A.querySelector('.pan.r .plab').innerHTML = `<b class="q">${miss}</b> + ${c} = <b>${total}</b>`; } }]);
}

/* ---------- gia đình phép tính: 1 số lớn = 2 số nhỏ ---------- */
function familyScene(box, { a, b }) {
  const { A, fit } = fixedStage(box, 600, 270), w = a + b, u = Math.min(30, 480 / w), x0 = (600 - u * w) / 2;
  let pa, pb, eq;
  const reset = () => {
    fit(); A.innerHTML = `<div class="fbar whole" style="left:${x0}px;top:30px;width:${u * w}px">${w}</div>
      <div class="fbar pa" style="left:${x0}px;top:100px;width:${u * a}px">${a}</div><div class="fbar pb" style="left:${x0 + u * a}px;top:100px;width:${u * b}px">${b}</div><div class="feq"></div>`;
    pa = A.querySelector('.pa'); pb = A.querySelector('.pb'); eq = A.querySelector('.feq');
  };
  const away = el => { pa.style.transform = pb.style.transform = ''; pa.classList.remove('gone'); pb.classList.remove('gone'); el.classList.add('gone'); el.style.transform = 'translateY(70px)'; };
  return stepScene(box, reset, [
    { en: `${a}, ${b} and ${w} are a family. ${w} is the whole.`, vi: `Ba số này là một gia đình: ${a}, ${b} và ${w}. Số lớn nhất ${w} là cả nhà.` },
    { en: `Addition: ${a} + ${b} = ${w}.`, vi: `Phép cộng: ${a} + ${b} = ${w}.`, run: async () => { eq.innerHTML = `${a} + ${b} = ${w}`; } },
    { en: `Subtraction starts with the whole. ${w} − ${b} = ${a}.`, vi: `Phép trừ luôn bắt đầu bằng số lớn nhất. Lấy ${w} bớt ${b} thì còn ${a}.`, run: async () => { away(pb); eq.innerHTML += `<br>${w} − ${b} = ${a} ✔`; } },
    { en: `Or ${w} − ${a} = ${b}.`, vi: `Hoặc lấy ${w} bớt ${a} thì còn ${b}.`, run: async () => { away(pa); eq.innerHTML += `<br>${w} − ${a} = ${b} ✔`; } }]);
}

/* ---------- đếm khối chục và đơn vị ---------- */
function blocksHTML(n, cls = '') {
  return `<div class="bt ${cls}">${'<i class="r"></i>'.repeat(Math.floor(n / 10))}<span class="us">${'<i class="u"></i>'.repeat(n % 10)}</span></div>`;
}
function countScene(box, { n }) {
  const t = Math.floor(n / 10), o = n % 10;
  let rods, units, c;
  const reset = () => { box.innerHTML = `<div class="countbox">${blocksHTML(n, 'dimmed')}<div class="bignum">?</div></div>`; rods = [...box.querySelectorAll('.r')]; units = [...box.querySelectorAll('.u')]; c = box.querySelector('.bignum'); };
  const light = async (list, from, step) => { let v = from; for (const x of list) { x.classList.add('lit'); v += step; c.textContent = v; await speak(String(v), 1.1); await sleep(120); } };
  return stepScene(box, reset, [
    { en: `A long rod is one ten. A small cube is one.`, vi: `Thanh dài là 1 chục, bằng 10. Khối nhỏ là 1 đơn vị.` },
    { en: `Count the tens first.`, vi: `Đếm thanh dài trước, đếm theo chục.`, run: () => light(rods, 0, 10) },
    { en: `Then count on the ones.`, vi: `Rồi đếm tiếp khối nhỏ, mỗi khối thêm 1.`, run: () => light(units, t * 10, 1) },
    { en: `${t} tens and ${o} ones is ${n}.`, vi: `Có ${t} chục và ${o} đơn vị. Đó là số ${n}.` }]);
}

/* ---------- thanh so sánh: nhiều hơn / ít hơn, rồi gộp ---------- */
function compareScene(box, { you, d, more, together, thing, vthing }) {
  const { A, fit } = fixedStage(box, 600, together ? 270 : 200), friend = more ? you + d : you - d, max = Math.max(you, friend);
  const k = Math.min(400 / max, 400 / (together ? you + friend : max)), X = 110;
  let f, ex, num, tot;
  const reset = () => {
    fit(); A.innerHTML = `<div class="who" style="top:36px">🙋 You</div><div class="cbar you" style="left:${X}px;top:30px;width:${you * k}px">${you}</div>
      <div class="who" style="top:111px">🧒 Friend</div><div class="cbar fr" style="left:${X}px;top:105px;width:${you * k}px;opacity:0"></div>
      <div class="cbar ex" style="left:${X + (more ? you : friend) * k}px;top:105px;width:${d * k}px;opacity:0">${more ? '+' : '−'}${d}</div><div class="fnum" style="left:${X + max * k + 10}px;top:112px"></div>
      ${together ? `<div class="who tot" style="top:196px;opacity:0">🤝 All</div><div class="fnum big" style="left:${X}px;top:236px"></div>` : ''}`;
    f = A.querySelector('.fr'); ex = A.querySelector('.ex'); num = A.querySelector('.fnum'); tot = A.querySelector('.fnum.big');
  };
  const steps = [
    { en: `You have ${you} ${thing}.`, vi: `Em (You) có ${you} ${vthing}.` },
    { en: `Now think about your friend.`, vi: `Bây giờ nghĩ về bạn của em.`, run: async () => { f.style.opacity = 1; } },
    more ? { en: `Your friend has ${d} more than you. More: add. ${you} + ${d} = ${friend}.`, vi: `Chữ MORE nghĩa là NHIỀU HƠN. Làm phép cộng: ${you} + ${d} = ${friend}.`, run: async () => { ex.style.opacity = 1; await sleep(600); num.textContent = '= ' + friend; } }
      : { en: `Your friend has ${d} fewer than you. Fewer: subtract. ${you} − ${d} = ${friend}.`, vi: `Chữ FEWER nghĩa là ÍT HƠN. Làm phép trừ: ${you} − ${d} = ${friend}.`, run: async () => { ex.style.opacity = 1; ex.classList.add('cut'); await sleep(700); f.style.width = friend * k + 'px'; await sleep(600); num.textContent = '= ' + friend; } }];
  if (together) steps.push(
    { en: `Wait! Altogether means put both together.`, vi: `Khoan đã! Chưa xong. ALTOGETHER nghĩa là TẤT CẢ cộng lại.`, run: async () => { A.querySelector('.who.tot').style.opacity = 1; for (const [src, left, w, c] of [[you, X, you * k, 'you'], [friend, X + you * k, friend * k, 'fr']]) { A.insertAdjacentHTML('beforeend', `<div class="cbar ${c}" style="left:${X}px;top:${c === 'you' ? 30 : 105}px;width:${w}px">${src}</div>`); const e = A.lastElementChild; await sleep(80); e.style.left = left + 'px'; e.style.top = '188px'; await sleep(750); } } },
    { en: `${you} + ${friend} = ${you + friend}. Altogether: ${you + friend} ${thing}.`, vi: `${you} + ${friend} = ${you + friend}. Cả hai bạn có ${you + friend} ${vthing}.`, run: async () => { tot.textContent = `${you} + ${friend} = ${you + friend}`; } });
  else steps.push({ en: `So your friend has ${friend} ${thing}.`, vi: `Vậy bạn của em có ${friend} ${vthing}.` });
  return stepScene(box, reset, steps);
}

/* ---------- tìm chữ số còn thiếu (đặt tính dọc) ---------- */
function digitsHTML({ a, b }, blank) {
  const s = a + b, cell = (v, k) => `<td class="${blank.includes(k) ? 'hole' : ''}" data-k="${k}">${blank.includes(k) ? '' : v}</td>`;
  return `<table class="vm"><tr class="carry"><td></td><td data-k="cr"></td><td></td></tr><tr><td></td>${cell(Math.floor(a / 10), 'at')}${cell(a % 10, 'ao')}</tr><tr><td>+</td>${cell(Math.floor(b / 10), 'bt')}${cell(b % 10, 'bo')}</tr><tr class="res"><td></td>${cell(Math.floor(s / 10), 'st')}${cell(s % 10, 'so')}</tr></table>`;
}
function digitsScene(box, { a, b }) {
  const s = a + b, ao = a % 10, bo = b % 10, at = Math.floor(a / 10), bt = Math.floor(b / 10), carry = ao + bo >= 10 ? 1 : 0;
  const td = k => box.querySelector(`[data-k="${k}"]`);
  const mark = (...ks) => { box.querySelectorAll('.vm td').forEach(e => e.classList.remove('focus')); ks.forEach(k => td(k).classList.add('focus')); };
  const reset = () => { box.innerHTML = digitsHTML({ a, b }, ['at', 'so']); };
  return stepScene(box, reset, [
    { en: `Start with the ones.`, vi: `Luôn làm cột ĐƠN VỊ bên phải trước.`, run: async () => mark('ao', 'bo', 'so') },
    { en: `${ao} + ${bo} = ${ao + bo}.` + (carry ? ` Write ${s % 10}. Carry one ten.` : ''), vi: `${ao} + ${bo} = ${ao + bo}.` + (carry ? ` Viết ${s % 10}, nhớ 1 sang hàng chục.` : ` Ô dưới là ${s % 10}.`), run: async () => { td('so').textContent = s % 10; if (carry) td('cr').textContent = '1'; } },
    { en: `Now the tens. What plus ${bt}${carry ? ' plus 1' : ''} makes ${Math.floor(s / 10)}?`, vi: `Bây giờ cột CHỤC. Mấy ${carry ? `cộng ${bt}, cộng 1 nhớ,` : `cộng ${bt}`} thì bằng ${Math.floor(s / 10)}?`, run: async () => mark('at', 'bt', 'st') },
    { en: `It is ${at}. The missing digits are ${at} and ${s % 10}.`, vi: `Số đó là ${at}. Hai chữ số còn thiếu là ${at} và ${s % 10}.`, run: async () => { td('at').textContent = at; } }]);
}

/* ---------- đổi chỗ: tính chất giao hoán ---------- */
function swapScene(box, { a, b }) {
  const { A, fit } = fixedStage(box, 600, 250), u = Math.min(24, 520 / (a + b)), x0 = (600 - u * (a + b) - 20) / 2;
  let pa, pb, eq;
  const reset = () => {
    fit(); A.innerHTML = `<div class="fbar pa" style="left:0;top:50px;width:${u * a}px;transform:translateX(${x0}px)">${a}</div><div class="fbar pb" style="left:0;top:50px;width:${u * b}px;transform:translateX(${x0 + u * a + 20}px)">${b}</div><div class="feq" style="top:150px">${a} + ${b} = ${a + b}</div>`;
    pa = A.querySelector('.pa'); pb = A.querySelector('.pb'); eq = A.querySelector('.feq');
  };
  return stepScene(box, reset, [
    { en: `Here is ${a} + ${b} = ${a + b}.`, vi: `Đây là ${a} + ${b} = ${a + b}.` },
    { en: `Commutative: the numbers change places.`, vi: `Commutative nghĩa là ĐỔI CHỖ. Hai số đổi chỗ cho nhau.`, run: async () => { pa.style.transform = `translate(${x0 + u * b + 20}px,0)`; pb.style.transform = `translate(${x0}px,0)`; } },
    { en: `${b} + ${a} = ${a + b}. The sum is the same.`, vi: `${b} + ${a} vẫn bằng ${a + b}. Tổng không đổi.`, run: async () => { eq.innerHTML += `<br>${b} + ${a} = ${a + b}`; } },
    { en: `So ${a} + ${b} = ${b} + ${a}.`, vi: `Đáp án đúng là câu có hai số giống nhau, chỉ đổi chỗ.` }]);
}

/* ---------- thử từng đáp án ---------- */
function tryScene(box, { items, lead, end }) {
  const reset = () => { box.innerHTML = `<div class="trys">${items.map((it, i) => `<div class="try"><b>${'ABCD'[i]}.</b> <span>${it.text}</span> <em></em></div>`).join('')}</div>`; };
  const steps = [{ en: lead[0], vi: lead[1] }];
  items.forEach((it, i) => steps.push({ en: `${'ABCD'[i]}: ${it.say}. ${it.ok ? 'Yes!' : 'No.'}`, vi: `Câu ${'ABCD'[i]}: ${it.ok ? 'Đúng rồi!' : 'Không phải.'}`, run: async () => { const e = box.querySelectorAll('.try')[i]; e.querySelector('em').textContent = `${it.show} ${it.ok ? '✔' : '✘'}`; e.classList.add(it.ok ? 'yes' : 'no'); } }));
  steps.push({ en: end[0], vi: end[1] });
  return stepScene(box, reset, steps);
}

/* ---------- khối chạy: cộng có đổi chục, trừ có tách chục, cho đi, tách số, cộng chục rồi đơn vị ---------- */
function blocksEx(box, kind, p) { return blockScene(box, kind, p, EXAM_BLOCKS[kind], { both: true }); }
const EXAM_BLOCKS = {
  sum: (api, { a, b }) => ({
    setup() { api.zones({ l: { x: 10, y: 55, w: 280 }, r: { x: 320, y: 55, w: 270 } }); api.fill('l', a); api.fill('r', b, 'blue'); api.setLabel('l', `<b>${a}</b>`); api.setLabel('r', `<b>${b}</b>`); },
    steps: [{ say: `Here are ${a} and ${b}.`, vi: `Đây là ${a} và ${b}.` },
    { say: `Put them together.`, vi: `Mình gộp lại, dồn sang một bên.`, run: async () => { await api.move(api.of('r', 'rod'), 'l', 260); await api.move(api.of('r', 'unit'), 'l', 110); api.setLabel('r', ''); api.setLabel('l', `<b>?</b>`); } },
    ...((a % 10) + (b % 10) >= 10 ? [{ say: `${(a % 10) + (b % 10)} ones. Ten ones make one new ten.`, vi: `Đủ 10 khối nhỏ thì đổi thành 1 thanh chục. Đừng quên chục mới này!`, run: () => api.makeTen('l') }] : []),
    { say: `${a} + ${b} = ${a + b}.`, vi: `Đếm lại: ${a} + ${b} = ${a + b}.`, run: async () => api.setLabel('l', `<b>${a + b}</b>`) }]
  }),
  diff: (api, { a, takes }) => {
    const steps = [{ say: `We have ${a}.`, vi: `Ta có ${a}.` }]; let left = a;
    takes.forEach((t, i) => {
      const from = left, ones = t % 10, tens = Math.floor(t / 10); left -= t; const after = left;
      if (ones > from % 10) steps.push({ say: `Not enough ones. Break one ten into ten ones.`, vi: `Cần bớt ${ones} khối nhỏ nhưng chỉ có ${from % 10}. Tách 1 thanh chục thành 10 khối nhỏ.`, run: () => api.breakTen('keep') });
      steps.push({ say: `Take away ${t}. Now we have ${after}.`, vi: `${takes.length > 1 ? (i ? 'Lần hai, ' : 'Lần một, ') : ''}bớt đi ${t}: ${tens} chục và ${ones} đơn vị.`, run: async () => { api.undim('out'); await api.move(api.of('keep', 'rod').slice(0, tens), 'out', 260); await api.move(ones ? api.of('keep', 'unit').slice(-ones) : [], 'out', 130); api.setLabel('keep', `<b>${after}</b>`); api.setLabel('out', `<b>${a - after}</b> gone`); } });
    });
    steps.push({ say: `${left} are left.`, vi: `Còn lại ${left}.` });
    return { setup() { api.zones({ keep: { x: 10, y: 55, w: 300 }, out: { x: 330, y: 55, w: 260 } }); api.fill('keep', a); api.setLabel('keep', `<b>${a}</b>`); api.setLabel('out', 'take away'); api.dim('out'); }, steps };
  },
  apart: (api, { n }) => {
    const t = n - n % 10, o = n % 10;
    return {
      setup() { api.zones({ m: { x: 190, y: 55, w: 220 }, l: { x: 10, y: 55, w: 270 }, r: { x: 330, y: 55, w: 260 } }); api.fill('m', n); },
      steps: [{ say: `This is ${n}. Break it apart.`, vi: `Đây là số ${n}. Tách ra thành hàng chục và hàng đơn vị.` },
      { say: `The tens: ${t}.`, vi: `Các thanh chục sang bên trái: ${t}.`, run: async () => { await api.move(api.of('m', 'rod'), 'l', 300); api.setLabel('l', `<b>${t}</b>`); } },
      { say: `The ones: ${o}.`, vi: `Các khối đơn vị sang bên phải: ${o}.`, run: async () => { await api.move(api.of('m', 'unit'), 'r', 150); api.setLabel('r', `<b>${o}</b>`); } },
      { say: `${n} = ${t} + ${o}.`, vi: `${n} bằng ${t} cộng ${o}.`, run: async () => api.setLabel('m', '<b>+</b>') }]
    };
  },
  both: (api, { a, b }) => {
    const tn = a - a % 10 + b - b % 10, on = a % 10 + b % 10;
    return {
      H: 330,
      setup() { api.zones({ l: { x: 10, y: 50, w: 280 }, r: { x: 320, y: 50, w: 270 }, t: { x: 10, y: 205, w: 340 }, o: { x: 380, y: 205, w: 200 } }); api.fill('l', a); api.fill('r', b, 'blue'); api.setLabel('l', `<b>${a}</b> = ${a - a % 10} + ${a % 10}`); api.setLabel('r', `<b>${b}</b> = ${b - b % 10} + ${b % 10}`); api.setLabel('t', 'Tens'); api.setLabel('o', 'Ones'); },
      steps: [{ say: `Break apart both numbers into tens and ones.`, vi: `Tách mỗi số thành chục và đơn vị.` },
      { say: `Add the tens: ${a - a % 10} + ${b - b % 10} = ${tn}.`, vi: `Cộng CHỤC với chục.`, run: async () => { await api.move([...api.of('l', 'rod'), ...api.of('r', 'rod')], 't', 220); api.setLabel('t', `Tens: <b>${tn}</b>`); } },
      { say: `Add the ones: ${a % 10} + ${b % 10} = ${on}.`, vi: `Cộng ĐƠN VỊ với đơn vị.`, run: async () => { await api.move([...api.of('l', 'unit'), ...api.of('r', 'unit')], 'o', 120); api.setLabel('o', `Ones: <b>${on}</b>`); api.setLabel('l', `<b>${a}</b>`); api.setLabel('r', `<b>${b}</b>`); } },
      { say: `Add the partial sums: ${tn} + ${on} = ${a + b}.`, vi: `Cộng hai tổng từng phần.`, run: async () => { api.setLabel('l', ''); api.setLabel('r', `Sum: <b>${a + b}</b>`); } }]
    };
  }
};
