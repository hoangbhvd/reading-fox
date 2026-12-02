'use strict';
/* Khung ứng dụng: màn hình chọn môn, định tuyến theo #/<môn>, màn Phụ huynh, khởi động.
   Mỗi môn nằm trong file riêng (english.js, math.js, vietnamese.js, drawing.js, piano.js) và tự đăng ký bằng registerSubject. */

const SUBJECT_ORDER = ['exam', 'english', 'math', 'vietnamese', 'drawing', 'piano'];
const subjectList = () => [...SUBJECTS].sort((a, b) => SUBJECT_ORDER.indexOf(a.id) - SUBJECT_ORDER.indexOf(b.id));

function hub() {
  setTop();
  stage.innerHTML = `<div class="home hub">
    <div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Hi, Mia!!</h1><p>What shall we learn today?</p></div></div>
    <div class="subjects">${subjectList().map(s => `<button class="subject ${s.ready ? '' : 'soon'}" data-id="${s.id}" style="--c:${s.color}">
      <span class="si">${s.icon}</span><b>${escH(s.name)}</b>${s.ready ? '' : '<i>soon</i>'}</button>`).join('')}</div>
    <div class="hubfoot"><button class="gear" id="gear" aria-label="Parents">⚙︎ Parents</button><button class="gear" id="adm" aria-label="Admin">🛠 Admin</button></div></div>`;
  stage.querySelectorAll('.subject').forEach(b => b.onclick = () => goto(b.dataset.id));
  $('#gear').onclick = () => parents(report);
  $('#adm').onclick = () => parents(() => { location.href = 'admin.html'; });
}

function route() {
  if (typeof closePop === 'function') closePop();
  const id = (location.hash.match(/^#\/(\w+)/) || [])[1], s = SUBJECTS.find(x => x.id === id);
  if (s) s.start(); else hub();
}

function parents(then = report) {
  const a = 4 + (Math.random() * 6 | 0), b = 4 + (Math.random() * 6 | 0);
  setTop({ back: true, icon: '⬅', onBack: route });
  stage.innerHTML = `<div class="card parents"><h2>Dành cho phụ huynh</h2>
    <p>Để vào, hãy trả lời: <b>${a} + ${b} = ?</b></p>
    <input id="ans" inputmode="numeric" autocomplete="off"><button class="next" id="go">Vào</button>
    <button class="next alt" id="cancel">Quay lại</button></div>`;
  $('#cancel').onclick = route;
  $('#go').onclick = () => { if (+$('#ans').value === a + b) then(); else $('#ans').value = ''; };
}

function report() {
  const soon = subjectList().filter(s => !s.ready).map(s => s.name);
  stage.innerHTML = `<div class="card parents"><h2>Tiến độ của bé</h2>
    <ul class="stats">
      <li>⭐ Tổng số sao: <b>${S.stars}</b></li>
      <li>🔥 Chuỗi ngày học liên tiếp: <b>${S.streak}</b></li>
    </ul>
    ${subjectList().filter(s => s.ready && s.report).map(s => s.report()).join('')}
    ${soon.length ? `<p class="note">Các môn chưa có nội dung: ${soon.map(escH).join(', ')}.</p>` : ''}
    <button class="next alt" id="reset">Xoá toàn bộ tiến độ</button>
    <button class="next" id="back2">Quay lại</button></div>`;
  $('#back2').onclick = route;
  $('#reset').onclick = () => { if (confirm('Xoá toàn bộ tiến độ của bé?')) { localStorage.removeItem(KEYS); location.hash = ''; location.reload(); } };
}

// Khoá phóng to/thu nhỏ để bé không lỡ tay: Safari trên iPad bỏ qua user-scalable=no nên phải chặn cử chỉ chụm, chạm đúp và Ctrl/⌘ + cuộn hay +/-
['gesturestart', 'gesturechange', 'gestureend', 'dblclick'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) e.preventDefault(); });

addEventListener('hashchange', route);
Store.init().then(route);
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => { });
