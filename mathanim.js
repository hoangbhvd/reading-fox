'use strict';
/* Hoạt hình thanh chục & khối đơn vị cho Strategy Practice: bé THẤY vì sao cách làm đúng.
   blockScene(box, kind, p) dựng cảnh; trả về { play(alive, onCaption) , reset() }. */
function blockScene(box, kind, p, custom, opts = {}) {
  const api = {}, ext = custom ? custom(api, p) : null;
  const W = 600, H = ext?.H || 250;
  box.innerHTML = `<div class="anim" style="width:${W}px;height:${H}px"></div>`;
  const A = box.firstChild;
  const fit = () => { const k = Math.min(1, box.clientWidth / W); A.style.transform = `scale(${k})`; box.style.height = H * k + 'px'; };
  fit();
  let zones, pieces;
  const make = (type, zone, cls = '') => { const el = document.createElement('div'); el.className = `pc ${type} ${cls}`; A.appendChild(el); const pc = { type, zone, el }; pieces.push(pc); return pc; };
  const fill = (zone, n, cls) => { for (let i = 0; i < Math.floor(n / 10); i++) make('rod', zone, cls); for (let i = 0; i < n % 10; i++) make('unit', zone, cls); };
  const label = z => { const t = document.createElement('div'); t.className = 'azl'; t.style.left = zones[z].x + 'px'; t.style.top = zones[z].y - 38 + 'px'; t.style.width = zones[z].w + 'px'; A.appendChild(t); zones[z].lab = t; };
  const setLabel = (z, html) => { zones[z].lab.innerHTML = html; zones[z].lab.classList.remove('bump'); void zones[z].lab.offsetWidth; zones[z].lab.classList.add('bump'); };
  // xếp mảnh trong từng vùng: thanh chục đứng cạnh nhau, đơn vị thành cột 5
  function layout() {
    for (const [name, z] of Object.entries(zones)) {
      const rods = pieces.filter(x => x.zone === name && x.type === 'rod'), ones = pieces.filter(x => x.zone === name && x.type === 'unit');
      const width = rods.length * 21 + (ones.length ? Math.ceil(ones.length / 5) * 22 + 8 : 0), x0 = z.x + Math.max(0, (z.w - width) / 2);
      rods.forEach((r, i) => { r.el.style.transform = `translate(${x0 + i * 21}px,${z.y}px)`; });
      ones.forEach((u, i) => { u.el.style.transform = `translate(${x0 + rods.length * 21 + 8 + Math.floor(i / 5) * 22}px,${z.y + 80 - (i % 5) * 20}px)`; });
    }
  }
  const of = (zone, type) => pieces.filter(x => x.zone === zone && x.type === type);
  const val = zone => of(zone, 'rod').length * 10 + of(zone, 'unit').length;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // 10 đơn vị gộp thành 1 chục mới
  async function makeTen(zone) {
    const ten = of(zone, 'unit').slice(0, 10); ten.forEach(u => u.el.classList.add('glow')); await wait(700);
    const z = zones[zone], rx = z.x + z.w / 2 - 8; ten.forEach((u, i) => { u.el.style.transform = `translate(${rx}px,${z.y + 90 - i * 10}px) scale(.9,.55)`; }); await wait(800);
    ten.forEach(u => { u.el.remove(); pieces.splice(pieces.indexOf(u), 1); }); const r = make('rod', zone, 'new'); r.el.style.transform = `translate(${rx}px,${z.y}px)`; await wait(350); layout(); await wait(700);
  }
  // 1 thanh chục tách thành 10 đơn vị
  async function breakTen(zone) {
    const r = of(zone, 'rod').pop(); if (!r) return; const m = r.el.style.transform; r.el.remove(); pieces.splice(pieces.indexOf(r), 1);
    const add = []; for (let i = 0; i < 10; i++) { const u = make('unit', zone, 'glow'); u.el.style.transform = `${m} translate(0px,${i * 10}px)`; add.push(u); }
    await wait(250); layout(); await wait(900); add.forEach(u => u.el.classList.remove('glow'));
  }
  async function move(list, to, gap = 220) { for (const x of list) { x.zone = to; x.el.classList.add('glow'); layout(); await wait(gap); } await wait(500); list.forEach(x => x.el.classList.remove('glow')); }

  Object.assign(api, { fill, setLabel, of, move, makeTen, breakTen, zones: z => { zones = z; Object.keys(z).forEach(label); }, dim: z => zones[z].lab.classList.add('dim'), undim: z => zones[z].lab.classList.remove('dim') });
  const { a, b } = p; let steps;
  function reset() {
    A.innerHTML = ''; pieces = [];
    if (ext) { ext.setup(); layout(); return; }
    if (kind === 'csub') {
      zones = { keep: { x: 20, y: 55, w: 300 }, out: { x: 360, y: 55, w: 220 } }; label('keep'); label('out');
      fill('keep', a); setLabel('keep', `<b>${a}</b>`); setLabel('out', 'take away'); zones.out.lab.classList.add('dim');
    } else {
      zones = { l: { x: 10, y: 55, w: 270 }, r: { x: 320, y: 55, w: 270 }, m: { x: 360, y: 150, w: 220 } }; label('l'); label('r');
      fill('l', a); fill('r', b, 'blue'); setLabel('l', `<b>${a}</b>`); setLabel('r', `<b>${b}</b>`);
    }
    layout();
  }
  if (ext) steps = ext.steps;
  else if (kind === 'cadd') {
    const k = Math.min(a % 10, 10 - b % 10), full = b % 10 + k === 10;
    steps = [
      { say: `Here are ${a} and ${b}.`, vi: `Đây là ${a} và ${b}.` },
      { vi: full ? `${b} cần thêm ${k} nữa để tròn chục.` : `${a} có ${k} khối lẻ. Lấy ra thì tròn chục.`, say: full ? `${b} needs ${k} more ones to make a new ten.` : `Take the ${k} extra ones from ${a}. Then it is a friendly ten.`, run: async () => { of('l', 'unit').slice(-k).forEach(u => u.el.classList.add('glow')); } },
      { vi: `Bớt ${k} ở ${a}, cho ${b} thêm ${k}.`, say: `Move ${k} from ${a} to ${b}.`, run: async () => { await move(of('l', 'unit').slice(-k), 'r', 380); setLabel('l', `<b>${a - k}</b> <small>${a} − ${k}</small>`); setLabel('r', `<b>${b + k}</b> <small>${b} + ${k}</small>`); } },
      ...(full ? [{ vi: 'Mười khối nhỏ thành một thanh chục!', say: 'Ten ones make one ten!', run: () => makeTen('r') }] : []),
      { vi: `Chỉ chuyển chỗ, không thêm không mất. ${a - k} + ${b + k} = ${a + b}.`, say: `We moved blocks, but we did not add or lose any. ${a - k} plus ${b + k} is ${a + b}.`, run: async () => { await move([...pieces.filter(x => x.zone === 'l')], 'r', 60); setLabel('l', ''); setLabel('r', `<b>${a + b}</b>`); while (of('r', 'unit').length >= 10) await makeTen('r'); } }];
  } else if (kind === 'csub') {
    const r = Math.ceil(b / 10) * 10, extra = r - b;
    steps = [
      { say: `We have ${a}. We want to take away ${b}.`, vi: `Ta có ${a}, cần bớt ${b}.` },
      { vi: `${r} là số tròn chục, dễ trừ hơn. Bớt thử ${r}.`, say: `${r} is a friendly ten. It is easier. Take away ${r}.`, run: async () => { zones.out.lab.classList.remove('dim'); await move(of('keep', 'rod').slice(-r / 10), 'out', 400); setLabel('keep', `<b>${a - r}</b> <small>${a} − ${r}</small>`); setLabel('out', `<b>${r}</b> taken`); } },
      { vi: `Ôi! Chỉ cần bớt ${b}. Mình đã bớt dư ${extra}.`, say: `Oh! We only needed to take ${b}. We took ${extra} too many.`, run: async () => { await breakTen('out'); of('out', 'unit').slice(-extra).forEach(u => u.el.classList.add('glow')); } },
      { vi: `Bớt dư thì trả lại: cộng thêm ${extra}.`, say: `Give ${extra} back.`, run: async () => { await move(of('out', 'unit').slice(-extra), 'keep', 420); setLabel('out', `<b>${b}</b> taken`); setLabel('keep', `<b>${a - b}</b> <small>${a - r} + ${extra}</small>`); } },
      { vi: `${a} − ${b} = ${a - b}.`, say: `${a} minus ${b} is ${a - b}.`, run: async () => { while (of('keep', 'unit').length >= 10) await makeTen('keep'); } }];
  } else {
    const tn = Math.floor(b / 10) * 10, on = b % 10;
    steps = [
      { say: `Here are ${a} and ${b}.`, vi: `Đây là ${a} và ${b}.` },
      { vi: `Tách ${b} thành ${tn} và ${on}.`, say: `Break ${b} apart: ${tn} and ${on}.`, run: async () => { of('r', 'unit').forEach(u => { u.zone = 'm'; }); layout(); setLabel('r', `<b>${tn}</b> + <b>${on}</b>`); await wait(600); } },
      { vi: `Cộng chục trước: ${a} + ${tn} = ${a + tn}.`, say: `First add the tens. ${a} plus ${tn} is ${a + tn}.`, run: async () => { await move(of('r', 'rod'), 'l', 420); setLabel('l', `<b>${a + tn}</b> <small>${a} + ${tn}</small>`); setLabel('r', `<b>${on}</b> left`); } },
      { vi: `Rồi cộng đơn vị: ${a + tn} + ${on} = ${a + b}.`, say: `Now add the ones. ${a + tn} plus ${on} is ${a + b}.`, run: async () => { await move(of('m', 'unit'), 'l', 320); setLabel('l', `<b>${a + b}</b> <small>${a + tn} + ${on}</small>`); setLabel('r', ''); } },
      ...((a % 10) + on >= 10 ? [{ vi: `Mười khối nhỏ thành một chục. Đáp án là ${a + b}.`, say: `Ten ones make one ten. The answer is ${a + b}.`, run: async () => { await makeTen('l'); } }] : [])];
  }
  reset();
  let used = false;
  return {
    reset: () => { used = false; fit(); reset(); },
    async play(alive, caption) {
      fit(); if (used) reset(); used = true; await wait(300);
      for (const s of steps) {
        if (!(await alive()) || !A.isConnected) return;
        caption(s.say, s.vi);
        await Promise.all([s.run ? s.run() : null, opts.both ? sayBoth(s.say, s.vi) : speak(s.say, .85), wait(1300)]);
        await wait(350);
      }
    }
  };
}
