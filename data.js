// Giáo trình phonics tổng hợp có hệ thống (Systematic Synthetic Phonics).
// Mỗi level chỉ dùng chữ/âm đã học (decodable) + vài "heart words" (từ không theo quy tắc).

// Âm 2 chữ (và 3 chữ: igh). Magic-e (a_e, i_e, o_e, u_e) được xử lý riêng trong splitG.
const DIGRAPHS = ["sh", "ch", "th", "ng", "ck", "ai", "ee", "oa", "qu", "ar", "or", "er", "ay", "oi", "ow", "oo", "ea", "ew", "igh",
  // âm ghép thường gặp ngoài giáo trình (dùng khi tách đoạn văn do bạn thêm)
  "oy", "ou", "au", "aw", "ir", "ur", "wh", "kn", "wr", "ph", "ie", "ey", "tch", "dge"];

// Cách TTS phát âm từng âm (xấp xỉ). Muốn chuẩn hơn: thả file audio/<âm>.mp3 (vd audio/sh.mp3),
// app sẽ ưu tiên dùng file thu âm nếu có.
const PHON = {
  s: "sss", a: "aah", t: "tuh", p: "puh", i: "ih", n: "nnn",
  m: "mmm", d: "duh", g: "guh", o: "awh", c: "kuh", k: "kuh",
  e: "eh", u: "uh", r: "rrr", h: "huh", b: "buh", f: "fff", l: "lll",
  sh: "shhh", ch: "chuh", th: "thhh", ng: "nng", ck: "kuh",
  ai: "ay", ee: "eee", oa: "oh",
  j: "juh", v: "vvv", w: "wuh", y: "yuh", x: "ks", z: "zzz", qu: "kwuh",
  a_e: "ay", i_e: "eye", o_e: "oh", u_e: "yoo",
  ar: "ar", or: "or", er: "er",
  ay: "ay", oi: "oy", ow: "ow", oo: "ooo",
  igh: "eye", ea: "eee", ew: "oo",
  oy: "oy", ou: "ow", au: "aw", aw: "aw", ir: "er", ur: "er", wh: "wuh", kn: "nnn", wr: "rrr", ph: "fff", ie: "eye", ey: "ee", tch: "chuh", dge: "juh", le: "ul",
};

// Từ khoá + hình cho mỗi âm
const KEY = {
  s: ["sun", "🌞"], a: ["ant", "🐜"], t: ["tent", "⛺"], p: ["pig", "🐷"], i: ["ink", "🖋️"], n: ["nut", "🥜"],
  m: ["moon", "🌙"], d: ["duck", "🦆"], g: ["goat", "🐐"], o: ["octopus", "🐙"], c: ["cat", "🐱"], k: ["kite", "🪁"],
  e: ["egg", "🥚"], u: ["umbrella", "☂️"], r: ["rabbit", "🐰"], h: ["hat", "🎩"], b: ["bus", "🚌"], f: ["fish", "🐟"], l: ["lion", "🦁"],
  sh: ["ship", "🚢"], ch: ["chair", "🪑"], th: ["thumb", "👍"], ng: ["ring", "💍"], ck: ["clock", "🕐"],
  ai: ["rain", "🌧️"], ee: ["tree", "🌳"], oa: ["boat", "⛵"],
  j: ["jet", "✈️"], v: ["van", "🚐"], w: ["web", "🕸️"], y: ["yo-yo", "🪀"], x: ["box", "📦"], z: ["zebra", "🦓"], qu: ["queen", "👸"],
  a_e: ["cake", "🎂"], i_e: ["bike", "🚲"], o_e: ["home", "🏠"], u_e: ["cube", "🧊"],
  ar: ["car", "🚗"], or: ["fork", "🍴"], er: ["fern", "🌿"],
  ay: ["hay", "🌾"], oi: ["coin", "🪙"], ow: ["cow", "🐄"], oo: ["moon", "🌙"],
  igh: ["light", "💡"], ea: ["leaf", "🍃"], ew: ["new", "🆕"],
};

