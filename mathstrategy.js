'use strict';
/* Math → Strategy Practice: điền từng bước như phiếu bài tập (số ra ngẫu nhiên).
   1) cộng bằng bù trừ (compensation)  2) trừ bằng bù trừ  3) tách một số hạng theo giá trị vị trí (break apart an addend).
   Tiến độ: S.math.strat[<dạng>] = { plays, best, errors: { <bước>: số lần sai } }. */

const STRAT_N = 8;
const stratState = id => { const m = mstate(); m.strat = m.strat || {}; return (m.strat[id] = m.strat[id] || { plays: 0, best: 0, errors: {} }); };
const roundNear = n => [Math.floor(n / 10) * 10, Math.ceil(n / 10) * 10];
const STRATS = {
  cadd: {
    icon: '⚖️', title: 'Add: Compensation', sub: 'Take from one, give to the other.', vi: 'Cộng bù trừ',
    make() { let a, b; do { a = ri(14, 78); b = ri(14, 78); } while (a % 10 === 0 || b % 10 === 0 || a + b > 100); return { a, b }; },
    text: p => `${p.a} + ${p.b}`,
    html: (p, B, S_) => `<div class="stg"><b>${p.a}</b><b>+</b><b>${p.b}</b><b>= ?</b>
        <span>${S_('s1')} ${B('k1')}</span><i></i><span>${S_('s2')} ${B('k2')}</span><i></i></div>
      <div class="stl">${B('x')} <b>+</b> ${B('y')} <b>=</b> ${B('t')}</div>`,
    // trả về { ô sai: gợi ý }; cách làm tròn số hạng nào cũng được, miễn bớt bên này thì thêm bên kia và có một số tròn chục
    check(p, v) {
      const bad = {}, k = v.k1, ok1 = v.s1 && v.s2 && v.s1 !== v.s2;
      if (!ok1) { bad.s1 = bad.s2 = 'One side must be − and the other +.'; }
      if (!(k > 0)) bad.k1 = 'How many do you move to make a ten?';
      if (v.k2 !== v.k1 || !(v.k2 > 0)) bad.k2 = 'Give the same number that you take away.';
      const x = p.a + (v.s1 === '+' ? 1 : -1) * k, y = p.b + (v.s2 === '+' ? 1 : -1) * k;
      if (ok1 && k > 0) { if (x % 10 && y % 10) { bad.k1 = bad.k1 || 'Move a number that makes a friendly ten (…0).'; } if (v.x !== x) bad.x = `${p.a} ${v.s1} ${k} = ?`; if (v.y !== y) bad.y = `${p.b} ${v.s2} ${k} = ?`; }
      else { bad.x = bad.x || 'Fill in the circles first.'; bad.y = bad.y || 'Fill in the circles first.'; }
      if (v.t !== p.a + p.b) bad.t = 'Add your two new numbers.';
      return bad;
    },
    solve(p) {                                   // bớt phần đơn vị của số thứ nhất, hoặc bớt vừa đủ để số thứ hai tròn chục
      const k = Math.min(p.a % 10, 10 - p.b % 10); return { s1: '−', s2: '+', k1: k, k2: k, x: p.a - k, y: p.b + k, t: p.a + p.b };
    },
    steps: { s1: 'chọn dấu − / +', s2: 'chọn dấu − / +', k1: 'số cần chuyển để tròn chục', k2: 'thêm đúng bằng số đã bớt', x: 'tính số mới', y: 'tính số mới', t: 'cộng ra tổng' }
  },
  csub: {
    icon: '🎯', title: 'Subtract: Compensation', sub: 'Use a friendly ten, then fix it.', vi: 'Trừ bù trừ',
    make() { let a, b; do { a = ri(41, 98); b = ri(13, 69); } while (b % 10 < 5 || b % 10 === 0 || a - Math.ceil(b / 10) * 10 < 5); return { a, b }; },
    text: p => `${p.a} − ${p.b}`,
    html: (p, B, S_) => `<div class="stbig">${p.a} − ${p.b} = ?</div><div class="starrow">↓ <small>friendly ten for ${p.b}</small> ${B('r')}</div>
      <div class="stl"><b>${p.a} −</b> ${B('r2')} <b>=</b> ${B('d')}</div>
      <div class="stl"><b>${p.a} − ${p.b} =</b> ${B('t')} <span class="starrow">↓ <small>fix it</small> ${S_('s')} ${B('f')}</span></div>`,
    check(p, v) {
      const bad = {}, r = v.r;
      if (!roundNear(p.b).includes(r)) { bad.r = `Which ten is close to ${p.b}?`; }
      if (v.r2 !== r || !(r >= 0)) bad.r2 = 'Write your friendly ten again.';
      if (!bad.r && v.d !== p.a - r) bad.d = `${p.a} − ${r} = ?`;
      if (v.t !== p.a - p.b) bad.t = r > p.b ? 'You took away too much, so add some back.' : 'You took away too little, so take away more.';
      if (!bad.r) { const f = Math.abs(r - p.b), s = r > p.b ? '+' : '−'; if (v.f !== f) bad.f = `How far is ${r} from ${p.b}?`; if (v.s !== s) bad.s = r > p.b ? 'Took too much → add back.' : 'Took too little → subtract more.'; } else { bad.d = bad.f = bad.s = 'Start with the friendly ten.'; }
      return bad;
    },
    solve(p) { const r = Math.ceil(p.b / 10) * 10; return { r, r2: r, d: p.a - r, t: p.a - p.b, s: '+', f: r - p.b }; },
    steps: { r: 'làm tròn số trừ', r2: 'viết lại số tròn chục', d: 'trừ số tròn chục', t: 'tìm hiệu đúng', s: 'chọn cộng lại hay trừ thêm', f: 'số cần điều chỉnh' }
  },
  split: {
    icon: '✂️', title: 'Add: Break Apart', sub: 'Split one number into tens and ones.', vi: 'Tách số hạng',
    make() { let a, b; do { a = ri(13, 68); b = ri(13, 82); } while (a % 10 === 0 || b % 10 === 0 || b < 10 || a + b > 100); return { a, b }; },
    text: p => `${p.a} + ${p.b}`,
    html: (p, B) => `<div class="stsg">
      <b class="g1">${p.a}</b><b class="g2">+</b><b class="g4">${p.b}</b><b class="g5">= ?</b>
      <svg class="gup"><line x1="50%" y1="2" x2="19%" y2="100%"/><line x1="50%" y1="2" x2="81%" y2="100%"/></svg>
      <span class="r3 g1">${B('a')}</span><b class="r3 g2">+</b><span class="r3 g3">${B('tn')}</span><b class="r3 g4">+</b><span class="r3 g5">${B('on')}</span>
      <svg class="gdn"><line x1="19%" y1="0" x2="50%" y2="95%"/><line x1="81%" y1="0" x2="50%" y2="95%"/></svg><svg class="gbar"><line x1="50%" y1="0" x2="50%" y2="95%"/></svg>
      <span class="r5 g2">${B('s')}</span><b class="r5 gm">+</b><span class="r5 g5">${B('on2')}</span><b class="r5 g6">=</b><span class="r5 g7">${B('t')}</span></div>
      <div class="stl"><b>So, ${p.a} + ${p.b} =</b> ${B('so')}</div>`,
    check(p, v) {
      const bad = {}, tn = Math.floor(p.b / 10) * 10, on = p.b % 10;
      if (v.a !== p.a) bad.a = 'Copy the first number.';
      if (v.tn !== tn) bad.tn = `How many tens are in ${p.b}? Write the value, like 20.`;
      if (v.on !== on) bad.on = `How many ones are in ${p.b}?`;
      if (v.s !== p.a + tn) bad.s = `${p.a} + ${tn} = ?`;
      if (v.on2 !== on) bad.on2 = 'Bring down the ones.';
      if (v.t !== p.a + p.b) bad.t = `${p.a + tn} + ${on} = ?`;
      if (v.so !== p.a + p.b) bad.so = 'Write the sum again.';
      return bad;
    },
    solve(p) { const tn = Math.floor(p.b / 10) * 10, on = p.b % 10; return { a: p.a, tn, on, s: p.a + tn, on2: on, t: p.a + p.b, so: p.a + p.b }; },
    steps: { a: 'chép số hạng thứ nhất', tn: 'tách hàng chục (giá trị)', on: 'tách hàng đơn vị', s: 'cộng với chục', on2: 'mang đơn vị xuống', t: 'cộng nốt đơn vị', so: 'viết tổng' }
  }
};

