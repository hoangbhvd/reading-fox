'use strict';
// Kho lưu trữ trên thiết bị: bản ghi âm (IndexedDB) + dữ liệu tùy chỉnh (localStorage).
// Khoá trong kho: g:<chữ>/p:<chữ>|<đọc> = bản ghi âm của một phần · w:<từ> = bản ghi cả từ · i:<từ> = ảnh minh hoạ của từ
const Store = (() => {
  const DB = 'readingfox-audio', ST = 'clips', CK = 'readingfox.custom';
  // bản gốc để "khôi phục mặc định"
  const BASE = {
    HEART: JSON.parse(JSON.stringify(HEART)),
    PIC: { ...PIC },
    STORIES: { ...STORIES },
    words: LEVELS.map(l => [...l.words]),
    tricky: LEVELS.map(l => [...l.tricky]),
    sight: LEVELS.map(l => [...(l.sight || [])]),
  };
  const urls = {};
  const packUrl = {};   // gói ghi âm trên server (pack/): khoá → đường dẫn tệp; bản ghi trên máy luôn được ưu tiên
  const packBlob = {};  // bản tải về đã chuyển thành blob (để Safari phát được cả khi offline)
  let db = null, custom = {};
  try { custom = JSON.parse(localStorage.getItem(CK)) || {}; } catch { custom = {}; }
  // trộn dữ liệu tùy chỉnh từ gói server (nền) với dữ liệu trên máy (ưu tiên)
  const mergeCustom = (base, loc) => {
    const o = { ...base };
    for (const [k, v] of Object.entries(loc || {})) o[k] = (v && typeof v === 'object' && !Array.isArray(v) && base && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) ? { ...base[k], ...v } : v;
    return o;
  };

  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const tx = (mode, fn) => new Promise((res, rej) => {
    const t = db.transaction(ST, mode), rq = fn(t.objectStore(ST));
    t.oncomplete = () => res(rq && rq.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });

  // Hình minh hoạ: bản gốc → emoji bạn chọn (custom.pics, '' = không hình) → ảnh tải lên (ưu tiên cao nhất)
  function applyPics() {
    Object.keys(PIC).forEach(k => delete PIC[k]);
    Object.assign(PIC, BASE.PIC);
    for (const [w, e] of Object.entries(custom.pics || {})) { if (e) PIC[w] = e; else delete PIC[w]; }
    for (const k of new Set([...Object.keys(packUrl), ...Object.keys(urls)])) if (k.startsWith('i:')) PIC[k.slice(2)] = `<img class="pimg" alt="" src="${urls[k] || packUrl[k]}">`;
  }

  function apply() {
    Object.keys(HEART).forEach(k => delete HEART[k]);
    Object.assign(HEART, JSON.parse(JSON.stringify(BASE.HEART)), custom.parts || {});
    Object.assign(STORIES, BASE.STORIES, custom.stories || {});
    LEVELS.forEach((L, i) => {
      L.words = [...(custom.words?.[L.id] || BASE.words[i])];
      L.tricky = [...(custom.tricky?.[L.id] || BASE.tricky[i])];
      L.sight = [...BASE.sight[i]];
    });
    applyPics();
  }

  async function init() {
    try {
      db = await open();
      const keys = await tx('readonly', s => s.getAllKeys());
      for (const k of keys) { const b = await tx('readonly', s => s.get(k)); if (b) urls[k] = URL.createObjectURL(b); }
    } catch (e) { console.warn('Store: không mở được IndexedDB', e); db = null; }
    try {   // gói ghi âm trên server (không bắt buộc)
      const r = await fetch('pack/index.json', { cache: 'no-cache' });
      if (r.ok) { const j = await r.json(); Object.assign(packUrl, j.clips || {}); custom = mergeCustom(j.custom || {}, custom); }
    } catch { /* offline hoặc chưa có gói */ }
    apply();
    // tải sẵn gói ghi âm ở nền để service worker lưu lại, dùng được khi offline
    const files = Object.values(packUrl);
    if (files.length) setTimeout(() => files.reduce((p, f) => p.then(() => fetch(f).catch(() => { })), Promise.resolve()), 4000);
  }

  // Chỉ phát MỘT âm thanh một lúc; có thể tạm dừng / dừng (Reader trong shared.js điều khiển)
  let cur = null, seq = 0;
  function stopAudio() { seq++; if (cur) { const c = cur; cur = null; c.a.pause(); c.res(true); } }     // coi như xong: không rơi sang giọng máy
  const isPaused = () => typeof Reader !== 'undefined' && Reader.paused;
  // dùng lại MỘT thẻ audio: Safari trên iPad chỉ cho thẻ đã được "mở khoá" bằng một lần chạm phát tiếp các câu sau
  const player = typeof Audio === 'undefined' ? null : new Audio();
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  if (typeof addEventListener === 'function' && player) addEventListener('pointerdown', () => { if (!cur) { player.src = SILENT; player.play().catch(() => { }); } }, { once: true, capture: true });
  function playUrl(u) {
    return new Promise(res => {
      const a = player, me = { a, res }; cur = me;
      const end = v => { if (cur === me) { cur = null; res(v); } };
      a.onended = () => end(true); a.onerror = () => end(false);
      a.src = u;
      if (!isPaused()) a.play().catch(() => end(false));
    });
  }

  // phát bản ghi từ gói server: tải về thành blob rồi phát (Safari cần cách này để phát offline)
  async function filePlay(f, s) {
    if (!f) return false;
    try {
      if (!packBlob[f]) { const r = await fetch(f); if (!r.ok) return false; packBlob[f] = URL.createObjectURL(await r.blob()); }
      return s !== seq ? true : await playUrl(packBlob[f]);       // đã bấm dừng trong lúc tải thì không phát nữa
    } catch { return false; }
  }

  return {
    init, apply, BASE,
    custom: () => custom,
    saveCustom(c) { custom = c; localStorage.setItem(CK, JSON.stringify(c)); apply(); },
    has: k => !!(urls[k] || packUrl[k]),
    url: k => urls[k] || packUrl[k] || null,
    keysWithPrefix: pre => Object.keys(urls).filter(k => k.startsWith(pre)),
    keys: () => Object.keys(urls),
    async putClip(key, blob) {
      if (!db) throw new Error('Trình duyệt không cho lưu âm thanh (chế độ riêng tư?)');
      await tx('readwrite', s => s.put(blob, key));
      if (urls[key]) URL.revokeObjectURL(urls[key]);
      urls[key] = URL.createObjectURL(blob);
      if (key.startsWith('i:')) applyPics();
    },
    async delClip(key) {
      if (db) await tx('readwrite', s => s.delete(key));
      if (urls[key]) URL.revokeObjectURL(urls[key]); delete urls[key];
      if (key.startsWith('i:')) applyPics();
    },
    getBlob: key => tx('readonly', s => s.get(key)),
    // Phát bản ghi; trả về true nếu đã phát, false nếu không có/ lỗi (để app dùng giọng máy)
    play(key) {
      if (!urls[key] && !packUrl[key]) return Promise.resolve(false);
      stopAudio();
      return urls[key] ? playUrl(urls[key]) : filePlay(packUrl[key], seq);
    },
    playFile(f) {
      stopAudio();
      return filePlay(f, seq);
    },
    stopAudio,
    pauseAudio() { if (cur) cur.a.pause(); },
    resumeAudio() { if (cur) cur.a.play().catch(() => { }); },
  };
})();