// Hình minh hoạ cho các từ (dùng cho trò "tìm hình")
const PIC = {
  pin: "📌", tap: "🚰", nap: "😴", pan: "🍳", tin: "🥫", sip: "🥤",
  map: "🗺️", mop: "🧹", man: "👨", dog: "🐶", cat: "🐱", kid: "🧒", dig: "⛏️", cot: "🛏️",
  sun: "🌞", bed: "🛏️", hen: "🐔", pen: "🖊️", leg: "🦵", net: "🥅", bug: "🐛", bus: "🚌", cup: "☕", lip: "👄", hut: "🛖",
  ship: "🚢", shop: "🏪", fish: "🐟", dish: "🍽️", chip: "🍟", king: "🤴", ring: "💍", song: "🎵", duck: "🦆", sock: "🧦",
  rain: "🌧️", mail: "✉️", train: "🚂", tree: "🌳", bee: "🐝", feet: "🦶", boat: "⛵", coat: "🧥", goat: "🐐", road: "🛣️",
  jet: "✈️", van: "🚐", web: "🕸️", box: "📦", fox: "🦊", six: "6️⃣", jug: "🏺", vet: "🧑‍⚕️",
  cake: "🎂", lake: "🏞️", bike: "🚲", kite: "🪁", five: "5️⃣", nine: "9️⃣", home: "🏠", bone: "🦴", nose: "👃", rope: "🪢", cube: "🧊", wave: "🌊", snake: "🐍",
  car: "🚗", star: "⭐", farm: "🚜", jar: "🫙", fork: "🍴", corn: "🌽", horn: "📯", fern: "🌿", storm: "⛈️", card: "🃏",
  hay: "🌾", coin: "🪙", oil: "🛢️", cow: "🐄", clown: "🤡", town: "🏘️", moon: "🌙", food: "🍲", pool: "🏊", spoon: "🥄", boot: "🥾",
  light: "💡", night: "🌃", sea: "🌊", tea: "🍵", leaf: "🍃", bean: "🫘", seat: "💺", meat: "🥩", beach: "🏖️", dream: "💭", new: "🆕",
};

