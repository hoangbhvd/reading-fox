'use strict';
/* Môn TIẾNG VIỆT: chữ cái, dấu thanh, ghép vần (đánh vần), từ vựng, tập đọc, chính tả.
   Nội dung do app tự soạn. Chữ tiếng Việt là chính, tiếng Anh nhỏ bên dưới giúp bé hiểu yêu cầu.
   Giọng AI: mọi câu có thể đọc đều được liệt kê trong vnVoiceLines(); sửa nội dung xong thì chạy
   .venv/bin/python tools/tts-exam.py  để tạo giọng mới. Tiến độ lưu ở S.vietnamese. */

/* ---------- dữ liệu ---------- */
// [chữ, âm đọc, từ ví dụ, hình]
const VN_LETTERS = [
  ['a', 'a', 'áo', '👕'], ['ă', 'á', 'ăn cơm', '🍚'], ['â', 'ớ', 'ấm nước', '🫖'], ['b', 'bờ', 'bò', '🐄'], ['c', 'cờ', 'cá', '🐟'], ['d', 'dờ', 'dê', '🐐'],
  ['đ', 'đờ', 'đèn', '💡'], ['e', 'e', 'em bé', '👶'], ['ê', 'ê', 'ếch', '🐸'], ['g', 'gờ', 'gà', '🐔'], ['h', 'hờ', 'hoa', '🌸'], ['i', 'i', 'viên bi', '🔵'],
  ['k', 'ca', 'kem', '🍦'], ['l', 'lờ', 'lá', '🍃'], ['m', 'mờ', 'mèo', '🐱'], ['n', 'nờ', 'nấm', '🍄'], ['o', 'o', 'ong', '🐝'], ['ô', 'ô', 'ô tô', '🚗'],
  ['ơ', 'ơ', 'cái nơ', '🎀'], ['p', 'pờ', 'đèn pin', '🔦'], ['q', 'cu', 'quả táo', '🍎'], ['r', 'rờ', 'rùa', '🐢'], ['s', 'sờ', 'sao', '⭐'], ['t', 'tờ', 'tôm', '🦐'],
  ['u', 'u', 'cái mũ', '🧢'], ['ư', 'ư', 'sư tử', '🦁'], ['v', 'vờ', 'voi', '🐘'], ['x', 'xờ', 'xe đạp', '🚲'], ['y', 'i dài', 'y tá', '👩‍⚕️']
];
const VN_VOWELS = 'aăâeêioôơuưy';

// dấu thanh: mark = ký tự dấu tổ hợp; path = đường giọng đi (vẽ trong khung 200×100)
const VN_TONES = [
  { id: 'ngang', name: 'thanh ngang', short: 'ngang', mark: '', sign: '—', path: 'M15 50 L185 50', en: 'flat voice', tip: 'Giọng đi ngang, đều đều.', word: 'ba', em: '👨' },
  { id: 'sac', name: 'dấu sắc', short: 'sắc', mark: '́', sign: '´', path: 'M15 65 Q110 60 185 12', en: 'voice goes up', tip: 'Giọng đi lên cao.', word: 'cá', em: '🐟' },
  { id: 'huyen', name: 'dấu huyền', short: 'huyền', mark: '̀', sign: '`', path: 'M15 52 Q100 62 185 85', en: 'voice goes down, low and soft', tip: 'Giọng đi xuống, trầm.', word: 'bà', em: '👵' },
  { id: 'hoi', name: 'dấu hỏi', short: 'hỏi', mark: '̉', sign: 'ˀ', path: 'M15 45 C60 110 120 110 185 35', en: 'down, then up', tip: 'Giọng đi xuống rồi vòng lên.', word: 'thỏ', em: '🐰' },
  { id: 'nga', name: 'dấu ngã', short: 'ngã', mark: '̃', sign: '~', path: 'M15 50 Q55 75 85 58 M105 45 Q150 40 185 8', en: 'up, break, up high', tip: 'Giọng đi lên, hơi ngắt ở giữa.', word: 'mũ', em: '🧢' },
  { id: 'nang', name: 'dấu nặng', short: 'nặng', mark: '̣', sign: '.', path: 'M15 50 Q75 55 105 90', en: 'short, heavy, stop', tip: 'Giọng xuống thấp, nặng và ngắn.', word: 'ngựa', em: '🐴' }
];
// [tiếng không dấu, 6 cách đặt dấu theo thứ tự VN_TONES]
const VN_FAMILIES = [['ma', 'ma má mà mả mã mạ'], ['ba', 'ba bá bà bả bã bạ'], ['la', 'la lá là lả lã lạ'], ['bo', 'bo bó bò bỏ bõ bọ'], ['me', 'me mé mè mẻ mẽ mẹ']];
// [từ, hình] — chọn dấu cho đúng tranh
const VN_TONEWORDS = [['cá', '🐟'], ['bò', '🐄'], ['gà', '🐔'], ['lá', '🍃'], ['mũ', '🧢'], ['thỏ', '🐰'], ['ghế', '🪑'], ['nấm', '🍄'], ['hổ', '🐯'], ['vịt', '🦆'], ['sữa', '🥛'], ['đũa', '🥢'], ['ngựa', '🐴'], ['cửa', '🚪'], ['bóng', '⚽'], ['quạt', '🪭'], ['mèo', '🐱'], ['nhà', '🏠'], ['xe', '🚲'], ['hoa', '🌸']];

// ghép vần: [phụ âm đầu, từ, hình]
const VN_BUILD = [
  { id: 1, name: 'Âm đầu + nguyên âm', en: 'one sound + one vowel', words: [['b', 'bà', '👵'], ['c', 'cá', '🐟'], ['d', 'dê', '🐐'], ['g', 'gà', '🐔'], ['l', 'lá', '🍃'], ['b', 'bò', '🐄'], ['h', 'hổ', '🐯'], ['b', 'bé', '👶'], ['x', 'xe', '🚲'], ['m', 'mũ', '🧢']] },
  { id: 2, name: 'Âm đầu hai chữ', en: 'two-letter first sounds', words: [['nh', 'nhà', '🏠'], ['th', 'thỏ', '🐰'], ['ch', 'chó', '🐶'], ['ph', 'phở', '🍜'], ['kh', 'khỉ', '🐒'], ['tr', 'trà', '🍵'], ['nh', 'nho', '🍇'], ['ng', 'ngô', '🌽'], ['gh', 'ghế', '🪑'], ['qu', 'quà', '🎁']] },
  { id: 3, name: 'Vần có âm cuối', en: 'words with an end sound', words: [['b', 'bàn', '🪑'], ['c', 'cam', '🍊'], ['đ', 'đèn', '💡'], ['ch', 'chim', '🐦'], ['t', 'tôm', '🦐'], ['s', 'sách', '📚'], ['b', 'bánh', '🍰'], ['v', 'voi', '🐘'], ['m', 'mèo', '🐱'], ['c', 'cua', '🦀']] },
  { id: 4, name: 'Vần khó', en: 'harder rhymes', words: [['ch', 'chuối', '🍌'], ['tr', 'trăng', '🌙'], ['gi', 'giường', '🛏️'], ['th', 'thuyền', '⛵'], ['h', 'hươu', '🦒'], ['ch', 'chuột', '🐭'], ['kh', 'khăn', '🧣'], ['c', 'cây', '🌳'], ['tr', 'trâu', '🐃'], ['b', 'bướm', '🦋']] }
];
const VN_ONSET_SAY = { b: 'bờ', c: 'cờ', d: 'dờ', đ: 'đờ', g: 'gờ', h: 'hờ', l: 'lờ', m: 'mờ', n: 'nờ', s: 'sờ', t: 'tờ', v: 'vờ', x: 'xờ', nh: 'nhờ', th: 'thờ', ch: 'chờ', ph: 'phờ', kh: 'khờ', tr: 'trờ', ng: 'ngờ', gh: 'gờ ghép', qu: 'quờ', gi: 'giờ' };

