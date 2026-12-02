'use strict';
/* Exam Prep (Ôn thi): đề tiếng Anh với từ khoá tô màu, giải nghĩa và cách làm bằng tiếng Việt + cảnh động.
   Dạng bài theo đề cương của lớp; số và tình huống do app tự sinh (không chép đề của trường).
   Tiến độ: S.exam = { t: { <dạng>: { n, right } }, tests: [ { d, part, score, total, wrong: [id] } ] }. */

const exState = () => { S.exam = S.exam || { t: {}, tests: [] }; return S.exam; };
const exRecord = (id, ok) => { const t = (exState().t[id] = exState().t[id] || { n: 0, right: 0 }); t.n++; if (ok) t.right++; save(); };

/* ---------- từ khoá: [loại, nghĩa, ghi chú] — loại: add (cộng), sub (trừ), ask (đề yêu cầu gì), word (từ toán) ---------- */
const KW = {
  'sum': ['add', 'tổng', 'Tổng là kết quả của phép CỘNG.'],
  'altogether': ['add', 'tất cả cộng lại', 'Thấy chữ này thì gộp lại: phép CỘNG.'],
  'more than': ['add', 'nhiều hơn', 'Bạn có NHIỀU HƠN em: lấy số của em CỘNG thêm.'],
  'add': ['add', 'cộng', 'Làm phép cộng.'],
  'jump forward': ['add', 'nhảy tới', 'Nhảy tới bên phải: CỘNG.'],
  'difference': ['sub', 'hiệu', 'Hiệu là kết quả của phép TRỪ.'],
  'fewer than': ['sub', 'ít hơn', 'ÍT HƠN: lấy số kia TRỪ bớt.'],
  'gives away': ['sub', 'cho đi', 'Cho đi thì bị bớt: phép TRỪ.'],
  'left': ['sub', 'còn lại', 'Hỏi còn lại bao nhiêu: phép TRỪ.'],
  'jump backward': ['sub', 'nhảy lùi', 'Nhảy lùi bên trái: TRỪ.'],
  'subtract': ['sub', 'trừ', 'Làm phép trừ.'],
  'subtraction equation': ['sub', 'phép tính trừ', 'Phép tính có dấu − và dấu =.'],
  'find': ['ask', 'tìm', 'Đề bảo em đi tìm.'],
  'which': ['ask', 'cái nào', 'Chọn một đáp án đúng.'],
  'how many': ['ask', 'bao nhiêu', 'Câu trả lời là một số.'],
  'what number': ['ask', 'số nào', 'Câu trả lời là một số.'],
  'look at': ['ask', 'hãy nhìn', 'Nhìn hình trước khi làm.'],
  'where do you land': ['ask', 'em đáp xuống đâu', 'Hỏi số cuối cùng sau khi nhảy.'],
  'choose': ['ask', 'chọn', ''],
  'circle': ['ask', 'khoanh tròn', ''],
  'correct answer': ['ask', 'câu trả lời đúng', ''],
  'finish': ['ask', 'hoàn thành, làm cho xong', ''],
  'use': ['ask', 'hãy dùng', ''],
  'then': ['ask', 'sau đó', ''],
  'missing number': ['word', 'số còn thiếu', 'Số bị giấu đi.'],
  'missing digits': ['word', 'các chữ số còn thiếu', 'Chữ số là 0, 1, 2 … 9.'],
  'missing addend': ['word', 'số hạng còn thiếu', 'Addend là số đem cộng.'],
  'addend': ['word', 'số hạng', 'Số đem cộng.'],
  'addends': ['word', 'các số hạng', 'Các số đem cộng.'],
  'equation': ['word', 'đẳng thức (phép tính có dấu =)', ''],
  'expression': ['word', 'biểu thức', 'Phép tính chưa cần dấu =, ví dụ 56 − 32.'],
  'fact family': ['word', 'gia đình phép tính', 'Ba số cùng một nhà làm ra phép cộng và phép trừ.'],
  'belongs to': ['word', 'thuộc về', ''],
  'base-ten blocks': ['word', 'khối chục và đơn vị', 'Thanh dài là 10, khối nhỏ là 1.'],
  'represent': ['word', 'biểu diễn, là số', ''],
  'commutative property of addition': ['word', 'tính chất giao hoán của phép cộng', 'Đổi chỗ hai số, tổng không đổi.'],
  'number line': ['word', 'tia số', 'Đường thẳng có các số.'],
  'number sentences': ['word', 'phép tính', ''],
  'starts at': ['word', 'bắt đầu ở', ''],
  'breaks apart': ['word', 'tách ra', ''],
  'break apart': ['word', 'tách ra', ''],
  'tens and ones': ['word', 'chục và đơn vị', ''],
  'tens': ['word', 'hàng chục', ''],
  'ones': ['word', 'hàng đơn vị', ''],
  'place value': ['word', 'giá trị theo hàng', 'Chữ số 4 trong 45 có giá trị là 40.'],
  'partial sums': ['word', 'các tổng từng phần', 'Tổng hàng chục và tổng hàng đơn vị.'],
  'whole sum': ['word', 'tổng cuối cùng', ''],
  'compensation': ['word', 'bù trừ', 'Làm cho tròn chục, rồi bù lại.']
};
const KW_EN = {
  'sum': 'the answer when you add', 'altogether': 'all of them, put together', 'more than': 'a bigger amount than', 'add': 'put together', 'jump forward': 'jump to the right',
  'difference': 'the answer when you subtract', 'fewer than': 'a smaller amount than', 'gives away': 'gives to others', 'left': 'still there', 'jump backward': 'jump to the left', 'subtract': 'take away', 'subtraction equation': 'a take away number sentence',
  'find': 'look for the answer', 'which': 'pick one', 'how many': 'what number of things', 'what number': 'say the number', 'look at': 'see', 'where do you land': 'what number are you on at the end', 'choose': 'pick', 'circle': 'draw a ring', 'correct answer': 'the right answer', 'finish': 'complete', 'use': 'work with', 'then': 'after that',
  'missing number': 'the number that is not there', 'missing digits': 'the digits that are not there', 'missing addend': 'the number you need to add', 'addend': 'a number you add', 'addends': 'the numbers you add', 'equation': 'a number sentence with an equal sign', 'expression': 'numbers and signs, like 8 minus 3', 'fact family': 'facts that use the same three numbers', 'belongs to': 'is part of', 'base-ten blocks': 'tens rods and ones cubes', 'represent': 'show', 'commutative property of addition': 'change the order, the sum stays the same', 'number line': 'a line with numbers', 'number sentences': 'math sentences', 'starts at': 'begins at', 'breaks apart': 'splits into parts', 'break apart': 'split into parts', 'tens and ones': 'groups of ten, and single ones', 'tens': 'groups of ten', 'ones': 'single ones', 'place value': 'how much a digit is worth', 'partial sums': 'the sum of the tens and the sum of the ones', 'whole sum': 'the total', 'compensation': 'make a friendly ten, then keep it fair'
};
/* Think first: bé chọn cách làm bằng tiếng Anh trước khi trả lời. [đúng, sai, sai, nghĩa câu đúng, gợi ý tiếng Anh] */
const THINK = {
  missnum: ['Both sides must be the same.', 'Add all the numbers.', 'Just write the answer of the left side.', 'Hai bên dấu = phải bằng nhau.', 'First, add the left side. The right side must be the same.'],
  family: ['Use the same three numbers and subtract.', 'Use a new number.', 'Add the numbers again.', 'Dùng đúng ba số đó và làm phép trừ.', 'Find a minus sign. Start with the biggest number.'],
  blocks: ['Count the tens, then count the ones.', 'Count the ones first as tens.', 'Count every block as one.', 'Đếm chục trước, rồi đếm đơn vị.', 'Count the long rods by tens. Then count the cubes.'],
  digits: ['Start with the ones, then do the tens.', 'Add all the digits together.', 'Guess the top box first.', 'Làm hàng đơn vị trước, rồi hàng chục.', 'Do the ones column first.'],
  addend: ['Find how many more I need.', 'Add the two numbers.', 'Pick the bigger number.', 'Tìm xem cần thêm bao nhiêu.', 'Count on from the first number. Or subtract.'],
  more: ['My friend has more, so I add.', 'My friend has more, so I subtract.', 'I only copy my number.', 'Bạn có nhiều hơn, nên em cộng.', 'More than: your friend has a bigger number.'],
  sum: ['Sum means I add.', 'Sum means I subtract.', 'Sum means I pick the bigger number.', 'Sum là tổng: phép cộng.', 'Add the ones first. Do you need a new ten?'],
  whichdiff: ['Subtract each one and find the answer.', 'Add each one and find the answer.', 'Pick the biggest numbers.', 'Trừ thử từng câu để tìm kết quả cần tìm.', 'Difference means subtract. Try each one.'],
  fewer: ['First subtract, then add both.', 'Only subtract.', 'Only add the two numbers I see.', 'Trước tiên trừ, rồi cộng cả hai người.', 'Two steps: fewer than, then altogether.'],
  commute: ['The same two numbers change places.', 'The answer is made of new numbers.', 'It only shows the total.', 'Hai số giữ nguyên, chỉ đổi chỗ.', 'Look for the same numbers on both sides, in a new order.'],
  diff: ['Difference means I subtract.', 'Difference means I add.', 'Difference means I count the digits.', 'Difference là hiệu: phép trừ.', 'Not enough ones? Break one ten.'],
  jumpback: ['Backward means subtract. I go left.', 'Backward means add. I go right.', 'I only look at the first number.', 'Lùi là trừ, đi sang trái.', 'Big jumps of ten first, then small jumps.'],
  give: ['I subtract two times.', 'I add all the numbers.', 'I subtract one time only.', 'Cho đi hai lần nên trừ hai lần.', 'Gives away, then what is left. Take away both.'],
  altogether: ['Altogether means I add.', 'Altogether means I subtract.', 'Altogether means I pick one color.', 'Altogether: cộng tất cả.', 'Put the two groups together.'],
  tens: ['Write the value of the tens, plus the ones.', 'Write the two digits and add them.', 'Any two numbers with the same total.', 'Viết giá trị hàng chục cộng hàng đơn vị.', 'How much is the tens digit worth?'],
  nlineadd: ['Plus: I jump forward. Tens are big jumps.', 'Plus: I jump backward.', 'Every digit is a small jump.', 'Cộng thì nhảy tới. Chục là bước lớn.', 'How many tens? That is how many big jumps.'],
  nlinesub: ['Minus: I jump backward. Tens are big jumps.', 'Minus: I jump forward.', 'Every digit is a small jump.', 'Trừ thì nhảy lùi. Chục là bước lớn.', 'How many tens? That is how many big jumps.'],
  both: ['Add tens with tens, and ones with ones.', 'Add a ten digit with a one digit.', 'Only break apart one number.', 'Chục cộng chục, đơn vị cộng đơn vị.', 'Break both numbers apart first.'],
  partial: ['Add the tens, add the ones, then add both sums.', 'Add the tens only.', 'Add all four digits.', 'Cộng chục, cộng đơn vị, rồi cộng hai tổng.', 'The tens digit 2 means 20.'],
  cadd: ['Take from one number and give the same to the other.', 'Take from both numbers.', 'Give to both numbers.', 'Bớt số này, cho số kia đúng bấy nhiêu.', 'Make one number a friendly ten.'],
  csub: ['Subtract a friendly ten, then fix it.', 'Subtract a friendly ten and stop.', 'Add a friendly ten.', 'Trừ số tròn chục rồi sửa lại.', 'Did you take too much? Give some back.'],
  split: ['Keep the first number. Break apart the second.', 'Break apart the first number and forget it.', 'Add the digits of both numbers.', 'Giữ số thứ nhất, tách số thứ hai.', 'Add the tens first, then the ones.']
};
const thinkKey = (t, q) => t.line ? (q.op > 0 ? 'nlineadd' : 'nlinesub') : t.id;
const KW_NAMES = { add: '➕ Cộng', sub: '➖ Trừ', ask: '❓ Đề bảo làm gì', word: '🔤 Từ toán' };
const kwKey = s => s.toLowerCase();
// "[[sum]]" tô màu theo KW; "[[left|are left]]" khi chữ hiển thị khác tên từ khoá
const exMark = en => en.replace(/\[\[([^\]]+)\]\]/g, (_, m) => { const [k, t = k] = m.split('|'); const d = KW[kwKey(k)]; return `<span class="kw ${d ? d[0] : 'word'}" data-k="${kwKey(k)}">${t}</span>`; });
const exPlain = en => en.replace(/\[\[([^\]]+)\]\]/g, (_, m) => m.split('|').pop());
const enSay = en => exPlain(en).replace(/<[^>]+>/g, ' ').replace(/_{2,}/g, ' blank ').replace(/\s\+\s/g, ' plus ').replace(/\s−\s/g, ' minus ').replace(/\s=\s?/g, ' equals ');
const kwSpeak = k => Reader.once(async alive => { await speak(k + '. ' + KW_EN[k], .75); if (viHelp() && await alive()) await speak(viSay(KW[k][1] + '. ' + KW[k][2]), 1, 'vi-VN'); });
// chạm từ khoá → hiện nghĩa trong ô .kwbub và đọc Anh rồi Việt
function bindKw(root) {
  const bub = root.querySelector('.kwbub');
  root.querySelectorAll('.kw').forEach(e => e.onclick = ev => {
    ev.stopPropagation(); const k = e.dataset.k, d = KW[k]; if (!d) return;
    root.querySelectorAll('.kw').forEach(x => x.classList.toggle('on', x === e));
    if (bub) { bub.hidden = false; bub.className = 'kwbub ' + d[0]; bub.innerHTML = `<b>${k}</b>: ${KW_EN[k]}<small>🇻🇳 ${d[1]}${d[2] ? '. ' + d[2] : ''}</small>`; }
    kwSpeak(k);
  });
}