function strategyHome() {
  setTop({ back: true, icon: '⬅', onBack: mathHome });
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Strategy Practice</h1><p>Fill in every step.</p></div></div>
    <div class="munits dhome">${Object.entries(STRATS).map(([id, s]) => { const st = stratState(id); return `<button class="mu" data-id="${id}"><span class="mi">${s.icon}</span><b>${s.title}</b><small>${s.sub}</small>${st.plays ? `<small>best ${st.best}%</small>` : ''}</button>`; }).join('')}</div></div>`;
  stage.querySelectorAll('.mu').forEach(b => b.onclick = () => strategyRound(b.dataset.id));
}
const DEMO = { cadd: { a: 38, b: 25 }, csub: { a: 52, b: 28 }, split: { a: 47, b: 35 } };      // ví dụ mẫu, khác đề luyện
function strategyLearn(id) {
  const S_ = STRATS[id];
  return new Promise(res => {
    setTop({ back: true, icon: '⬅', onBack: () => { res(false); strategyHome(); } });
    stage.innerHTML = `<div class="card stcard"><h2>${S_.icon} Watch and understand</h2><div class="stbig">${S_.text(DEMO[id])} = ?</div><div class="animbox" id="anim"></div><div class="stcap" id="stcap">Press play and watch the blocks move.</div>
      <div class="row"><button class="round small" id="stplay" aria-label="Play">▶</button><button class="next" id="stgo">Now you try ➜</button></div></div>`;
    const sc = blockScene($('#anim'), id, DEMO[id]), play = () => Reader.toggle($('#stplay'), alive => sc.play(alive, t => { $('#stcap').textContent = t; }));
    $('#stplay').onclick = play; $('#stgo').onclick = () => res(true); play();
  });
}
async function strategyRound(id) {
  const S_ = STRATS[id], st = stratState(id); let right = 0;
  if (!(await strategyLearn(id))) return;
  for (let i = 0; i < STRAT_N; i++) {
    const ok = await strategyProblem(id, S_.make(), i);
    if (ok === null) return;
    if (ok) { right++; addStar(); }
  }
  const pct = Math.round(right / STRAT_N * 100); st.plays++; st.best = Math.max(st.best, pct); save(); sfx.win();
  setTop({ back: true, icon: '⬅', onBack: strategyHome, progress: 1 });
  stage.innerHTML = `<div class="card"><div class="em huge">${pct >= 75 ? '🏆' : MASCOT}</div><h1>${pct >= 75 ? 'Amazing!' : 'Good try!'}</h1><p class="big">${right} of ${STRAT_N} right the first time</p>
    <div class="row"><button class="next" id="again">Play again</button><button class="next alt" id="sback">Back</button></div></div>`;
  burst($('.em.huge')); $('#again').onclick = () => strategyRound(id); $('#sback').onclick = strategyHome;
}
// một bài: trả về true nếu đúng ngay lần kiểm tra đầu, false nếu phải sửa, null nếu bé thoát ra
function strategyProblem(id, p, i) {
  const S_ = STRATS[id];
  return new Promise(res => {
    const v = {}; let cur = null, tries = 0, done = false, helped = false;
    setTop({ back: true, icon: '⬅', onBack: () => { res(null); strategyHome(); }, progress: i / STRAT_N });
    const B = k => `<button class="blk" data-k="${k}" aria-label="blank"></button>`;
    const sign = k => `<button class="sgn" data-s="${k}" aria-label="plus or minus"></button>`;
    stage.innerHTML = `<div class="card stcard"><p class="hint">Question ${i + 1} of ${STRAT_N} · ${S_.title} <button class="round small say" id="stsay" aria-label="Listen">🔊</button></p>
      <div class="animbox" id="anim"></div><div class="stcap" id="stcap"></div><div class="row"><button class="next alt" id="stwatch">▶ Watch the blocks</button></div>
      ${S_.html(p, B, sign)}<div class="mfb" id="stfb">Tap a box, then tap numbers.${id === 'split' ? '' : ' Tap a circle for − or +.'}</div>
      <div class="stpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button class="key" data-n="${n}">${n}</button>`).join('')}<button class="key" data-n="del">⌫</button><button class="key" data-n="nx">➜</button></div>
      <div class="row"><button class="next" id="stchk">Check ✓</button><button class="next alt" id="stshow" hidden>Show me</button></div></div>`;
    const sc = blockScene($('#anim'), id, p);
    $('#anim').style.display = 'none';               // gọn màn hình: cảnh động chỉ mở khi xem
    const watch = () => Reader.toggle($('#stwatch'), async alive => { $('#anim').style.display = ''; await sc.play(alive, t => { $('#stcap').textContent = t; }); });
    $('#stwatch').onclick = () => { if (!done) helped = true; watch(); };        // xem trước khi trả lời = được trợ giúp
    const blanks = [...stage.querySelectorAll('.blk')];
    const select = k => { cur = k; blanks.forEach(b => b.classList.toggle('on', b.dataset.k === k)); };
    const paint = () => { blanks.forEach(b => { b.textContent = v[b.dataset.k] ?? ''; }); stage.querySelectorAll('.sgn').forEach(b => { b.textContent = v[b.dataset.s] || ''; }); };
    const clear = k => stage.querySelectorAll(`[data-k="${k}"],[data-s="${k}"]`).forEach(e => e.classList.remove('bad'));
    blanks.forEach(b => b.onclick = () => { if (!done) select(b.dataset.k); });
    stage.querySelectorAll('.sgn').forEach(b => b.onclick = () => { if (done) return; const k = b.dataset.s; v[k] = v[k] === '−' ? '+' : '−'; clear(k); paint(); });
    stage.querySelectorAll('.key').forEach(b => b.onclick = () => {
      if (done || !cur) return; const n = b.dataset.n;
      if (n === 'nx') { const k = blanks.findIndex(x => x.dataset.k === cur); select(blanks[(k + 1) % blanks.length].dataset.k); return; }
      let t = String(v[cur] ?? ''); t = n === 'del' ? t.slice(0, -1) : (t + n).slice(-3);
      if (t === '') delete v[cur]; else v[cur] = Number(t); clear(cur); paint();
    });
    const finish = first => { done = true; $('.stpad').remove(); $('#stshow').hidden = true; const c = $('#stchk'); c.textContent = i + 1 < STRAT_N ? 'Next ➜' : 'Finish ➜'; c.onclick = () => res(first); };
    $('#stchk').onclick = () => {
      const bad = S_.check(p, v), keys = Object.keys(bad);
      stage.querySelectorAll('.blk,.sgn').forEach(e => { const k = e.dataset.k || e.dataset.s; e.classList.toggle('bad', k in bad); e.classList.toggle('good', !(k in bad)); });
      if (!keys.length) { sfx.ok(); burst($('#stchk')); $('#stfb').textContent = tries ? 'You fixed it! 👏' : helped ? 'Right! Now try one without watching. 👍' : 'Great! 🌟'; blanks.forEach(b => b.classList.remove('on')); finish(!tries && !helped); $('#anim').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); watch(); return; }
      tries++; sfx.no(); const st = stratState(id); if (tries === 1) { new Set(keys.map(k => S_.steps[k])).forEach(s => { st.errors[s] = (st.errors[s] || 0) + 1; }); save(); }
      const order = [...stage.querySelectorAll('.blk,.sgn')].map(e => e.dataset.k || e.dataset.s), k0 = order.find(k => k in bad);
      $('#stfb').textContent = '💡 ' + bad[k0]; if (blanks.some(b => b.dataset.k === k0)) select(k0);
      if (tries >= 2) $('#stshow').hidden = false;
    };
    $('#stshow').onclick = () => { Object.assign(v, S_.solve(p)); paint(); stage.querySelectorAll('.blk,.sgn').forEach(e => { e.classList.remove('bad', 'on'); e.classList.add('good'); }); $('#stfb').textContent = 'Look at each step. You can do the next one!'; finish(false); $('#anim').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); watch(); };
    $('#stsay').onclick = () => Reader.toggle($('#stsay'), () => speak(S_.text(p).replace('+', ' plus ').replace('−', ' minus ') + '. ' + S_.sub, .85));
    select(blanks[0].dataset.k); paint();
  });
}
function strategyReport() {
  const m = mstate().strat || {};
  return `<p>🧩 Strategy Practice:</p><ul class="stats">${Object.entries(STRATS).map(([id, s]) => { const r = m[id]; const top = r ? Object.entries(r.errors).sort((a, b) => b[1] - a[1]).slice(0, 2) : []; return `<li>${s.vi}: ${r && r.plays ? `${r.plays} lượt, đúng ngay cao nhất <b>${r.best}%</b>` : 'chưa luyện'}${top.length ? `<br><small>Hay sai ở bước: ${top.map(([k, n]) => `${k} (${n})`).join(', ')}</small>` : ''}</li>`; }).join('')}</ul>`;
}
