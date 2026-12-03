'use strict';
/* Môn TIẾNG VIỆT LỚP 2: đọc hiểu, từ loại, kiểu câu, dấu câu, chính tả, viết đoạn văn.
   Nội dung do app tự soạn. Chữ tiếng Việt là chính, tiếng Anh nhỏ bên dưới giúp bé hiểu yêu cầu.
   Giọng AI: mọi câu có thể đọc đều được liệt kê trong vnVoiceLines(); sửa nội dung xong thì chạy
   .venv/bin/python tools/tts-exam.py  để tạo giọng mới. Tiến độ lưu ở S.vietnamese. */

/* ---------- đọc hiểu ---------- */
// s = [câu, hình, tiếng Anh]; q = [câu hỏi, đúng, sai, sai]; o = các sự việc theo đúng thứ tự
const VN_STORIES = [
  { id: 'cayco', lv: 1, title: 'Chậu đậu của Na', icon: '🌱', s: [
    ['Chủ nhật, bố cho Na ba hạt đậu nhỏ.', '👨🫘👧', 'On Sunday, Dad gave Na three little beans.'],
    ['Na bỏ hạt vào chậu đất và tưới một ít nước.', '🪴💧', 'Na put the beans in a pot of soil and added some water.'],
    ['Ngày nào em cũng ra ban công để ngắm chậu cây.', '👧👀🪴', 'Every day she went to the balcony to look at the pot.'],
    ['Đợi mãi mà chẳng thấy gì, Na hơi buồn.', '⏳😟', 'She waited and waited, saw nothing, and felt a little sad.'],
    ['Bố bảo hạt đang lớn dần ở dưới đất, con hãy kiên nhẫn.', '👨💬', 'Dad said the seeds were growing under the soil, so be patient.'],
    ['Đến sáng thứ năm, ba mầm xanh bé xíu đã nhô lên.', '🌱🌱🌱', 'On Thursday morning, three tiny green shoots came up.'],
    ['Na reo lên vui sướng và chạy đi gọi bố.', '🎉👧', 'Na shouted with joy and ran to call Dad.']],
    q: [['Bố cho Na cái gì?', 'ba hạt đậu', 'một bông hoa', 'ba quả cam'], ['Vì sao lúc đầu Na buồn?', 'vì chờ mãi chưa thấy cây mọc', 'vì chậu cây bị vỡ', 'vì bố đi làm xa'], ['Mầm cây mọc lên vào hôm nào?', 'sáng thứ năm', 'tối chủ nhật', 'trưa thứ hai'], ['Câu chuyện khuyên em điều gì?', 'cần kiên nhẫn chờ đợi', 'nên ngủ dậy muộn', 'không nên trồng cây']],
    o: ['Bố cho Na hạt đậu.', 'Na gieo hạt và tưới nước.', 'Na chờ mãi nên hơi buồn.', 'Ba mầm xanh nhô lên.'] },
  { id: 'cap', lv: 1, title: 'Chiếc cặp mới', icon: '🎒', s: [
    ['Đầu năm học, mẹ mua cho Minh một chiếc cặp mới.', '👩🎒', 'At the start of the school year, Mom bought Minh a new bag.'],
    ['Chiếc cặp màu xanh, có in hình một chú cá heo.', '🟦🐬', 'The bag is blue with a picture of a dolphin.'],
    ['Cặp có ba ngăn rất rộng và hai quai đeo êm ái.', '🎒✨', 'It has three big compartments and two soft straps.'],
    ['Minh xếp sách vào ngăn lớn, bút thước vào ngăn nhỏ.', '📚✏️', 'Minh put books in the big part and pens and ruler in the small part.'],
    ['Tối nào bạn ấy cũng tự soạn cặp cho ngày hôm sau.', '🌙🎒', 'Every evening he packs his bag for the next day.'],
    ['Nhờ vậy, Minh không bao giờ quên đồ dùng học tập.', '👦👍', 'So Minh never forgets his school things.']],
    q: [['Chiếc cặp của Minh màu gì?', 'màu xanh', 'màu đỏ', 'màu vàng'], ['Cặp có mấy ngăn?', 'ba ngăn', 'hai ngăn', 'bốn ngăn'], ['Vì sao Minh không quên đồ dùng?', 'vì tối nào cũng tự soạn cặp', 'vì mẹ mang đến lớp', 'vì cặp rất nhẹ'], ['Minh là cậu bé thế nào?', 'ngăn nắp', 'cẩu thả', 'nhút nhát']],
    o: ['Mẹ mua cặp mới cho Minh.', 'Minh xếp sách và bút vào cặp.', 'Tối nào Minh cũng soạn cặp.', 'Minh không quên đồ dùng.'] },
  { id: 'ong', lv: 1, title: 'Ông và vườn rau', icon: '🥬', s: [
    ['Ông của Bi có một vườn rau nhỏ sau nhà.', '👴🥬', 'Bi’s grandpa has a small vegetable garden behind the house.'],
    ['Trong vườn có rau cải, cà chua và những luống hành xanh mướt.', '🥬🍅🧅', 'There are greens, tomatoes and rows of green onions.'],
    ['Chiều chiều, Bi xách chiếc bình nhỏ theo ông ra tưới rau.', '👦🚿', 'In the afternoons, Bi carries a little can and waters with Grandpa.'],
    ['Ông dạy Bi tưới nhẹ tay để lá non không bị dập.', '👴☝️🌱', 'Grandpa teaches Bi to water gently so young leaves are not hurt.'],
    ['Một hôm, Bi hái được quả cà chua chín đỏ đầu tiên.', '🍅🎉', 'One day, Bi picked the first ripe red tomato.'],
    ['Cậu bé nâng niu quả cà chua và đem tặng bà.', '👦🍅👵', 'He held it carefully and gave it to Grandma.']],
    q: [['Vườn rau ở đâu?', 'sau nhà', 'trước cổng trường', 'trên đồi'], ['Ông dạy Bi tưới rau thế nào?', 'tưới nhẹ tay', 'tưới thật mạnh', 'tưới vào buổi trưa'], ['Bi tặng quả cà chua cho ai?', 'tặng bà', 'tặng mẹ', 'tặng bạn'], ['Việc làm của Bi cho thấy điều gì?', 'Bi yêu quý bà', 'Bi không thích rau', 'Bi sợ làm vườn']],
    o: ['Bi theo ông ra vườn.', 'Ông dạy Bi tưới nhẹ tay.', 'Bi hái quả cà chua chín.', 'Bi đem tặng bà.'] },
  { id: 'kien', lv: 2, title: 'Đàn kiến tha mồi', icon: '🐜', s: [
    ['Một buổi trưa, bạn Kiến Nhỏ tìm thấy một mẩu bánh rất to bên gốc cây.', '🐜🍪🌳', 'One noon, Little Ant found a very big crumb of cake by a tree.'],
    ['Kiến Nhỏ cố hết sức đẩy nhưng mẩu bánh vẫn không nhúc nhích.', '🐜💦', 'Little Ant pushed hard, but the crumb did not move.'],
    ['Bạn ấy định bỏ đi thì nhớ đến các bạn trong tổ.', '🤔🐜🐜', 'It was about to leave when it remembered its friends in the nest.'],
    ['Kiến Nhỏ vội chạy về báo tin cho cả đàn.', '🏃📣', 'Little Ant hurried home to tell the whole colony.'],
    ['Chẳng mấy chốc, hàng chục chú kiến đã nối đuôi nhau kéo đến.', '🐜🐜🐜🐜', 'Soon, dozens of ants came marching in a line.'],
    ['Người kéo phía trước, người đẩy phía sau, ai cũng chăm chỉ.', '💪🐜🍪🐜', 'Some pulled in front, some pushed behind, all working hard.'],
    ['Đến chiều, mẩu bánh đã được đưa về tổ an toàn.', '🌇🏠', 'By evening, the crumb was safely home.'],
    ['Kiến Nhỏ hiểu rằng nhiều bạn cùng góp sức thì việc khó cũng thành dễ.', '🤝✨', 'Little Ant learned that together, hard jobs become easy.']],
    q: [['Kiến Nhỏ tìm thấy gì?', 'một mẩu bánh to', 'một hạt gạo', 'một giọt mật'], ['Vì sao Kiến Nhỏ chạy về tổ?', 'để gọi các bạn đến giúp', 'để đi ngủ', 'vì sợ trời mưa'], ['Đàn kiến đã làm thế nào?', 'cùng nhau kéo và đẩy', 'ngồi nhìn mẩu bánh', 'ăn hết tại chỗ'], ['Ý chính của câu chuyện là gì?', 'đoàn kết thì làm được việc khó', 'bánh ngọt rất ngon', 'buổi trưa trời nóng']],
    o: ['Kiến Nhỏ tìm thấy mẩu bánh.', 'Kiến Nhỏ chạy về gọi bạn.', 'Cả đàn cùng kéo và đẩy.', 'Mẩu bánh được đưa về tổ.'] },
  { id: 'mua', lv: 2, title: 'Cơn mưa đầu hè', icon: '🌦️', s: [
    ['Mấy hôm nay trời nóng quá, cây cối trong sân đều rũ lá.', '☀️🥵🍂', 'It has been so hot that the plants in the yard are drooping.'],
    ['Chiều nay, mây đen từ đâu kéo đến, che kín cả bầu trời.', '☁️☁️', 'This afternoon, dark clouds came and covered the sky.'],
    ['Gió thổi mạnh làm những chiếc lá bay xào xạc.', '💨🍃', 'The strong wind made the leaves rustle and fly.'],
    ['Rồi những hạt mưa to rơi lộp độp trên mái hiên.', '🌧️🏠', 'Then big raindrops pattered on the porch roof.'],
    ['Bé Hà đứng trong cửa, thích thú đưa tay hứng nước mưa.', '👧🖐️💧', 'Ha stood in the doorway and happily caught rain in her hand.'],
    ['Mưa tạnh, không khí trở nên mát mẻ và dễ chịu.', '🌤️😌', 'When the rain stopped, the air was cool and pleasant.'],
    ['Cây cối được tắm mát, lá nào cũng xanh và sạch bóng.', '🌳✨', 'The plants had a cool bath, and every leaf was green and shiny.'],
    ['Trên trời hiện ra chiếc cầu vồng bảy màu rực rỡ.', '🌈', 'A bright rainbow with seven colors appeared in the sky.']],
    q: [['Trước cơn mưa, thời tiết thế nào?', 'rất nóng', 'rất lạnh', 'mát mẻ'], ['Bé Hà đã làm gì khi trời mưa?', 'đưa tay hứng nước mưa', 'chạy ra sân đá bóng', 'đi ngủ'], ['Vì sao lá cây xanh và sạch?', 'vì được nước mưa tắm mát', 'vì được sơn màu', 'vì gió thổi khô'], ['Bài đọc chủ yếu tả gì?', 'cơn mưa đầu hè', 'ngày Tết', 'buổi học vẽ']],
    o: ['Trời nóng, cây rũ lá.', 'Mây đen kéo đến.', 'Mưa rơi trên mái hiên.', 'Cầu vồng hiện ra.'] },
  { id: 'sach', lv: 2, title: 'Quyển truyện chung', icon: '📚', s: [
    ['Giờ ra chơi, Tú mang đến lớp một quyển truyện tranh mới.', '👦📚', 'At break, Tu brought a new comic book to class.'],
    ['Cả Vy và Khoa đều muốn được đọc trước.', '👧👦❗', 'Both Vy and Khoa wanted to read it first.'],
    ['Hai bạn mỗi người giữ một bên, không ai chịu buông tay.', '😠📖😠', 'Each held one side and would not let go.'],
    ['Bỗng soạt một tiếng, một trang sách bị rách làm đôi.', '📄💥', 'Suddenly, rip, a page tore in two.'],
    ['Tú buồn lắm, mắt đỏ hoe mà không nói gì.', '😢', 'Tu was very sad, with red eyes, and said nothing.'],
    ['Vy và Khoa cùng xin lỗi Tú rồi lấy băng dính dán lại trang sách.', '🙏🩹📄', 'Vy and Khoa apologized and taped the page back.'],
    ['Từ hôm đó, ba bạn ngồi cạnh nhau và đọc chung từng trang.', '🧒🧒🧒📖', 'From that day, the three sat together and shared every page.']],
    q: [['Ai mang truyện đến lớp?', 'bạn Tú', 'bạn Vy', 'bạn Khoa'], ['Vì sao trang sách bị rách?', 'vì hai bạn giành nhau', 'vì trời mưa', 'vì con mèo cào'], ['Sau đó Vy và Khoa làm gì?', 'xin lỗi và dán lại sách', 'bỏ ra sân chơi', 'cãi nhau tiếp'], ['Em học được điều gì?', 'nên chia sẻ, không tranh giành', 'không nên đọc truyện', 'nên giấu sách đi']],
    o: ['Tú mang truyện đến lớp.', 'Hai bạn giành nhau, sách bị rách.', 'Vy và Khoa xin lỗi, dán sách.', 'Ba bạn cùng đọc chung.'] },
  { id: 'chim', lv: 3, title: 'Chú chim non tập bay', icon: '🐦', s: [
    ['Trên cành bàng trước cửa lớp có một tổ chim nhỏ xinh.', '🌳🪺', 'On the tree branch outside the classroom is a pretty little nest.'],
    ['Trong tổ, chú chim sâu bé nhất vẫn chưa dám tập bay.', '🐤😟', 'In the nest, the smallest bird still dared not try flying.'],
    ['Nhìn anh chị chao liệng giữa trời, chú vừa thích vừa sợ.', '🐦🐦☁️', 'Watching its brothers and sisters soar, it felt both keen and afraid.'],
    ['Chim mẹ dịu dàng bảo rằng ai mới tập cũng có lúc loạng choạng.', '🐦💬', 'Mother Bird gently said everyone wobbles when first learning.'],
    ['Chú hít một hơi thật sâu, dang đôi cánh mỏng và nhảy khỏi tổ.', '🐤🪽', 'It took a deep breath, spread its thin wings and jumped.'],
    ['Lần đầu, chú rơi xuống đám cỏ mềm dưới gốc cây.', '🌿💫', 'The first time, it fell onto the soft grass below.'],
    ['Không nản lòng, chú đứng dậy, vỗ cánh và thử thêm lần nữa.', '🐤💪', 'It did not give up; it stood up, flapped and tried again.'],
    ['Đến lần thứ tư, đôi cánh nhỏ đã nâng chú lên cao.', '🐦⬆️', 'On the fourth try, its little wings lifted it high.'],
    ['Chú sung sướng hót vang khắp cả sân trường.', '🎶🏫', 'Full of joy, it sang across the whole schoolyard.']],
    q: [['Tổ chim ở đâu?', 'trên cành bàng trước cửa lớp', 'trong bụi tre', 'dưới mái nhà'], ['Lúc đầu chú chim cảm thấy thế nào?', 'vừa thích vừa sợ', 'rất tức giận', 'buồn ngủ'], ['Đến lần thứ mấy thì chú bay được?', 'lần thứ tư', 'lần đầu tiên', 'lần thứ hai'], ['Vì sao chú chim bay được?', 'vì chú không nản lòng, thử nhiều lần', 'vì gió bế chú đi', 'vì chim mẹ cõng chú']],
    o: ['Chim non còn sợ tập bay.', 'Chim mẹ động viên chú.', 'Chú rơi xuống đám cỏ.', 'Chú bay lên và hót vang.'] },
  { id: 'thu', lv: 3, title: 'Tấm thiệp tặng cô', icon: '💌', s: [
    ['Sắp đến ngày Nhà giáo Việt Nam, Linh muốn làm một món quà tặng cô.', '📅💝', 'Teachers’ Day was coming, and Linh wanted to make a gift for her teacher.'],
    ['Em không mua quà ở cửa hàng mà quyết định tự làm một tấm thiệp.', '✂️💌', 'Instead of buying one, she decided to make a card herself.'],
    ['Linh gấp tờ bìa màu hồng làm đôi, rồi vẽ lên đó một lẵng hoa.', '🩷🎨💐', 'She folded pink card paper and drew a basket of flowers.'],
    ['Vì tô vội, màu đỏ bị lem sang cả chiếc lá xanh.', '🖍️😯', 'Because she colored too fast, red smudged onto a green leaf.'],
    ['Linh tiếc lắm, nhưng em bình tĩnh biến vết lem thành một bông hoa nhỏ.', '🌺💡', 'She felt sorry, but calmly turned the smudge into a little flower.'],
    ['Bên trong thiệp, em nắn nót viết lời chúc cô luôn mạnh khỏe và vui vẻ.', '✍️💬', 'Inside, she carefully wrote wishes for health and happiness.'],
    ['Nhận tấm thiệp, cô giáo ôm Linh vào lòng và khen em thật khéo tay.', '👩‍🏫🤗', 'The teacher hugged Linh and praised her skillful hands.'],
    ['Linh thấy lòng mình ấm áp như có nắng.', '☀️😊', 'Linh felt warm inside, like sunshine.']],
    q: [['Linh làm quà gì tặng cô?', 'một tấm thiệp', 'một chiếc khăn', 'một quyển sách'], ['Chuyện gì xảy ra khi Linh tô màu?', 'màu bị lem sang chiếc lá', 'tờ bìa bị rách', 'hộp màu bị mất'], ['Linh đã xử lí vết lem thế nào?', 'biến nó thành bông hoa nhỏ', 'vứt tấm thiệp đi', 'nhờ mẹ vẽ lại'], ['Linh là bạn nhỏ thế nào?', 'khéo léo và biết yêu quý cô', 'lười biếng', 'hay giận dỗi']],
    o: ['Linh quyết định tự làm thiệp.', 'Màu đỏ bị lem ra lá.', 'Linh vẽ thêm một bông hoa.', 'Cô giáo khen Linh khéo tay.'] },
  { id: 'bien', lv: 3, title: 'Buổi sáng ở biển', icon: '🏖️', s: [
    ['Mùa hè, cả nhà An được đi nghỉ ở một làng chài ven biển.', '👨‍👩‍👦🏖️', 'In summer, An’s family went to a fishing village by the sea.'],
    ['Sáng sớm, An theo bố ra bãi cát để đón mặt trời mọc.', '👦👨🌅', 'Early in the morning, An went with Dad to watch the sunrise.'],
    ['Phía chân trời, mặt trời đỏ hồng từ từ nhô lên khỏi mặt nước.', '🌅🌊', 'On the horizon, the rosy sun slowly rose from the water.'],
    ['Những con thuyền đầy cá đang nối nhau cập bến.', '⛵🐟', 'Boats full of fish were coming in one after another.'],
    ['Các cô bác trong làng vừa gỡ lưới vừa cười nói rộn ràng.', '🕸️😄', 'The villagers chatted and laughed as they cleared the nets.'],
    ['An nhìn thấy một chú sao biển nhỏ mắc cạn trên cát.', '⭐🏜️', 'An saw a little starfish stranded on the sand.'],
    ['Cậu nhẹ nhàng nhặt nó lên và thả về với biển.', '🤲⭐🌊', 'He gently picked it up and returned it to the sea.'],
    ['Bố xoa đầu An và nói rằng con vừa làm một việc rất tốt.', '👨👍', 'Dad patted his head and said he had done a very good thing.']],
    q: [['Gia đình An đi nghỉ ở đâu?', 'một làng chài ven biển', 'một khu rừng', 'trên núi cao'], ['An ra bãi cát để làm gì?', 'đón mặt trời mọc', 'thả diều', 'đá bóng'], ['Vì sao bố khen An?', 'vì An thả sao biển về biển', 'vì An bắt được nhiều cá', 'vì An ngủ dậy muộn'], ['Câu nào cho thấy làng chài rất vui?', 'Các cô bác vừa gỡ lưới vừa cười nói.', 'An theo bố ra bãi cát.', 'Mặt trời nhô lên khỏi mặt nước.']],
    o: ['An ra biển cùng bố.', 'Mặt trời mọc lên.', 'An thấy chú sao biển.', 'An thả sao biển về biển.'] }
];

/* ---------- từ loại ---------- */
const VN_KINDS = [
  { id: 'sv', name: 'Sự vật', icon: '🧸', en: 'things, people, animals', ask: 'Từ chỉ sự vật gọi tên người, đồ vật, con vật, cây cối.',
    words: [['bác sĩ', '👩‍⚕️'], ['cái bàn', '🪵'], ['con trâu', '🐃'], ['hoa sen', '🪷'], ['quyển vở', '📓'], ['dòng sông', '🏞️'], ['bạn bè', '🧒'], ['xe đạp', '🚲'], ['cây tre', '🎋'], ['ông bà', '👴👵'], ['ngôi nhà', '🏠'], ['con ong', '🐝']] },
  { id: 'hd', name: 'Hoạt động', icon: '🏃', en: 'actions', ask: 'Từ chỉ hoạt động nói về việc làm, cử động.',
    words: [['chạy', '🏃'], ['đọc', '📖'], ['viết', '✍️'], ['hát', '🎤'], ['quét', '🧹'], ['tưới', '🚿'], ['bơi', '🏊'], ['vẽ', '🎨'], ['nấu', '🍳'], ['ngủ', '😴'], ['nhảy', '🤸'], ['giúp đỡ', '🤝']] },
  { id: 'dd', name: 'Đặc điểm', icon: '🌈', en: 'describing words', ask: 'Từ chỉ đặc điểm tả màu sắc, hình dáng, kích thước, tính nết.',
    words: [['xanh biếc', '🟦'], ['đỏ tươi', '🟥'], ['cao lớn', '🦒'], ['nhỏ xíu', '🐜'], ['tròn xoe', '⚪'], ['chăm chỉ', '🐝'], ['hiền lành', '😇'], ['ngọt lịm', '🍯'], ['mềm mại', '🪶'], ['nhanh nhẹn', '⚡'], ['sạch sẽ', '✨'], ['vui vẻ', '😄']] }
];

