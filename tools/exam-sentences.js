#!/usr/bin/env node
// Liệt kê mọi câu phần Ôn thi và Tiếng Việt có thể đọc (chạy chính mã của app trên một DOM giả) → JSON { mã: [ngôn ngữ, câu] }.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/^'use strict';/, '');
const shared = read('shared.js');
const voiceSrc = shared.slice(shared.indexOf('const VoiceAI'), shared.indexOf('// speak(text, rate, lang)'));
const pre = `
const fake = () => {
  const store = {};
  return new Proxy(function () { }, {
    get(_, p) {
      if (p in store) return store[p];
      if (p === 'then') return undefined;
      if (p === Symbol.toPrimitive) return () => 0;
      if (p === 'isConnected') return true;
      if (p === 'clientWidth') return 600;
      if (p === 'querySelectorAll') return () => Array.from({ length: 24 }, fake);
      if (p === 'getTotalLength') return () => 1;
      if (p === 'getPointAtLength') return () => ({ x: 0, y: 0 });
      return (store[p] = fake());
    },
    set(_, p, v) { store[p] = v; return true; },
    apply() { return fake(); }
  });
};
const out = {};
const document = fake(), window = {}, stage = fake(), $ = () => fake();
const setTimeout = f => Promise.resolve().then(f), sleep = () => Promise.resolve();
const S = {}, save = () => {}, MASCOT = '', registerSubject = () => {}, sfx = {}, Store = {};
const Reader = { once: f => f(async () => true), toggle: () => {}, stop: () => {} };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
${voiceSrc}
const speak = (text, rate, lang = 'en-US') => { const t = String(text).replace(/\\s+/g, ' ').trim(); if (t) out[VoiceAI.key(t, lang)] = [lang.slice(0, 2), t]; return Promise.resolve(); };
`;
const main = `
(async () => {
  const en = t => speak(t), vi = t => speak(viSay(t), 1, 'vi-VN');
  const hint = ([e, v]) => { en(enMath(e)); vi(v); };
  hint(THINK_AGAIN); hint(LINE_LAND);
  for (const d of Object.values(THINK)) { d.slice(0, 3).forEach(en); en(enMath(d[4])); }
  for (const k of Object.keys(KW)) { en(k + '. ' + KW_EN[k]); vi(KW[k][1] + '. ' + KW[k][2]); hint(['Look at "' + k + '": ' + KW_EN[k] + '.', KW[k][1] + '. ' + KW[k][2]]); }
  for (const [c] of CLUES) en(enSay(c.replace(/^(\\[\\[)?(\\w)/, (_, b = '', x) => b + x.toUpperCase())));
  for (let n = 0; n < 200; n++) en(String(n));
  for (const t of EX_ALL) for (let i = 0; i < EX_BANK; i++) {
    const q = exQ(t, i);
    en(enSay(q.en)); vi(q.vi);
    if (q.hint) { en(enMath(THINK[t.id][4])); vi(q.hint); }
    if (t.line) hint(lineHint(q));
    if (q.check) { const s = q.solve(); Object.values(q.check({})).forEach(hint); for (const k of Object.keys(s)) Object.values(q.check({ ...s, [k]: typeof s[k] === 'number' ? s[k] + 1 : (s[k] === '+' ? '−' : '+') })).forEach(hint); }
    await q.scene(fake()).play(async () => true, () => {});
  }
  for (const t of vnVoiceLines()) await speak(t, 1, 'vi-VN');
  return JSON.stringify(out);
})()
`;
const files = ['mathstrategy.js', 'mathanim.js', 'examscene.js', 'exam.js', 'vietnamese.js'].map(read);
vm.runInNewContext(pre + files.join('\n;\n') + main, { console }).then(s => process.stdout.write(s)).catch(e => { console.error(e); process.exit(1); });