// từ vựng theo chủ đề: [từ, hình, tiếng Anh]
const VN_TOPICS = [
  { id: 'family', name: 'Gia đình', en: 'Family', icon: '👨‍👩‍👧', words: [['ông', '👴', 'grandpa'], ['bà', '👵', 'grandma'], ['bố', '👨', 'dad'], ['mẹ', '👩', 'mom'], ['anh trai', '👦', 'older brother'], ['chị gái', '👧', 'older sister'], ['em bé', '👶', 'baby'], ['gia đình', '👨‍👩‍👧‍👦', 'family']] },
  { id: 'animals', name: 'Con vật', en: 'Animals', icon: '🐶', words: [['con chó', '🐶', 'dog'], ['con mèo', '🐱', 'cat'], ['con gà', '🐔', 'chicken'], ['con vịt', '🦆', 'duck'], ['con voi', '🐘', 'elephant'], ['con khỉ', '🐒', 'monkey'], ['con thỏ', '🐰', 'rabbit'], ['con cá', '🐟', 'fish']] },
  { id: 'food', name: 'Đồ ăn', en: 'Food', icon: '🍚', words: [['cơm', '🍚', 'rice'], ['phở', '🍜', 'noodle soup'], ['bánh mì', '🥖', 'bread'], ['sữa', '🥛', 'milk'], ['quả táo', '🍎', 'apple'], ['quả chuối', '🍌', 'banana'], ['quả cam', '🍊', 'orange'], ['quả trứng', '🥚', 'egg']] },
  { id: 'school', name: 'Trường học', en: 'School', icon: '🏫', words: [['quyển sách', '📖', 'book'], ['bút chì', '✏️', 'pencil'], ['cái cặp', '🎒', 'school bag'], ['cái bàn', '🪵', 'table'], ['cái ghế', '🪑', 'chair'], ['cô giáo', '👩‍🏫', 'teacher'], ['trường học', '🏫', 'school'], ['bạn bè', '🧒', 'friends']] },
  { id: 'body', name: 'Cơ thể', en: 'Body', icon: '✋', words: [['mắt', '👁️', 'eye'], ['mũi', '👃', 'nose'], ['miệng', '👄', 'mouth'], ['tai', '👂', 'ear'], ['bàn tay', '✋', 'hand'], ['bàn chân', '🦶', 'foot'], ['răng', '🦷', 'tooth'], ['tóc', '💇', 'hair']] },
  { id: 'colors', name: 'Màu sắc', en: 'Colors', icon: '🎨', words: [['màu đỏ', '🟥', 'red'], ['màu vàng', '🟨', 'yellow'], ['màu xanh lá', '🟩', 'green'], ['màu xanh dương', '🟦', 'blue'], ['màu tím', '🟪', 'purple'], ['màu cam', '🟧', 'orange'], ['màu đen', '⬛', 'black'], ['màu trắng', '⬜', 'white']] }
];

// truyện ngắn do app tự viết: s = [câu, hình, tiếng Anh]; q = [câu hỏi, đúng, sai, sai]
const VN_STORIES = [
  { id: 'meo', lv: 1, title: 'Bé và mèo', icon: '🐱', s: [['Bé có một con mèo.', '👧🐱', 'I have a cat.'], ['Mèo tên là Mi.', '🐱💬', 'The cat is called Mi.'], ['Mi thích uống sữa.', '🐱🥛', 'Mi likes to drink milk.'], ['Bé rất yêu mèo Mi.', '👧❤️🐱', 'I love Mi very much.']], q: [['Con mèo tên là gì?', 'Mi', 'Bông', 'Na'], ['Mi thích uống gì?', 'sữa', 'nước cam', 'trà']] },
  { id: 'cho', lv: 1, title: 'Mẹ đi chợ', icon: '🧺', s: [['Sáng nay mẹ đi chợ.', '👩🧺', 'This morning Mom goes to the market.'], ['Mẹ mua cá và rau.', '🐟🥬', 'Mom buys fish and vegetables.'], ['Mẹ mua cho bé quả táo.', '🍎👧', 'Mom buys an apple for me.'], ['Bé cảm ơn mẹ.', '👧🙏👩', 'I say thank you to Mom.']], q: [['Ai đi chợ?', 'mẹ', 'bố', 'bà'], ['Mẹ mua quả gì cho bé?', 'quả táo', 'quả cam', 'quả chuối']] },
  { id: 'ngu', lv: 1, title: 'Bé đi ngủ', icon: '🌙', s: [['Trời đã tối rồi.', '🌃', 'It is dark now.'], ['Bé đánh răng thật sạch.', '🪥🦷', 'I brush my teeth well.'], ['Bà kể chuyện cho bé nghe.', '👵📖', 'Grandma tells me a story.'], ['Bé ngủ thật ngon.', '😴🛏️', 'I sleep very well.']], q: [['Trước khi ngủ, bé làm gì?', 'đánh răng', 'đá bóng', 'đi chợ'], ['Ai kể chuyện cho bé?', 'bà', 'ông', 'cô giáo']] },
  { id: 'ga', lv: 2, title: 'Gà trống gọi sáng', icon: '🐓', s: [['Sáng sớm, gà trống gáy ò ó o.', '🐓📣', 'Early in the morning, the rooster crows.'], ['Ông mặt trời từ từ thức dậy.', '🌅', 'The sun slowly wakes up.'], ['Cả nhà cùng nhau tập thể dục.', '👨‍👩‍👧🤸', 'The whole family exercises together.'], ['Một ngày mới thật vui bắt đầu.', '☀️😊', 'A happy new day begins.']], q: [['Con gì gáy vào buổi sáng?', 'gà trống', 'con mèo', 'con vịt'], ['Cả nhà cùng làm gì?', 'tập thể dục', 'xem phim', 'đi ngủ']] },
  { id: 'vuon', lv: 2, title: 'Vườn của bà', icon: '🌳', s: [['Vườn của bà có rất nhiều cây.', '🌳🌿', 'Grandma’s garden has many plants.'], ['Cây cam có những quả màu vàng.', '🍊🌳', 'The orange tree has yellow fruit.'], ['Cây hoa hồng nở hoa màu đỏ.', '🌹', 'The rose bush has red flowers.'], ['Chiều nào bé cũng giúp bà tưới cây.', '👧🚿🌱', 'Every afternoon I help Grandma water the plants.']], q: [['Hoa hồng trong vườn màu gì?', 'màu đỏ', 'màu tím', 'màu trắng'], ['Bé giúp bà làm gì?', 'tưới cây', 'nấu cơm', 'giặt áo']] },
  { id: 'truong', lv: 2, title: 'Một ngày ở trường', icon: '🏫', s: [['Hôm nay bé đến trường thật sớm.', '🎒🏫', 'Today I get to school early.'], ['Cô giáo mỉm cười và chào bé.', '👩‍🏫👋', 'The teacher smiles and says hello.'], ['Bé ngồi bên cạnh bạn Lan.', '🧒🧒', 'I sit next to my friend Lan.'], ['Giờ ra chơi, hai bạn cùng nhảy dây.', '🤾', 'At break, we skip rope together.']], q: [['Bé ngồi cạnh bạn nào?', 'bạn Lan', 'bạn Nam', 'bạn Hoa'], ['Giờ ra chơi, hai bạn làm gì?', 'nhảy dây', 'đá bóng', 'vẽ tranh']] },
  { id: 'rua', lv: 3, title: 'Rùa và Thỏ chạy thi', icon: '🐢', s: [['Thỏ chạy nhanh nên thường cười Rùa chậm chạp.', '🐰😄🐢', 'Rabbit is fast, so he laughs at slow Turtle.'], ['Một hôm, hai bạn quyết định chạy thi.', '🏁', 'One day, they decide to race.'], ['Thỏ chủ quan nằm ngủ dưới gốc cây.', '🐰💤🌳', 'Rabbit is too sure and sleeps under a tree.'], ['Rùa chăm chỉ bò từng bước một.', '🐢👣', 'Hard-working Turtle walks step by step.'], ['Khi Thỏ tỉnh dậy, Rùa đã về đích trước.', '🐢🏆', 'When Rabbit wakes up, Turtle has already won.']], q: [['Vì sao Thỏ thua?', 'vì Thỏ nằm ngủ', 'vì Thỏ bị đau chân', 'vì trời mưa'], ['Rùa là bạn như thế nào?', 'chăm chỉ', 'lười biếng', 'hay cáu']] },
  { id: 'o', lv: 3, title: 'Chiếc ô nhỏ', icon: '☂️', s: [['Chiều nay trời bỗng đổ mưa to.', '🌧️', 'This afternoon it suddenly rains hard.'], ['Bé Na thấy bạn Nam không mang ô.', '👧👀👦', 'Na sees that Nam has no umbrella.'], ['Na mời Nam cùng đi chung ô.', '☂️👧👦', 'Na asks Nam to share her umbrella.'], ['Hai bạn vừa đi vừa trò chuyện vui vẻ.', '😊💬', 'The two friends chat happily as they walk.']], q: [['Ai không mang ô?', 'bạn Nam', 'bé Na', 'cô giáo'], ['Bé Na là người bạn thế nào?', 'tốt bụng', 'ích kỷ', 'nhút nhát']] },
  { id: 'tet', lv: 3, title: 'Tết đến rồi', icon: '🧧', s: [['Tết đến, cả nhà bé cùng gói bánh chưng.', '🍃🍙', 'At Tet, my family wraps banh chung cakes.'], ['Mẹ cắm một cành đào thật đẹp.', '🌸🏺', 'Mom puts a pretty peach blossom branch in a vase.'], ['Bé mặc áo mới đi chúc Tết ông bà.', '👗👴👵', 'I wear new clothes to wish my grandparents a happy new year.'], ['Ông bà tặng bé một bao lì xì đỏ.', '🧧😊', 'My grandparents give me a red lucky envelope.']], q: [['Tết đến, cả nhà gói bánh gì?', 'bánh chưng', 'bánh mì', 'bánh quy'], ['Bao lì xì màu gì?', 'màu đỏ', 'màu xanh', 'màu đen']] }
];