/* ---------- câu ---------- */
// p = ba phần để minh hoạ; s = câu mẫu [câu, hình]
const VN_TYPES = [
  { id: 'gt', name: 'Câu giới thiệu', short: 'giới thiệu', icon: '🙋', en: 'tells who or what it is', rule: 'Câu giới thiệu thường có từ là.', p: ['Mẹ em', 'là', 'y tá.'],
    s: [['Bố em là bộ đội.', '👨'], ['Đây là trường của em.', '🏫'], ['Lan là bạn thân của em.', '👧'], ['Hà Nội là thủ đô nước ta.', '🏙️'], ['Con mèo là bạn của bé.', '🐱'], ['Em là học sinh lớp hai.', '🧒']] },
  { id: 'hd', name: 'Câu nêu hoạt động', short: 'hoạt động', icon: '🏃', en: 'tells what someone does', rule: 'Câu nêu hoạt động cho biết ai đang làm gì.', p: ['Bé', 'đang tưới', 'cây.'],
    s: [['Mẹ nấu cơm trong bếp.', '🍳'], ['Các bạn đá bóng ngoài sân.', '⚽'], ['Chim hót trên cành cây.', '🐦'], ['Bà kể chuyện cho em nghe.', '👵'], ['Em quét nhà giúp mẹ.', '🧹'], ['Đàn cá bơi dưới ao.', '🐟']] },
  { id: 'dd', name: 'Câu nêu đặc điểm', short: 'đặc điểm', icon: '🌈', en: 'tells what something is like', rule: 'Câu nêu đặc điểm cho biết ai hoặc cái gì thế nào.', p: ['Bầu trời', 'rất', 'trong xanh.'],
    s: [['Mái tóc của bà bạc trắng.', '👵'], ['Quả xoài này ngọt lịm.', '🥭'], ['Chú thỏ rất nhanh nhẹn.', '🐰'], ['Dòng sông uốn lượn mềm mại.', '🏞️'], ['Căn phòng thật gọn gàng.', '🛏️'], ['Bạn Nam rất tốt bụng.', '👦']] }
];
// xếp câu: các cụm từ theo đúng thứ tự
const VN_ORDER = [
  ['Em|giúp mẹ|nhặt rau.', '🥬'], ['Đàn bướm|bay lượn|trong vườn hoa.', '🦋'], ['Cô giáo|đang giảng bài|cho cả lớp.', '👩‍🏫'], ['Buổi sáng,|ông em|tập thể dục.', '🤸'], ['Chú gà trống|có bộ lông|sặc sỡ.', '🐓'], ['Bạn Mai|là|lớp trưởng lớp em.', '👧'], ['Sau cơn mưa,|bầu trời|trong xanh.', '🌤️'], ['Chị em|đọc truyện|cho em nghe.', '📚'], ['Mặt trăng|tròn xoe|như quả bóng.', '🌕'], ['Chúng em|trồng cây|ở sân trường.', '🌳']
];

/* ---------- dấu câu ---------- */
// [câu chưa có dấu, dấu đúng]
const VN_ENDS = [
  ['Hôm nay em đi học', '.'], ['Bạn tên là gì', '?'], ['Ôi, bông hoa đẹp quá', '!'], ['Mẹ em đang nấu cơm', '.'], ['Bao giờ bố về nhà', '?'], ['Chao ôi, trời nóng quá', '!'], ['Con mèo nằm ngủ trên ghế', '.'], ['Quyển sách này của ai', '?'], ['A, mẹ đã về rồi', '!'], ['Bạn có thích vẽ không', '?'], ['Bà trồng rau trong vườn', '.'], ['Chiếc bánh này ngon tuyệt', '!'], ['Vì sao lá cây màu xanh', '?'], ['Em học lớp hai', '.']
];
const VN_END_NAMES = { '.': ['dấu chấm', 'dùng khi kể, khi nói xong một ý', 'telling'], '?': ['dấu chấm hỏi', 'dùng ở cuối câu hỏi', 'asking'], '!': ['dấu chấm than', 'dùng khi vui, ngạc nhiên, cảm xúc mạnh', 'strong feeling'] };
const VN_COMMAS = [
  ['Mẹ mua cá, rau và trứng.', '🧺'], ['Vườn nhà em có cam, ổi và xoài.', '🌳'], ['Bạn Hoa chăm chỉ, hiền lành.', '👧'], ['Em rửa mặt, đánh răng rồi ăn sáng.', '🪥'], ['Trong cặp có sách, vở, bút và thước.', '🎒'], ['Buổi tối, cả nhà quây quần bên nhau.', '🌙'], ['Ngoài sân, các bạn đang nhảy dây.', '🤾'], ['Con thỏ có đôi tai dài, bộ lông trắng và cái đuôi ngắn.', '🐰']
];