/* ---------- sinh số ---------- */
const exUntil = (make, ok) => { let x; do { x = make(); } while (!ok(x)); return x; };
function exOpts(ans, cands) {
  const out = [String(ans)];
  for (const c of shuffle(cands)) { if (out.length < 4 && !out.includes(String(c)) && !(typeof c === 'number' && c < 0)) out.push(String(c)); }
  for (let d = 1; out.length < 4; d++) { const c = String(Number(ans) + (d % 2 ? d : -d)); if (!out.includes(c) && Number(c) >= 0) out.push(c); }
  return shuffle(out);
}
const exAddPair = () => exUntil(() => ({ a: ri(14, 58), b: ri(14, 39) }), p => p.a % 10 + p.b % 10 >= 10);
const exSubPair = () => exUntil(() => ({ a: ri(41, 94), b: ri(14, 48) }), p => p.a % 10 < p.b % 10 && p.a > p.b + 5);
const EX_THINGS = [['stickers', 'hình dán'], ['toy cars', 'ô tô đồ chơi'], ['apples', 'quả táo'], ['books', 'quyển sách'], ['marbles', 'viên bi'], ['shells', 'vỏ sò']];

/* ---------- 15 dạng trắc nghiệm ---------- */
const MC = [
  { id: 'missnum', icon: '⚖️', title: 'Missing Number', vi: 'Số còn thiếu hai bên dấu bằng',
    make() { const p = exUntil(() => ({ a: ri(5, 9), b: ri(4, 9), c: ri(2, 8) }), x => x.a + x.b - x.c > 1 && x.c !== x.a && x.c !== x.b); const m = p.a + p.b - p.c;
      return { en: `[[Find]] the [[missing number]]. ${p.a} + ${p.b} = ___ + ${p.c}`, vi: `Tìm số còn thiếu. ${p.a} + ${p.b} bằng mấy cộng ${p.c}?`, ans: String(m), opts: exOpts(m, [p.a + p.b, m + 1, m - 1, p.a + p.b + p.c]),
        hint: `Tính bên trái trước: ${p.a} + ${p.b}. Bên phải cũng phải bằng như thế.`, scene: box => balanceScene(box, p) }; } },
  { id: 'family', icon: '👨‍👩‍👧', title: 'Fact Family', vi: 'Gia đình phép tính',
    make() { const p = exUntil(() => ({ a: ri(3, 9), b: ri(4, 9) }), x => x.a !== x.b && x.a + x.b > 10); const { a, b } = p, w = a + b;
      return { en: `[[Which]] [[subtraction equation]] [[belongs to]] the [[fact family]]? ${a} + ${b} = ${w}`, vi: `Phép trừ nào cùng gia đình với ${a} + ${b} = ${w}?`, ans: `${w} − ${b} = ${a}`,
        opts: shuffle([`${w} − ${b} = ${a}`, `${w} − ${b} = ${a - 1}`, `${Math.max(a, b)} − ${Math.min(a, b)} = ${w}`, `${w} + ${a} = ${b}`]),
        hint: `Tìm phép TRỪ (dấu −), bắt đầu bằng số lớn nhất ${w}, chỉ dùng ba số ${a}, ${b}, ${w}.`, scene: box => familyScene(box, p) }; } },
  { id: 'blocks', icon: '🧱', title: 'Base-Ten Blocks', vi: 'Đọc số từ khối',
    make() { const n = exUntil(() => ri(23, 89), x => x % 10 && x % 10 !== Math.floor(x / 10)), t = Math.floor(n / 10), o = n % 10;
      return { en: `[[Look at]] the [[base-ten blocks]]. [[What number]] do they [[represent]]?`, vi: `Nhìn các khối. Chúng là số nào?`, fig: blocksHTML(n), ans: String(n), opts: exOpts(n, [o * 10 + t, n + 10, t * 10 + t, n - 1]),
        hint: `Đếm thanh dài (mỗi thanh 10) trước, rồi đếm khối nhỏ.`, scene: box => countScene(box, { n }) }; } },
  { id: 'digits', icon: '🔍', title: 'Missing Digits', vi: 'Chữ số còn thiếu',
    make() { const p = exUntil(() => ({ a: ri(11, 59), b: ri(11, 48) }), x => x.a + x.b < 100 && (x.a + x.b) % 10 && (x.a % 10 + x.b % 10 < 10 || Math.random() < .3)); const at = Math.floor(p.a / 10), so = (p.a + p.b) % 10, f = (x, y) => `${x} and ${y}`;
      return { en: `[[Find]] the [[missing digits]].`, vi: `Tìm hai chữ số còn thiếu trong ô trống (ô trên trước, ô dưới sau).`, fig: digitsHTML(p, ['at', 'so']), ans: f(at, so),
        opts: shuffle([f(at, so), f((at + 1) % 10, so), f(at, (so + 9) % 10), f((at + 4) % 10, (so + 8) % 10)]),
        hint: `Làm cột đơn vị trước để tìm ô dưới. Rồi mới tìm ô hàng chục.`, scene: box => digitsScene(box, p) }; } },
  { id: 'addend', icon: '🧩', title: 'Missing Addend', vi: 'Số hạng còn thiếu',
    make() { const p = exUntil(() => ({ a: ri(12, 48), m: ri(12, 39) }), x => x.a % 10 && x.a % 10 + x.m % 10 > 10), { a, m } = p, w = a + m, first = 10 - a % 10, rest = m - first, parts = [first, ...jumpParts(rest)];
      return { en: `[[Find]] the [[missing addend]]. ${a} + ___ = ${w}`, vi: `Tìm số hạng còn thiếu. ${a} cộng mấy bằng ${w}?`, ans: String(m), opts: exOpts(m, [m - 1, m + 1, m + 10, a + w]),
        hint: `Đếm thêm từ ${a} cho đến ${w}. Hoặc làm phép trừ ${w} − ${a}.`,
        scene: box => lineScene(box, { start: a, op: 1, parts, intro: [`Start at ${a}. I want to get to ${w}.`, `Xuất phát ở ${a}, muốn đến ${w}. Đếm xem phải nhảy thêm bao nhiêu.`], outro: [`Add the jumps: ${parts.join(' + ')} = ${m}.`, `Cộng các bước lại: số còn thiếu là ${m}.`] }) }; } },
  { id: 'more', icon: '📈', title: 'More Than', vi: 'Bài toán nhiều hơn',
    make() { const p = exUntil(() => ({ you: ri(15, 47), d: ri(12, 29) }), x => x.you % 10 + x.d % 10 >= 10), { you, d } = p, [t, tv] = pick(EX_THINGS, 1)[0], r = you + d;
      return { en: `Your friend has ${d} [[more than|more]] ${t} [[more than|than]] you. You have ${you} ${t}. [[How many]] ${t} does your friend have?`, vi: `Bạn của em có NHIỀU HƠN em ${d} ${tv}. Em có ${you}. Hỏi bạn của em có bao nhiêu?`, ans: String(r), opts: exOpts(r, [you - d, r - 10, r + 1, r - 1]),
        hint: `Chữ "more than" là nhiều hơn. Bạn có nhiều hơn em, vậy cộng hay trừ?`, scene: box => compareScene(box, { you, d, more: true, thing: t, vthing: tv }) }; } },
  { id: 'sum', icon: '➕', title: 'Find the Sum', vi: 'Tìm tổng (có nhớ)',
    make() { const p = exAddPair(), r = p.a + p.b;
      return { en: `[[Find]] the [[sum]].`, vi: `Tìm tổng: ${p.a} + ${p.b}.`, fig: `<div class="vsum"><span>${p.a}</span><span>+ ${p.b}</span></div>`, ans: String(r), opts: exOpts(r, [r - 10, r + 10, Math.abs(p.a - p.b), r - 8]),
        hint: `Cộng đơn vị trước. Nếu được 10 trở lên thì nhớ 1 sang hàng chục.`, scene: box => blocksEx(box, 'sum', p) }; } },
  { id: 'whichdiff', icon: '🕵️', title: 'Which Difference?', vi: 'Phép trừ nào có hiệu bằng…',
    make() { const T = ri(21, 45); const good = (d) => { const b = ri(13, 40); return { a: b + d, b, d }; };
      const items = shuffle([good(T), ...pick([T + 10, T - 10, T + 2, T - 2, T + 8, T + 14].filter(x => x > 5), 3).map(good)]);
      const f = x => `${x.a} − ${x.b}`;
      return { en: `[[Which]] [[expression]] has a [[difference]] of ${T}?`, vi: `Biểu thức nào có hiệu bằng ${T}? (Trừ ra được ${T}.)`, ans: f(items.find(x => x.d === T)), opts: items.map(f),
        hint: `Difference là kết quả phép trừ. Tính thử từng câu, câu nào ra ${T}?`,
        scene: box => tryScene(box, { items: items.map(x => ({ text: f(x), show: `= ${x.d}`, say: `${x.a} − ${x.b} = ${x.d}`, ok: x.d === T })), lead: [`Try each one. Which one is ${T}?`, `Tính thử từng câu, tìm câu ra ${T}.`], end: [`The answer is the one with a difference of ${T}.`, `Câu đúng là câu trừ ra ${T}.`] }) }; } },
  { id: 'fewer', icon: '🚗', title: 'Fewer… Altogether', vi: 'Ít hơn rồi gộp lại (2 bước)',
    make() { const p = { you: ri(24, 46), d: ri(5, 12) }, { you, d } = p, [t, tv] = pick(EX_THINGS, 1)[0], fr = you - d, r = you + fr;
      return { en: `You have ${you} ${t}. Your friend has ${d} [[fewer than|fewer]] ${t} [[fewer than|than]] you. [[How many]] ${t} do you and your friend have [[altogether]]?`, vi: `Em có ${you} ${tv}. Bạn có ÍT HƠN em ${d}. Hỏi CẢ HAI bạn có tất cả bao nhiêu?`, ans: String(r), opts: exOpts(r, [fr, you + d, r + 2 * d, r - 10]),
        hint: `Hai bước! Bước 1 (fewer): tìm số của bạn bằng phép trừ. Bước 2 (altogether): cộng hai người.`, scene: box => compareScene(box, { you, d, more: false, together: true, thing: t, vthing: tv }) }; } },
  { id: 'commute', icon: '🔄', title: 'Commutative Property', vi: 'Tính chất đổi chỗ',
    make() { const p = exUntil(() => ({ a: ri(4, 9), b: ri(11, 18) }), x => x.a + x.b !== 20 || Math.random() < .5), { a, b } = p, w = a + b, ans = `${a} + ${b} = ${b} + ${a}`, h = Math.floor(w / 2);
      return { en: `[[Which]] [[equation]] shows the [[Commutative Property of Addition]]?`, vi: `Đẳng thức nào cho thấy tính chất ĐỔI CHỖ của phép cộng?`, ans, opts: shuffle([ans, `${a} + ${b} = ${w + 7} − 7`, `${a} + ${b} = ${h} + ${w - h}`, `${a} + ${b} = ${w}`]),
        hint: `Commutative = đổi chỗ. Tìm câu mà hai bên dấu = có ĐÚNG hai số đó, chỉ đổi chỗ.`, scene: box => swapScene(box, p) }; } },
  { id: 'diff', icon: '➖', title: 'Find the Difference', vi: 'Tìm hiệu (có mượn)',
    make() { const p = exSubPair(), r = p.a - p.b;
      return { en: `[[Find]] the [[difference]]. ${p.a} − ${p.b} = ___`, vi: `Tìm hiệu: ${p.a} − ${p.b}.`, ans: String(r), opts: exOpts(r, [r + 10, (Math.floor(p.a / 10) - Math.floor(p.b / 10)) * 10 + (p.b % 10 - p.a % 10), r + 2, r - 1]),
        hint: `Hàng đơn vị không đủ trừ thì tách 1 chục thành 10 đơn vị.`, scene: box => blocksEx(box, 'diff', { a: p.a, takes: [p.b] }) }; } },
  { id: 'jumpback', icon: '🐸', title: 'Jump Backward', vi: 'Nhảy lùi trên tia số',
    make() { const s = ri(46, 95), t = ri(1, 3) * 10, o = ri(2, 8), r = s - t - o;
      return { en: `A [[number line]] [[starts at]] ${s}. You [[jump backward]] ${t} and then [[jump backward]] ${o}. [[Where do you land]]?`, vi: `Tia số bắt đầu ở ${s}. Em nhảy lùi ${t}, rồi nhảy lùi ${o}. Em đáp xuống số nào?`, ans: String(r), opts: exOpts(r, [s - t, s - t + o, r + 10, s - t / 10 - o]),
        hint: `Nhảy lùi là trừ. ${t} là ${t / 10} bước LỚN, mỗi bước 10. Rồi mới lùi ${o}.`, scene: box => lineScene(box, { start: s, op: -1, parts: [...jumpParts(t), o] }) }; } },
  { id: 'give', icon: '✏️', title: 'How Many Left?', vi: 'Cho đi hai lần, còn lại',
    make() { const p = exUntil(() => ({ a: ri(48, 90), x: ri(13, 27), y: ri(11, 19) }), v => v.a - v.x - v.y > 8), { a, x, y } = p, r = a - x - y;
      const [who, whoVi, it, itVi] = pick([['A baker', 'Bác thợ làm bánh', 'cookies', 'cái bánh quy'], ['A farmer', 'Bác nông dân', 'eggs', 'quả trứng'], ['A shop', 'Cửa hàng', 'pencils', 'cây bút chì'], ['A teacher', 'Cô giáo', 'crayons', 'cây bút sáp']], 1)[0];
      return { en: `${who} has ${a} ${it}. ${who.replace('A ', 'The ')} [[gives away]] ${x} ${it} in the morning and ${y} ${it} in the afternoon. [[How many]] ${it} are [[left]]?`, vi: `${whoVi} có ${a} ${itVi}. Buổi sáng cho đi ${x}, buổi chiều cho đi ${y}. Còn lại bao nhiêu ${itVi}?`, ans: String(r), opts: exOpts(r, [a - x, r + 10, r + 1, x + y]),
        hint: `"Gives away" là cho đi, "left" là còn lại. Phải trừ HAI lần.`, scene: box => blocksEx(box, 'diff', { a, takes: [x, y] }) }; } },
  { id: 'altogether', icon: '🎈', title: 'Altogether', vi: 'Bài toán gộp lại',
    make() { const p = exAddPair(), r = p.a + p.b;
      const [place, placeVi, it, itVi] = pick([['A pond', 'Cái ao', 'fish', 'con cá'], ['A garden', 'Khu vườn', 'flowers', 'bông hoa'], ['A party', 'Bữa tiệc', 'balloons', 'quả bóng'], ['A basket', 'Cái giỏ', 'blocks', 'khối gỗ']], 1)[0];
      return { en: `${place} has ${p.a} red ${it} and ${p.b} blue ${it}. [[How many]] ${it} are there [[altogether]]?`, vi: `${placeVi} có ${p.a} ${itVi} đỏ và ${p.b} ${itVi} xanh. Có tất cả bao nhiêu ${itVi}?`, ans: String(r), opts: exOpts(r, [r - 10, r + 1, r + 10, Math.abs(p.a - p.b)]),
        hint: `"Altogether" là tất cả: làm phép cộng. Nhớ chục mới khi hàng đơn vị đủ 10.`, scene: box => blocksEx(box, 'sum', p) }; } },
  { id: 'tens', icon: '✂️', title: 'Tens and Ones', vi: 'Tách thành chục và đơn vị',
    make() { const n = exUntil(() => ri(32, 89), x => x % 10 && x % 10 !== Math.floor(x / 10)), t = n - n % 10, o = n % 10, ans = `${t} + ${o}`;
      return { en: `[[Which]] [[expression]] correctly [[breaks apart]] ${n} into [[tens and ones]]?`, vi: `Biểu thức nào tách ĐÚNG số ${n} thành chục và đơn vị?`, ans, opts: shuffle([ans, `${t / 10} + ${o}`, `${t - 10} + ${o + 10}`, `${o * 10} + ${t / 10}`]),
        hint: `Chữ số hàng chục của ${n} có giá trị là bao nhiêu? Viết cả số 0.`, scene: box => blocksEx(box, 'apart', { n }) }; } }
];

/* ---------- phần 2: kỹ năng (điền vào chỗ trống) ---------- */
const stratVi = (id, p) => ({
  cadd: { s1: 'Một bên dấu −, một bên dấu +.', s2: 'Một bên dấu −, một bên dấu +.', k1: 'Cần chuyển mấy để có một số tròn chục (đuôi 0)?', k2: 'Bớt bao nhiêu thì cho thêm đúng bấy nhiêu.', x: 'Tính lại số mới bên trái.', y: 'Tính lại số mới bên phải.', t: 'Cộng hai số mới lại.' },
  csub: { r: `Số tròn chục nào gần ${p.b}?`, r2: 'Viết lại số tròn chục đó.', d: `Tính ${p.a} trừ số tròn chục.`, t: 'Sửa kết quả: bớt dư thì cộng lại.', s: 'Bớt DƯ thì cộng lại (+). Bớt THIẾU thì trừ thêm (−).', f: `Số tròn chục cách ${p.b} bao nhiêu?` },
  split: { a: 'Chép lại SỐ THỨ NHẤT, không phải số đang tách.', tn: `${p.b} có mấy chục? Viết cả giá trị, ví dụ 20.`, on: `${p.b} có mấy đơn vị?`, s: 'Lấy số thứ nhất cộng với số chục.', on2: 'Mang số đơn vị xuống đây.', t: 'Cộng nốt số đơn vị.', so: 'Viết tổng vừa tìm được.' }
})[id];
const fromStrat = (id, sid, icon, title, vi, en, howto) => ({
  id, icon, title, vi,
  make() { const p = STRATS[sid].make(), V = stratVi(sid, p);
    return { en: en(p), vi: howto, html: (B, SG) => STRATS[sid].html(p, B, SG), check: v => Object.fromEntries(Object.entries(STRATS[sid].check(p, v)).map(([k, en]) => [k, [en, V[k]]])), solve: () => STRATS[sid].solve(p),
      scene: box => blockScene(box, sid, p, null, { both: true }) }; }
});
const SKILLS = [
  { id: 'nline', icon: '🐸', title: 'Number Line', vi: 'Nhảy trên tia số', line: true,
    make() { const op = Math.random() < .5 ? 1 : -1;
      const p = op > 0 ? exUntil(() => ({ a: ri(14, 59), b: ri(12, 50) }), x => x.a + x.b < 100) : exUntil(() => ({ a: ri(42, 96), b: ri(12, 50) }), x => x.a - x.b > 5);
      const { a, b } = p, r = a + op * b, sg = op > 0 ? '+' : '−';
      return { en: `[[Finish]] the [[number sentences]]. [[Use]] the [[number line]] to help. ${a} ${sg} ${b} = ___`, vi: `Hoàn thành phép tính ${a} ${sg} ${b}. Dùng tia số để giúp. Số ${b} có ${Math.floor(b / 10)} chục: đó là các bước LỚN, mỗi bước 10${b % 10 ? `; và ${b % 10} đơn vị: bước NHỎ` : ''}.`, a, b, op, r,
        scene: box => lineScene(box, { start: a, op, parts: jumpParts(b) }) }; } },
  { id: 'both', icon: '🪓', title: 'Break Apart Both', vi: 'Tách cả hai số hạng',
    make() { const p = exUntil(() => ({ a: ri(14, 68), b: ri(13, 58) }), x => x.a % 10 && x.b % 10 && x.a + x.b < 100), { a, b } = p, s = { t1: a - a % 10, o1: a % 10, t2: b - b % 10, o2: b % 10 }; s.T = s.t1 + s.t2; s.O = s.o1 + s.o2; s.sum = a + b;
      const V = { t1: `Phần chục của ${a} (có số 0).`, o1: `Phần đơn vị của ${a}.`, t2: `Phần chục của ${b} (có số 0).`, o2: `Phần đơn vị của ${b}.`, T: 'Cộng hai số chục.', O: 'Cộng hai số đơn vị.', sum: 'Cộng tổng chục với tổng đơn vị.' };
      const VE = { t1: `The tens of ${a}.`, o1: `The ones of ${a}.`, t2: `The tens of ${b}.`, o2: `The ones of ${b}.`, T: 'Add the tens.', O: 'Add the ones.', sum: 'Add the two sums.' };
      return { en: `[[Use]] [[place value]] to [[break apart]] the [[addends]]. [[Then]] [[find]] the [[sum]].`, vi: `Dùng giá trị theo hàng: tách CẢ HAI số thành chục và đơn vị. Sau đó tìm tổng.`,
        html: B => `<div class="stl"><b>${a} →</b> ${B('t1')} <b>+</b> ${B('o1')}</div><div class="stl"><b>+ ${b} →</b> ${B('t2')} <b>+</b> ${B('o2')}</div><div class="stl ruled">${B('T')} <b>+</b> ${B('O')}</div><div class="stl"><b>=</b> ${B('sum')}</div>`,
        check: v => Object.fromEntries(Object.keys(s).filter(k => v[k] !== s[k]).map(k => [k, [VE[k], V[k]]])), solve: () => s, scene: box => blocksEx(box, 'both', p) }; } },
  { id: 'partial', icon: '🧮', title: 'Partial Sums', vi: 'Cộng chục, cộng đơn vị',
    make() { const p = exUntil(() => ({ a: ri(12, 68), b: ri(11, 58) }), x => x.a % 10 && x.b % 10 && x.a + x.b < 100), { a, b } = p, s = { x1: a - a % 10, y1: b - b % 10, x2: a % 10, y2: b % 10 }; s.r1 = s.x1 + s.y1; s.r2 = s.x2 + s.y2; s.sum = a + b;
      const V = { x1: `Chục của ${a}: viết giá trị, ví dụ 20.`, y1: `Chục của ${b}.`, r1: 'Cộng hai số chục.', x2: `Đơn vị của ${a}.`, y2: `Đơn vị của ${b}.`, r2: 'Cộng hai số đơn vị.', sum: 'Cộng hai tổng từng phần.' };
      const VE = { x1: `The tens of ${a}.`, y1: `The tens of ${b}.`, r1: 'Add the tens.', x2: `The ones of ${a}.`, y2: `The ones of ${b}.`, r2: 'Add the ones.', sum: 'Add the partial sums.' };
      return { en: `[[Add]] the [[tens]] and add the [[ones]]. [[Then]] add the [[partial sums]] to find the [[whole sum]].`, vi: `Cộng hàng chục, rồi cộng hàng đơn vị. Sau đó cộng hai tổng từng phần để ra tổng cuối cùng.`,
        html: B => `<table class="ps"><tr><th></th><th>Tens</th><th>Ones</th></tr><tr><td>${a} + ${b} = ?</td><td>${Math.floor(a / 10)}</td><td>${a % 10}</td></tr><tr><td>+</td><td>${Math.floor(b / 10)}</td><td>${b % 10}</td></tr></table>
          <div class="stl ruled"><small>Tens:</small> ${B('x1')} <b>+</b> ${B('y1')} <b>=</b> ${B('r1')}</div><div class="stl"><small>Ones:</small> ${B('x2')} <b>+</b> ${B('y2')} <b>=</b> ${B('r2')}</div><div class="stl ruled"><b>Sum</b> ${B('sum')}</div>`,
        check: v => Object.fromEntries(Object.keys(s).filter(k => v[k] !== s[k]).map(k => [k, [VE[k], V[k]]])), solve: () => s, scene: box => blocksEx(box, 'both', p) }; } },
  fromStrat('cadd', 'cadd', '⚖️', 'Compensation: Add', 'Cộng bù trừ', () => `[[Use]] [[compensation]] to [[add]].`, `Dùng cách bù trừ để cộng: bớt ở số này, cho số kia đúng bấy nhiêu, để có một số tròn chục.`),
  fromStrat('csub', 'csub', '🎯', 'Compensation: Subtract', 'Trừ bù trừ', () => `[[Use]] [[compensation]] to [[subtract]].`, `Dùng cách bù trừ để trừ: trừ đi số tròn chục cho dễ, rồi sửa lại. Trừ dư thì cộng trả lại.`),
  fromStrat('split', 'split', '✂️', 'Break Apart One', 'Tách một số hạng', () => `[[Use]] [[place value]] to [[break apart]] an [[addend]]. [[Then]] [[find]] the [[sum]].`, `Dùng giá trị theo hàng: giữ nguyên số thứ nhất, tách số thứ hai thành chục và đơn vị. Sau đó tìm tổng.`)
];
const EX_ALL = [...MC, ...SKILLS];
const exType = id => EX_ALL.find(t => t.id === id);
const EX_N = 5;
/* Ngân hàng câu hỏi cố định (mỗi dạng EX_BANK câu, sinh từ hạt giống) để mọi câu đều có sẵn giọng AI.
   Đổi cách sinh câu thì chạy lại tools/tts-exam.py. */