// chính tả: items = [từ, âm đúng, hình]
const VN_RULES = [
  { id: 'ck', name: 'c hay k?', pair: ['c', 'k'], rule: 'Đứng trước e, ê, i thì viết k. Trước các chữ khác viết c.', en: 'Use k before e, ê, i. Use c before other letters.', front: ['k', 'e ê i'], items: [['cá', 'c', '🐟'], ['kem', 'k', '🍦'], ['kéo', 'k', '✂️'], ['cò', 'c', '🦩'], ['kiến', 'k', '🐜'], ['cua', 'c', '🦀'], ['kính', 'k', '👓'], ['cốc', 'c', '🥤']] },
  { id: 'ggh', name: 'g hay gh?', pair: ['g', 'gh'], rule: 'Đứng trước e, ê, i thì viết gh. Trước các chữ khác viết g.', en: 'Use gh before e, ê, i. Use g before other letters.', front: ['gh', 'e ê i'], items: [['gà', 'g', '🐔'], ['ghế', 'gh', '🪑'], ['ghi', 'gh', '📝'], ['gỗ', 'g', '🪵'], ['ghe', 'gh', '🛶'], ['gấu', 'g', '🐻'], ['gương', 'g', '🪞']] },
  { id: 'ngngh', name: 'ng hay ngh?', pair: ['ng', 'ngh'], rule: 'Đứng trước e, ê, i thì viết ngh. Trước các chữ khác viết ng.', en: 'Use ngh before e, ê, i. Use ng before other letters.', front: ['ngh', 'e ê i'], items: [['ngô', 'ng', '🌽'], ['nghe', 'ngh', '👂'], ['nghỉ', 'ngh', '🛌'], ['ngà', 'ng', '🐘'], ['nghệ', 'ngh', '🫚'], ['ngựa', 'ng', '🐴'], ['ngủ', 'ng', '😴']] },
  { id: 'chtr', name: 'ch hay tr?', pair: ['ch', 'tr'], rule: 'Hai âm này đọc gần giống nhau. Con hãy nhớ mặt chữ của từng từ.', en: 'These sound alike. Remember how each word looks.', items: [['chó', 'ch', '🐶'], ['tre', 'tr', '🎋'], ['chuối', 'ch', '🍌'], ['trăng', 'tr', '🌙'], ['chim', 'ch', '🐦'], ['trâu', 'tr', '🐃'], ['trứng', 'tr', '🥚'], ['chanh', 'ch', '🍋']] },
  { id: 'sx', name: 's hay x?', pair: ['s', 'x'], rule: 'Hai âm này đọc gần giống nhau. Con hãy nhớ mặt chữ của từng từ.', en: 'These sound alike. Remember how each word looks.', items: [['sao', 's', '⭐'], ['xe', 'x', '🚗'], ['sách', 's', '📚'], ['xoài', 'x', '🥭'], ['sen', 's', '🪷'], ['xương', 'x', '🦴'], ['sóc', 's', '🐿️'], ['xanh', 'x', '🟩']] },
  { id: 'dgir', name: 'd, gi hay r?', pair: ['d', 'gi', 'r'], rule: 'Ba âm này có thể đọc gần giống nhau. Con hãy nhớ mặt chữ của từng từ.', en: 'These can sound alike. Remember how each word looks.', items: [['dê', 'd', '🐐'], ['giày', 'gi', '👟'], ['rùa', 'r', '🐢'], ['dưa', 'd', '🍉'], ['giường', 'gi', '🛏️'], ['rổ', 'r', '🧺'], ['dù', 'd', '☂️'], ['rắn', 'r', '🐍']] }
];
const VN_DICT = [['bà', '👵'], ['cá', '🐟'], ['mẹ', '👩'], ['bò', '🐄'], ['nhà', '🏠'], ['thỏ', '🐰'], ['chó', '🐶'], ['mèo', '🐱'], ['cam', '🍊'], ['sữa', '🥛'], ['trăng', '🌙'], ['bánh', '🍰'], ['chuối', '🍌'], ['ghế', '🪑'], ['voi', '🐘'], ['hoa', '🌸']];

const VN_ASK = {
  letter: ['Nghe rồi chọn chữ cái.', 'Listen and pick the letter.'],
  tone: ['Nghe rồi chọn dấu thanh.', 'Listen and pick the tone.'],
  toneword: ['Từ này cần dấu gì?', 'Which tone does this word need?'],
  build: ['Nghe rồi ghép thành từ.', 'Listen and build the word.'],
  word: ['Nghe rồi chọn hình đúng.', 'Listen and pick the picture.'],
  name: ['Hình này gọi là gì?', 'What is this called?'],
  spell: ['Chọn chữ còn thiếu.', 'Pick the missing letters.'],
  dict: ['Nghe rồi xếp chữ theo thứ tự.', 'Listen and put the letters in order.']
};
const VN_GOOD = ['Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!'];
const VN_AGAIN = 'Chưa đúng. Con thử lại nhé!';

/* ---------- xử lý chữ ---------- */
const VN_MARKS = /[̣̀́̃̉]/g;
const vnBare = w => w.normalize('NFD').replace(VN_MARKS, '').normalize('NFC');
const vnToneOf = w => { const m = w.normalize('NFD').match(VN_MARKS); return VN_TONES.find(t => t.mark === (m ? m[0] : '')); };
// các phần để đánh vần: âm đầu, vần, thanh
function vnParts([onset, word]) {
  const tone = vnToneOf(word), base = vnBare(word), rime = base.slice(onset.length), stop = /(c|ch|p|t)$/.test(rime);
  // vần kết thúc bằng c, ch, p, t không đứng được khi chưa có dấu sắc: đọc vần và tiếng kèm dấu sắc
  const sharp = s => s.replace(/([aăâeêioôơuưy])([^aăâeêioôơuưy]*)$/, (_, v, c) => (v + '́').normalize('NFC') + c);
  return { onset, rime, tone, word, base, rimeSay: stop ? sharp(rime) : rime, baseSay: stop ? sharp(base) : base };
}
function vnSpellLine(item) {
  const p = vnParts(item), out = [['onset', VN_ONSET_SAY[p.onset]], ['rime', p.rimeSay], ['merge', p.baseSay]];
  if (p.tone.mark && p.baseSay !== p.word) out.push(['tone', p.tone.short], ['word', p.word]);
  return out;
}
const vnClean = w => w.toLowerCase().replace(/[.,!?:;"“”]/g, '').trim();
const vnLetterLine = l => `${l[1]}. ${l[2]}.`;

// mọi câu phần Tiếng Việt có thể đọc (dùng để tạo giọng AI trước)
function vnVoiceLines() {
  const out = new Set([VN_AGAIN, ...VN_GOOD, ...Object.values(VN_ASK).map(a => a[0])]);
  const add = (...a) => a.forEach(t => t && out.add(t));
  VN_LETTERS.forEach(l => add(l[1], l[2], vnLetterLine(l)));
  VN_TONES.forEach(t => add(t.short, t.word, `${t.name}. ${t.tip}`));
  VN_FAMILIES.forEach(f => add(...f[1].split(' ')));
  VN_TONEWORDS.forEach(w => add(w[0]));
  VN_BUILD.forEach(L => L.words.forEach(w => add(w[1], ...vnSpellLine(w).map(x => x[1]))));
  VN_TOPICS.forEach(t => { add(t.name); t.words.forEach(w => add(w[0])); });
  VN_STORIES.forEach(s => { add(s.title); s.s.forEach(x => { add(x[0]); x[0].split(' ').forEach(w => add(vnClean(w))); }); s.q.forEach(q => add(...q)); });
  VN_RULES.forEach(r => { add(r.rule); r.items.forEach(i => add(i[0])); });
  VN_DICT.forEach(w => add(w[0]));
  return [...out];
}

/* ---------- tiện ích ---------- */
const vnState = () => { S.vietnamese = S.vietnamese || {}; S.vietnamese.t = S.vietnamese.t || {}; S.vietnamese.read = S.vietnamese.read || {}; return S.vietnamese; };
function vnMark(id, right) { const t = vnState().t, r = t[id] || (t[id] = { n: 0, right: 0 }); r.n++; if (right) r.right++; save(); }
const vnSpeak = (t, rate = .8) => speak(t, rate, 'vi-VN');
const vnSay = (t, btn) => btn ? Reader.toggle(btn, () => vnSpeak(t)) : Reader.once(() => vnSpeak(t));
const vnTop = (back, progress = null) => setTop({ back: true, icon: '⬅', onBack: back, progress });
const vnAskHTML = k => `<div class="vnask"><div><b>${VN_ASK[k][0]}</b><small>${VN_ASK[k][1]}</small></div><button class="round small" id="vnasksay" aria-label="Nghe yêu cầu">❓</button></div>`;
const vnBindAsk = k => { $('#vnasksay').onclick = () => vnSay(VN_ASK[k][0]); };
const vnTile = (id, icon, title, en, extra = '') => `<button class="mu" data-id="${id}"><span class="mi">${icon}</span><b>${title}</b><small>${en}</small>${extra}</button>`;
const vnPct = id => { const r = vnState().t[id]; if (!r) return ''; const p = Math.round(r.right / r.n * 100); return `<small>${p < 60 ? '🔥' : '⭐'} ${p}%</small>`; };
const vnBind = (map) => stage.querySelectorAll('.mu[data-id]').forEach(b => b.onclick = () => map(b.dataset.id));

/* ---------- màn hình chính ---------- */
function vnHome() {
  VoiceAI.prefetch();
  vnTop(() => goto(''));
  const mods = [
    ['letters', '🔤', 'Chữ cái', '29 letters', vnLetters], ['tones', '🎵', 'Dấu thanh', 'Tones', vnTones], ['build', '🧩', 'Ghép vần', 'Build words', vnBuild],
    ['words', '🖼️', 'Từ vựng', 'Words and pictures', vnWords], ['read', '📖', 'Tập đọc', 'Reading', vnRead], ['spell', '✏️', 'Chính tả', 'Spelling', vnSpell]
  ];
  stage.innerHTML = `<div class="home vn"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Tiếng Việt</h1><p>Mình cùng học nhé! <span class="vnsub">Let’s learn Vietnamese!</span></p></div></div>
    <div class="munits dhome">${mods.map(m => vnTile(m[0], m[1], m[2], m[3])).join('')}</div></div>`;
  vnBind(id => mods.find(m => m[0] === id)[4]());
}

/* ---------- câu hỏi chọn đáp án (dùng chung) ----------
   q: { ask, show, say, opts: [{ html, ok }], win: html hiện khi đúng, winSay, cls } */
async function vnQuiz(id, qs, back, again) {
  let score = 0;
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const first = await new Promise(res => {
      vnTop(() => { res(null); back(); }, i / qs.length);
      stage.innerHTML = `<div class="card vncard">${q.ask ? vnAskHTML(q.ask) : ''}<div class="vnshow" id="vnshow">${q.show || ''}</div>
        ${q.say ? `<button class="round" id="vnsay" aria-label="Nghe">🔊</button>` : ''}
        <div class="row vnopts ${q.cls || ''}">${q.opts.map((o, k) => `<button class="choice vnopt" data-k="${k}">${o.html}</button>`).join('')}</div><div class="vnfb" id="vnfb"></div></div>`;
      if (q.ask) vnBindAsk(q.ask);
      if (q.say) { $('#vnsay').onclick = () => vnSay(q.say, $('#vnsay')); vnSay(q.say); }
      let clean = true;
      stage.querySelectorAll('.vnopt').forEach(b => b.onclick = async () => {
        const o = q.opts[+b.dataset.k];
        if (!o.ok) { clean = false; sfx.no(); b.classList.add('bad'); b.disabled = true; $('#vnfb').textContent = VN_AGAIN; vnSay(q.say || VN_AGAIN); return; }
        stage.querySelectorAll('.vnopt').forEach(x => { x.onclick = null; });
        b.classList.add('good'); sfx.ok(); burst(b);
        const good = pick(VN_GOOD, 1)[0]; $('#vnfb').textContent = good;
        if (q.win) { $('#vnshow').innerHTML = q.win; $('#vnshow').classList.add('pulse'); }
        const here = $('#vnfb');
        Reader.once(async alive => { await vnSpeak(good); if (await alive() && q.winSay) await vnSpeak(q.winSay); if (await alive() && here.isConnected) next('Tiếp ➜').then(() => res(clean)); });
      });
    });
    if (first === null) return;
    vnMark(id, first); if (first) { score++; addStar(); }
  }
  vnDone(score, qs.length, back, again);
}
function vnDone(score, total, back, again) {
  sfx.win(); vnTop(back, 1);
  stage.innerHTML = `<div class="card"><div class="em huge">${score >= total - 1 ? '🏆' : MASCOT}</div><h1>${score} / ${total}</h1><p class="hint">Đúng ngay lần đầu</p>
    <div class="row"><button class="next" id="vnagain">Chơi lại</button><button class="next alt" id="vnback">Quay lại</button></div></div>`;
  $('#vnagain').onclick = again; $('#vnback').onclick = back;
}

/* ---------- 1. chữ cái ---------- */
function vnLetters() {
  vnTop(vnHome);
  stage.innerHTML = `<div class="home vn"><h2>Bảng chữ cái <span class="vnsub">Tap a letter</span></h2>
    <div class="tl-row"><button class="next" id="vnlq">👂 Nghe và chọn</button>${vnPct('letters')}</div>
    <div class="vnabc">${VN_LETTERS.map((l, i) => `<button class="vnl ${VN_VOWELS.includes(l[0]) ? 'v' : ''}" data-i="${i}">${l[0].toUpperCase()} ${l[0]}</button>`).join('')}</div>
    <p class="note">Ô hồng: nguyên âm (vowels) · Ô trắng: phụ âm (consonants)</p></div>`;
  stage.querySelectorAll('.vnl').forEach(b => b.onclick = () => vnLetter(+b.dataset.i));
  $('#vnlq').onclick = vnLetterQuiz;
}
function vnLetter(i) {
  const l = VN_LETTERS[i];
  vnTop(vnLetters);
  stage.innerHTML = `<div class="card vncard"><button class="big-letter vndrop" id="vnbig">${l[0]}</button>
    <p class="hint">Đọc là <b>“${l[1]}”</b></p>
    <button class="vnex" id="vnex"><span class="vnem">${l[3]}</span><b>${l[2]}</b></button>
    <div class="row"><button class="next alt" id="vnprev">⬅</button><button class="round" id="vnsay" aria-label="Nghe">🔊</button><button class="next alt" id="vnnext">➜</button></div></div>`;
  const all = () => vnSay(vnLetterLine(l), $('#vnsay'));
  $('#vnsay').onclick = all;
  $('#vnbig').onclick = () => { vnSay(l[1]); const e = $('#vnbig'); e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse'); };
  $('#vnex').onclick = () => vnSay(l[2]);
  const go = d => vnLetter((i + d + VN_LETTERS.length) % VN_LETTERS.length);
  $('#vnprev').onclick = () => go(-1); $('#vnnext').onclick = () => go(1);
  vnSay(vnLetterLine(l));
}
function vnLetterQuiz() {
  // không đặt hai chữ đọc giống nhau (c/k, i/y) làm lựa chọn của nhau
  const twin = { c: 'k', k: 'c', i: 'y', y: 'i' };
  const qs = pick(VN_LETTERS, 8).map(l => ({
    ask: 'letter', say: l[1], show: '<div class="vnem">👂</div>', cls: 'vnbig',
    opts: shuffle([l, ...pick(VN_LETTERS.filter(x => x[0] !== l[0] && x[0] !== twin[l[0]]), 3)]).map(x => ({ html: x[0], ok: x === l })),
    win: `<div class="vnem">${l[3]}</div><b>${l[2]}</b>`, winSay: vnLetterLine(l)
  }));
  vnQuiz('letters', qs, vnLetters, vnLetterQuiz);
}

/* ---------- 2. dấu thanh ---------- */
const vnCurve = t => `<svg class="vncurve" viewBox="0 0 200 100"><path class="base" d="M10 50H190"/><path class="way" d="${t.path}"/><circle class="dot" r="9" cx="15" cy="50"/></svg>`;
// chấm tròn chạy dọc đường giọng
async function vnRun(svg, ms = 800) {
  const path = svg.querySelector('.way'), dot = svg.querySelector('.dot'), len = path.getTotalLength(), n = 28;
  path.style.strokeDasharray = len;
  for (let k = 0; k <= n && svg.isConnected; k++) { const p = path.getPointAtLength(len * k / n); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); path.style.strokeDashoffset = len * (1 - k / n); await sleep(ms / n); }
}
function vnTones() {
  vnTop(vnHome);
  stage.innerHTML = `<div class="home vn"><h2>Dấu thanh <span class="vnsub">The voice goes up and down</span></h2>
    <div class="tl-row"><button class="next" id="vnt1">👂 Nghe đoán dấu</button><button class="next alt" id="vnt2">🖼️ Đặt dấu cho từ</button></div>
    <div class="vntones">${VN_TONES.map((t, i) => `<button class="vntone" data-i="${i}"><span class="vnsign">${t.sign}</span>${vnCurve(t)}<b>${t.name}</b><small>${t.en}</small><span class="vnw">${t.em} ${t.word}</span></button>`).join('')}</div>
    <h2>Một tiếng, sáu dấu <span class="vnsub">One sound, six tones</span></h2>
    <div class="tl-row tl-chips">${VN_FAMILIES.map((f, i) => `<button class="chip ${i ? '' : 'on'}" data-f="${i}">${f[0]}</button>`).join('')}</div>
    <div class="vnfam" id="vnfam"></div></div>`;
  stage.querySelectorAll('.vntone').forEach(b => b.onclick = () => {
    const t = VN_TONES[+b.dataset.i];
    Reader.once(async alive => { vnRun(b.querySelector('svg')); await vnSpeak(`${t.name}. ${t.tip}`); if (!(await alive())) return; vnRun(b.querySelector('svg')); await vnSpeak(t.word, .7); });
  });
  const fam = i => {
    stage.querySelectorAll('[data-f]').forEach(c => c.classList.toggle('on', +c.dataset.f === i));
    $('#vnfam').innerHTML = VN_FAMILIES[i][1].split(' ').map((w, k) => `<button class="vnsyl" data-k="${k}"><b>${w}</b>${vnCurve(VN_TONES[k])}<small>${VN_TONES[k].short}</small></button>`).join('');
    $('#vnfam').querySelectorAll('.vnsyl').forEach(b => b.onclick = () => { vnRun(b.querySelector('svg')); vnSay(VN_FAMILIES[i][1].split(' ')[+b.dataset.k]); });
  };
  stage.querySelectorAll('[data-f]').forEach(c => c.onclick = () => fam(+c.dataset.f));
  fam(0);
  $('#vnt1').onclick = vnToneListen; $('#vnt2').onclick = vnToneWord;
}
const vnToneOpt = (t, ok) => ({ html: `<span class="vnsign">${t.sign}</span><small>${t.short}</small>`, ok });
function vnToneListen() {
  const qs = pick([...Array(VN_FAMILIES.length * 6).keys()], 8).map(n => {
    const f = VN_FAMILIES[n / 6 | 0], k = n % 6, w = f[1].split(' ')[k], t = VN_TONES[k];
    return { ask: 'tone', say: w, cls: 'vnsix', show: `<div class="bigword">${f[0]}<span class="vnq">?</span></div>`, opts: VN_TONES.map((x, i) => vnToneOpt(x, i === k)), win: `<div class="bigword vndrop">${w}</div>${vnCurve(t)}`, winSay: w };
  });
  vnQuiz('tones', qs, vnTones, vnToneListen);
}
function vnToneWord() {
  const qs = pick(VN_TONEWORDS.filter(w => vnToneOf(w[0]).mark), 8).map(([w, em]) => {
    const t = vnToneOf(w);
    return { ask: 'toneword', say: w, cls: 'vnsix', show: `<div class="vnem">${em}</div><div class="bigword">${vnBare(w)}</div>`, opts: VN_TONES.map(x => vnToneOpt(x, x === t)), win: `<div class="vnem">${em}</div><div class="bigword vndrop">${w}</div>`, winSay: w };
  });
  vnQuiz('tones', qs, vnTones, vnToneWord);
}

/* ---------- 3. ghép vần ---------- */
function vnBuild() {
  vnTop(vnHome);
  stage.innerHTML = `<div class="home vn"><h2>Ghép vần <span class="vnsub">Sounds join to make a word</span></h2>
    <div class="munits dhome">${VN_BUILD.map(L => vnTile(L.id, ['🌱', '🌿', '🌳', '🏔️'][L.id - 1], L.name, L.en, vnPct('build' + L.id))).join('')}</div></div>`;
  vnBind(id => vnLearn(+id, 0));
}
const vnBlocks = p => `<div class="vnblocks"><span class="vnb on">${p.onset}</span><span class="vnplus">+</span><span class="vnb ri">${p.rime}</span>${p.tone.mark ? `<span class="vnplus">+</span><span class="vnb to">${p.tone.sign}<small>${p.tone.short}</small></span>` : ''}</div>`;
async function vnAnimate(item, box, alive) {
  const p = vnParts(item);
  box.innerHTML = `${vnBlocks(p)}<div class="vnres" id="vnres"></div>`;
  const blocks = box.querySelector('.vnblocks'), res = box.querySelector('#vnres'), $b = s => blocks.querySelector(s);
  const hi = el => { blocks.querySelectorAll('.vnb').forEach(x => x.classList.remove('lit')); if (el) el.classList.add('lit'); };
  for (const [step, line] of vnSpellLine(item)) {
    if (!(await alive()) || !box.isConnected) return;
    if (step === 'onset') hi($b('.on'));
    if (step === 'rime') hi($b('.ri'));
    if (step === 'merge') { hi(null); blocks.classList.add('join'); res.innerHTML = `<span class="bigword vnpop">${p.tone.mark && p.baseSay !== p.word ? p.baseSay : p.word}</span>`; }
    if (step === 'tone') { hi($b('.to')); $b('.to').classList.add('fall'); }
    if (step === 'word') { hi(null); res.innerHTML = `<span class="bigword vndrop">${p.word}</span>`; }
    await Promise.all([vnSpeak(line, .7), sleep(900)]);
  }
  if (!box.isConnected) return;
  res.innerHTML = `<span class="bigword">${p.word}</span><span class="vnem vnpop">${item[2]}</span>`;
}
function vnLearn(lv, i) {
  const L = VN_BUILD[lv - 1], item = L.words[i];
  vnTop(vnBuild, i / L.words.length);
  stage.innerHTML = `<div class="card vncard"><p class="hint">${L.name} · ${i + 1}/${L.words.length}</p><div id="vnbox"></div>
    <div class="row"><button class="next alt" id="vnprev" ${i ? '' : 'disabled'}>⬅</button><button class="next alt" id="vnre">🔁 Đánh vần lại</button><button class="next alt" id="vnnext" ${i < L.words.length - 1 ? '' : 'disabled'}>➜</button></div>
    <button class="next" id="vnplay">🧩 Con tự ghép</button></div>`;
  const run = () => Reader.once(alive => vnAnimate(item, $('#vnbox'), alive));
  $('#vnre').onclick = run; $('#vnprev').onclick = () => vnLearn(lv, i - 1); $('#vnnext').onclick = () => vnLearn(lv, i + 1);
  $('#vnplay').onclick = () => vnBuildPlay(lv);
  run();
}
async function vnBuildPlay(lv) {
  const L = VN_BUILD[lv - 1], list = pick(L.words, 6);
  const again = () => vnBuildPlay(lv); let score = 0;
  for (let i = 0; i < list.length; i++) {
    const item = list[i], p = vnParts(item);
    const first = await new Promise(res => {
      vnTop(() => { res(null); vnBuild(); }, i / list.length);
      const all = VN_BUILD.flatMap(x => x.words).map(vnParts);
      const near = (key, n) => shuffle([p[key], ...pick([...new Set((L.id < 3 ? L.words.map(vnParts) : all).map(x => x[key]))].filter(x => x !== p[key]), n)]);
      const rows = [['onset', 'Âm đầu', near('onset', 3)], ['rime', 'Vần', near('rime', 3)], ['tone', 'Thanh', VN_TONES.map(t => t.short)]];
      const got = {};
      stage.innerHTML = `<div class="card vncard">${vnAskHTML('build')}<div class="row"><span class="vnem">${item[2]}</span><button class="round" id="vnsay" aria-label="Nghe">🔊</button></div>
        <div class="vnslots"><span id="s-onset">?</span><span id="s-rime">?</span><span id="s-tone">?</span></div>
        ${rows.map(([k, name, opts]) => `<div class="vnrow" data-k="${k}"><i>${name}</i>${opts.map(o => { const t = k === 'tone' && VN_TONES.find(x => x.short === o); return `<button class="vnpick ${k}" data-v="${o}">${t ? `${t.sign} <small>${o}</small>` : o}</button>`; }).join('')}</div>`).join('')}
        <button class="next" id="vnok" disabled>Ghép! 🪄</button><div class="vnfb" id="vnfb"></div><div id="vnbox"></div></div>`;
      vnBindAsk('build');
      $('#vnsay').onclick = () => vnSay(p.word, $('#vnsay')); vnSay(p.word);
      let clean = true;
      stage.querySelectorAll('.vnpick').forEach(b => b.onclick = () => {
        const k = b.parentElement.dataset.k, v = b.dataset.v; got[k] = v;
        [...b.parentElement.querySelectorAll('.vnpick')].forEach(x => x.classList.toggle('sel', x === b));
        const slot = $('#s-' + k); slot.textContent = k === 'tone' ? VN_TONES.find(t => t.short === v).sign : v; slot.className = 'full ' + k;
        vnSay(k === 'onset' ? VN_ONSET_SAY[v] : k === 'tone' ? v : all.find(x => x.rime === v).rimeSay);
        $('#vnok').disabled = !(got.onset && got.rime && got.tone);
      });
      $('#vnok').onclick = () => {
        const wrong = [['onset', p.onset], ['rime', p.rime], ['tone', p.tone.short]].filter(([k, v]) => got[k] !== v);
        if (wrong.length) { clean = false; sfx.no(); wrong.forEach(([k]) => { $('#s-' + k).className = 'no ' + k; }); $('#vnfb').textContent = VN_AGAIN; vnSay(p.word); return; }
        sfx.ok(); burst($('#vnok')); $('#vnok').remove(); $('#vnfb').textContent = '';
        stage.querySelectorAll('.vnrow, .vnslots').forEach(x => { x.hidden = true; });
        const box = $('#vnbox');
        Reader.once(async alive => { await vnAnimate(item, box, alive); if (await alive() && box.isConnected) next('Tiếp ➜').then(() => res(clean)); });
      };
    });
    if (first === null) return;
    vnMark('build' + lv, first); if (first) { score++; addStar(); }
  }
  vnDone(score, list.length, vnBuild, again);
}

/* ---------- 4. từ vựng ---------- */
function vnWords() {
  vnTop(vnHome);
  stage.innerHTML = `<div class="home vn"><h2>Từ vựng <span class="vnsub">Words and pictures</span></h2>
    <div class="munits dhome">${VN_TOPICS.map(t => vnTile(t.id, t.icon, t.name, t.en, vnPct('w-' + t.id))).join('')}</div></div>`;
  vnBind(vnTopic);
}
function vnTopic(id) {
  const t = VN_TOPICS.find(x => x.id === id);
  vnTop(vnWords);
  stage.innerHTML = `<div class="home vn"><h2>${t.icon} ${t.name} <span class="vnsub">Tap a picture</span></h2>
    <div class="tl-row"><button class="next" id="vnw1">👂 Nghe chọn hình</button><button class="next alt" id="vnw2">👀 Nhìn hình chọn chữ</button></div>
    <div class="vnwords">${t.words.map((w, i) => `<button class="vnword" data-i="${i}"><span class="vnem">${w[1]}</span><b>${w[0]}</b><small>${w[2]}</small></button>`).join('')}</div></div>`;
  stage.querySelectorAll('.vnword').forEach(b => b.onclick = () => { b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); vnSay(t.words[+b.dataset.i][0]); });
  $('#vnw1').onclick = () => vnWordQuiz(id, false); $('#vnw2').onclick = () => vnWordQuiz(id, true);
}
function vnWordQuiz(id, byName) {
  const t = VN_TOPICS.find(x => x.id === id);
  const qs = pick(t.words, 6).map(w => {
    const opts = shuffle([w, ...pick(t.words.filter(x => x !== w), 3)]);
    const win = `<div class="vnem">${w[1]}</div><div class="big">${w[0]}</div><small>${w[2]}</small>`;
    return byName ? { ask: 'name', show: `<div class="vnem huge">${w[1]}</div>`, cls: 'vntext', opts: opts.map(x => ({ html: x[0], ok: x === w })), win, winSay: w[0] }
      : { ask: 'word', say: w[0], show: '', cls: 'vnpics', opts: opts.map(x => ({ html: x[1], ok: x === w })), win, winSay: w[0] };
  });
  vnQuiz('w-' + id, qs, () => vnTopic(id), () => vnWordQuiz(id, byName));
}

