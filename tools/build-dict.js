'use strict';
/* Tạo dict.js: 4.000 từ thông dụng + cách tách chữ–âm (có cách đọc từng phần).
   Dữ liệu vào:  cmudict.dict (CMU Pronouncing Dictionary, chuẩn Mỹ)  +  danh sách tần suất từ.
   Dùng:  node tools/build-dict.js <thư mục chứa cmudict.dict & google10k.txt> [--write]
   Ghép chữ–âm bằng quy hoạch động: mỗi cụm chữ (sh, igh, a_e…) được phép ứng với một số âm,
   cụm nào "phổ biến" thì rẻ; âm câm và ghép bất thường bị phạt. Cách đọc từng phần dùng cùng
   bảng PHON với phần còn lại của app nên bản ghi âm được dùng chung. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const dir = process.argv[2], WRITE = process.argv.includes('--write');
const D = new Function(fs.readFileSync(path.join(root, 'data.js'), 'utf8') + '\nreturn { PHON, LEVELS, HEART, DIGRAPHS };')();
const { PHON, LEVELS } = D;

/* ---------- bảng chữ → âm: [chuỗi âm CMU, cách đọc ('$' = như bảng PHON), cờ] ---------- */
const E = 'end'; // chỉ hợp lệ ở cuối từ
const T = {
  b: [['B', '$']], c: [['K', '$'], ['S', 'sss'], ['CH', 'chuh'], ['SH', 'shhh']], d: [['D', '$'], ['JH', 'juh'], ['T', 'tuh']],
  f: [['F', '$'], ['V', 'vvv']], g: [['G', '$'], ['JH', 'juh'], ['ZH', 'zhuh']], h: [['HH', '$']], j: [['JH', '$']], k: [['K', '$']],
  l: [['L', '$']], m: [['M', '$']], n: [['N', '$'], ['NG', 'nng']], p: [['P', '$']], q: [['K', 'kuh']], r: [['R', '$']],
  s: [['S', '$'], ['Z', 'zzz'], ['SH', 'shhh'], ['ZH', 'zhuh']], t: [['T', '$'], ['CH', 'chuh']], v: [['V', '$']], w: [['W', '$']],
  x: [['K S', '$'], ['Z', 'zzz'], ['G Z', 'gz']], y: [['Y', '$'], ['AY', 'eye'], ['IY', 'eee'], ['IH', 'ih']], z: [['Z', '$'], ['S', 'sss']],
  a: [['AE', '$'], ['AH', 'uh'], ['EY', 'ay'], ['AA', 'ah'], ['AO', 'aw'], ['EH', 'eh'], ['IH', 'ih']],
  e: [['EH', '$'], ['IY', 'eee'], ['IH', 'ih'], ['AH', 'uh'], ['ER', 'er'], ['EY', 'ay']],
  i: [['IH', '$'], ['AY', 'eye'], ['IY', 'eee'], ['AH', 'uh'], ['Y', 'yuh']],
  o: [['AA', '$'], ['OW', 'oh'], ['AH', 'uh'], ['UW', 'oo'], ['AO', 'aw'], ['W AH', 'wuh'], ['UH', 'uh']],
  u: [['AH', '$'], ['UW', 'oo'], ['UH', 'uh'], ['Y UW', 'yoo'], ['IH', 'ih']],
  sh: [['SH', '$']], ch: [['CH', '$'], ['K', 'kuh'], ['SH', 'shhh']], th: [['TH', '$'], ['DH', 'thuh']], ng: [['NG', '$']],
  ck: [['K', '$']], ph: [['F', '$']], wh: [['W', '$'], ['HH', 'huh']], kn: [['N', '$']], wr: [['R', '$']], gn: [['N', 'nnn']],
  qu: [['K W', '$'], ['K', 'kuh']], tch: [['CH', '$']], dge: [['JH', '$']], dg: [['JH', 'juh']], gu: [['G', 'guh']],
  gh: [['', ''], ['F', 'fff'], ['G', 'guh']],
  ai: [['EY', '$'], ['EH', 'eh'], ['AH', 'uh']], ay: [['EY', '$']], ee: [['IY', '$']], ea: [['IY', '$'], ['EH', 'eh'], ['EY', 'ay'], ['IH', 'ih']],
  oa: [['OW', '$'], ['AO', 'aw']], oo: [['UW', '$'], ['UH', 'uh'], ['AH', 'uh']],
  ou: [['AW', '$'], ['AH', 'uh'], ['UW', 'oo'], ['OW', 'oh'], ['UH', 'uh'], ['AO', 'aw']], ow: [['AW', '$'], ['OW', 'oh']],
  oi: [['OY', '$']], oy: [['OY', '$']], au: [['AO', '$'], ['AA', 'ah']], aw: [['AO', '$']], ew: [['UW', '$'], ['Y UW', 'yoo']],
  eo: [['IY', 'eee'], ['EH', 'eh']], eau: [['Y UW', 'yoo'], ['OW', 'oh']],
  ue: [['UW', 'oo'], ['Y UW', 'yoo']], ie: [['IY', 'eee'], ['AY', '$'], ['AH', 'uh']], ei: [['EY', 'ay'], ['IY', 'eee'], ['AY', 'eye']],
  ey: [['EY', 'ay'], ['IY', '$']], eu: [['Y UW', 'yoo']], ui: [['UW', 'oo'], ['IH', 'ih']], igh: [['AY', '$']], eigh: [['EY', 'ay']],
  augh: [['AO', 'aw'], ['AE F', 'af']], ough: [['OW', 'oh'], ['AH F', 'uff'], ['AO', 'aw'], ['UW', 'oo'], ['AW', 'ow'], ['AO F', 'off']],
  ar: [['AA R', '$'], ['EH R', 'air'], ['ER', 'er']], or: [['AO R', '$'], ['ER', 'er']], er: [['ER', '$'], ['EH R', 'air']],
  ir: [['ER', '$']], ur: [['ER', '$']], ear: [['IH R', 'ear'], ['ER', 'er'], ['EH R', 'air']], air: [['EH R', 'air']],
  are: [['EH R', 'air', E], ['AA R', 'ar', E]], ire: [['AY ER', 'eyer', E]], ore: [['AO R', 'or', E]], our: [['AW ER', 'ower'], ['AO R', 'or']],
  oor: [['AO R', 'or'], ['UH R', 'oor']], eer: [['IH R', 'ear']], ure: [['Y UH R', 'yoor', E], ['UH R', 'oor', E]],
  le: [['AH L', '$', E]], al: [['AH L', 'ul', E]], ous: [['AH S', 'us', E]], tion: [['SH AH N', 'shun']], sion: [['ZH AH N', 'zhun'], ['SH AH N', 'shun']],
  ture: [['CH ER', 'cher']], ed: [['D', 'duh', E], ['T', 'tuh', E], ['IH D', 'id', E]], es: [['Z', 'zzz', E], ['IH Z', 'iz', E]],
  // chữ cái + e câm ở cuối (a_e, i_e, o_e, u_e) được viết thành A, I, O, U
  A: [['EY', '$']], I: [['AY', '$']], O: [['OW', '$']], U: [['Y UW', '$'], ['UW', 'oo']],
};
const MARK = { A: 'a_e', I: 'i_e', O: 'o_e', U: 'u_e' };
// phụ âm đôi (ll, ss, tt…) → như chữ đơn
for (const c of 'bdfgklmnprstz') T[c + c] = T[c].map(o => [o[0], o[1], o[2]]);
const baseOf = g => MARK[g] || (g.length === 2 && g[0] === g[1] && 'bdfgklmnprstz'.includes(g[0]) ? g[0] : g);
const resolve = (g, r) => { if (r !== '$') return r; const p = PHON[baseOf(g)]; if (!p) throw new Error('PHON thiếu ' + g); return p; };
const PR = { P: 'puh', B: 'buh', T: 'tuh', D: 'duh', K: 'kuh', G: 'guh', F: 'fff', V: 'vvv', TH: 'thhh', DH: 'thuh', S: 'sss', Z: 'zzz', SH: 'shhh', ZH: 'zhuh', HH: 'huh', CH: 'chuh', JH: 'juh', M: 'mmm', N: 'nnn', NG: 'nng', L: 'lll', R: 'rrr', W: 'wuh', Y: 'yuh', AA: 'ah', AE: 'aah', AH: 'uh', AO: 'aw', AW: 'ow', AY: 'eye', EH: 'eh', ER: 'er', EY: 'ay', IH: 'ih', IY: 'eee', OW: 'oh', OY: 'oy', UH: 'uh', UW: 'oo' };
const MAXLEN = Math.max(...Object.keys(T).map(k => k.length));
const silentCost = (s, i) => { const c = s[i]; if (c === 'e') return i === s.length - 1 ? 0.3 : 3; if (c === 'h') return 2.5; return 4; };
const UNKNOWN = 6;