/* ---------- chính tả ---------- */
// chính tả: items = [từ, âm đúng, hình]
const VN_RULES = [
  { id: 'ck', name: 'c hay k?', pair: ['c', 'k'], rule: 'Đứng trước e, ê, i thì viết k. Trước các chữ khác viết c.', en: 'Use k before e, ê, i. Use c before other letters.', front: ['k', 'e ê i'], items: [['cá', 'c', '🐟'], ['kem', 'k', '🍦'], ['kéo', 'k', '✂️'], ['cò', 'c', '🦩'], ['kiến', 'k', '🐜'], ['cua', 'c', '🦀'], ['kính', 'k', '👓'], ['cốc', 'c', '🥤']] },
  { id: 'ggh', name: 'g hay gh?', pair: ['g', 'gh'], rule: 'Đứng trước e, ê, i thì viết gh. Trước các chữ khác viết g.', en: 'Use gh before e, ê, i. Use g before other letters.', front: ['gh', 'e ê i'], items: [['gà', 'g', '🐔'], ['ghế', 'gh', '🪑'], ['ghi', 'gh', '📝'], ['gỗ', 'g', '🪵'], ['ghe', 'gh', '🛶'], ['gấu', 'g', '🐻'], ['gương', 'g', '🪞']] },
  { id: 'ngngh', name: 'ng hay ngh?', pair: ['ng', 'ngh'], rule: 'Đứng trước e, ê, i thì viết ngh. Trước các chữ khác viết ng.', en: 'Use ngh before e, ê, i. Use ng before other letters.', front: ['ngh', 'e ê i'], items: [['ngô', 'ng', '🌽'], ['nghe', 'ngh', '👂'], ['nghỉ', 'ngh', '🛌'], ['ngà', 'ng', '🐘'], ['nghệ', 'ngh', '🫚'], ['ngựa', 'ng', '🐴'], ['ngủ', 'ng', '😴']] },
  { id: 'chtr', name: 'ch hay tr?', pair: ['ch', 'tr'], rule: 'Hai âm này đọc gần giống nhau. Con hãy nhớ mặt chữ của từng từ.', en: 'These sound alike. Remember how each word looks.', items: [['chó', 'ch', '🐶'], ['tre', 'tr', '🎋'], ['chuối', 'ch', '🍌'], ['trăng', 'tr', '🌙'], ['chim', 'ch', '🐦'], ['trâu', 'tr', '🐃'], ['trứng', 'tr', '🥚'], ['chanh', 'ch', '🍋']] },
  { id: 'sx', name: 's hay x?', pair: ['s', 'x'], rule: 'Hai âm này đọc gần giống nhau. Con hãy nhớ mặt chữ của từng từ.', en: 'These sound alike. Remember how each word looks.', items: [['sao', 's', '⭐'], ['xe', 'x', '🚗'], ['sách', 's', '📚'], ['xoài', 'x', '🥭'], ['sen', 's', '🪷'], ['xương', 'x', '🦴'], ['sóc', 's', '🐿️'], ['xanh', 'x', '🟩']] },
  { id: 'dgir', name: 'd, gi hay r?', pair: ['d', 'gi', 'r'], rule: 'Ba âm này có thể đọc gần giống nhau. Con hãy nhớ mặt chữ của từng từ.', en: 'These can sound alike. Remember how each word looks.', items: [['dê', 'd', '🐐'], ['giày', 'gi', '👟'], ['rùa', 'r', '🐢'], ['dưa', 'd', '🍉'], ['giường', 'gi', '🛏️'], ['rổ', 'r', '🧺'], ['dù', 'd', '☂️'], ['rắn', 'r', '🐍']] }
];
// vần dễ lẫn: [phần trước, vần đúng, phần sau, vần kia, hình]
const VN_RHYMES = [
  { id: 'aiay', name: 'ai hay ay?', icon: '✋', items: [['bàn t', 'ay', '', 'ai', '✋'], ['cái t', 'ai', '', 'ay', '👂'], ['máy b', 'ay', '', 'ai', '✈️'], ['hoa m', 'ai', '', 'ay', '🌼'], ['con n', 'ai', '', 'ay', '🦌'], ['cối x', 'ay', '', 'ai', '⚙️']] },
  { id: 'aoau', name: 'ao hay au?', icon: '⭐', items: [['ngôi s', 'ao', '', 'au', '⭐'], ['quả c', 'au', '', 'ao', '🌴'], ['con d', 'ao', '', 'au', '🔪'], ['quả t', 'áo', '', 'áu', '🍎'], ['con s', 'áo', '', 'áu', '🐦'], ['lá r', 'au', '', 'ao', '🥬']] },
  { id: 'anang', name: 'ăn hay ăng?', icon: '🌙', items: [['cái kh', 'ăn', '', 'ăng', '🧣'], ['vầng tr', 'ăng', '', 'ăn', '🌙'], ['m', 'ăng', ' tre', 'ăn', '🎍'], ['con tr', 'ăn', '', 'ăng', '🐍'], ['hàm r', 'ăng', '', 'ăn', '🦷'], ['ch', 'ăn', ' bông', 'ăng', '🛌']] },
  { id: 'uonuong', name: 'uôn hay uông?', icon: '🔔', items: [['quả ch', 'uông', '', 'uôn', '🔔'], ['b', 'uồn', ' ngủ', 'uồng', '🥱'], ['b', 'uồng', ' chuối', 'uồn', '🍌'], ['c', 'uộn', ' len', 'uộng', '🧶'], ['r', 'uộng', ' lúa', 'uộn', '🌾'], ['m', 'uỗng', ' cơm', 'uỗn', '🥄']] },
  { id: 'uonuong2', name: 'ươn hay ương?', icon: '🌷', items: [['v', 'ườn', ' hoa', 'ường', '🌷'], ['con đ', 'ường', '', 'ườn', '🛣️'], ['con l', 'ươn', '', 'ương', '🪱'], ['giọt s', 'ương', '', 'ươn', '💧'], ['bay l', 'ượn', '', 'ượng', '🦅'], ['cái g', 'ương', '', 'ươn', '🪞']] },
  { id: 'atac', name: 'at hay ac?', icon: '🥣', items: [['bãi c', 'át', '', 'ác', '🏖️'], ['b', 'ác', ' sĩ', 'át', '👩‍⚕️'], ['cái b', 'át', '', 'ác', '🥣'], ['h', 'ạt', ' thóc', 'ạc', '🌾'], ['con h', 'ạc', '', 'ạt', '🦩'], ['ca h', 'át', '', 'ác', '🎤']] }
];
// viết hoa: [hình, câu đúng, sai, sai]
const VN_CAPS = [
  ['👧', 'Bạn Mai ở Hà Nội.', 'Bạn mai ở Hà Nội.', 'Bạn Mai ở hà nội.'],
  ['🏖️', 'Hè này, em đi Nha Trang.', 'hè này, em đi Nha Trang.', 'Hè này, em đi nha trang.'],
  ['🐶', 'Con chó của Nam tên là Mực.', 'Con chó của nam tên là Mực.', 'Con Chó của Nam tên là mực.'],
  ['🏫', 'Cô Lan dạy em hát.', 'cô lan dạy em hát.', 'Cô lan Dạy em hát.'],
  ['🏞️', 'Sông Hồng chảy qua Hà Nội.', 'Sông hồng chảy qua Hà Nội.', 'sông Hồng chảy qua hà Nội.'],
  ['👦', 'Em trai của Hoa tên là Minh Khôi.', 'Em trai của Hoa tên là Minh khôi.', 'Em Trai của hoa tên là Minh Khôi.'],
  ['🌸', 'Mùa xuân, cả nhà về quê ở Huế.', 'Mùa xuân, cả nhà về quê ở huế.', 'mùa Xuân, cả nhà về quê ở Huế.']
];
const VN_CAP_RULE = 'Viết hoa chữ đầu câu và tên riêng của người, vật nuôi, địa danh.';
// nghe viết vào vở
const VN_DICT = [
  ['🌅', 'Buổi sáng, em dậy sớm. Em giúp mẹ tưới cây.'],
  ['🐱', 'Nhà em có một chú mèo. Chú thích nằm sưởi nắng.'],
  ['🏫', 'Sân trường em rộng rãi. Hàng cây tỏa bóng mát.'],
  ['👵', 'Bà em đã già. Tóc bà bạc trắng như cước.'],
  ['🌧️', 'Trời đổ mưa rào. Cây lá được tắm mát.'],
  ['📚', 'Em rất thích đọc truyện. Mỗi tối em đọc một bài.'],
  ['🌾', 'Cánh đồng quê em xanh mướt. Đàn cò trắng bay lượn.'],
  ['🚲', 'Chủ nhật, bố dạy em đi xe đạp. Em vui lắm.']
];