const EX_BANK = 12;
function exQ(t, i) {
  let a = [...`${t.id}#${i}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 0x811c9dc5) >>> 0;
  const real = Math.random;
  Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let x = Math.imul(a ^ (a >>> 15), a | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  try { return t.make(); } finally { Math.random = real; }
}
// lấy lần lượt theo một vòng xáo trộn, hết vòng mới lặp lại
const exQueue = {};
function exNext(t) {
  if (!exQueue[t.id]?.length) exQueue[t.id] = shuffle([...Array(EX_BANK).keys()]);
  return exQ(t, exQueue[t.id].pop());
}

/* ---------- màn hình ---------- */
function examHome() {
  VoiceAI.prefetch();
  setTop({ back: true, icon: '⬅', onBack: () => goto('') });
  const st = exState().t;
  const card = (t, i) => { const r = st[t.id], pct = r ? Math.round(r.right / r.n * 100) : 0; return `<button class="mu ${r && r.n >= 5 && pct >= 80 ? 'done' : ''}" data-id="${t.id}"><span class="mn">${i}</span><span class="mi">${t.icon}</span><b>${t.title}</b><small>${t.vi}</small>${r ? `<small class="${pct < 60 ? 'weak' : ''}">${pct < 60 ? '🔥 Ôn thêm · ' : '⭐ '}${pct}%</small>` : ''}</button>`; };
  stage.innerHTML = `<div class="home exam">
    <div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Exam Practice</h1><p>Read. Think. Solve.</p></div></div>
    <div class="tl-row mhead"><button class="next" id="exkw">🔑 Key Words</button><button class="next alt" id="ext1">📝 Test · Part 1</button><button class="next alt" id="ext2">📝 Test · Part 2</button></div>
    <h3>Part 1 · Choose A, B, C or D</h3><div class="munits">${MC.map((t, i) => card(t, i + 1)).join('')}</div>
    <h3>Part 2 · Math Skills and Strategies</h3><div class="munits dhome">${SKILLS.map((t, i) => card(t, i + 1)).join('')}</div></div>`;
  stage.querySelectorAll('.mu').forEach(b => b.onclick = () => examTopic(b.dataset.id));
  $('#exkw').onclick = examWords; $('#ext1').onclick = () => examTest(1); $('#ext2').onclick = () => examTest(2);
}

// đề bài có từ khoá + (tuỳ chọn) bản dịch
function qHTML(q) {
  return `<div class="exq">${exMark(q.en)} <button class="round small say" id="exsay" aria-label="Listen">🔊</button></div><div class="kwbub" hidden></div>`;
}
function bindQ(q) {
  bindKw(stage);
  $('#exsay').onclick = () => Reader.toggle($('#exsay'), () => speak(enSay(q.en), .75));
}
const viBoxHTML = (q, hidden) => `<div class="exvi" id="exvi" ${hidden ? 'hidden' : ''}>🇻🇳 ${q.vi}</div>`;
const capHTML = (en, vi) => `<b>${en}</b>${vi && viHelp() ? `<small>🇻🇳 ${vi}</small>` : ''}`;
const helpLabel = () => `🇻🇳 Giúp: ${viHelp() ? 'bật' : 'tắt'}`;
// gợi ý: tiếng Anh trước, bấm 🇻🇳 mới hiện tiếng Việt
function hintBox(el, en, vi) {
  el.innerHTML = `💡 ${en} <button class="vib">🇻🇳</button><span class="vitxt" hidden>${vi}</span>`;
  el.querySelector('.vib').onclick = () => { el.querySelector('.vitxt').hidden = false; sayVi(vi); };
  Reader.once(() => speak(enMath(en), .85));
}
const thinkHTML = () => `<div class="think" id="think"></div>`;
// Think first: chọn đúng cách làm bằng tiếng Anh rồi mới làm bài
function bindThink(t, q, then) {
  const d = THINK[thinkKey(t, q)], box = $('#think');
  box.innerHTML = `<p class="thq">🤔 Think first: <b>What will you do?</b></p>${shuffle(d.slice(0, 3)).map(x => `<div class="thr"><button class="tho">${x}</button><button class="thsay" aria-label="Listen">🔊</button></div>`).join('')}<div class="mfb" id="thfb"></div>`;
  box.querySelectorAll('.thr').forEach(r => {
    const b = r.firstElementChild, s = r.lastElementChild;
    s.onclick = () => Reader.toggle(s, () => speak(b.textContent, .8));
    b.onclick = () => {
      if (box.classList.contains('solved')) return;
      if (b.textContent !== d[0]) { b.classList.add('bad'); sfx.no(); stage.querySelectorAll('.exq .kw').forEach(k => { k.classList.remove('flash'); void k.offsetWidth; k.classList.add('flash'); }); hintBox($('#thfb'), ...THINK_AGAIN); return; }
      box.classList.add('solved'); b.classList.add('good'); sfx.ok(); Reader.once(() => speak(d[0], .85));
      box.querySelectorAll('.thr').forEach(x => { if (x !== r) x.remove(); }); box.querySelector('.thq').remove(); $('#thfb').innerHTML = `<small>🇻🇳 ${d[3]}</small>`; then();
    };
  });
}
const sayVi = t => Reader.once(() => speak(viSay(t), 1, 'vi-VN'));
const sceneHTML = hidden => `<div class="exscene" id="exsc" ${hidden ? 'hidden' : ''}><div class="animbox" id="anim"></div><div class="stcap" id="stcap"></div><div class="row small"><button class="round small" id="explay" aria-label="Play explanation">▶</button><button class="next alt" id="exhelp">${helpLabel()}</button></div></div>`;
// gắn cảnh giải thích; trả về hàm mở + chạy
function sceneCtl(q) {
  let sc = null;
  const run = () => {
    $('#exsc').hidden = false; if (!sc) sc = q.scene($('#anim'));
    Reader.toggle($('#explay'), alive => sc.play(alive, (en, vi) => { const c = $('#stcap'); if (c) c.innerHTML = capHTML(en, vi); }));
  };
  $('#explay').onclick = run;
  $('#exhelp').onclick = () => { exState().noVi = !exState().noVi; save(); $('#exhelp').textContent = helpLabel(); const v = $('#stcap small'); if (v) v.hidden = !viHelp(); };
  return () => { Reader.stop(); run(); $('#exsc').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
}

// Bước đầu: đọc đề → chạm từ khoá → nghĩ cách làm → xem hoạt hình (ví dụ mẫu)
function examTopic(id) {
  const t = exType(id), q = exNext(t), isMC = MC.includes(t);
  setTop({ back: true, icon: '⬅', onBack: examHome });
  stage.innerHTML = `<div class="card stcard excard"><p class="hint">${t.icon} ${t.title} · <b>Example</b></p><p class="exstep"><b>1. Read.</b> Tap the colored words.</p>${qHTML(q)}
    <div class="row small"><button class="next alt" id="extr">🇻🇳 Nghĩa cả đề</button></div>${viBoxHTML(q, true)}${q.fig || ''}<p class="exstep"><b>2. Think.</b></p>${thinkHTML()}
    <p class="exstep"><b>3. Watch and say it.</b></p><div class="row small"><button class="next alt" id="exhow">🎬 Show me how</button></div>${sceneHTML(true)}${isMC ? `<div class="exans" id="exans" hidden>✅ ${q.ans}</div>` : ''}
    <div class="row"><button class="next" id="exgo">Practice ➜</button></div></div>`;
  bindQ(q); const open = sceneCtl(q);
  const show = () => { open(); if (isMC) $('#exans').hidden = false; };
  bindThink(t, q, () => setTimeout(() => { if ($('#exhow')) $('#exhow').classList.add('pulse'); }, 400));
  $('#exhow').onclick = show;
  $('#extr').onclick = () => { $('#exvi').hidden = false; sayVi(q.vi); };
  $('#exvi').onclick = () => sayVi(q.vi);
  $('#exgo').onclick = () => examRound(id);
}

async function examRound(id) {
  const t = exType(id); let right = 0;
  for (let i = 0; i < EX_N; i++) {
    const r = await examAsk(t, exNext(t), { i, n: EX_N, back: () => examTopic(id) });
    if (r === null) return;
    exRecord(id, r); if (r) { right++; addStar(); }
  }
  sfx.win(); setTop({ back: true, icon: '⬅', onBack: examHome, progress: 1 });
  stage.innerHTML = `<div class="card"><div class="em huge">${right >= 4 ? '🏆' : MASCOT}</div><h1>${right >= 4 ? 'Excellent!' : 'Good try!'}</h1><p class="big">${right} / ${EX_N}</p><p class="hint">${right >= 4 ? 'You understand it!' : 'Watch how to do it, then try again.'}</p>
    <div class="row"><button class="next" id="exagain">Practice again</button><button class="next alt" id="exhow">🎬 Show me how</button><button class="next alt" id="exhome">Back</button></div></div>`;
  burst($('.em.huge')); $('#exagain').onclick = () => examRound(id); $('#exhow').onclick = () => examTopic(id); $('#exhome').onclick = examHome;
}
const examAsk = (t, q, o) => t.line ? lineAsk(t, q, o) : MC.includes(t) ? mcAsk(t, q, o) : fillAsk(t, q, o);
const askHead = (t, o) => `<p class="hint">${o.test ? '📝 Test' : t.icon + ' ' + t.title} · Question ${o.i + 1} of ${o.n}</p>`;
const helpRow = o => o.test ? '' : `<div class="row small"><button class="next alt" id="extr">🇻🇳 Nghĩa</button><button class="next alt" id="exhow">🎬 Show me how</button></div>`;
function bindHelp(q, onWatch) {
  if (!$('#extr')) return () => { };
  const open = sceneCtl(q);
  $('#extr').onclick = () => { $('#exvi').hidden = false; sayVi(q.vi); };
  $('#exvi').onclick = () => sayVi(q.vi);
  $('#exhow').onclick = () => { onWatch(); open(); };
  return open;
}

// trắc nghiệm: kết quả true = đúng ngay (không xem trước cách làm), false, hoặc null nếu thoát
function mcAsk(t, q, o) {
  return new Promise(res => {
    let tries = 0, done = false, helped = false;
    setTop({ back: true, icon: '⬅', onBack: () => { res(null); o.back(); }, progress: o.i / o.n });
    stage.innerHTML = `<div class="card stcard excard">${askHead(t, o)}<p class="extip"><span class="kw ask" data-k="choose">Choose</span> the <span class="kw ask" data-k="correct answer">correct answer</span>.</p>${qHTML(q)}
      ${o.test ? '' : viBoxHTML(q, true)}${q.fig || ''}${o.test ? '' : thinkHTML()}<div class="exopts" ${o.test ? '' : 'hidden'}>${q.opts.map((x, i) => `<button class="exo" data-i="${i}"><b>${'ABCD'[i]}</b> ${x}</button>`).join('')}</div>
      <div class="mfb" id="exfb"></div>${helpRow(o)}${o.test ? '' : sceneHTML(true)}<div class="row"><button class="next" id="exnext" hidden></button></div></div>`;
    bindQ(q); const open = bindHelp(q, () => { if (!done) helped = true; });
    if (!o.test) bindThink(t, q, () => { $('.exopts').hidden = false; });
    const btns = [...stage.querySelectorAll('.exo')];
    const finish = r => { done = true; const n = $('#exnext'); n.hidden = false; n.textContent = o.i + 1 < o.n ? 'Next ➜' : 'Finish ➜'; n.onclick = () => res(r); };
    btns.forEach(b => b.onclick = () => {
      if (done) return; const pickd = q.opts[+b.dataset.i], ok = pickd === q.ans;
      if (o.test) { btns.forEach(x => x.classList.toggle('sel', x === b)); const n = $('#exnext'); n.hidden = false; n.textContent = o.i + 1 < o.n ? 'Next ➜' : 'Finish ➜'; n.onclick = () => res({ ok, picked: pickd }); return; }
      if (ok) { b.classList.add('good'); sfx.ok(); burst(b); $('#exfb').textContent = tries ? 'You fixed it! 👏' : 'Correct! 🌟'; finish(!tries && !helped); return; }
      tries++; b.classList.add('bad'); b.disabled = true; sfx.no();
      if (tries === 1) { stage.querySelectorAll('.exq .kw').forEach(k => { k.classList.remove('flash'); void k.offsetWidth; k.classList.add('flash'); }); hintBox($('#exfb'), THINK[t.id][4], q.hint); }
      else { btns.find(x => q.opts[+x.dataset.i] === q.ans).classList.add('good'); $('#exfb').textContent = "Let's watch how to do it."; finish(false); open(); }
    });
  });
}

// bài điền chỗ trống
function fillAsk(t, q, o) {
  return new Promise(res => {
    const v = {}; let cur = null, tries = 0, done = false, helped = false;
    setTop({ back: true, icon: '⬅', onBack: () => { res(null); o.back(); }, progress: o.i / o.n });
    const B = k => `<button class="blk" data-k="${k}" aria-label="blank"></button>`, SG = k => `<button class="sgn" data-s="${k}" aria-label="plus or minus"></button>`;
    stage.innerHTML = `<div class="card stcard excard">${askHead(t, o)}${qHTML(q)}${o.test ? '' : viBoxHTML(q, true)}${o.test ? '' : thinkHTML()}<div class="exform">${q.html(B, SG)}</div>
      <div class="mfb" id="exfb">${o.test ? '' : 'Tap a box, then tap numbers. Tap a circle for − or +.'}</div>${padHTML()}
      <div class="row"><button class="next" id="exchk">${o.test ? 'Next ➜' : 'Check ✓'}</button><button class="next alt" id="exshow" hidden>Xem đáp án</button></div>${helpRow(o)}${o.test ? '' : sceneHTML(true)}</div>`;
    bindQ(q); const open = bindHelp(q, () => { if (!done) helped = true; });
    if (!o.test) bindThink(t, q, () => { });
    const blanks = [...stage.querySelectorAll('.blk')], all = () => [...stage.querySelectorAll('.blk,.sgn')];
    const select = k => { cur = k; blanks.forEach(b => b.classList.toggle('on', b.dataset.k === k)); };
    const paint = () => { blanks.forEach(b => { b.textContent = v[b.dataset.k] ?? ''; }); stage.querySelectorAll('.sgn').forEach(b => { b.textContent = v[b.dataset.s] || ''; }); };
    const clear = k => all().forEach(e => { if ((e.dataset.k || e.dataset.s) === k) e.classList.remove('bad'); });
    blanks.forEach(b => b.onclick = () => { if (!done) select(b.dataset.k); });
    stage.querySelectorAll('.sgn').forEach(b => b.onclick = () => { if (done) return; const k = b.dataset.s; v[k] = v[k] === '−' ? '+' : '−'; clear(k); paint(); });
    bindPad(n => {
      if (done || !cur) return;
      if (n === 'nx') return select(blanks[(blanks.findIndex(x => x.dataset.k === cur) + 1) % blanks.length].dataset.k);
      let s = String(v[cur] ?? ''); s = n === 'del' ? s.slice(0, -1) : (s + n).slice(-3);
      if (s === '') delete v[cur]; else v[cur] = Number(s); clear(cur); paint();
    });
    const finish = r => { done = true; $('.stpad').remove(); $('#exshow').hidden = true; const c = $('#exchk'); c.textContent = o.i + 1 < o.n ? 'Next ➜' : 'Finish ➜'; c.onclick = () => res(r); };
    $('#exchk').onclick = () => {
      const bad = q.check(v), keys = Object.keys(bad);
      if (o.test) return res({ ok: !keys.length, picked: null });
      all().forEach(e => { const k = e.dataset.k || e.dataset.s; e.classList.toggle('bad', k in bad); e.classList.toggle('good', !(k in bad)); });
      if (!keys.length) { sfx.ok(); burst($('#exchk')); $('#exfb').textContent = tries ? 'You fixed it! 👏' : 'All correct! 🌟'; blanks.forEach(b => b.classList.remove('on')); finish(!tries && !helped); return; }
      tries++; sfx.no();
      const k0 = all().map(e => e.dataset.k || e.dataset.s).find(k => k in bad);
      hintBox($('#exfb'), ...bad[k0]); if (blanks.some(b => b.dataset.k === k0)) select(k0);
      if (tries >= 2) $('#exshow').hidden = false;
    };
    $('#exshow').onclick = () => { Object.assign(v, q.solve()); paint(); all().forEach(e => { e.classList.remove('bad', 'on'); e.classList.add('good'); }); $('#exfb').textContent = 'Look at each step.'; finish(false); open(); };
    select(blanks[0].dataset.k); paint();
  });
}
const padHTML = () => `<div class="stpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button class="key" data-n="${n}">${n}</button>`).join('')}<button class="key" data-n="del">⌫</button><button class="key" data-n="nx">➜</button></div>`;
const bindPad = f => stage.querySelectorAll('.key').forEach(b => b.onclick = () => f(b.dataset.n));

const lineHint = q => { const bt = Math.floor(q.b / 10), bo = q.b % 10; return [`${q.b} is ${bt} tens and ${bo} ones. Count your jumps again.`, `${q.b} có ${bt} chục và ${bo} đơn vị: cần ${bt} bước LỚN và ${bo} bước NHỎ. Đếm lại các bước nhảy.`]; };
const LINE_LAND = ['Good jumps! Where did the frog land? Write that number.', 'Ếch nhảy đúng rồi! Viết số ở chỗ ếch đáp xuống vào ô.'];
const THINK_AGAIN = ['Look at the colored words again.', 'Nhìn lại các chữ tô màu. Chạm vào chữ để nghe nghĩa.'];
// tia số: bé tự cho ếch nhảy bước lớn (10) và bước nhỏ (1), rồi viết đáp án
function lineAsk(t, q, o) {
  return new Promise(res => {
    const jumps = []; let ans = '', tries = 0, done = false, helped = false, busy = false;
    setTop({ back: true, icon: '⬅', onBack: () => { res(null); o.back(); }, progress: o.i / o.n });
    const sg = q.op > 0 ? '+' : '−';
    stage.innerHTML = `<div class="card stcard excard">${askHead(t, o)}${qHTML(q)}${o.test ? '' : viBoxHTML(q, true)}
      ${o.test ? '' : thinkHTML()}<div class="stbig">${q.a} ${sg} ${q.b} = <button class="blk on" id="exbox" aria-label="answer"></button></div><div class="nlbox" id="nl"></div>
      <div class="row"><button class="jbtn big" data-d="10">${sg}10<small>big jump</small></button><button class="jbtn" data-d="1">${sg}1<small>small jump</small></button><button class="jbtn undo" data-d="0">↩<small>undo</small></button></div>
      <div class="mfb" id="exfb">${o.test ? '' : 'Make the frog jump. Then write the answer.'}</div>${padHTML()}
      <div class="row"><button class="next" id="exchk">${o.test ? 'Next ➜' : 'Check ✓'}</button></div>${helpRow(o)}${o.test ? '' : sceneHTML(true)}</div>`;
    bindQ(q); bindHelp(q, () => { if (!done) helped = true; });
    if (!o.test) bindThink(t, q, () => { });
    const lv = lineView($('#nl'), q.a); lv.setBack(q.op < 0); lv.draw([], false);
    stage.querySelectorAll('.jbtn').forEach(b => b.onclick = async () => {
      if (done || busy) return; const d = +b.dataset.d;
      if (!d) { jumps.pop(); return lv.draw(jumps, false); }
      const at = q.a + jumps.reduce((s, x) => s + x, 0) + q.op * d; if (jumps.length >= 18 || at < 0 || at > 199) return;
      busy = true; jumps.push(q.op * d); await lv.draw(jumps, true); busy = false;
    });
    bindPad(n => { if (done || n === 'nx') return; ans = n === 'del' ? ans.slice(0, -1) : (ans + n).slice(-3); $('#exbox').textContent = ans; $('#exbox').classList.remove('bad'); });
    $('#exchk').onclick = () => {
      if (done) return;
      if (o.test) return res({ ok: ans !== '' && +ans === q.r, picked: ans });
      const moved = Math.abs(jumps.reduce((s, x) => s + x, 0)), tens = jumps.filter(x => Math.abs(x) === 10).length;
      let hint = '';
      if (moved !== q.b) hint = lineHint(q);
      else if (ans === '' || +ans !== q.r) hint = LINE_LAND;
      if (hint) { tries++; sfx.no(); hintBox($('#exfb'), ...hint); $('#exbox').classList.toggle('bad', moved === q.b); return; }
      done = true; sfx.ok(); burst($('#exchk')); $('#exbox').classList.add('good');
      $('#exfb').textContent = tens < Math.floor(q.b / 10) ? 'Correct! Next time use big jumps. 👍' : tries ? 'You fixed it! 👏' : 'Correct! 🌟';
      $('.stpad').remove(); const c = $('#exchk'); c.textContent = o.i + 1 < o.n ? 'Next ➜' : 'Finish ➜'; c.onclick = () => res(!tries && !helped);
    };
  });
}

/* ---------- thi thử: làm hết, không gợi ý, cuối bài xem lại câu sai ---------- */
async function examTest(part) {
  const list = part === 1 ? MC : [SKILLS[0], ...SKILLS], items = [];
  for (let i = 0; i < list.length; i++) {
    const t = list[i], q = exNext(t), r = await examAsk(t, q, { i, n: list.length, test: true, back: examHome });
    if (r === null) return;
    items.push({ t, q, ...r }); exRecord(t.id, r.ok); if (r.ok) addStar();
  }
  const score = items.filter(x => x.ok).length;
  exState().tests = [...exState().tests, { d: today(), part, score, total: items.length, wrong: items.filter(x => !x.ok).map(x => x.t.id) }].slice(-30); save();
  sfx.win(); examResult(part, items);
}
function examResult(part, items) {
  const score = items.filter(x => x.ok).length;
  setTop({ back: true, icon: '⬅', onBack: examHome, progress: 1 });
  stage.innerHTML = `<div class="card excard"><h1>${score} / ${items.length}</h1><p class="hint">${score === items.length ? '🏆 Perfect!' : 'Tap a ✘ to see how to do it.'}</p>
    <div class="exres">${items.map((x, i) => `<button class="exr ${x.ok ? 'yes' : 'no'}" data-i="${i}">${x.ok ? '✔' : '✘'} <b>${i + 1}.</b> ${x.t.icon} ${x.t.title}</button>`).join('')}</div>
    <div class="row"><button class="next" id="exagain">Try again</button><button class="next alt" id="exhome">Back</button></div></div>`;
  stage.querySelectorAll('.exr').forEach(b => b.onclick = () => examReview(part, items, +b.dataset.i));
  $('#exagain').onclick = () => examTest(part); $('#exhome').onclick = examHome;
}
function examReview(part, items, i) {
  const { t, q, ok, picked } = items[i], isMC = MC.includes(t);
  setTop({ back: true, icon: '⬅', onBack: () => examResult(part, items) });
  stage.innerHTML = `<div class="card stcard excard"><p class="hint">${ok ? '✔' : '✘'} Question ${i + 1} · ${t.title}</p>${qHTML(q)}${viBoxHTML(q)}${q.fig || ''}
    ${isMC ? `<div class="exopts">${q.opts.map((x, k) => `<div class="exo ${x === q.ans ? 'good' : x === picked ? 'bad' : ''}"><b>${'ABCD'[k]}</b> ${x}</div>`).join('')}</div>` : ''}
    ${sceneHTML()}<div class="row"><button class="next alt" id="exprac">Practice this</button><button class="next" id="exbk">Back to results</button></div></div>`;
  bindQ(q); const open = sceneCtl(q); $('#exvi').onclick = () => sayVi(q.vi);
  $('#exbk').onclick = () => examResult(part, items); $('#exprac').onclick = () => examTopic(t.id);
  open();
}

/* ---------- bảng từ khoá + trò chơi cộng hay trừ ---------- */
function examWords() {
  setTop({ back: true, icon: '⬅', onBack: examHome });
  stage.innerHTML = `<div class="card excard"><h2>🔑 Key Words</h2><p class="hint">Tap a word to listen.</p><button class="next" id="exquiz">🎮 Add or subtract?</button><div class="kwbub" hidden></div>
    ${Object.entries(KW_NAMES).map(([cat, name]) => `<h3>${name}</h3><div class="kwgrid">${Object.entries(KW).filter(([, d]) => d[0] === cat).map(([k, d]) => `<button class="kwcard"><span class="kw ${cat}" data-k="${k}">${k}</span><small>${KW_EN[k]}</small><small class="kwv">🇻🇳 ${d[1]}</small></button>`).join('')}</div>`).join('')}</div>`;
  bindKw(stage); stage.querySelectorAll('.kwcard').forEach(c => c.onclick = () => { c.firstElementChild.click(); $('.kwbub').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  $('#exquiz').onclick = wordQuiz;
}
const CLUES = [
  ['[[how many]] balloons are there [[altogether]]?', 1], ['[[find]] the [[sum]].', 1], ['Your friend has 5 [[more than|more]] stickers [[more than|than]] you. How many does your friend have?', 1], ['You [[jump forward]] 10.', 1],
  ['[[find]] the [[difference]].', -1], ['Your friend has 8 [[fewer than|fewer]] cars [[fewer than|than]] you. How many does your friend have?', -1], ['The teacher [[gives away]] 18 pencils.', -1], ['How many pencils are [[left]]?', -1], ['You [[jump backward]] 20.', -1]
];
async function wordQuiz() {
  const list = pick(CLUES, 8); let right = 0;
  for (let i = 0; i < list.length; i++) {
    const [en, op] = list[i];
    const r = await new Promise(res => {
      setTop({ back: true, icon: '⬅', onBack: () => { res(null); examWords(); }, progress: i / list.length });
      const q = { en: en.replace(/^(\[\[)?(\w)/, (_, b = '', c) => b + c.toUpperCase()) };
      stage.innerHTML = `<div class="card excard"><p class="hint">Add or subtract?</p>${qHTML(q)}<div class="row"><button class="jbtn big plus" data-o="1">➕<small>add</small></button><button class="jbtn minus" data-o="-1">➖<small>subtract</small></button></div><div class="mfb" id="exfb"></div></div>`;
      bindQ(q); let first = true;
      stage.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => {
        if (+b.dataset.o === op) { sfx.ok(); burst(b); stage.querySelectorAll('[data-o]').forEach(x => { x.onclick = null; }); stage.querySelectorAll('.exq .kw').forEach(k => k.classList.add('flash')); await sleep(900); res(first); }
        else { first = false; sfx.no(); const k = [...stage.querySelectorAll('.exq .kw')].map(e => e.dataset.k).find(k => KW[k][0] !== 'ask'); hintBox($('#exfb'), `Look at "${k}": ${KW_EN[k]}.`, `${KW[k][1]}. ${KW[k][2]}`); }
      });
    });
    if (r === null) return; if (r) { right++; addStar(); }
  }
  sfx.win(); setTop({ back: true, icon: '⬅', onBack: examWords, progress: 1 });
  stage.innerHTML = `<div class="card"><div class="em huge">${right >= 6 ? '🏆' : MASCOT}</div><h1>${right} / ${list.length}</h1><div class="row"><button class="next" id="exagain">Chơi lại</button><button class="next alt" id="exhome">Back</button></div></div>`;
  $('#exagain').onclick = wordQuiz; $('#exhome').onclick = examWords;
}

function examReport() {
  const e = exState(), rows = EX_ALL.filter(t => e.t[t.id]).map(t => ({ t, ...e.t[t.id], pct: Math.round(e.t[t.id].right / e.t[t.id].n * 100) })).sort((a, b) => a.pct - b.pct);
  return `<h3>📝 Ôn thi</h3><ul class="stats">${e.tests.slice(-4).reverse().map(x => `<li>Thi thử phần ${x.part} (${x.d}): <b>${x.score}/${x.total}</b></li>`).join('') || '<li>Chưa thi thử.</li>'}
    ${rows.map(r => `<li>${r.pct < 60 ? '🔥' : r.pct >= 80 ? '✅' : '•'} ${r.t.vi}: đúng ngay <b>${r.pct}%</b> (${r.n} câu)</li>`).join('')}</ul><p class="note">Dạng bài theo đề cương ôn tập; câu hỏi do app tự sinh số, không đăng đề của trường.</p>`;
}

registerSubject({ id: 'exam', name: 'Exam Prep', icon: '📝', color: '#ff8fab', ready: true, start: examHome, report: examReport });
