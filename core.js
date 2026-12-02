'use strict';
// Phần lõi dùng chung giữa app và trang admin: tách từ thành âm.

// Tách từ thành âm: ưu tiên igh (3 chữ), rồi cặp 2 chữ; magic-e (cake → c, a_e, k) xử lý riêng.
const TRIGRAPHS = ['igh', 'tch', 'dge'];
const DOUBLE = /^([bdfgklmnprstvz])\1$/; // phụ âm đôi (ll, ss, ff…) đọc như chữ đơn
const splitPlain = w => { const out = []; for (let i = 0; i < w.length;) { const t = w.slice(i, i + 3), d = w.slice(i, i + 2); if (TRIGRAPHS.includes(t)) { out.push(t); i += 3; } else if (DIGRAPHS.includes(d) || DOUBLE.test(d)) { out.push(d); i += 2; } else { out.push(w[i]); i++; } } return out; };
const splitG = w => {
  const n = w.length;
  // số nhiều của từ magic-e: games → g|a_e|m|s, times → t|i_e|m|s
  if (n >= 5 && w.endsWith('s') && /[aiou][^aeiouy]e$/.test(w.slice(0, -1))) return [...splitG(w.slice(0, -1)), 's'];
  if (n >= 4 && w.endsWith('e') && 'aiou'.includes(w[n - 3]) && !'aeiou'.includes(w[n - 2]) && !DIGRAPHS.includes(w.slice(n - 4, n - 2)))
    return [...splitPlain(w.slice(0, n - 3)), w[n - 3] + '_e', w[n - 2]];
  if (n >= 4 && /[^aeiouy]le$/.test(w)) return [...splitPlain(w.slice(0, n - 2)), 'le'];   // little → l|i|tt|le
  return splitPlain(w);
};