/* ---------- 5. tập đọc ---------- */
function vnRead() {
  vnTop(vnHome);
  const seen = vnState().read;
  stage.innerHTML = `<div class="home vn"><h2>Tập đọc <span class="vnsub">Reading</span></h2>${[1, 2, 3].map(lv => `<h3>${'⭐'.repeat(lv)} Mức ${lv}</h3>
    <div class="munits dhome">${VN_STORIES.filter(s => s.lv === lv).map(s => vnTile(s.id, s.icon, s.title, `${s.s.length} câu`, seen[s.id] ? '<small>✅ đã đọc</small>' : '')).join('')}</div>`).join('')}</div>`;
  vnBind(vnStory);
}
function vnStory(id) {
  const s = VN_STORIES.find(x => x.id === id);
  vnTop(vnRead);
  stage.innerHTML = `<div class="card vncard vnstory"><h2>${s.icon} ${s.title}</h2>
    <div class="vnscene" id="vnscene">${s.s[0][1]}</div>
    <div class="vnlines">${s.s.map((x, i) => `<div class="vnline" data-i="${i}"><button class="vnls" aria-label="Nghe câu">🔊</button><p>${x[0].split(' ').map(w => `<span class="vnwd">${w}</span>`).join(' ')}<small class="vnen" hidden>${x[2]}</small></p></div>`).join('')}</div>
    <div class="row"><button class="next alt" id="vnall">▶️ Nghe cả bài</button><button class="next alt" id="vnenb">🇬🇧 English</button></div>
    <button class="next" id="vnqs">Trả lời câu hỏi ➜</button></div>`;
  const lines = [...stage.querySelectorAll('.vnline')];
  const focus = i => { lines.forEach((l, k) => l.classList.toggle('lit', k === i)); const sc = $('#vnscene'); sc.textContent = s.s[i][1]; sc.classList.remove('vnpop'); void sc.offsetWidth; sc.classList.add('vnpop'); lines[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  lines.forEach((l, i) => {
    const b = l.querySelector('.vnls');
    b.onclick = () => { focus(i); vnSay(s.s[i][0], b); };
    l.querySelectorAll('.vnwd').forEach(w => w.onclick = () => { focus(i); w.classList.remove('pulse'); void w.offsetWidth; w.classList.add('pulse'); vnSay(vnClean(w.textContent)); });
  });
  $('#vnall').onclick = () => Reader.toggle($('#vnall'), async alive => { for (let i = 0; i < s.s.length; i++) { if (!(await alive()) || !lines[i].isConnected) return; focus(i); await vnSpeak(s.s[i][0], .75); await sleep(350); } });
  $('#vnenb').onclick = () => stage.querySelectorAll('.vnen').forEach(e => { e.hidden = !e.hidden; });
  $('#vnqs').onclick = () => vnStoryQuiz(id);
}
function vnStoryQuiz(id) {
  const s = VN_STORIES.find(x => x.id === id);
  vnState().read[id] = true; save();
  const qs = s.q.map(([q, ...a]) => ({ say: q, show: `<div class="vnem">${s.icon}</div><div class="vnqtext">${q}</div>`, cls: 'vntext', opts: shuffle(a.map((x, i) => ({ html: x, ok: i === 0 }))), winSay: a[0] }));
  vnQuiz('read', qs, () => vnStory(id), () => vnStoryQuiz(id));
}

/* ---------- 6. chính tả ---------- */
function vnSpell() {
  vnTop(vnHome);
  stage.innerHTML = `<div class="home vn"><h2>Chính tả <span class="vnsub">Spelling</span></h2>
    <div class="munits dhome">${VN_RULES.map(r => vnTile(r.id, r.items[0][2], r.name, r.front ? 'a rule' : 'remember the word', vnPct('s-' + r.id))).join('')}${vnTile('dict', '👂', 'Nghe và xếp chữ', 'Listen and spell', vnPct('dict'))}</div></div>`;
  vnBind(id => id === 'dict' ? vnDictation() : vnRule(id));
}
function vnRule(id) {
  const r = VN_RULES.find(x => x.id === id);
  vnTop(vnSpell);
  const ex = r.front ? [r.items.filter(i => i[1] === r.pair[1]).slice(0, 3), r.items.filter(i => i[1] === r.pair[0]).slice(0, 3)] : r.pair.map(p => r.items.filter(i => i[1] === p).slice(0, 3));
  const keys = r.front ? [r.pair[1], r.pair[0]] : r.pair;
  stage.innerHTML = `<div class="card vncard"><h2>${r.name}</h2><p class="vnrule">${r.rule}<small>${r.en}</small></p><button class="round" id="vnsay" aria-label="Nghe">🔊</button>
    ${r.front ? `<div class="vnmagnet">${r.front[1].split(' ').map((v, i) => `<span class="vnfly" style="animation-delay:${.25 + i * .35}s">${v}</span>`).join('')}<span class="vnhome">➜ ${r.front[0]}</span></div>` : ''}
    <div class="vncols">${ex.map((list, k) => `<div class="vncol"><h3>${keys[k]}</h3>${list.map(i => `<button class="vnexw" data-w="${i[0]}">${i[2]} <span><b>${keys[k]}</b>${i[0].slice(keys[k].length)}</span></button>`).join('')}</div>`).join('')}</div>
    <button class="next" id="vngo">Luyện tập ➜</button></div>`;
  $('#vnsay').onclick = () => vnSay(r.rule, $('#vnsay'));
  stage.querySelectorAll('.vnexw').forEach(b => b.onclick = () => vnSay(b.dataset.w));
  $('#vngo').onclick = () => vnSpellQuiz(id);
}
function vnSpellQuiz(id) {
  const r = VN_RULES.find(x => x.id === id);
  const qs = pick(r.items, 6).map(([w, a, em]) => ({
    ask: 'spell', say: w, cls: 'vntext', show: `<div class="vnem">${em}</div><div class="bigword"><span class="vngap">__</span>${w.slice(a.length)}</div>`,
    opts: r.pair.map(p => ({ html: p, ok: p === a })), win: `<div class="vnem">${em}</div><div class="bigword"><span class="vnhi vndrop">${a}</span>${w.slice(a.length)}</div>`, winSay: w
  }));
  vnQuiz('s-' + id, qs, () => vnRule(id), () => vnSpellQuiz(id));
}
async function vnDictation() {
  const list = pick(VN_DICT, 6); let score = 0;
  for (let i = 0; i < list.length; i++) {
    const [w, em] = list[i], need = [...w.normalize('NFC')];
    const first = await new Promise(res => {
      vnTop(() => { res(null); vnSpell(); }, i / list.length);
      const extra = pick([...'ăâêôơưbcdđghklmnstv'].filter(c => !need.includes(c)), 2), tiles = shuffle([...need, ...extra]);
      stage.innerHTML = `<div class="card vncard">${vnAskHTML('dict')}<div class="row"><span class="vnem">${em}</span><button class="round" id="vnsay" aria-label="Nghe">🔊</button></div>
        <div class="vnslots">${need.map(() => '<span>_</span>').join('')}</div><div class="row">${tiles.map(c => `<button class="vnpick letter">${c}</button>`).join('')}</div><div class="vnfb" id="vnfb"></div></div>`;
      vnBindAsk('dict');
      $('#vnsay').onclick = () => vnSay(w, $('#vnsay')); vnSay(w);
      const slots = [...stage.querySelectorAll('.vnslots span')]; let at = 0, miss = 0;
      stage.querySelectorAll('.vnpick').forEach(b => b.onclick = () => {
        if (at >= need.length) return;
        if (b.textContent !== need[at]) { miss++; sfx.no(); b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); $('#vnfb').textContent = VN_AGAIN; if (miss % 2 === 0) { stage.querySelectorAll('.vnpick').forEach(x => x.classList.toggle('hintme', !x.disabled && x.textContent === need[at])); } return; }
        stage.querySelectorAll('.vnpick').forEach(x => x.classList.remove('bad', 'hintme'));
        slots[at].textContent = need[at]; slots[at].className = 'full vnpop'; b.disabled = true; at++; $('#vnfb').textContent = ''; tone(500 + at * 90, .12);
        if (at === need.length) { sfx.ok(); burst(b); const here = $('#vnfb'); here.textContent = pick(VN_GOOD, 1)[0]; Reader.once(async alive => { await vnSpeak(here.textContent); if (await alive()) await vnSpeak(w); if (await alive() && here.isConnected) next('Tiếp ➜').then(() => res(!miss)); }); }
      });
    });
    if (first === null) return;
    vnMark('dict', first); if (first) { score++; addStar(); }
  }
  vnDone(score, list.length, vnSpell, vnDictation);
}

/* ---------- phụ huynh ---------- */
function vnReport() {
  const t = vnState().t;
  const names = { letters: 'Chữ cái', tones: 'Dấu thanh', read: 'Tập đọc (câu hỏi)', dict: 'Nghe và xếp chữ' };
  VN_BUILD.forEach(L => { names['build' + L.id] = 'Ghép vần: ' + L.name; });
  VN_TOPICS.forEach(x => { names['w-' + x.id] = 'Từ vựng: ' + x.name; });
  VN_RULES.forEach(x => { names['s-' + x.id] = 'Chính tả: ' + x.name; });
  const rows = Object.entries(t).map(([id, r]) => ({ id, ...r, pct: Math.round(r.right / r.n * 100) })).sort((a, b) => a.pct - b.pct);
  return `<h3>🇻🇳 Tiếng Việt</h3><ul class="stats"><li>📖 Bài đã đọc: <b>${Object.keys(vnState().read).length}/${VN_STORIES.length}</b></li>
    ${rows.map(r => `<li>${r.pct < 60 ? '🔥' : r.pct >= 80 ? '✅' : '•'} ${names[r.id] || r.id}: đúng ngay <b>${r.pct}%</b> (${r.n} câu)</li>`).join('') || '<li>Chưa luyện tập.</li>'}</ul>`;
}

registerSubject({ id: 'vietnamese', name: 'Tiếng Việt', icon: '🇻🇳', color: '#ff7b7b', ready: true, start: vnHome, report: vnReport });