function align(s, ph) {
  const n = s.length, m = ph.length, INF = 1e9;
  const dp = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(INF)), bp = Array.from({ length: n + 1 }, () => new Array(m + 1));
  dp[0][0] = 0;
  const relax = (i, j, c, from) => { if (c < dp[i][j] - 1e-9) { dp[i][j] = c; bp[i][j] = from; } };
  for (let i = 0; i < n; i++) for (let j = 0; j <= m; j++) {
    const cur = dp[i][j]; if (cur >= INF) continue;
    for (let len = 1; len <= MAXLEN && i + len <= n; len++) {
      const g = s.substr(i, len), opts = T[g]; if (!opts) continue;
      opts.forEach(([pstr, resp, flag], k) => {
        if (flag === E && i + len !== n) return;
        const seq = pstr ? pstr.split(' ') : [];
        for (let q = 0; q < seq.length; q++) if (ph[j + q] !== seq[q]) return;
        relax(i + len, j + seq.length, cur + k * 0.4 + (seq.length === 0 ? 1 : 0), { i, j, g, r: seq.length === 0 ? '' : resolve(g, resp) });
      });
    }
    relax(i + 1, j, cur + silentCost(s, i), { i, j, g: s[i], r: '' });                       // chữ câm
    if (j < m) relax(i + 1, j + 1, cur + UNKNOWN, { i, j, g: s[i], r: PR[ph[j]] || ph[j].toLowerCase(), unk: true }); // ghép bất thường
  }
  if (dp[n][m] >= INF) return null;
  const parts = []; let i = n, j = m, unk = 0;
  while (i > 0 || j > 0) { const b = bp[i][j]; parts.unshift([MARK[b.g] || b.g, b.r]); if (b.unk) unk++; i = b.i; j = b.j; }
  return { cost: dp[n][m], parts, unk };
}
function alignWord(word, ph) {
  const cands = [align(word, ph)];
  const n = word.length;
  if (n >= 4 && word.endsWith('e') && 'aiou'.includes(word[n - 3]) && !'aeiou'.includes(word[n - 2])) {
    const s = word.slice(0, n - 3) + word[n - 3].toUpperCase() + word[n - 2];
    cands.push(align(s, ph));
  }
  return cands.filter(Boolean).sort((a, b) => a.cost - b.cost)[0] || null;
}

