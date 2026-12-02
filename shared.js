'use strict';
/* Phần dùng chung cho mọi môn: tiện ích, trạng thái, âm thanh/giọng đọc, thanh trên cùng, danh sách môn. */

const $ = (s, e = document) => e.querySelector(s);
const stage = $('#stage'), topbar = $('#top');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const DAY = 864e5;
const today = () => new Date().toISOString().slice(0, 10);

/* ---------- trạng thái ---------- */
const KEYS = 'readingfox.v1';
const fresh = () => ({ stars: 0, unlocked: 1, levels: {}, review: {}, streak: 0, lastDay: '' });
let S;
try { S = { ...fresh(), ...JSON.parse(localStorage.getItem(KEYS)) }; } catch { S = fresh(); }
const save = () => localStorage.setItem(KEYS, JSON.stringify(S));

/* ---------- âm thanh ---------- */
// Hình đại diện của bé (dùng làm nhân vật của app)
const MASCOT = '<img class="mascot" src="mascot.png" alt="">';
let ac;
function tone(f, d, type = 'sine', v = .15, when = 0) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + when;
    o.type = type; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d);
    o.start(s); o.stop(s + d);
  } catch { }
}
const sfx = {
  ok: () => { tone(660, .15); tone(880, .25, 'sine', .15, .12); },
  no: () => tone(190, .25, 'triangle', .15),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'sine', .15, i * .12)),
};

// Giọng đọc theo ngôn ngữ (en-US cho tiếng Anh, vi-VN cho tiếng Việt…)
const VOICE_PREF = { en: /Samantha|Ava|Allison|Karen|Moira|Nicky/, vi: /Linh|Vietnam/i };
const voices = {};
function pickVoices() {
  const all = window.speechSynthesis?.getVoices() || [];
  for (const lg of ['en', 'vi']) {
    const vs = all.filter(v => v.lang.toLowerCase().startsWith(lg));
    voices[lg] = vs.find(v => VOICE_PREF[lg].test(v.name)) || vs.find(v => v.lang === (lg === 'en' ? 'en-US' : 'vi-VN')) || vs[0];
  }
}
if (window.speechSynthesis) { pickVoices(); speechSynthesis.onvoiceschanged = pickVoices; }

/* Nút loa: mỗi lần bấm chỉ đọc MỘT lượt (bấm nhiều không chồng tiếng); đang đọc thì nút thành ⏸ để tạm dừng, ▶️ để nghe tiếp.
   run(alive): hàm đọc; gọi await alive() giữa các câu — nó chờ khi đang tạm dừng và trả false nếu đã bị dừng. */
const Reader = (() => {
  let gen = 0, paused = false, btn = null, label = '', waiters = [];
  const wake = () => waiters.splice(0).forEach(f => f());
  const restore = () => { if (btn) { btn.textContent = label; btn.classList.remove('playing'); btn = null; } };
  function stop() { gen++; paused = false; wake(); Store.stopAudio(); window.speechSynthesis?.resume(); window.speechSynthesis?.cancel(); restore(); }
  const gate = g => async () => { while (paused && g === gen) await new Promise(r => waiters.push(r)); return g === gen; };
  function start(b, run) {
    stop(); const g = gen;
    if (b) { btn = b; label = b.textContent; b.textContent = '⏸'; b.classList.add('playing'); }
    Promise.resolve(run(gate(g))).finally(() => { if (g === gen) { paused = false; restore(); } });
  }
  function toggle(b, run) {
    if (btn !== b) return start(b, run);
    paused = !paused;
    if (paused) { Store.pauseAudio(); window.speechSynthesis?.pause(); b.textContent = '▶️'; }
    else { b.textContent = '⏸'; Store.resumeAudio(); window.speechSynthesis?.resume(); wake(); }
  }
  return { toggle, once: run => start(null, run), stop, get paused() { return paused; } };
})();

/* Giọng AI tạo sẵn (voice/<mã>.mp3, tạo bằng tools/tts-exam.py). Mã tính từ ngôn ngữ + nguyên văn câu (giữ cả số và dấu). */
const VoiceAI = (() => {
  let have = new Set(), fetched = false;
  const norm = t => String(t).replace(/\s+/g, ' ').trim();
  const key = (text, lang) => {
    const s = lang.slice(0, 2) + '|' + norm(text);
    let a = 0x811c9dc5, b = 0x1000193;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822519); }
    return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
  };
  const ready = typeof fetch === 'function' && typeof location !== 'undefined'
    ? fetch('voice/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j) have = new Set(j.keys); }).catch(() => { }) : Promise.resolve();
  return {
    key, ready,
    file: (text, lang) => { const k = key(text, lang); return have.has(k) ? `voice/${k}.mp3` : null; },
    // tải sẵn ở nền để dùng được khi không có mạng (service worker lưu lại)
    prefetch() { if (fetched) return; fetched = true; ready.then(async () => { for (const k of have) { try { await fetch(`voice/${k}.mp3`); } catch { fetched = false; return; } } }); }
  };
})();