const LEVELS = [
  {
    id: 1, graphemes: ["s", "a", "t", "p", "i", "n"], sticker: "🐣",
    tricky: ["a", "the", "I", "is"],
    words: ["sat", "pat", "tap", "pin", "sip", "tip", "nap", "pan", "tan", "sit", "pit", "tin", "nip", "an", "at", "in", "it"],
    sentences: ["Pat sat.", "Tap a tin.", "Sit in a pit.", "Tip it in.", "I sip in a tin."],
  },
  {
    id: 2, graphemes: ["m", "d", "g", "o", "c", "k"], sticker: "🐥",
    tricky: ["to", "no", "go"],
    words: ["mat", "map", "man", "mop", "dad", "dig", "dog", "dot", "gap", "got", "cat", "can", "cot", "kid", "kit"],
    sentences: ["Dad got a map.", "A cat sat on a mat.", "The dog can dig.", "Dad can mop.", "No cat on the cot!"],
  },
  {
    id: 3, graphemes: ["e", "u", "r", "h", "b", "f", "l"], sticker: "🦆",
    tricky: ["he", "we", "has"],
    words: ["red", "hen", "pen", "bed", "leg", "net", "bug", "sun", "run", "hut", "hug", "fun", "fin", "fig", "lip", "lid", "bus", "cup", "rug", "ten"],
    sentences: ["The hen sat on a rug.", "A bug is in the cup.", "Ben fed the red hen.", "We can run in the sun.", "He has a net."],
  },
  {
    id: 4, graphemes: ["sh", "ch", "th", "ng", "ck"], sticker: "🦢",
    tricky: ["was", "said", "you"],
    words: ["ship", "shop", "fish", "dish", "chip", "chop", "chin", "much", "thin", "that", "this", "then", "king", "ring", "song", "sing", "duck", "sock", "pack", "back", "neck"],
    sentences: ["The fish is in the dish.", "I can sing a song.", "The duck sat on a sock.", "That king has a ring.", "Chop it, then pack it!"],
  },
  {
    id: 5, graphemes: ["ai", "ee", "oa"], sticker: "🦄",
    tricky: ["my", "they", "are"],
    words: ["rain", "mail", "tail", "train", "see", "tree", "feet", "bee", "seed", "need", "boat", "coat", "road", "goat"],
    sentences: ["The goat is in the rain.", "I see a bee in the tree.", "The train is in the rain.", "They see the boat.", "My coat is red."],
  },
  {
    id: 6, graphemes: ["j", "v", "w", "y", "x", "z", "qu"], sticker: "🦊",
    tricky: ["of", "do", "what"],
    words: ["jam", "jet", "jug", "van", "vet", "web", "wet", "win", "yes", "yum", "box", "fox", "six", "mix", "zip", "zap", "quit", "quack"],
    sentences: ["The fox is in the box.", "Jan has a red van.", "The quick fox can zip.", "I can mix jam in a jug.", "Yes, we can win!"],
  },
  {
    id: 7, graphemes: ["a_e", "i_e", "o_e", "u_e"], sticker: "🪄",
    tricky: ["one", "come", "some"],
    words: ["cake", "make", "take", "lake", "name", "game", "gate", "late", "bake", "wave", "snake", "bike", "kite", "like", "five", "nine", "line", "ride", "hide", "home", "bone", "nose", "rope", "hole", "note", "joke", "cube", "cute", "tube"],
    sentences: ["I like to bake a cake.", "The kite is at the lake.", "Dad has a bike.", "Jake can ride a bike to the lake.", "Take the rope home."],
  },
  {
    id: 8, graphemes: ["ar", "or", "er"], sticker: "🚀",
    tricky: ["there", "your", "who"],
    words: ["car", "star", "farm", "park", "dark", "card", "jar", "bar", "fork", "corn", "horn", "sort", "short", "storm", "fort", "her", "fern"],
    sentences: ["A car is in the park.", "I can see a star.", "The farm has corn.", "Her fork is short.", "The storm is in the dark."],
  },
  {
    id: 9, graphemes: ["ay", "oi", "ow", "oo"], sticker: "🎈",
    tricky: ["look", "put", "were"],
    words: ["day", "play", "may", "stay", "tray", "hay", "coin", "oil", "boil", "soil", "cow", "now", "how", "down", "town", "brown", "clown", "moon", "food", "pool", "spoon", "boot", "zoo", "tool"],
    sentences: ["We play in the pool.", "The cow is in the town.", "A clown has a brown boot.", "The moon is up in the dark.", "Look at the coin!", "We had food at the zoo."],
  },
  {
    id: 10, graphemes: ["igh", "ea", "ew"], sticker: "👑",
    tricky: ["have", "give", "people"],
    words: ["light", "night", "right", "bright", "high", "sea", "tea", "leaf", "bean", "seat", "meat", "team", "dream", "beach", "new", "few", "blew", "grew", "chew"],
    sentences: ["The night light is bright.", "We eat meat on the beach.", "I see a leaf in the sea.", "I had tea at night.", "I have a new light."],
  },
];

// Level đọc A–F. Mỗi level gồm một hay nhiều "unit" (các bài phonics ở trên, theo id).
const READING_LEVELS = [
  { id: "A", units: [1] },
  { id: "B", units: [2] },
  { id: "C", units: [3] },
  { id: "D", units: [4] },
  { id: "E", units: [5, 6] },
  { id: "F", units: [7, 8, 9, 10] },
];