/* ---------- viết đoạn văn ---------- */
// mỗi bước: [câu hỏi gợi ý, tiếng Anh, [các câu mẫu]]
const VN_WRITE = [
  { id: 'me', name: 'Mẹ của em', icon: '👩', en: 'My mother', steps: [
    ['Em muốn kể về ai?', 'Who is it?', ['Trong nhà, em rất yêu mẹ.', 'Mẹ là người gần gũi với em nhất.']],
    ['Mẹ trông thế nào?', 'What does she look like?', ['Mẹ có mái tóc dài và đen.', 'Mẹ có nụ cười rất hiền.']],
    ['Mẹ thường làm gì?', 'What does she do?', ['Hằng ngày, mẹ nấu những món ăn ngon.', 'Buổi tối, mẹ thường dạy em học bài.']],
    ['Tình cảm của em thế nào?', 'How do you feel?', ['Em yêu mẹ rất nhiều.', 'Em biết ơn mẹ vì mẹ luôn chăm sóc em.']],
    ['Em muốn làm gì cho mẹ?', 'What will you do?', ['Em sẽ chăm ngoan để mẹ vui.', 'Em sẽ giúp mẹ làm việc nhà.']]] },
  { id: 'gau', name: 'Con gấu bông', icon: '🧸', en: 'My teddy bear', steps: [
    ['Em có đồ chơi gì? Ai tặng?', 'Who gave it?', ['Sinh nhật vừa rồi, bố tặng em một con gấu bông.', 'Bà mua cho em một con gấu bông rất xinh.']],
    ['Gấu bông trông thế nào?', 'What does it look like?', ['Gấu có bộ lông màu nâu mềm mại.', 'Gấu có đôi mắt đen tròn xoe.']],
    ['Gấu còn gì đáng yêu?', 'What else?', ['Trên cổ gấu có một chiếc nơ đỏ.', 'Hai cái tai nhỏ của gấu trông thật ngộ nghĩnh.']],
    ['Em chơi với gấu thế nào?', 'How do you play?', ['Tối nào em cũng ôm gấu đi ngủ.', 'Em thường kể chuyện cho gấu nghe.']],
    ['Em giữ gìn gấu ra sao?', 'How do you care for it?', ['Em luôn giữ gấu sạch sẽ.', 'Em coi gấu như một người bạn thân.']]] },
  { id: 'viec', name: 'Em làm việc nhà', icon: '🧹', en: 'Helping at home', steps: [
    ['Em làm việc đó khi nào?', 'When?', ['Chủ nhật tuần trước, em ở nhà giúp bố mẹ.', 'Chiều hôm qua, đi học về, em làm việc nhà.']],
    ['Em đã làm việc gì?', 'What did you do?', ['Em quét nhà và lau bàn ghế.', 'Em nhặt rau và dọn bát đũa.']],
    ['Em làm như thế nào?', 'How did you do it?', ['Em làm cẩn thận từng chút một.', 'Em vừa làm vừa khe khẽ hát.']],
    ['Bố mẹ nói gì?', 'What did your parents say?', ['Mẹ khen em đã biết giúp đỡ gia đình.', 'Bố xoa đầu và bảo em thật chăm chỉ.']],
    ['Em cảm thấy thế nào?', 'How did you feel?', ['Em cảm thấy rất vui.', 'Em muốn ngày nào cũng được giúp bố mẹ.']]] },
  { id: 'meo', name: 'Chú mèo nhà em', icon: '🐱', en: 'My cat', steps: [
    ['Nhà em nuôi con gì?', 'What pet?', ['Nhà em nuôi một chú mèo tên là Mướp.', 'Em có một người bạn nhỏ là chú mèo Mướp.']],
    ['Chú mèo trông thế nào?', 'What does it look like?', ['Chú có bộ lông vằn mượt mà.', 'Đôi mắt chú tròn và sáng.']],
    ['Chú thích làm gì?', 'What does it like?', ['Chú thích nằm sưởi nắng ngoài hiên.', 'Chú rất thích đùa với cuộn len.']],
    ['Chú có ích gì?', 'How is it helpful?', ['Chú bắt chuột rất giỏi.', 'Chú làm cho cả nhà thêm vui.']],
    ['Em chăm sóc chú thế nào?', 'How do you care for it?', ['Ngày nào em cũng cho chú ăn.', 'Em vuốt ve và chơi cùng chú mỗi chiều.']]] }
];

const VN_ASK = {
  order: ['Chạm các việc theo đúng thứ tự trong bài.', 'Tap the events in story order.'],
  kind: ['Từ này thuộc giỏ nào?', 'Which basket does this word go in?'],
  type: ['Đây là kiểu câu gì?', 'What kind of sentence is this?'],
  sort: ['Xếp các từ thành câu đúng.', 'Put the parts in order to make a sentence.'],
  end: ['Cuối câu cần dấu gì?', 'Which mark ends this sentence?'],
  comma: ['Chạm vào chỗ cần đặt dấu phẩy.', 'Tap where the commas go.'],
  spell: ['Chọn chữ còn thiếu.', 'Pick the missing letters.'],
  cap: ['Câu nào viết hoa đúng?', 'Which sentence has the right capital letters?'],
  dict: ['Nghe rồi viết vào vở.', 'Listen and write in your notebook.']
};
const VN_GOOD = ['Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!'];
const VN_AGAIN = 'Chưa đúng. Con thử lại nhé!';