/* ---------- nạp dữ liệu ---------- */
const cmu = new Map();
for (const line of fs.readFileSync(path.join(dir, 'cmudict.dict'), 'utf8').split('\n')) {
  const [w, ...p] = line.trim().split(/\s+/); if (!w || /[^a-z]/.test(w)) continue;
  if (!cmu.has(w)) cmu.set(w, p.map(x => x.replace(/\d/g, '')));
}
module.exports = { alignWord, cmu, T, PHON, LEVELS, D, root, dir, WRITE, fs, path };

if (require.main === module) {
  // chế độ thử: đánh giá bộ ghép trên từ của giáo trình (đối chiếu với cách tách theo quy tắc phonics)
  const { splitG } = new Function(fs.readFileSync(path.join(root, 'data.js'), 'utf8') + '\n' + fs.readFileSync(path.join(root, 'core.js'), 'utf8') + '\nreturn { splitG };')();
  let same = 0, tot = 0, noCmu = 0; const diffs = [];
  for (const L of LEVELS) for (const w of L.words) {
    if (!cmu.has(w)) { noCmu++; continue; }
    const a = alignWord(w, cmu.get(w)); tot++;
    const mine = a ? a.parts.filter(p => p[1] !== '' || true).map(p => p[0]).join('|') : '(không ghép được)';
    const ref = splitG(w).join('|');
    if (mine === ref) same++; else diffs.push(`${w}: ${mine}   [giáo trình: ${ref}]`);
  }
  console.log(`Từ giáo trình có trong CMU: ${tot} (thiếu ${noCmu}) · khớp cách tách giáo trình: ${same}/${tot} = ${(100 * same / tot).toFixed(1)}%`);
  console.log(diffs.slice(0, 40).join('\n'));
  console.log('--- thử các từ khó:');
  for (const w of ['people', 'said', 'night', 'because', 'little', 'knife', 'laugh', 'though', 'enough', 'school', 'beautiful', 'question', 'nation', 'measure', 'one', 'busy', 'girl', 'nurse', 'where', 'water', 'quick', 'machine', 'island', 'listen', 'friend', 'business', 'orange', 'every']) {
    if (!cmu.has(w)) { console.log(w, '— không có trong CMU'); continue; }
    const a = alignWord(w, cmu.get(w)); console.log(w.padEnd(10), a ? a.parts.map(p => p[0] + (p[1] ? '=' + p[1] : '=·')).join(' | ') + `   (chi phí ${a.cost.toFixed(1)}, ghép bất thường ${a.unk})` : '(không ghép được)');
  }
}
