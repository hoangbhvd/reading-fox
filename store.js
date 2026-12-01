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
  let db = null, custom = {};
  try { custom = JSON.parse(localStorage.getItem(CK)) || {}; } catch { custom = {}; }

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
    for (const k of Object.keys(urls)) if (k.startsWith('i:')) PIC[k.slice(2)] = `<img class="pimg" alt="" src="${urls[k]}">`;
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
    apply();
  }

  return {
    init, apply, BASE,
    custom: () => custom,
    saveCustom(c) { custom = c; localStorage.setItem(CK, JSON.stringify(c)); apply(); },
    has: k => !!urls[k],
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
      return new Promise(res => {
        const u = urls[key]; if (!u) return res(false);
        const a = new Audio(u); a.onended = () => res(true); a.onerror = () => res(false);
        a.play().catch(() => res(false));
      });
    },
  };
})();