const cleanWord = raw => raw.toLowerCase().replace(/[^a-z']/g, '');

// Khoá ghi âm của một phần: cùng chữ + cùng cách đọc thì dùng chung một bản ghi.
//  g:<chữ>        khi cách đọc trùng với bảng âm PHON (vd g:sh)
//  p:<chữ>|<đọc>  khi là cách đọc đặc biệt (vd p:eo|ee)
const baseOfPart = t => (DOUBLE.test(t) ? t[0] : t);   // 'tt' dùng chung âm/bản ghi với 't'
const partKey = (t, s) => { const b = baseOfPart(t); return PHON[b] === s ? 'g:' + b : 'p:' + t + '|' + s; };

// Trả về các phần của từ: [{t: chữ, s: cách đọc|null, key, g?: âm chuẩn, unk?: chưa có trong dữ liệu, pos: 'i' đầu từ | 'f' cuối từ | 'm' giữa từ}]
// Cùng một âm đọc khác nhau theo vị trí (m ở đầu "mat" ≠ m ở cuối "ham"): có thể ghi âm riêng theo khoá  <key>^i  /  <key>^f
// (xem posKey). Chưa ghi riêng thì dùng bản ghi chung <key>.
function wordParts(raw) {
  const ps = wordPartsRaw(raw), snd = ps.filter(p => p.s !== null);
  snd.forEach((p, i) => { p.pos = snd.length < 2 ? 'm' : i === 0 ? 'i' : i === snd.length - 1 ? 'f' : 'm'; });
  ps.forEach(p => { if (!p.pos) p.pos = 'm'; });
  return ps;
}
const posKey = (key, pos) => (pos === 'i' || pos === 'f') ? key + '^' + pos : key;
function wordPartsRaw(raw) {
  const w = cleanWord(raw);
  if (HEART[w]) return HEART[w].map(([t, s]) => { const b = baseOfPart(t); return { t, s, key: s === null ? null : partKey(t, s), g: s !== null && PHON[b] === s ? b : undefined }; });
  return splitG(w).map(g => {
    if (g === "'") return { t: g, s: null, key: null };   // dấu nháy đơn: không phát âm
    const b = DOUBLE.test(g) ? g[0] : g; // 'll' dùng chung âm/bản ghi với 'l'
    return { t: g, s: PHON[b] || b, g: b, key: 'g:' + b, unk: !PHON[b] };
  });
}

// Từ bất quy tắc có cách tách TỰ ĐỘNG (từ phiên âm CMU) mà bạn chưa duyệt/sửa trong Admin
const isAutoSplit = w => !!(typeof HEART_AUTO !== 'undefined' && HEART_AUTO[w] && !(((typeof Store !== 'undefined' && Store.custom().parts) || {})[w]));

const unitCode = id => { const R = READING_LEVELS.find(r => r.units.includes(id)); return R.units.length > 1 ? R.id + (R.units.indexOf(id) + 1) : R.id; };

// Khoá bản ghi âm của MỘT CÂU trong đoạn văn: t:<câu đã chuẩn hoá>. Đọc cả câu bằng giọng thật thay cho giọng máy.
const sentKey = s => 't:' + s.toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const splitSents = text => { const a = []; text.replace(/[^.!?]+[.!?]*"?\s*/g, m => { if (m.trim()) a.push(m.trim()); return m; }); return a; };

// Đoạn văn nhiều trang: tách bằng một dòng chỉ gồm --- . Ảnh của trang n lưu ở khoá  si:<id đoạn>:<n>  (n bắt đầu từ 0).
const splitPages = text => { const a = (text || '').split(/\n[ \t]*-{3,}[ \t]*\n/).map(t => t.trim()).filter(Boolean); return a.length ? a : [(text || '').trim()]; };

/* ---------- Tách từ thành CỤM dễ đọc (chunking) cho bé ----------
   Tách từng chữ–âm (wordParts) quá vụn với từ dài ("firefighters" = 8 phần). Khuyến nghị cho lớp 1–2 khi đọc từ nhiều âm tiết:
   (1) tách từ ghép và phần đuôi (fire|fight|ers, jump|ing), (2) rồi tách theo âm tiết bằng vài quy tắc đơn giản. Từ một âm tiết giữ nguyên.
   Quy tắc âm tiết: 0 phụ âm giữa hai nguyên âm → tách giữa (di|et); 1 phụ âm → nguyên âm trước dài thì tách trước phụ âm (o|pen),
   ngắn thì sau phụ âm (cab|in); 2+ phụ âm → tách giữa (rab|bit), nhưng giữ nhóm b/c/d/f/g/p/t + l/r cùng nhau (a|pron); C+le ở cuối là một cụm (ta|ble, lit|tle).
   Đây chỉ là gợi ý để đọc, không phải luật cứng (nghiên cứu cho thấy quy tắc chia âm tiết chỉ đúng khoảng 50–80%). */
const SAFE3 = new Set('man sun day bed bus cat dog pot box hat fly hen pig cup map pen pan van web bag bat car jam key log nut pea rug sea tub toy zoo arm ear eye leg lip air ice old new sit run fun top hot cut red one two bee egg wet dry sky sea mud bug'.split(' '));
const SAFE_BASES = new Set('fight play jump walk talk help look work farm sing read write teach paint cook bake mail sail catch climb dance drive fish hunt kick knock laugh listen milk pick plant rain snow sleep swim wait wash watch wish fire care hope use love live move make ride smile color power sweet near slow quick soft hard loud safe kind sad glad neat free grand father sister skate count twist parent weather police build building sell hold add wire man woman news paper book store shop house home school class room yard bird fruit sun shine light day night time sea shell fish ball foot basket tree top cup cake pan pot rain bow snow man'.split(' '));
const knownBase = x => !!(x && x.length >= 3 && (TOPINFO[x] || HEART[x] || SAFE_BASES.has(x) || LEVELS.some(L => L.words.includes(x) || L.tricky.includes(x) || (L.sight || []).includes(x))));
const inflected = x => knownBase(x) || [['s', ''], ['es', ''], ['ing', ''], ['ing', 'e'], ['ers', ''], ['er', ''], ['er', 'e'], ['ed', ''], ['ed', 'e']].some(([suf, add]) => x.endsWith(suf) && x.length > suf.length + 2 && knownBase(x.slice(0, -suf.length) + add)) || (x.length > 5 && /(.)\1(ing|ed|er|ers)$/.test(x) && knownBase(x.replace(/(.)\1(ing|ed|er|ers)$/, '$1')));
const VOWTEAM = new Set(['ai', 'ay', 'au', 'aw', 'ea', 'ee', 'ei', 'ey', 'eu', 'ew', 'ie', 'oa', 'oe', 'oi', 'oo', 'ou', 'ow', 'oy', 'ue', 'ui', 'uy', 'eau']);
const CDIG = ['sh', 'ch', 'th', 'ph', 'wh', 'ck', 'ng', 'qu', 'kn', 'wr', 'gh'];
const BLEND1 = 'bcdfgpt', BLEND2 = 'lr';
const CHUNK_SAY = { tion: 'shun', ation: 'ay shun', sion: 'zhun', ition: 'ish un', ous: 'us', ious: 'ee us', ment: 'ment', ness: 'ness', less: 'less', ful: 'ful', ing: 'ing', ers: 'erz', er: 'er', ed: 'd', es: 'iz', est: 'est', ly: 'lee', able: 'uh bul', ible: 'ih bul', ture: 'cher', tial: 'shul', cial: 'shul', ture: 'cher', sure: 'zher' };
const LONGV = new Set(['EY', 'IY', 'AY', 'OW', 'UW', 'AW', 'OY']);
const EXC = { people: 'peo|ple', weather: 'weath|er', feather: 'feath|er', mother: 'moth|er', brother: 'broth|er', other: 'oth|er', father: 'fa|ther', together: 'to|geth|er', grandpa: 'grand|pa', grandma: 'grand|ma', eyelids: 'eye|lids', neighborhood: 'neigh|bor|hood', grandfather: 'grand|fa|ther', grandmother: 'grand|moth|er', everybody: 'ev|ery|bod|y', water: 'wa|ter', business: 'busi|ness', area: 'a|re|a', areas: 'a|re|as', being: 'be|ing', going: 'go|ing', ago: 'a|go', create: 'cre|ate', science: 'sci|ence', any: 'an|y', language: 'lan|guage', experience: 'ex|pe|ri|ence', society: 'so|ci|e|ty', safety: 'safe|ty', million: 'mil|lion', united: 'u|nit|ed', required: 're|quired', articles: 'ar|ti|cles', several: 'sev|er|al', statement: 'state|ment', management: 'man|age|ment', our: 'our', hours: 'hours', view: 'view', views: 'views', review: 're|view', reviews: 're|views', every: 'ev|ery', family: 'fam|i|ly', interest: 'in|ter|est', different: 'dif|fer|ent', beautiful: 'beau|ti|ful', favorite: 'fa|vor|ite', animal: 'an|i|mal', animals: 'an|i|mals', elephant: 'el|e|phant', elephants: 'el|e|phants', dinosaur: 'di|no|saur', kangaroo: 'kan|ga|roo', gorilla: 'go|ril|la', camping: 'camp|ing', library: 'li|brar|y', favourite: 'fa|vour|ite' };
function syllables(w, cmuV) {                               // chia MỘT từ (không phải từ ghép) thành các cụm; trả về mảng chuỗi
  const L = w.length; if (L <= 3) return [w];
  if (EXC[w]) return EXC[w].split('|');
  // đuôi từ loại (-ing, -er(s), -ed, -est, -ly, -ful, -less, -ness, -ment): tách riêng khi phần gốc là từ quen
  // -ing / -ed gần như luôn là đuôi: tách cả khi phần gốc chưa có trong danh sách (twist|ing, count|ed), miễn là phần gốc còn nguyên âm
  const generic = (S) => (S === 'ing' || S === 'ed') && L - S.length >= 3 && /[aeiouy]/.test(w.slice(0, -S.length - (/(.)\1(ing|ed)$/.test(w) ? 1 : 0)));
  for (const S of ['ing', 'er', 'ed', 'est', 'ly', 'ful', 'less', 'ness', 'ment']) {
    if (!w.endsWith(S) || L - S.length < 3) continue;
    const base = w.slice(0, -S.length);
    if (generic(S) && !knownBase(base) && !knownBase(base + 'e') && !(/(.)\1$/.test(base) && knownBase(base.slice(0, -1)))) {
      if (S === 'ed' && !/[td]$/.test(base)) { const bs = syllables(/(.)\1$/.test(base) ? base.slice(0, -1) : base); bs[bs.length - 1] += w.slice(bs.join('').length); return bs; }
      if (/(.)\1$/.test(base) && !/(ss|ll|ff|zz)$/.test(base)) return [...syllables(base.slice(0, -1)), base.slice(-1) + S];
      return [...syllables(base), S];
    }
    if (S === 'ed' && !/[td]$/.test(base)) {                // -ed không thành âm tiết (called, jumped, based): gắn vào cụm cuối
      const bf = knownBase(base) ? base : knownBase(base + 'e') ? base + 'e' : (/(.)\1$/.test(base) && knownBase(base.slice(0, -1))) ? base.slice(0, -1) : null;
      if (bf) { const bs = syllables(bf); if (bf !== base && bf.endsWith('e') && bf === base + 'e') bs[bs.length - 1] = bs[bs.length - 1].replace(/e$/, ''); bs[bs.length - 1] += w.slice(bs.join('').length); return bs; }
    }
    if (knownBase(base)) return [...syllables(base), S];
    if (knownBase(base + 'e')) { const bs = syllables(base + 'e'); bs[bs.length - 1] = bs[bs.length - 1].replace(/e$/, ''); return [...bs, S]; }
    if (/(.)\1$/.test(base) && knownBase(base.slice(0, -1))) return [...syllables(base.slice(0, -1)), base.slice(-1) + S];     // run|ning
  }
  const V = 'aeiou', isV = (i) => {
    const c = w[i];
    if (V.includes(c)) return !(c === 'u' && w[i - 1] === 'q');
    if (c === 'y') return i > 0 && !(V.includes(w[i - 1]) ? false : false) || (i === 0 && !V.includes(w[1] || ''));
    if (c === 'w') return i > 0 && V.includes(w[i - 1]);
    return false;
  };
  const vs = w.split('').map((_, i) => isV(i));
  // nhóm nguyên âm → các nhân âm tiết [start,end)
  const nuc = []; let i = 0;
  while (i < L) {
    if (!vs[i]) { i++; continue; }
    let j = i; while (j < L && vs[j]) j++;
    const run = w.slice(i, j), before = w[i - 1] || '', after = w[j] || '';
    let st = i;
    const pushRun = () => {
      // đặc biệt: -tion/-sion/-cial/-ious: nhóm nguyên âm đi cùng nhau
      if ((run === 'io' && /[tcsxg]/.test(before) && after === 'n') || (run === 'ia' && /[tc]/.test(before) && after === 'l') || (run === 'iou' && /[tcgx]/.test(before))) { nuc.push([i, j]); return; }
      let k = i;
      while (k < j) { let e = k + 1; while (e < j && (VOWTEAM.has(w.slice(k, e + 1)) || (w.slice(k, e + 1) === 'eau') || (/[wy]/.test(w[e]) && e > k))) e++; nuc.push([k, e]); k = e; }
    };
    pushRun(); i = j;
  }
  // gh sau nhóm nguyên âm (igh, ough, augh): coi như thuộc nhân âm tiết
  nuc.forEach(n => { if (w.slice(n[1], n[1] + 2) === 'gh' && /[iou]$/.test(w.slice(n[0], n[1]))) n[1] += 2; });
  // e câm cuối từ, -es, -ed không thành âm tiết
  const drop = [];
  const lastN = nuc[nuc.length - 1];
  if (nuc.length > 1 && lastN) {
    const t = w.slice(lastN[0]);
    const cle = /[^aeiouy]le$/.test(w) && !/[aeiou]le$/.test(w);
    if (cle && lastN[1] === L && w.slice(lastN[0], lastN[1]) === 'e') { /* giữ: -le là một cụm */ }
    else if (t === 'e' && lastN[1] === L) drop.push(lastN);
    else if (t === 'es' && lastN[1] === L - 1 && !/(s|x|z|ch|sh|c|g)es$/.test(w)) drop.push(lastN);
    else if (t === 'ed' && lastN[1] === L - 1 && !/[td]ed$/.test(w)) drop.push(lastN);
  }
  const N = nuc.filter(n => !drop.includes(n));
  if (N.length <= 1) return [w];
  const cuts = [];
  for (let a = 0; a + 1 < N.length; a++) {
    const A = N[a], B = N[a + 1], mid = w.slice(A[1], B[0]);
    const isLe = B === lastN && /[^aeiouy]le$/.test(w) && w.slice(B[0]) === 'e';
    // đơn vị phụ âm
    const units = []; for (let p = 0; p < mid.length;) { const d = CDIG.find(x => mid.startsWith(x, p)); const l = d ? d.length : 1; units.push(mid.slice(p, p + l)); p += l; }
    let at;   // vị trí cắt (chỉ số chữ cái)
    if (isLe) at = Math.max(A[1], B[0] - 2);                          // ta|ble, lit|tle, can|dle
    else if (units.length === 0) at = B[0];                           // di|et
    else if (units.length === 1) {
      const vow = w.slice(A[0], A[1]);
      let open;
      if (cmuV && cmuV.length === N.length) open = LONGV.has(cmuV[a]);        // dùng phiên âm CMU nếu có (cùng số âm tiết)
      else if (/gh$/.test(vow)) open = false;                          // fight|er
      else if (vow.length >= 2) open = true;                           // vowel team: sea|son
      else if (vow === 'o' || vow === 'u') open = true;                // o|pen, mu|sic
      else if (vow === 'a') open = A[0] === 0;                         // a|bout
      else if (vow === 'e') open = A[0] === 1 && 'rdb'.includes(w[0]); // re|ply, be|gin
      else open = false;                                                // cab|in, lim|it
      if (A[1] < L && w[A[1]] === 'x') open = false;
      if (B[1] === L && w[B[0]] === 'y' && mid.length === 1 && !/gh$/.test(vow)) open = true;           // ci|ty, ba|by
      at = open ? A[1] : B[0];
    } else {
      const lastTwo = units.slice(-2), blend = lastTwo.length === 2 && lastTwo[0].length === 1 && lastTwo[1].length === 1 && BLEND1.includes(lastTwo[0]) && BLEND2.includes(lastTwo[1]);
      at = blend ? B[0] - 2 : A[1] + units[0].length;                  // giữ nhóm bl/gr/tr… cùng nhau, còn lại tách giữa (rab|bit)
      if (units.length >= 3 && !blend) at = A[1] + units[0].length;
    }
    if (at > A[0] && at < B[0] + 1 && at > 0 && at < L) cuts.push(at);
  }
  const out = []; let p = 0; [...new Set(cuts)].sort((x, y) => x - y).forEach(c => { if (c > p && c < L) { out.push(w.slice(p, c)); p = c; } }); out.push(w.slice(p));
  // na|tion, vi|sion, spe|cial: phụ âm trước -ion/-ial/-ious đi cùng cụm sau
  for (let q = 1; q < out.length; q++) if (/^(io|ia|iou)/.test(out[q]) && out[q - 1].length > 1 && /[tcsxg]$/.test(out[q - 1])) { out[q] = out[q - 1].slice(-1) + out[q]; out[q - 1] = out[q - 1].slice(0, -1); }
  return out;
}
// s / es chỉ số nhiều (hoặc động từ ngôi thứ ba) luôn tách riêng thành một cụm: fighter|s, book|s, glass|es
const NOT_PLURAL = new Set('news always sometimes does goes says yes his hers ours yours theirs its was has gas bus plus lens perhaps series species across this thus us is as'.split(' '));
const pluralBase = w => {
  if (NOT_PLURAL.has(w) || w.length < 4 || /(ss|us|is|ous)$/.test(w) || !w.endsWith('s')) return null;
  if (w === 'buses' || w === 'gases') return [w.slice(0, -2), 'es'];
  if (/(ss|x|zz|ch|sh)es$/.test(w) && w.length > 4) return [w.slice(0, -2), 'es'];               // glass|es, box|es, watch|es
  if (/oes$/.test(w) && w.length > 5) return [w.slice(0, -2), 'es'];                              // tomato|es, potato|es
  if (/ies$/.test(w)) return null;                                                                 // babies: giữ trong cụm cuối
  return [w.slice(0, -1), 's'];                                                                    // game|s, lemon|s, horse|s
};
function chunkWord(raw) {
  const w = cleanWord(raw); if (!w) return [];
  const pl = !/'/.test(w) && pluralBase(w);
  if (pl && pl[1]) { const base = chunkWord(pl[0]); return [...base, { t: pl[1], say: pl[1] === 's' ? 'sss' : 'iz', word: false, parts: wordParts(pl[1]), plural: true }]; }
  let pieces;
  if (/'/.test(w)) pieces = [w];
  else {
    // từ ghép: hai phần đều là từ quen (≥3 chữ; 3 chữ phải thuộc danh sách an toàn)
    let comp = null;
    for (let p = 3; p <= w.length - 3 && !comp; p++) {
      const A = w.slice(0, p), B = w.slice(p);
      const okA = knownBase(A) && (A.length > 3 || SAFE3.has(A)) , okB = inflected(B) && (B.length > 3 || SAFE3.has(B) || SAFE3.has(B.replace(/s$/, '')));
      if (okA && okB && !/^(ing|ed|er|ers|ly|est|ful)$/.test(B)) comp = [A, B];
    }
    const V = 'AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split(' '), cm = TOPINFO[w] && TOPINFO[w].cmu ? TOPINFO[w].cmu.split(' ').filter(p => V.includes(p)) : null;
    pieces = comp ? comp.flatMap(x => syllables(x)) : syllables(w, cm);
  }
  return pieces.map(t => ({ t, say: CHUNK_SAY[t] || null, word: knownBase(t) || knownBase(t.replace(/s$/, '')), parts: wordParts(t) }));
}

const VOW_SND = new Set(['aah', 'eh', 'ih', 'awh', 'uh', 'ay', 'eee', 'ee', 'oh', 'eye', 'yoo', 'oo', 'ooo', 'ar', 'or', 'er', 'oy', 'ow', 'aw', 'ul']);
// Từ một âm tiết có từ 5 phần trở lên (stretch, strength…): gộp thành "đầu | vần" thay vì từng âm (st|op, spr|ing)
function onsetRime(raw) {
  const w = cleanWord(raw), ps = wordParts(w).filter(p => p.s !== null || true);
  const snd = ps.filter(p => p.s !== null); if (snd.length < 5) return null;
  const vi = ps.findIndex(p => p.s !== null && VOW_SND.has(p.s) && /[aeiou]/.test(p.t)); if (vi <= 0) return null;
  const onset = ps.slice(0, vi).map(p => p.t).join(''); if (!onset || onset.length >= w.length - 1) return null;
  return [onset, w.slice(onset.length)].map(t => ({ t, say: null, word: knownBase(t), parts: wordParts(t) }));
}
