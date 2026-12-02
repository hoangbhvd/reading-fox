'use strict';
/* Môn VẼ: khoá "Art Book" — vẽ trên GIẤY THẬT theo thứ tự kiến thức của cuốn "Complete Book of Drawing & Painting".
   Lời hướng dẫn do app viết bằng tiếng Anh đơn giản. HÌNH lấy từ cuốn sách của phụ huynh nằm trong GÓI RIÊNG (khoá db:<trang>.<thứ tự>),
   tạo bằng tools/extract-artbook.py và nhập ở trang Admin; hình không nằm trong mã nguồn và không đưa lên web. */
const bs = (img, t) => ({ img, t, s: [] });
const bl = (id, icon, title, steps, words, check) => ({ id: 'bk-' + id, icon, title, book: true, steps, words, check });
const BOOK = [
  { h: '✏️ Part 1 · Marks and lines', items: [
    bl('lines', '📏', 'Lines up and down', [bs('25.0', 'Draw short lines and long lines. Go up and down.'), bs('25.1', 'Now draw soft curved lines. Use curves to make a round pot.')],
      [['line', 'đường kẻ', '➖'], ['short', 'ngắn', '🤏'], ['long', 'dài', '📏'], ['curved', 'cong', '〰️'], ['pot', 'cái bình', '🏺']], ['Did you draw long and short lines?', 'Do the curves go around the pot?']),
    bl('dots', '⚫', 'Dots and hatching', [bs('26.0', 'Make a pot with only dots. Put many dots on the dark side.'), bs('26.1', 'Draw a circle. Fill it with slanted lines. Cross them to make it darker.'), bs('27.0', 'Draw a ball with quick curved lines. Press harder on one side.')],
      [['dots', 'những dấu chấm', '⚫'], ['circle', 'hình tròn', '⭕'], ['slanted', 'nghiêng', '📐'], ['darker', 'đậm hơn', '🌑'], ['ball', 'quả bóng', '⚽']], ['Is one side darker?', 'Does your ball look round?']),
    bl('walk', '🚶', 'Take a line for a walk', [bs('27.1', 'Draw a line with sharp corners. Go here and there without lifting your pencil.'), bs('28.0', 'Now draw big smooth loops. Keep your hand relaxed.'), bs('28.1', 'Look at these seed heads. Try drawing one object in different ways.')],
      [['corner', 'góc nhọn', '📐'], ['smooth', 'mượt', '🧈'], ['loop', 'vòng lặp', '➰'], ['seed', 'hạt', '🌱']], ['Did you keep the pencil on the paper?', 'Did you try two ways for one object?']),
    bl('marks1', '🔲', 'Mark squares 1', [bs('29.0', 'Draw a square. Fill it with tiny quick marks.'), bs('29.1', 'In the next square, draw thin slanted lines side by side.'), bs('30.0', 'Now fill a square with little round loops.'), bs('30.2', 'Hold your pencil on its side. Make a soft, smooth tone.')],
      [['square', 'hình vuông', '🟦'], ['tiny', 'tí hon', '🐜'], ['thin', 'mảnh', '🪡'], ['soft', 'mềm, nhẹ', '🪶']], ['Are your four squares all different?']),
    bl('marks2', '🔳', 'Mark squares 2', [bs('31.0', 'Hold the pencil flat and wiggle it. Make dark, bumpy marks.'), bs('31.1', 'Draw many circles that touch, like pebbles.'), bs('31.2', 'Draw small groups of lines. Turn each group a new way.'), bs('32.1', 'Draw a spiral. Start in the middle and go round and round.')],
      [['wiggle', 'lắc lư', '〰️'], ['pebbles', 'sỏi', '🪨'], ['group', 'nhóm', '👥'], ['spiral', 'xoắn ốc', '🌀']], ['Which square do you like best?']),
    bl('soft', '🌾', 'Soft and hard', [bs('35.0', 'Look at this field. Soft light lines make far things quiet.'), bs('68.0', 'Draw tall grass. Shade a dark patch, then add thin blades on top.')],
      [['field', 'cánh đồng', '🌾'], ['grass', 'cỏ', '🌿'], ['far', 'xa', '👉'], ['blade', 'ngọn cỏ', '🍃']], ['Are the near blades darker than the far ones?'])] },
  { h: '👀 Part 2 · Look and measure', items: [
    bl('measure', '📐', 'Measure with a pencil', [bs('37.0', 'Hold your pencil with a straight arm. Close one eye. Measure the bottle with your thumb.'), bs('39.0', 'Draw a tall line and a short line first. Join them into a shape. Then add shading.')],
      [['measure', 'đo', '📏'], ['thumb', 'ngón cái', '👍'], ['bottle', 'cái chai', '🍾'], ['shape', 'hình dạng', '🔷']], ['Did you measure before you drew?', 'Is it as tall as the real thing?']),
    bl('shapes', '🔺', 'Find simple shapes', [bs('44.0', 'Look at the teapot, bottle and fruit. Find squares, circles and ovals.'), bs('45.0', 'A circle seen from the side is an oval. Draw many ovals, then draw a bottle.')],
      [['teapot', 'ấm trà', '🫖'], ['fruit', 'trái cây', '🍎'], ['oval', 'hình bầu dục', '🥚'], ['bottle', 'cái chai', '🍾']], ['Did you start with simple shapes?', 'Are the ovals smooth?']),
    bl('negative', '🪑', 'Shade around it', [bs('46.0', 'Draw some leaves. Shade the dark space behind them. The leaves pop out!'), bs('47.0', 'Draw a chair by shading the spaces around it. Do not shade the chair.')],
      [['space', 'khoảng trống', '⬜'], ['behind', 'phía sau', '⬅️'], ['leaves', 'những chiếc lá', '🍃'], ['chair', 'cái ghế', '🪑']], ['Did you shade the space, not the object?']),
    bl('frame', '🖼️', 'Choose your picture', [bs('53.0', 'Cut a window in a card. Look through it and choose a nice view.'), bs('52.0', 'Try a tall page and a wide page. Which is better for your picture?')],
      [['card', 'tấm bìa', '🪪'], ['view', 'khung cảnh', '🏞️'], ['tall', 'cao', '📏'], ['wide', 'rộng', '↔️']], ['Did you try a tall one and a wide one?'])] },
  { h: '🌓 Part 3 · Light, shade and people', items: [
    bl('tone', '🌗', 'Light and dark', [bs('57.0', 'Draw two boxes with a dark square inside. Shade one background. See how the square changes.'), bs('59.0', 'Draw trees. Make the front trees dark and the far ones light.')],
      [['light', 'sáng', '🌕'], ['dark', 'tối', '🌑'], ['background', 'nền', '🟫'], ['trees', 'những cái cây', '🌳']], ['Can you see light, middle and dark?']),
    bl('egg', '🥚', 'Light on an egg', [bs('86.0', 'Put an egg near a lamp. The side near the light is white. Shade the other side and the shadow.'), bs('87.0', 'Move the light behind the egg. Now the front is dark and the edge is bright.')],
      [['egg', 'quả trứng', '🥚'], ['lamp', 'cái đèn', '💡'], ['shadow', 'cái bóng', '🌑'], ['edge', 'mép viền', '✨']], ['Where does your light come from?', 'Is the shadow on the other side?']),
    bl('paper', '🟫', 'Draw on brown paper', [bs('69.0', 'Use brown paper. Draw the light part with white and the dark part with black.'), bs('70.0', 'Draw rocks. Put white on top and dark underneath.')],
      [['brown', 'màu nâu', '🟫'], ['white', 'màu trắng', '⚪'], ['rocks', 'đá', '🪨'], ['top', 'phía trên', '⬆️']], ['Do your rocks look round and heavy?']),
    bl('people', '🧍', 'Stick people', [bs('71.0', 'Draw stick people first: a head, a back line, shoulders and hips. Then add clothes.'), bs('72.0', 'Draw a tall tree and tiny people under it. Now we know how big the tree is.')],
      [['head', 'cái đầu', '🙂'], ['shoulders', 'vai', '💪'], ['tree', 'cái cây', '🌳'], ['tiny', 'tí hon', '🐜']], ['Did you start with stick lines?', 'Do the people show how big the tree is?'])] },
  { h: '🧭 Part 4 · Picture design and depth', items: [
    bl('thirds', '#️⃣', 'Nine boxes', [bs('74.0', 'Fold or draw a page into nine boxes with two lines each way.'), bs('75.0', 'Put the most important thing where lines cross. Try it with a vase of flowers.')],
      [['fold', 'gấp lại', '📄'], ['cross', 'giao nhau', '✖️'], ['important', 'quan trọng', '⭐'], ['flowers', 'những bông hoa', '💐']], ['Is the main thing on a crossing?']),
    bl('mood', '🌊', 'Lines have feelings', [bs('76.0', 'Flat lines feel calm. Tall lines feel strong. Broken lines feel busy. Draw all three.'), bs('78.0', 'Draw a bird. Use many lines to show its feathers.')],
      [['calm', 'yên bình', '😌'], ['strong', 'mạnh mẽ', '💪'], ['busy', 'rộn ràng', '🏃'], ['feathers', 'lông vũ', '🪶']], ['Which lines feel calm?']),
    bl('road', '🛤️', 'Far away gets small', [bs('79.0', 'Draw a flat line and a dot on it. Draw rails and poles going to the dot.'), bs('80.1', 'Draw a fence. The posts get closer and shorter far away.'), bs('81.0', 'Draw people. Near people are big. Far people are small.')],
      [['rails', 'đường ray', '🛤️'], ['poles', 'cột', '⚡'], ['fence', 'hàng rào', '🚧'], ['near', 'gần', '👈'], ['far', 'xa', '👉']], ['Do far things look smaller?']),
    bl('depth', '🌲', 'Deep woods', [bs('82.0', 'Draw rows of lines. Make them light at the back and dark at the front.'), bs('82.1', 'Draw a forest. Thick dark trunks are near. Thin light trunks are far.')],
      [['forest', 'khu rừng', '🌲'], ['trunk', 'thân cây', '🪵'], ['thick', 'dày', '🧱'], ['thin', 'mảnh', '🪡']], ['Can you see near and far trees?'])] },
  { h: '🍃 Part 5 · Texture and nature', items: [
    bl('texture', '🧶', 'How things feel', [bs('84.0', 'Draw a checked pattern like on a heater.'), bs('84.1', 'Draw wood grain with wavy lines.'), bs('85.0', 'Draw a feather. Add lines from the middle.'), bs('85.2', 'Draw fur with many quick strokes.')],
      [['pattern', 'hoa văn', '🔳'], ['wood', 'gỗ', '🪵'], ['feather', 'lông vũ', '🪶'], ['fur', 'lông thú', '🧸']], ['Does each texture look different?']),
    bl('nature', '🐚', 'Look closely at nature', [bs('97.0', 'Cut a cabbage in half. Follow the curly lines inside.'), bs('98.0', 'Draw a shell. First the outline, then the ridges and the dark hole.'), bs('96.0', 'Draw long leaves with careful, slow lines.')],
      [['cabbage', 'bắp cải', '🥬'], ['shell', 'vỏ sò', '🐚'], ['ridge', 'gờ nổi', '〰️'], ['careful', 'cẩn thận', '🧐']], ['Did you look many times while drawing?']),
    bl('water', '💧', 'Sky and water', [bs('99.0', 'Shade a dark hill. Leave little white birds in it.'), bs('100.0', 'Draw posts in water. Under them draw short wavy lines for the reflection.'), bs('102.0', 'Draw people in the rain with an umbrella and their reflection.')],
      [['sky', 'bầu trời', '☁️'], ['water', 'nước', '💧'], ['reflection', 'hình phản chiếu', '🪞'], ['umbrella', 'cái ô', '☂️']], ['Is the reflection under the object?'])] },
  { h: '🏆 Part 6 · Big pictures, step by step', items: [
    bl('landscape', '🏞️', 'A simple landscape', [bs('109.0', 'Make three tiny sketches. Try a small, a square and a long one.'), bs('110.0', 'Pick one. Draw a grid and copy it bigger.'), bs('111.0', 'Shade light, middle and dark areas.'), bs('112.0', 'Add trees, people and little details. Your landscape is ready!')],
      [['sketch', 'bản phác', '✏️'], ['grid', 'ô lưới', '#️⃣'], ['bigger', 'to hơn', '🔍'], ['details', 'chi tiết', '🔎']], ['Did you plan with a tiny sketch first?', 'Do you have light, middle and dark?']),
    bl('stilllife', '🍶', 'A still life', [bs('113.0', 'Put some things on a table. Look at them quietly.'), bs('114.0', 'Draw the main things with simple lines.'), bs('115.0', 'Step back and add more things around them.'), bs('116.0', 'Make one big loop to keep the objects together.'), bs('117.0', 'Draw light guide lines to check places.'), bs('118.0', 'Make a small sketch of light and dark.'), bs('119.0', 'Start your big drawing very lightly.'), bs('120.0', 'Add tone and details. Keep some edges soft.'), bs('121.0', 'Make the darkest parts darker. You did it!')],
      [['table', 'cái bàn', '🪑'], ['objects', 'đồ vật', '📦'], ['guide lines', 'đường dẫn', '📏'], ['details', 'chi tiết', '🔎']], ['Did you draw lightly first?', 'Did you add darks at the end?'])] }
];
const bookItems = () => BOOK.flatMap(g => g.items);
function bookList() {
  setTop({ back: true, icon: '⬅', onBack: drawingHome }); const d = dstate(), all = bookItems();
  const have = Store.has('db:25.0');
  const card = it => `<button class="mu ${d.paper[it.id] ? 'done' : ''}" data-id="${it.id}"><span class="mi">${it.icon}</span><b>${it.title}</b><small>${d.paper[it.id] ? '✅ drawn' : it.steps.length + ' steps'}</small></button>`;
  stage.innerHTML = `<div class="home"><div class="hero"><div class="fox">📖</div><div><h1>Art Book</h1><p>Look at the picture, then draw on your paper!</p></div></div>
    ${have ? '' : '<p class="hint">Grown-ups: the pictures are not on this device yet. Open Admin → Sao lưu → “Nhập sách riêng” and choose artbook.json.</p>'}
    <button class="next alt" id="pready">✏️ Get ready to draw</button>
    ${BOOK.map(g => `<h2 class="dlv">${g.h} <small>${g.items.filter(i => d.paper[i.id]).length}/${g.items.length}</small></h2><div class="munits">${g.items.map(card).join('')}</div>`).join('')}</div>`;
  stage.querySelectorAll('.mu').forEach(b => b.onclick = () => paperLesson(all.find(i => i.id === b.dataset.id), all, bookList));
  $('#pready').onclick = paperReady;
}
