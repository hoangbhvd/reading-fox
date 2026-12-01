'use strict';
/* Bộ lọc danh sách từ cho trẻ em. Mọi từ bị loại đều nằm trong các tập dưới đây để có thể xem lại / chỉnh sửa. */
const set = s => new Set(s.split(/\s+/).filter(Boolean));

// Từ vừa là tên người vừa là từ thông thường → GIỮ (mọi từ khác trùng danh sách tên người sẽ bị loại)
const NAME_KEEP = set(`will see way may say love case job hope guy win else happy wait saw red major art west son chance town price april august june
  star king park worth page rock miles fan rich glad trip carry hall royal faith hill rose cat lucky wake web bay sky bear forest honor storm bird
  tuesday bell row lane yard grace joy rice hunt wash angel charity duke gray pet temple chase shadow diamond flower fancy honey glory fortune candy
  dawn mercy noble lion cherry pearl olive bride bud cookie penny sunny doll dot slim lamb salmon tan buck barn berry amber ginger grove coral ivory
  bunny holly easter harmony sunshine shell wood bee ash mommy teddy lily ruby pen ham ace pace rod kit mayor ray lay drew march pat mark bill rock
  sandy sterling hunter ward`);

// Viết tắt, từ web/chat, thương hiệu, tên riêng không có trong danh sách tên
const JUNK = set(`de re pm co st tv uk usa mr mrs ms dr jr sr vs etc pc dvd pdf cd hd mp lol omg wtf idk lmao haha tbh btw
  hey yeah yep nope gonna wanna gotta gimme dunno kinda ya ok okay hi online website websites facebook google youtube twitter amazon ebay yahoo microsoft
  sony nokia paypal windows java linux mac app apps blog login email emails internet url html http www click download downloads
  pre anti non un la al el di ii iii iv ft ca ny va fl wi sc fa rd gop ep fr bros cm km kg vol pp
  london york washington england america american americans australia australian europe european africa african asia asian china chinese india indian japan
  japanese russia russian germany german france french canada canadian iraq israel california texas florida virginia carolina georgia atlanta chicago
  vegas francisco sydney paris rome berlin moscow tokyo ohio michigan jersey boston texas dallas toronto mexico italy spain irish ireland scotland
  british britain african arab arabic muslim jewish catholic christian jesus christ god lord holy allah muhammad bible
  obama trump clinton bush hillary democrat republican democratic nazi hitler
  kill killed killing kills killer murder murdered dead death die died dies dying gun guns attack attacked war wars damn hell crazy stupid hate hated
  drug drugs drunk beer cigarette cigarettes naked breast breasts sexy hooker strip prostitute suicide terrorist terror bomb bombs weapon weapons rape
  blood gay lesbian porn casino poker bet bets gambling mortgage insurance dating`);

// Bổ sung: địa danh, họ, từ viết tắt, và chủ đề không phù hợp trẻ nhỏ
for (const w of set(`angeles los korea korean iran brazil manchester hong kong pakistan miami colorado zealand santa jones johnson williams miller smith
  scottish welsh spanish italian greek latin jews wales soviet democrats republicans bbc nfl dna ceo hollywood dude info inc ltd sub semi multi
  abuse violence violent victim victims criminal criminals shooting evil depression suicide alcohol smoke smoking pregnant girlfriend boyfriend gender
  regulations illegal arrested arrest prison jail terrorist torture sexual sexually erotic slave slavery racist racism nuclear
  nfl nba nhl fbi cia nasa iphone ipod ipad youtube wikipedia obama`)) JUNK.add(w);

// Loại theo gốc từ (bắt cả dạng biến thể: fucked, shitty…)
const BAD_STEM = /(fuck|shit|bitch|cunt|whore|slut|nigg|porn|rapist|motherf)/;
const BAD_START = /^(sex|rape|nude|naked|dick|pussy|cock$|anal$|tits|boob|cum$|horny|erotic|orgasm|fetish|stripper|hooker)/;
const isBadStem = w => BAD_STEM.test(w) || BAD_START.test(w);

module.exports = { NAME_KEEP, JUNK, set, isBadStem };