// Từ bất quy tắc: nhập tay cách tách + âm của từng phần: [chữ, cách đọc]. null = chữ câm.
// Các từ khác (theo quy tắc) được tách tự động từ bảng âm PHON.
const HEART = {
  people: [["p", "puh"], ["eo", "ee"], ["ple", "pul"]],
  the: [["th", "thuh"], ["e", "uh"]],
  a: [["a", "uh"]],
  i: [["I", "eye"]],
  is: [["i", "ih"], ["s", "zzz"]],
  to: [["t", "tuh"], ["o", "oo"]],
  no: [["n", "nnn"], ["o", "oh"]],
  go: [["g", "guh"], ["o", "oh"]],
  he: [["h", "huh"], ["e", "ee"]],
  we: [["w", "wuh"], ["e", "ee"]],
  has: [["h", "huh"], ["a", "aah"], ["s", "zzz"]],
  was: [["w", "wuh"], ["a", "uh"], ["s", "zzz"]],
  said: [["s", "sss"], ["ai", "eh"], ["d", "duh"]],
  you: [["y", "yuh"], ["ou", "oo"]],
  my: [["m", "mmm"], ["y", "eye"]],
  they: [["th", "thuh"], ["ey", "ay"]],
  are: [["ar", "ar"], ["e", null]],
  of: [["o", "uh"], ["f", "vvv"]],
  do: [["d", "duh"], ["o", "oo"]],
  what: [["wh", "wuh"], ["a", "uh"], ["t", "tuh"]],
  one: [["o", "wuh"], ["n", "nnn"], ["e", null]],
  come: [["c", "kuh"], ["o", "uh"], ["m", "mmm"], ["e", null]],
  some: [["s", "sss"], ["o", "uh"], ["m", "mmm"], ["e", null]],
  there: [["th", "thuh"], ["ere", "air"]],
  your: [["y", "yuh"], ["our", "or"]],
  who: [["wh", "huh"], ["o", "oo"]],
  look: [["l", "lll"], ["oo", "uh"], ["k", "kuh"]],
  put: [["p", "puh"], ["u", "uh"], ["t", "tuh"]],
  were: [["w", "wuh"], ["ere", "er"]],
  have: [["h", "huh"], ["a", "aah"], ["v", "vvv"], ["e", null]],
  give: [["g", "guh"], ["i", "ih"], ["v", "vvv"], ["e", null]],
};

// Đoạn văn cho từng unit (id unit → văn bản). Chỉ dùng âm đã học + heart words tích lũy.
const STORIES = {
  1: "Pat sat in a pit. Sit, Nan, sit. An ant sat in a pan. Tap, tap, tap! Sip, Pat, sip. Nip, Nan, nip. Pat is in a tin. Tip it in. Nan is at it. It is a tan pin. Nap, nap, nap.",
  2: "Dad got a map. A kid got a kit. The kid can go to the dog. The dog can dig. Dig, dig, dig! A man can mop. A cat sat on a cot. The cat can not go on the mat. Dad got a dot. It is a gap. No, no, no!",
  3: "The hen is red. The red hen sat on a bed. Ben has a pen and a net. A bug bit Ben on the lip. A bug sat on a leg. We run in the sun. It is fun! A bus ran to a hut. Ten bugs sat on a rug. He got a fig in a cup. A fin is on the lid. We hug the hen.",
  4: "The king said, \"Sing a song!\" The king can sing. The king has a ring and a thin chin. This duck was on a ship. The duck had a sock on its neck. Then the duck ran to the shop. It got a fish in a dish. Chop, chop, chop! That chip is thin. Pack the fish, then go back. It is much fun. You can sing a song!",
  5: "I see a train in the rain. The mail is on the train. My goat is on the road. The goat has a tail and a coat. A bee is in a tree. The bee can see a seed. My feet are in the rain. I need a boat! They need a boat.",
  6: "Jan has a jug of jam. Mix the jam. Yum, yum! Jan got in a van. The van went to the vet. A fox is in a box. The fox can zip and zap. A jet can win! Six jets can zip. A web is wet. Quack, quack! Do not quit! What is in the box? Yes, it is jam!",
  7: "Jake can bake a cake. Jake can take the cake to the lake. One kite is at the lake. Jake can ride a bike to the gate. He is late! A snake is at the gate. Jake can hide. The snake has a nose and a tail. Jake has a rope and a bone. A note said, \"Come home at five.\" Jake got home at nine. He has a joke, a cube, and a cute tube. Some wave is in the lake. I like the lake. Make a game. Make a name. Make a line. Dig a hole.",
  8: "A car is at the farm. There is corn at the farm. It is dark, and a star is up. A storm is at the park. Her fort is at the park. A horn is on a bar. Who has a fork? Your fork is in a jar. Sort the card in the jar. Her fern is short.",
  9: "One day, a clown was in the town. The clown can play in the pool. The clown has a brown boot and a spoon. Look, a cow is on the hay! The clown put food on a tray. Now the moon is up. The clown put a coin in the soil. How can oil boil? Dig down with a tool. We were at the zoo. May we stay?",
  10: "At night, the light is bright. I sit on a seat at the beach. A few people are at the sea. A leaf blew in the sea. I have a new team. We give tea to the people. I have a dream. A bean grew high in the night. It is right! I eat meat and chew.",
};
