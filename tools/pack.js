#!/usr/bin/env node
'use strict';
// Biến tệp sao lưu (từ trang Ghi âm → "Xuất tệp sao lưu") thành gói tĩnh để đưa lên server:
//   pack/index.json  +  pack/clips/<n>.<đuôi>
// Chạy:  node tools/pack.js ~/Downloads/reading-fox-backup.json
// Mỗi lần chạy sẽ GỘP vào gói đang có (bản ghi mới ghi đè bản cũ cùng khoá, bản cũ khác khoá được giữ lại).
const fs = require('fs'), path = require('path');
const src = process.argv[2];
if (!src) { console.error('Cách dùng: node tools/pack.js <tệp-sao-lưu.json>'); process.exit(1); }
const root = path.join(__dirname, '..', 'pack'), dir = path.join(root, 'clips');
const bk = JSON.parse(fs.readFileSync(src, 'utf8'));
fs.mkdirSync(dir, { recursive: true });
// Sách riêng tư (nhập bằng gói sách, bản quyền của bên khác) KHÔNG đưa vào gói công khai: bỏ truyện và ảnh của chúng.
const allStories = bk.custom?.myStories || [];
const priv = new Set(allStories.filter(s => s.private).map(s => s.id));
if (priv.size) {
  bk.custom = { ...bk.custom, myStories: bk.custom.myStories.filter(s => !s.private) };
  let nPriv = 0;
  for (const k of Object.keys(bk.clips || {})) { const m = /^s[ci]:([^:]+)/.exec(k); if (m && priv.has(m[1])) { delete bk.clips[k]; nPriv++; } }
  // giọng đọc từng câu (t:<câu>) của sách riêng tư cũng bỏ, trừ câu trùng với một sách công khai
  const sk = t => 't:' + t.toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const keysOf = list => { const o = new Set(); for (const st of list) for (const pg of (st.text || '').split(/\n[ \t]*-{3,}[ \t]*\n/)) pg.replace(/[^.!?]+[.!?]*"?\s*/g, m => { if (m.trim()) o.add(sk(m.trim())); return m; }); return o; };
  const pubKeys = keysOf(bk.custom.myStories), privKeys = keysOf(allStories.filter(s => s.private));
  for (const k of privKeys) if (!pubKeys.has(k) && bk.clips[k]) { delete bk.clips[k]; nPriv++; }
  console.log(`Bỏ qua ${priv.size} sách riêng tư và ${nPriv} ảnh/giọng của chúng (không đưa lên web).`);
}
// Chỉ đưa lên web các loại dữ liệu học (âm, từ, ảnh từ, giọng câu, ảnh sách). Tranh vẽ và ảnh bài vẽ của bé (d:…) KHÔNG bao giờ lên web.
for (const k of Object.keys(bk.clips || {})) if (!/^(g|p|w|i|t|si|sc):/.test(k)) delete bk.clips[k];
if (bk.custom?.artCourse) {   // giáo án vẽ (biên soạn từ ebook của phụ huynh): giữ riêng, không lên web
  const sk = t => 't:' + t.toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  for (const p of bk.custom.artCourse.parts) for (const l of p.lessons) for (const t of [l.goal, ...l.steps.map(s => s.t)]) t.replace(/[^.!?]+[.!?]*"?\s*/g, m => { if (m.trim()) delete bk.clips[sk(m.trim())]; return m; });
  delete bk.custom.artCourse;
}
let idx = { clips: {}, custom: {} };
try { idx = JSON.parse(fs.readFileSync(path.join(root, 'index.json'), 'utf8')); } catch { }
const EXT = { 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/mpeg': 'mp3', 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'video/mp4': 'm4a', 'video/webm': 'webm' };
let n = 0, added = 0;
const used = new Set(Object.values(idx.clips).map(f => path.basename(f)));
for (const [key, data] of Object.entries(bk.clips || {})) {
  const m = /^data:([^;,]+)[^,]*;base64,(.*)$/s.exec(data); if (!m) { console.warn('bỏ qua (không đọc được):', key); continue; }
  const ext = EXT[m[1]] || 'bin';
  // tên tệp ổn định theo khoá (an toàn cho URL)
  const base = Buffer.from(key).toString('hex').slice(0, 60) + '-' + require('crypto').createHash('md5').update(key).digest('hex').slice(0, 6);
  const name = base + '.' + ext, old = idx.clips[key];
  if (old && path.basename(old) !== name) { try { fs.unlinkSync(path.join(root, old)); } catch { } }
  fs.writeFileSync(path.join(dir, name), Buffer.from(m[2], 'base64'));
  if (!old) added++; idx.clips[key] = 'pack/clips/' + name; n++;
}
idx.custom = bk.custom || {};
fs.writeFileSync(path.join(root, 'index.json'), JSON.stringify(idx));
console.log(`Xong: ${n} bản ghi (mới ${added}), tổng ${Object.keys(idx.clips).length} trong pack/. Giờ chạy: git add -A && git commit -m "Cập nhật ghi âm" && git push`);
