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