/* ---------- xử lý chữ ---------- */
const vnClean = w => w.toLowerCase().replace(/[.,!?:;"“”]/g, '').trim();
const vnEsc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vnSentence = line => line[0].split('|').join(' ');

// mọi câu phần Tiếng Việt có thể đọc (dùng để tạo giọng AI trước)
function vnVoiceLines() {
  const out = new Set([VN_AGAIN, VN_CAP_RULE, ...VN_GOOD, ...Object.values(VN_ASK).map(a => a[0])]);
  const add = (...a) => a.forEach(t => t && out.add(t));
  VN_STORIES.forEach(s => { add(s.title, ...s.o); s.s.forEach(x => { add(x[0]); x[0].split(' ').forEach(w => add(vnClean(w))); }); s.q.forEach(q => add(...q)); });
  VN_KINDS.forEach(k => { add(k.ask); k.words.forEach(w => add(w[0])); });
  VN_TYPES.forEach(t => { add(t.name, t.rule, t.p.join(' ')); t.s.forEach(x => add(x[0])); });
  VN_ORDER.forEach(l => { add(vnSentence(l), ...l[0].split('|')); });
  VN_ENDS.forEach(([t, m]) => add(t + m));
  Object.values(VN_END_NAMES).forEach(n => add(`${n[0]}, ${n[1]}.`));
  VN_COMMAS.forEach(c => add(c[0]));
  VN_RULES.forEach(r => { add(r.rule); r.items.forEach(i => add(i[0])); });
  VN_RHYMES.forEach(r => r.items.forEach(i => add(i[0] + i[1] + i[2])));
  VN_CAPS.forEach(c => add(c[1]));
  VN_DICT.forEach(d => { add(d[1], ...d[1].split(/(?<=\.)\s+/)); });
  VN_WRITE.forEach(w => { add(w.name); w.steps.forEach(st => add(st[0], ...st[2])); });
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

/* ---------- màn hình chính ---------- */
function vnHome() {
  VoiceAI.prefetch();
  vnTop(() => goto(''));
  const mods = [
    ['read', '📖', 'Đọc hiểu', 'Reading', vnRead], ['kinds', '🧺', 'Từ loại', 'Kinds of words', vnKindHome], ['types', '💬', 'Câu', 'Sentences', vnSentHome],
    ['marks', '❓', 'Dấu câu', 'Punctuation', vnMarkHome], ['spell', '✏️', 'Chính tả', 'Spelling', vnSpell], ['write', '📝', 'Viết đoạn văn', 'Write a paragraph', vnWriteHome]
  ];
  stage.innerHTML = `<div class="home vn"><div class="hero"><div class="fox pic">${MASCOT}</div><div><h1>Tiếng Việt lớp 2</h1><p>Mình cùng học nhé! <span class="vnsub">Grade 2 Vietnamese</span></p></div></div>
    <div class="munits dhome">${mods.map(m => vnTile(m[0], m[1], m[2], m[3])).join('')}</div></div>`;
  vnBind(id => mods.find(m => m[0] === id)[4]());
}
const vnMenu = (title, en, tiles, back, map) => {
  vnTop(back);
  stage.innerHTML = `<div class="home vn"><h2>${title} <span class="vnsub">${en}</span></h2><div class="munits dhome">${tiles}</div></div>`;
  vnBind(map);
};
// chơi lần lượt từng bài; step(item, done) vẽ màn hình rồi gọi done(đúng ngay hay không)
async function vnRounds(id, list, back, again, step) {
  let score = 0;
  for (let i = 0; i < list.length; i++) {
    const first = await new Promise(res => { vnTop(() => { res(null); back(); }, i / list.length); step(list[i], res, i); });
    if (first === null) return;
    vnMark(id, first); if (first) { score++; addStar(); }
  }
  vnDone(score, list.length, back, again);
}
// khen, đọc lại câu rồi hiện nút Tiếp
function vnWin(el, line, done, clean) {
  sfx.ok(); burst(el);
  const fb = $('#vnfb'), good = pick(VN_GOOD, 1)[0]; fb.textContent = good;
  Reader.once(async alive => { await vnSpeak(good); if (await alive() && line) await vnSpeak(line); if (await alive() && fb.isConnected) next('Tiếp ➜').then(() => done(clean)); });
}
const vnWrong = (el, msg = VN_AGAIN) => { sfx.no(); el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); $('#vnfb').textContent = msg; };
const vnPulse = el => { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); };

/* ---------- 1. đọc hiểu ---------- */
const vnWordsIn = s => s.s.reduce((n, x) => n + x[0].split(' ').length, 0);
function vnRead() {
  vnTop(vnHome);
  const seen = vnState().read;
  stage.innerHTML = `<div class="home vn"><h2>Đọc hiểu <span class="vnsub">Read and understand</span></h2>${[1, 2, 3].map(lv => `<h3>${'⭐'.repeat(lv)} Mức ${lv}</h3>
    <div class="munits dhome">${VN_STORIES.filter(s => s.lv === lv).map(s => vnTile(s.id, s.icon, s.title, `${vnWordsIn(s)} tiếng`, seen[s.id] ? '<small>✅ đã đọc</small>' : '')).join('')}</div>`).join('')}</div>`;
  vnBind(vnStory);
}
function vnStory(id) {
  const s = VN_STORIES.find(x => x.id === id);
  vnTop(vnRead);
  stage.innerHTML = `<div class="card vncard vnstory"><h2>${s.icon} ${s.title}</h2>
    <div class="vnscene" id="vnscene">${s.s[0][1]}</div>
    <div class="vnlines">${s.s.map((x, i) => `<div class="vnline" data-i="${i}"><button class="vnls" aria-label="Nghe câu">🔊</button><p>${x[0].split(' ').map(w => `<span class="vnwd">${w}</span>`).join(' ')}<small class="vnen" hidden>${x[2]}</small></p></div>`).join('')}</div>
    <div class="row"><button class="next alt" id="vnall">▶️ Nghe cả bài</button><button class="next alt" id="vnenb">🇬🇧 English</button></div>
    <div class="row"><button class="next" id="vnqs">❓ Trả lời câu hỏi</button><button class="next" id="vnord">🔢 Xếp thứ tự</button></div></div>`;
  const lines = [...stage.querySelectorAll('.vnline')];
  const focus = i => { lines.forEach((l, k) => l.classList.toggle('lit', k === i)); const sc = $('#vnscene'); sc.textContent = s.s[i][1]; sc.classList.remove('vnpop'); void sc.offsetWidth; sc.classList.add('vnpop'); lines[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  lines.forEach((l, i) => {
    const b = l.querySelector('.vnls');
    b.onclick = () => { focus(i); vnSay(s.s[i][0], b); };
    l.querySelectorAll('.vnwd').forEach(w => w.onclick = () => { focus(i); vnPulse(w); vnSay(vnClean(w.textContent)); });
  });
  $('#vnall').onclick = () => Reader.toggle($('#vnall'), async alive => { for (let i = 0; i < s.s.length; i++) { if (!(await alive()) || !lines[i].isConnected) return; focus(i); await vnSpeak(s.s[i][0], .8); await sleep(350); } });
  $('#vnenb').onclick = () => stage.querySelectorAll('.vnen').forEach(e => { e.hidden = !e.hidden; });
  $('#vnqs').onclick = () => vnStoryQuiz(id);
  $('#vnord').onclick = () => vnStoryOrder(id);
}
function vnStoryQuiz(id) {
  const s = VN_STORIES.find(x => x.id === id);
  vnState().read[id] = true; save();
  const qs = s.q.map(([q, ...a]) => ({ say: q, show: `<div class="vnem">${s.icon}</div><div class="vnqtext">${q}</div>`, cls: 'vntext vnlong', opts: shuffle(a.map((x, i) => ({ html: x, ok: i === 0 }))), winSay: a[0] }));
  vnQuiz('read', qs, () => vnStory(id), () => vnStoryQuiz(id));
}
// chạm lần lượt theo thứ tự; thẻ đúng bay lên hàng trên
function vnOrderStep({ ask, show = '', parts, line, join, cls = '' }, done) {
  stage.innerHTML = `<div class="card vncard">${vnAskHTML(ask)}${show}<div class="vnline-out ${cls}" id="vnout"></div><div class="vnpool ${cls}">${shuffle(parts.map((t, k) => ({ t, k }))).map(o => `<button class="vnpick part" data-k="${o.k}">${o.t}</button>`).join('')}</div><div class="vnfb" id="vnfb"></div></div>`;
  vnBindAsk(ask);
  let at = 0, miss = 0;
  stage.querySelectorAll('.vnpick').forEach(b => b.onclick = () => {
    vnSay(parts[+b.dataset.k]);
    if (+b.dataset.k !== at) { miss++; vnWrong(b); if (miss % 2 === 0) stage.querySelector(`.vnpick[data-k="${at}"]`).classList.add('hintme'); return; }
    stage.querySelectorAll('.vnpick').forEach(x => x.classList.remove('bad', 'hintme'));
    const chip = document.createElement('span'); chip.className = 'vnchip vndrop'; chip.textContent = join ? parts[at] : `${at + 1}. ${parts[at]}`; $('#vnout').appendChild(chip);
    b.remove(); at++; $('#vnfb').textContent = ''; tone(500 + at * 90, .12);
    if (at === parts.length) vnWin($('#vnout'), line, done, !miss);
  });
}
function vnStoryOrder(id) {
  const s = VN_STORIES.find(x => x.id === id);
  vnState().read[id] = true; save();
  vnRounds('order', [s], () => vnStory(id), () => vnStoryOrder(id), (st, done) => vnOrderStep({ ask: 'order', show: `<div class="vnem">${st.icon}</div>`, parts: st.o, cls: 'col' }, done));
}

/* ---------- 2. từ loại ---------- */
function vnKindHome() {
  vnTop(vnHome);
  stage.innerHTML = `<div class="home vn"><h2>Từ loại <span class="vnsub">Three baskets of words</span></h2>
    <div class="vnbaskets">${VN_KINDS.map((k, i) => `<div class="vnbasket k-${k.id}"><button class="vnbhead" data-i="${i}"><span class="vnem">${k.icon}</span><b>Từ chỉ ${k.name.toLowerCase()}</b><small>${k.en}</small></button>
      <div class="vnbwords">${k.words.slice(0, 6).map((w, n) => `<button class="vnchip vnfly" style="animation-delay:${.2 + i * .25 + n * .12}s" data-w="${w[0]}">${w[1]} ${w[0]}</button>`).join('')}</div></div>`).join('')}</div>
    <div class="tl-row"><button class="next" id="vngo">🎯 Bỏ từ vào giỏ</button>${vnPct('kinds')}</div></div>`;
  stage.querySelectorAll('.vnbhead').forEach(b => b.onclick = () => vnSay(VN_KINDS[+b.dataset.i].ask));
  stage.querySelectorAll('[data-w]').forEach(b => b.onclick = () => vnSay(b.dataset.w));
  $('#vngo').onclick = vnKindPlay;
}
function vnKindPlay() {
  const list = shuffle(VN_KINDS.flatMap(k => pick(k.words, 3).map(w => ({ k, w }))));
  const got = {};
  vnRounds('kinds', list, vnKindHome, vnKindPlay, ({ k, w }, done) => {
    stage.innerHTML = `<div class="card vncard">${vnAskHTML('kind')}<button class="vnflycard vndrop" id="vncard"><span class="vnem">${w[1]}</span><b>${w[0]}</b></button>
      <div class="vnbaskets small">${VN_KINDS.map(x => `<button class="vnbasket k-${x.id}" data-id="${x.id}"><span>${x.icon}</span><b>${x.name}</b><div class="vnbwords">${(got[x.id] || []).map(t => `<i class="vnchip">${t}</i>`).join('')}</div></button>`).join('')}</div><div class="vnfb" id="vnfb"></div></div>`;
    vnBindAsk('kind'); $('#vncard').onclick = () => vnSay(w[0]); vnSay(w[0]);
    let clean = true;
    stage.querySelectorAll('.vnbasket[data-id]').forEach(b => b.onclick = async () => {
      if (b.dataset.id !== k.id) { clean = false; vnWrong(b); vnSay(k.ask); $('#vnfb').textContent = k.ask; return; }
      stage.querySelectorAll('.vnbasket').forEach(x => { x.onclick = null; });
      const card = $('#vncard'), a = card.getBoundingClientRect(), z = b.getBoundingClientRect();
      card.classList.remove('vndrop'); card.style.transform = `translate(${z.x + z.width / 2 - a.x - a.width / 2}px, ${z.y + z.height / 2 - a.y - a.height / 2}px) scale(.2)`; card.style.opacity = '0';
      await sleep(550); if (!b.isConnected) return;
      (got[k.id] = got[k.id] || []).push(w[0]);
      b.querySelector('.vnbwords').insertAdjacentHTML('beforeend', `<i class="vnchip vnpop">${w[0]}</i>`);
      vnWin(b, w[0], done, clean);
    });
  });
}

/* ---------- 3. câu ---------- */
function vnSentHome() {
  vnMenu('Câu', 'Sentences', VN_TYPES.map(t => vnTile(t.id, t.icon, t.name, t.en)).join('') + vnTile('quiz', '🎯', 'Đoán kiểu câu', 'Which kind?', vnPct('types')) + vnTile('sort', '🧩', 'Xếp thành câu', 'Build sentences', vnPct('sort')),
    vnHome, id => id === 'quiz' ? vnTypeQuiz() : id === 'sort' ? vnSortPlay() : vnType(id));
}
const vnParts3 = p => `<div class="vnsent3">${p.map((t, i) => `<span class="p${i} vnfly" style="animation-delay:${.2 + i * .45}s">${t}</span>`).join('')}</div>`;
function vnType(id) {
  const t = VN_TYPES.find(x => x.id === id);
  vnTop(vnSentHome);
  stage.innerHTML = `<div class="card vncard"><h2>${t.icon} ${t.name}</h2><p class="vnrule">${t.rule}<small>${t.en}</small></p><button class="round" id="vnsay" aria-label="Nghe">🔊</button>
    ${vnParts3(t.p)}<div class="vnexs">${t.s.slice(0, 4).map(x => `<button class="vnexw" data-w="${x[0]}">${x[1]} ${x[0]}</button>`).join('')}</div>
    <button class="next" id="vngo">Đoán kiểu câu ➜</button></div>`;
  $('#vnsay').onclick = () => Reader.toggle($('#vnsay'), async alive => { await vnSpeak(t.rule); if (await alive()) await vnSpeak(t.p.join(' ')); });
  stage.querySelectorAll('.vnexw').forEach(b => b.onclick = () => vnSay(b.dataset.w));
  $('#vngo').onclick = vnTypeQuiz;
}
function vnTypeQuiz() {
  const qs = shuffle(VN_TYPES.flatMap(t => pick(t.s, 3).map(s => ({ t, s })))).map(({ t, s }) => ({
    ask: 'type', say: s[0], cls: 'vntext', show: `<div class="vnem">${s[1]}</div><div class="vnqtext">${s[0]}</div>`,
    opts: VN_TYPES.map(x => ({ html: `${x.icon} ${x.short}`, ok: x === t })), win: `<div class="vnem">${t.icon}</div><div class="vnqtext">${s[0]}</div><small>${t.rule}</small>`, winSay: t.name
  }));
  vnQuiz('types', qs, vnSentHome, vnTypeQuiz);
}
function vnSortPlay() {
  vnRounds('sort', pick(VN_ORDER, 6), vnSentHome, vnSortPlay, (l, done) => vnOrderStep({ ask: 'sort', show: `<div class="vnem">${l[1]}</div>`, parts: l[0].split('|'), line: vnSentence(l), join: true }, done));
}

/* ---------- 4. dấu câu ---------- */
function vnMarkHome() {
  vnTop(vnHome);
  stage.innerHTML = `<div class="home vn"><h2>Dấu câu <span class="vnsub">Punctuation</span></h2>
    <div class="vnbaskets">${Object.entries(VN_END_NAMES).map(([m, n]) => `<button class="vnbasket vnbhead" data-m="${m}"><span class="vnbigmark">${m}</span><b>${n[0]}</b><small>${n[1]}</small><small>${n[2]}</small></button>`).join('')}</div>
    <div class="munits dhome">${vnTile('end', '🔚', 'Dấu cuối câu', '. ? !', vnPct('end'))}${vnTile('comma', '，', 'Đặt dấu phẩy', 'Commas', vnPct('comma'))}</div></div>`;
  stage.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { vnPulse(b); const n = VN_END_NAMES[b.dataset.m]; vnSay(`${n[0]}, ${n[1]}.`); });
  vnBind(id => id === 'end' ? vnEndQuiz() : vnCommaPlay());
}
function vnEndQuiz() {
  const qs = pick(VN_ENDS, 8).map(([t, m]) => ({
    ask: 'end', say: t + m, cls: 'vnbig', show: `<div class="vnqtext">${t} <span class="vnq">□</span></div>`,
    opts: Object.keys(VN_END_NAMES).map(x => ({ html: x, ok: x === m })), win: `<div class="vnqtext">${t}<span class="vnhi vndrop vnbigmark">${m}</span></div><small>${VN_END_NAMES[m][0]}</small>`, winSay: t + m
  }));
  vnQuiz('end', qs, vnMarkHome, vnEndQuiz);
}
function vnCommaPlay() {
  vnRounds('comma', pick(VN_COMMAS, 6), vnMarkHome, vnCommaPlay, ([line, em], done) => {
    const words = line.split(' '), need = words.map(w => w.endsWith(',')), total = need.filter(Boolean).length;
    stage.innerHTML = `<div class="card vncard">${vnAskHTML('comma')}<div class="row"><span class="vnem">${em}</span><button class="round" id="vnsay" aria-label="Nghe">🔊</button></div>
      <p class="hint">Cần <b>${total}</b> dấu phẩy</p>
      <div class="vncomma">${words.map((w, i) => `<span>${w.replace(/,$/, '')}</span>${i < words.length - 1 ? `<button class="vngapbtn" data-i="${i}" aria-label="chỗ trống"></button>` : ''}`).join('')}</div><div class="vnfb" id="vnfb"></div></div>`;
    vnBindAsk('comma'); $('#vnsay').onclick = () => vnSay(line, $('#vnsay')); vnSay(line);
    let left = total, clean = true;
    stage.querySelectorAll('.vngapbtn').forEach(b => b.onclick = () => {
      if (!left || b.classList.contains('on')) return;
      if (!need[+b.dataset.i]) { clean = false; vnWrong(b); return; }
      b.classList.remove('bad'); b.classList.add('on'); b.innerHTML = '<span class="vndrop">,</span>'; left--; $('#vnfb').textContent = ''; tone(700, .12);
      if (!left) vnWin(b, line, done, clean);
    });
  });
}

/* ---------- 5. chính tả ---------- */
function vnSpell() {
  vnMenu('Chính tả', 'Spelling', VN_RULES.map(r => vnTile(r.id, r.items[0][2], r.name, r.front ? 'a rule' : 'remember the word', vnPct('s-' + r.id))).join('')
    + VN_RHYMES.map(r => vnTile(r.id, r.icon, r.name, 'tricky rhymes', vnPct('r-' + r.id))).join('')
    + vnTile('cap', '🔠', 'Viết hoa', 'capital letters', vnPct('cap')) + vnTile('dict', '📒', 'Nghe viết vào vở', 'dictation', vnPct('dict')),
    vnHome, id => id === 'dict' ? vnDictation() : id === 'cap' ? vnCap() : VN_RHYMES.some(r => r.id === id) ? vnRhymeQuiz(id) : vnRule(id));
}
function vnRule(id) {
  const r = VN_RULES.find(x => x.id === id);
  vnTop(vnSpell);
  const keys = r.front ? [r.pair[1], r.pair[0]] : r.pair;
  const ex = keys.map(p => r.items.filter(i => i[1] === p).slice(0, 3));
  stage.innerHTML = `<div class="card vncard"><h2>${r.name}</h2><p class="vnrule">${r.rule}<small>${r.en}</small></p><button class="round" id="vnsay" aria-label="Nghe">🔊</button>
    ${r.front ? `<div class="vnmagnet">${r.front[1].split(' ').map((v, i) => `<span class="vnfly" style="animation-delay:${.25 + i * .35}s">${v}</span>`).join('')}<span class="vnhome">➜ ${r.front[0]}</span></div>` : ''}
    <div class="vncols">${ex.map((list, k) => `<div class="vncol"><h3>${keys[k]}</h3>${list.map(i => `<button class="vnexw" data-w="${i[0]}">${i[2]} <span><b>${keys[k]}</b>${i[0].slice(keys[k].length)}</span></button>`).join('')}</div>`).join('')}</div>
    <button class="next" id="vngo">Luyện tập ➜</button></div>`;
  $('#vnsay').onclick = () => vnSay(r.rule, $('#vnsay'));
  stage.querySelectorAll('.vnexw').forEach(b => b.onclick = () => vnSay(b.dataset.w));
  $('#vngo').onclick = () => vnSpellQuiz(id);
}
const vnGapQ = (before, ans, after, others, em) => {
  const w = before + ans + after;
  return { ask: 'spell', say: w, cls: 'vntext', show: `<div class="vnem">${em}</div><div class="bigword">${before}<span class="vngap">__</span>${after}</div>`,
    opts: shuffle([ans, ...others]).map(p => ({ html: p, ok: p === ans })), win: `<div class="vnem">${em}</div><div class="bigword">${before}<span class="vnhi vndrop">${ans}</span>${after}</div>`, winSay: w };
};
function vnSpellQuiz(id) {
  const r = VN_RULES.find(x => x.id === id);
  vnQuiz('s-' + id, pick(r.items, 6).map(([w, a, em]) => vnGapQ('', a, w.slice(a.length), r.pair.filter(p => p !== a), em)), () => vnRule(id), () => vnSpellQuiz(id));
}
function vnRhymeQuiz(id) {
  const r = VN_RHYMES.find(x => x.id === id);
  vnQuiz('r-' + id, pick(r.items, 6).map(([b, a, c, other, em]) => vnGapQ(b, a, c, [other], em)), vnSpell, () => vnRhymeQuiz(id));
}
function vnCap() {
  vnTop(vnSpell);
  stage.innerHTML = `<div class="card vncard"><h2>🔠 Viết hoa</h2><p class="vnrule">${VN_CAP_RULE}<small>Capital letter at the start of a sentence and for names.</small></p><button class="round" id="vnsay" aria-label="Nghe">🔊</button>
    <div class="vnsent3"><span class="p0 vndrop"><em class="vnhi">B</em>ạn</span><span class="p1 vndrop"><em class="vnhi">M</em>ai</span><span class="p2">ở</span><span class="p0 vndrop"><em class="vnhi">H</em>à <em class="vnhi">N</em>ội.</span></div>
    <button class="next" id="vngo">Luyện tập ➜</button></div>`;
  $('#vnsay').onclick = () => vnSay(VN_CAP_RULE, $('#vnsay'));
  $('#vngo').onclick = vnCapQuiz;
}
function vnCapQuiz() {
  const qs = pick(VN_CAPS, 6).map(([em, ...a]) => ({ ask: 'cap', say: a[0], cls: 'vntext vnlong', show: `<div class="vnem">${em}</div>`, opts: shuffle(a.map((x, i) => ({ html: x, ok: i === 0 }))), winSay: a[0] }));
  vnQuiz('cap', qs, vnCap, vnCapQuiz);
}
function vnDictation() {
  vnRounds('dict', pick(VN_DICT, 3), vnSpell, vnDictation, ([em, text], done) => {
    const parts = text.split(/(?<=\.)\s+/);
    stage.innerHTML = `<div class="card vncard">${vnAskHTML('dict')}<div class="vnem">${em} ✍️📒</div>
      <button class="next" id="vnall">▶️ Nghe cả đoạn</button>
      <div class="row">${parts.map((_, i) => `<button class="next alt" data-p="${i}">🔊 Câu ${i + 1}</button>`).join('')}</div>
      <button class="next" id="vnshowans">👀 Xem đáp án</button><div id="vnans" hidden><div class="vnqtext vnans">${text}</div><p class="hint">So từng chữ, nhớ chữ viết hoa và dấu câu.</p>
      <div class="row"><button class="next" id="vnyes">✅ Con viết đúng</button><button class="next alt" id="vnno">✏️ Con còn sai</button></div></div></div>`;
    vnBindAsk('dict');
    $('#vnall').onclick = () => Reader.toggle($('#vnall'), async alive => { await vnSpeak(text, .65); if (!(await alive())) return; for (const p of parts) { await vnSpeak(p, .55); await sleep(3500); if (!(await alive())) return; } });
    stage.querySelectorAll('[data-p]').forEach(b => b.onclick = () => vnSay(parts[+b.dataset.p], b));
    $('#vnshowans').onclick = () => { Reader.stop(); $('#vnans').hidden = false; $('#vnshowans').hidden = true; $('#vnans').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    $('#vnyes').onclick = () => { sfx.ok(); done(true); }; $('#vnno').onclick = () => done(false);
  });
}

/* ---------- 6. viết đoạn văn ---------- */
function vnWriteHome() {
  const w = vnState().write || {};
  vnMenu('Viết đoạn văn', 'Write 5 sentences', VN_WRITE.map(t => vnTile(t.id, t.icon, t.name, t.en, w[t.id] ? '<small>✅ đã viết</small>' : '')).join(''), vnHome, id => vnWrite(id));
}
function vnWrite(id, at = 0, got = []) {
  const t = VN_WRITE.find(x => x.id === id);
  if (at >= t.steps.length) return vnWriteDone(id, got);
  const [q, en, samples] = t.steps[at];
  vnTop(() => at ? vnWrite(id, at - 1, got.slice(0, -1)) : vnWriteHome(), at / t.steps.length);
  stage.innerHTML = `<div class="card vncard"><p class="hint">${t.icon} ${t.name} · câu ${at + 1}/${t.steps.length}</p>
    ${got.length ? `<p class="vnpara">${got.map(vnEsc).join(' ')}</p>` : ''}
    <div class="vnask"><div><b>${q}</b><small>${en}</small></div><button class="round small" id="vnqsay" aria-label="Nghe câu hỏi">🔊</button></div>
    <div class="vnexs">${samples.map((s, i) => `<div class="vnopline"><button class="vnls" data-h="${i}" aria-label="Nghe">🔊</button><button class="vnexw" data-s="${i}">${s}</button></div>`).join('')}</div>
    <p class="hint">Hoặc con tự viết câu của mình:</p>
    <textarea id="vnown" class="vnown" rows="2" maxlength="160" placeholder="Viết ở đây…"></textarea>
    <button class="next" id="vnuse">Dùng câu của con ➜</button></div>`;
  $('#vnqsay').onclick = () => vnSay(q, $('#vnqsay')); vnSay(q);
  stage.querySelectorAll('[data-h]').forEach(b => b.onclick = () => vnSay(samples[+b.dataset.h], b));
  const go = s => { Reader.stop(); tone(660, .12); vnWrite(id, at + 1, [...got, s]); };
  stage.querySelectorAll('[data-s]').forEach(b => b.onclick = () => go(samples[+b.dataset.s]));
  $('#vnuse').onclick = () => {
    let s = $('#vnown').value.replace(/\s+/g, ' ').trim();
    if (!s) { $('#vnown').focus(); return; }
    s = s[0].toUpperCase() + s.slice(1); if (!/[.!?]$/.test(s)) s += '.';
    go(s);
  };
}
function vnWriteDone(id, got) {
  const t = VN_WRITE.find(x => x.id === id), st = vnState();
  st.write = st.write || {}; st.write[id] = got.join(' '); save(); sfx.win(); addStar();
  vnTop(vnWriteHome, 1);
  stage.innerHTML = `<div class="card vncard"><h2>${t.icon} ${t.name}</h2><p class="vnpara big">${got.map((s, i) => `<span class="vndrop" style="animation-delay:${i * .25}s;animation-fill-mode:backwards" data-i="${i}">${vnEsc(s)}</span>`).join(' ')}</p>
    <p class="hint">📒 Con chép đoạn văn này vào vở nhé.</p>
    <div class="row"><button class="next alt" id="vnall">▶️ Nghe đoạn văn</button><button class="next alt" id="vnre">🔁 Viết lại</button><button class="next" id="vnok">Xong ✓</button></div></div>`;
  const spans = [...stage.querySelectorAll('.vnpara span[data-i]')];
  $('#vnall').onclick = () => Reader.toggle($('#vnall'), async alive => { for (let i = 0; i < got.length; i++) { if (!(await alive()) || !spans[i].isConnected) return; spans.forEach((x, k) => x.classList.toggle('lit', k === i)); await vnSpeak(got[i], .8); } });
  $('#vnre').onclick = () => vnWrite(id); $('#vnok').onclick = vnWriteHome;
}

/* ---------- phụ huynh ---------- */
function vnReport() {
  const st = vnState(), t = st.t;
  const names = { read: 'Đọc hiểu: câu hỏi', order: 'Đọc hiểu: thứ tự sự việc', kinds: 'Từ loại', types: 'Kiểu câu', sort: 'Xếp thành câu', end: 'Dấu cuối câu', comma: 'Dấu phẩy', cap: 'Viết hoa', dict: 'Nghe viết (bé tự chấm)' };
  VN_RULES.forEach(x => { names['s-' + x.id] = 'Chính tả: ' + x.name; });
  VN_RHYMES.forEach(x => { names['r-' + x.id] = 'Chính tả: ' + x.name; });
  const rows = Object.entries(t).filter(([id]) => names[id]).map(([id, r]) => ({ id, ...r, pct: Math.round(r.right / r.n * 100) })).sort((a, b) => a.pct - b.pct);
  const wrote = VN_WRITE.filter(w => st.write && st.write[w.id]);
  return `<h3>🇻🇳 Tiếng Việt lớp 2</h3><ul class="stats"><li>📖 Bài đã đọc: <b>${VN_STORIES.filter(s => st.read[s.id]).length}/${VN_STORIES.length}</b></li>
    ${rows.map(r => `<li>${r.pct < 60 ? '🔥' : r.pct >= 80 ? '✅' : '•'} ${names[r.id]}: đúng ngay <b>${r.pct}%</b> (${r.n} câu)</li>`).join('') || '<li>Chưa luyện tập.</li>'}
    ${wrote.map(w => `<li>📝 ${w.name}: ${vnEsc(st.write[w.id])}</li>`).join('')}</ul>`;
}

registerSubject({ id: 'vietnamese', name: 'Tiếng Việt', icon: '🇻🇳', color: '#ff7b7b', ready: true, start: vnHome, report: vnReport });