// speak(text, rate, lang): lang mặc định tiếng Anh. Bản ghi âm cả từ (Store 'w:') chỉ áp dụng cho tiếng Anh.
function speak(text, rate = .8, lang = 'en-US') {
  const word = text.trim().toLowerCase();
  if (lang === 'en-US' && /^[a-z']+$/.test(word) && Store.has('w:' + word)) return Store.play('w:' + word).then(() => { });
  const ai = VoiceAI.file(text, lang);
  if (ai) { window.speechSynthesis?.cancel(); return Store.playFile(ai).then(ok => ok ? undefined : deviceSpeak(text, rate, lang)); }
  return deviceSpeak(text, rate, lang);
}
function deviceSpeak(text, rate, lang) {
  return new Promise(res => {
    if (!window.speechSynthesis) return setTimeout(res, 300);
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text), v = voices[lang.slice(0, 2)];
    if (v) u.voice = v;
    u.lang = lang; u.rate = rate; u.pitch = 1.05;
    u.onend = res; u.onerror = res;
    speechSynthesis.speak(u);
    const guard = ms => setTimeout(() => (Reader.paused ? guard(600) : res()), ms);     // phòng khi onend không bắn; đang tạm dừng thì chờ
    guard(Math.min(lang === 'en-US' ? 4500 : 12000, 900 + text.length * 130));
  });
}
// Ưu tiên file thu âm audio/<âm>.mp3 nếu có, không thì dùng TTS
function sound(g) { return Store.play('g:' + g).then(ok => ok || soundFallback(g)); }
function soundFallback(g) {
  return new Promise(res => {
    let done = false;
    const fallback = () => { if (!done) { done = true; speak(PHON[g] || g, .6).then(res); } };
    const a = new Audio(`audio/${g}.mp3`);
    a.onerror = fallback; a.onended = () => { done = true; res(); };
    a.play().catch(fallback);
  });
}

/* ---------- tiện ích giao diện ---------- */
// onBack: hàm riêng cho nút quay lại (mặc định: tải lại trang → về đầu màn hình của môn đang học)
function setTop({ back = false, progress = null, onBack = null, icon = '✕' } = {}) {
  Reader.stop();                     // đổi màn hình thì ngừng đọc
  topbar.innerHTML = `
    <button class="icon-btn ${back ? '' : 'invisible'}" id="back" aria-label="Back">${icon}</button>
    <div class="bar ${progress === null ? 'invisible' : ''}"><i style="width:${(progress || 0) * 100}%"></i></div>
    <div class="stars">⭐ ${S.stars}</div>`;
  const b = $('#back'); if (b) b.onclick = onBack || (() => location.reload());
}
const addStar = () => { S.stars++; save(); const e = $('.stars'); if (e) e.textContent = '⭐ ' + S.stars; };
const setProgress = p => { const i = $('.bar i'); if (i) i.style.width = p * 100 + '%'; };
const next = (label = 'Next ➜') => new Promise(res => {
  const b = document.createElement('button'); b.className = 'next'; b.textContent = label;
  b.onclick = () => { b.remove(); res(); }; stage.firstElementChild.appendChild(b);
});
function burst(el) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span'); s.className = 'conf';
    s.textContent = ['⭐', '✨', '🎉', '💛'][i % 4];
    s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height / 2 + 'px';
    s.style.setProperty('--dx', (Math.random() * 300 - 150) + 'px'); s.style.setProperty('--dy', (Math.random() * -240 - 20) + 'px');
    document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
  }
}
const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- các môn học ---------- */
// Mỗi môn là một file riêng, tự đăng ký bằng registerSubject({ id, name, icon, color, ready, start, report? }).
const SUBJECTS = [];
const registerSubject = s => SUBJECTS.push(s);
const goto = id => { location.hash = id ? '#/' + id : ''; };       // đổi route → app.js tự vẽ lại màn hình
// Màn hình "sắp có" dùng chung cho các môn chưa làm
function comingSoon(s) {
  setTop({ back: true, icon: '⬅', onBack: () => goto('') });
  stage.innerHTML = `<div class="card"><div class="em huge">${s.icon}</div><h1>${escH(s.name)}</h1>
    <p class="hint">${escH(s.soon || 'Coming soon!')}</p><div class="em">🚧</div>
    <button class="next" id="soonback">⬅ Back</button></div>`;
  $('#soonback').onclick = () => goto('');
}
