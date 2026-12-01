'use strict';
/* DRAWING — Cấp 2 và Cấp 3 của phần "Draw on Paper" (bé xem vẽ mẫu từng bước rồi vẽ bằng bút chì trên giấy thật).
   Tham khảo các chủ đề trong cuốn "Complete Book of Drawing & Painting": tông đậm nhạt, hình cơ bản, hình âm bản, bố cục, phối cảnh,
   chất liệu bề mặt, nguồn sáng, tĩnh vật, phong cảnh, nhịp điệu & màu (màu nước, sáp, phấn). Các bài được viết lại cho trẻ nhỏ, không chép nội dung sách.
   Mỗi bài: { id, icon, title, mat (vật liệu, tiếng Việt), pt (gợi ý cho phụ huynh), check (tự kiểm tra, tiếng Anh), steps: [{ t, s: nét vẽ, g: nét phác, x: hình tô màu SVG, w: độ dày, c: màu }] } */

/* ---------- tiện ích hình học ---------- */
const pip = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
// Gạch bóng song song trong vùng `inside`; dir=1: gạch chéo ╱, dir=-1: ╲
function hatch(inside, bb, gap, dir = 1) {
  const [x0, y0, x1, y1] = bb, out = [], lo = dir > 0 ? x0 + y0 : x0 - y1, hi = dir > 0 ? x1 + y1 : x1 - y0;
  for (let c = lo; c <= hi; c += gap * 1.414) {
    let run = []; const flush = () => { if (run.length > 2) out.push([run[0], run[run.length - 1]]); run = []; };
    for (let x = x0; x <= x1; x += 3) { const y = dir > 0 ? c - x : x - c; if (y >= y0 && y <= y1 && inside(x, y)) run.push([x, y]); else flush(); }
    flush();
  }
  return out;
}
const bez = (a, b, c, n = 24) => dparam(n, t => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]]);
const dellr = (cx, cy, rx, ry, rot, a0 = 0, a1 = 360) => dell(0, 0, rx, ry, a0, a1).map(([x, y]) => [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
const frame = (x0, y0, x1, y1) => dpoly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true);
const SHD = '#1f2937';
const fillE = (cx, cy, rx, ry, col, op, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}" fill-opacity="${op}" ${extra}/>`;
const fillP = (pts, col, op, extra = '') => `<polygon points="${pts.map(p => p.map(v => +v.toFixed(1)).join(',')).join(' ')}" fill="${col}" fill-opacity="${op}" ${extra}/>`;
const fillR = (x, y, w, h, col, op, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" fill-opacity="${op}" ${extra}/>`;
const arrowSVG = (x1, y1, x2, y2, col = '#f59e0b') => { const a = Math.atan2(y2 - y1, x2 - x1), h = 24; return `<g stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polyline points="${(x2 - h * Math.cos(a - .5)).toFixed(1)},${(y2 - h * Math.sin(a - .5)).toFixed(1)} ${x2},${y2} ${(x2 - h * Math.cos(a + .5)).toFixed(1)},${(y2 - h * Math.sin(a + .5)).toFixed(1)}"/></g>`; };
const sunX = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="#facc15"/>`;
const dotX = (x, y, label = '', lx = 14, ly = -12) => `<circle cx="${x}" cy="${y}" r="9" fill="#ef4444"/>${label ? `<text x="${x + lx}" y="${y + ly}" font-size="22" font-weight="700" fill="#ef4444" font-family="sans-serif">${label}</text>` : ''}`;
const pt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const stp = (t, o = {}) => ({ t, s: [], ...o });
const hatchW = 2.6;

/* hình cầu / táo / hình trụ dùng chung */
const appleO = (cx, cy, r, n = 90) => dparam(n, t => { const u = t * 2 * Math.PI, dd = Math.atan2(Math.sin(u), Math.cos(u)); return [cx + r * 1.05 * Math.sin(u) * (1 - .12 * Math.max(0, -Math.cos(u))), cy - r * .95 * Math.cos(u) + r * .2 * Math.exp(-((dd / .38) ** 2))]; });
const cylTop = (cx, rx, ty, ry, x) => ty + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
function cylHatch(cx, rx, ty, by, ry, xa, xb, gap) { const o = []; for (let x = xa; x <= xb; x += gap) o.push(dline(x, cylTop(cx, rx, ty, ry, x) + 3, x, cylTop(cx, rx, by, ry, x) - 3)); return o; }
const leaf = (x, y, dx, dy) => [...bez([x, y], [x + dx * .5, y + dy * 1.6], [x + dx, y + dy]), ...bez([x + dx, y + dy], [x + dx * .4, y + dy * .2], [x, y])];

/* =====================================================================================
   CẤP 2 — Light, form and looking
   ===================================================================================== */
const L2 = [];

// 1. Quả cầu
{
  const ins = (x, y) => Math.hypot(x - 300, y - 215) < 107, hl = (x, y) => ((x - 255) / 28) ** 2 + ((y - 165) / 19) ** 2 < 1, BB = [190, 105, 410, 325];
  L2.push({
    id: 'ball', icon: '⚽', title: 'Round ball', mat: 'Giấy, bút chì HB và 2B, tẩy. Nếu có: một quả bóng/quả cam và đèn bàn để bé quan sát bóng.',
    pt: 'Mục tiêu: hiểu “sáng–tối–bóng đổ” trên vật tròn. Kiểm tra: có điểm sáng chừa trắng; phía xa nguồn sáng đậm nhất; bóng đổ nằm trên mặt bàn, ngược hướng với ánh sáng. Đặt quả cam cạnh đèn bàn cho bé nhìn.',
    check: ['Is there a white spot where the light shines?', 'Is the darkest part far away from the light?', 'Is the shadow on the ground, on the other side?'],
    steps: [stp('Draw a big circle. Draw it lightly.', { s: [dell(300, 215, 110, 110)] }),
    stp('Draw an arrow for the light. It comes from the top left.', { x: [sunX(55, 55), arrowSVG(85, 80, 175, 142)] }),
    stp('Mark a small white spot where the light shines. This is the highlight. Do not colour it!', { s: [dell(255, 165, 26, 17)], g: true }),
    stp('Shade the whole ball lightly, but leave the white spot.', { s: hatch((x, y) => ins(x, y) && !hl(x, y), BB, 12, 1), w: hatchW }),
    stp('Press harder on the side away from the light. It gets darker there.', { s: hatch((x, y) => ins(x, y) && (x - 300) + (y - 215) > 45, BB, 7, -1), w: hatchW }),
    stp('Draw the ground line and a shadow on the ground, on the side away from the light.', { s: [dline(90, 325, 520, 325)], x: [fillE(425, 330, 115, 16, SHD, .45)] })]
  });
}
// 2. Hình trụ (lon)
L2.push({
  id: 'can', icon: '🥫', title: 'Tin can', mat: 'Giấy, bút chì HB và 2B, tẩy. Nếu có: một lon hay hộp tròn thật.',
  pt: 'Mục tiêu: vẽ hình trụ (elip trên, hai cạnh thẳng, cung đáy) và tô bóng theo chiều dọc. Kiểm tra: hai elip cùng độ “tròn”, hai cạnh song song, bóng đậm dần về phía bên phải.',
  check: ['Are the two sides straight and the same height?', 'Does the bottom curve like the top?', 'Is the right side the darkest?'],
  steps: [stp('Draw a flat circle, an oval, for the top of the can.', { s: [dell(300, 120, 90, 28)] }),
  stp('Draw two straight lines down from the sides of the oval.', { s: [dline(210, 120, 210, 320), dline(390, 120, 390, 320)] }),
  stp('Draw the bottom. It is a curve, like the bottom half of the top oval.', { s: [dell(300, 320, 90, 28, 0, 180)] }),
  stp('Light comes from the left. Shade the right half with straight lines, softly.', { x: [arrowSVG(30, 190, 130, 205)], s: cylHatch(300, 90, 120, 320, 28, 305, 388, 9), w: hatchW }),
  stp('Press harder at the right edge so it looks round.', { s: cylHatch(300, 90, 120, 320, 28, 352, 388, 5), w: hatchW }),
  stp('Draw the ground shadow on the right.', { x: [fillE(445, 328, 105, 17, SHD, .45)] })]
});
// 3. Hình hộp
{
  const F = [[180, 200], [340, 200], [340, 360], [180, 360]], R = [[340, 200], [410, 130], [410, 290], [340, 360]];
  L2.push({
    id: 'cube', icon: '🧊', title: 'Cube', mat: 'Giấy, bút chì HB và 2B, thước (nếu muốn), tẩy. Nếu có: một hộp vuông hoặc khối xếp hình.',
    pt: 'Mục tiêu: vẽ khối 3D từ hình vuông và ba đường chéo song song. Kiểm tra: ba đường nối cùng hướng và cùng độ dài; mặt trên sáng nhất, mặt trước vừa, mặt bên phải tối nhất.',
    check: ['Do the three slanted lines go the same way?', 'Is the top the lightest?', 'Is the right side the darkest?'],
    steps: [stp('Draw a square. This is the front of the box.', { s: [dpoly(F, true)] }),
    stp('Draw the top edge and the right edge of the back, up and to the right.', { s: [dpoly([[250, 130], [410, 130], [410, 290]])] }),
    stp('Join the corners with three slanted lines. They must be parallel.', { s: [dline(180, 200, 250, 130), dline(340, 200, 410, 130), dline(340, 360, 410, 290)] }),
    stp('Light comes from the top left. The top is lightest, so leave it white. Shade the front a little.', { x: [arrowSVG(40, 40, 130, 105)], s: hatch((x, y) => pip(F, x, y), [180, 200, 340, 360], 11, 1), w: hatchW }),
    stp('The right side is far from the light, so make it the darkest.', { s: [...hatch((x, y) => pip(R, x, y), [340, 130, 410, 360], 6, 1), ...hatch((x, y) => pip(R, x, y), [340, 130, 410, 360], 6, -1)], w: hatchW }),
    stp('Add a shadow on the ground to the right.', { x: [fillP([[340, 360], [410, 290], [520, 300], [450, 372]], SHD, .4)] })]
  });
}
// 4. Quả táo (nhìn vật thật bằng hình cơ bản)
{
  const A = appleO(300, 250, 105);
  L2.push({
    id: 'apple', icon: '🍎', title: 'Apple', hint: 'Colour it red with your pencils. Keep the white highlight!', mat: 'Giấy, bút chì HB và 2B, bút chì màu (đỏ, xanh lá, nâu). Nếu có: một quả táo thật đặt cạnh đèn.',
    pt: 'Mục tiêu: nhìn vật thật bằng “hình cơ bản” (tròn) rồi sửa thành hình táo. Kiểm tra: đỉnh có chỗ lõm, đáy hơi hẹp, có cuống và lá, điểm sáng được chừa trắng, bóng đổ dưới quả.',
    check: ['Does the top dip in the middle?', 'Is there a stem and a leaf?', 'Did you keep a white highlight?'],
    steps: [stp('Look at a real apple. Start with a round shape, like a circle. Draw it very lightly.', { s: [dell(300, 250, 105, 105)], g: true }),
    stp('Now draw the real apple. Make the top dip in the middle and the bottom a little narrower.', { s: [A] }),
    stp('Add a short stem and a leaf.', { s: [bez([300, 175], [298, 135], [312, 105]), leaf(306, 135, 85, -35)] }),
    stp('Shade lightly all over, but keep a white highlight on the top left.', { x: [sunX(55, 55), arrowSVG(85, 80, 170, 140)], s: hatch((x, y) => pip(A, x, y) && !(((x - 245) / 24) ** 2 + ((y - 205) / 32) ** 2 < 1), [190, 150, 410, 360], 12, 1), w: hatchW }),
    stp('Press harder on the side away from the light, at the bottom right.', { s: hatch((x, y) => pip(A, x, y) && (x - 300) + (y - 250) > 55, [190, 150, 410, 360], 7, -1), w: hatchW }),
    stp('Draw the shadow under the apple.', { x: [fillE(335, 362, 120, 17, SHD, .45)] })]
  });
}
// 5. Cốc có quai
{
  L2.push({
    id: 'mug', icon: '☕', title: 'Mug', mat: 'Giấy, bút chì HB và 2B, tẩy. Nếu có: một chiếc cốc có quai.',
    pt: 'Mục tiêu: vẽ hình trụ có thêm quai cầm. Kiểm tra: miệng cốc là hình elip (không phải đường thẳng), quai nối đúng thân cốc, bóng dọc bên phải.',
    check: ['Is the top of the mug an oval?', 'Is the handle joined to the mug?', 'Did you shade the right side?'],
    steps: [stp('Draw an oval for the top of the mug.', { s: [dell(280, 130, 90, 26)] }),
    stp('Draw two straight sides going down.', { s: [dline(190, 130, 190, 300), dline(370, 130, 370, 300)] }),
    stp('Draw the curved bottom.', { s: [dell(280, 300, 90, 26, 0, 180)] }),
    stp('Draw the handle with two curves, one outside the other.', { s: [bez([369, 165], [475, 215], [369, 275]), bez([369, 190], [430, 215], [369, 250])] }),
    stp('Light comes from the left. Shade the right side of the mug with straight lines.', { x: [arrowSVG(30, 200, 125, 215)], s: cylHatch(280, 90, 130, 300, 26, 285, 368, 8), w: hatchW }),
    stp('Add the shadow on the table.', { x: [fillE(450, 308, 110, 15, SHD, .45)] })]
  });
}
// 6. Hình âm bản (bình hoa)
{
  const w = y => { const u = (y - 80) / 310; return 26 + 64 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 1.1 + 12 * u ** 3; };
  const vase = (x, y) => y >= 80 && y <= 390 && Math.abs(x - 300) < w(y), near = (x, y) => y >= 60 && y <= 410 && Math.abs(x - 300) < w(Math.min(390, Math.max(80, y))) + 34;
  const ys = Array.from({ length: 52 }, (_, i) => 80 + i * 6.0), R = ys.map(y => [300 + w(y), y]), Lf = ys.map(y => [300 - w(y), y]);
  L2.push({
    id: 'vase', icon: '🏺', title: 'Space around a vase', mat: 'Giấy, bút chì 2B, tẩy.',
    pt: 'Mục tiêu (hình âm bản): bé vẽ phần KHÔNG GIAN quanh vật để vật hiện ra. Kiểm tra: lọ hoa hai bên cân đối, bé không chạm vào bên trong lọ khi tô, mép lọ sạch và rõ.',
    check: ['Is the inside of the vase still white?', 'Are the two sides of the vase the same?', 'Is the edge of the vase clean?'],
    steps: [stp('Draw a big rectangle. This is the frame.', { s: [frame(110, 40, 490, 420)] }),
    stp('Draw a vase in the middle. Make both sides match.', { s: [Lf, R, dline(300 - w(80), 80, 300 + w(80), 80), dline(300 - w(390), 390, 300 + w(390), 390)] }),
    stp('Now shade the space AROUND the vase. Do not touch the inside of the vase!', { s: hatch((x, y) => !vase(x, y), [112, 42, 488, 418], 8, 1), w: hatchW }),
    stp('Make it darker close to the edge of the vase. The white vase will jump out!', { s: hatch((x, y) => !vase(x, y) && near(x, y), [112, 42, 488, 418], 8, -1), w: hatchW })]
  });
}
// 7. Chất liệu bề mặt
{
  const P = [[50, 40], [330, 40], [50, 250], [330, 250]], fur = [], wood = [], brick = [], veins = [];
  for (let i = 0; i < 42; i++) { const x = 62 + (i * 37) % 190, y = 52 + Math.floor(i / 6) * 19 + (i % 3) * 3; fur.push([[x, y], [x + 5, y + 8], [x + 3, y + 17]]); }
  for (let k = 0; k < 7; k++) wood.push(dparam(24, t => [345 + 190 * t, 58 + k * 20 + 6 * Math.sin(t * 9 + k)]));
  for (let r = 0; r < 6; r++) { const y = 262 + r * 22; brick.push(dline(52, y, 268, y)); for (let x = 52 + (r % 2) * 30 + 60; x < 268; x += 60) brick.push(dline(x, y, x, y + 22)); }
  const lf = [...bez([365, 450 - 270], [440, 250 - 260], [520, 450 - 270]), ...bez([520, 180], [440, 300], [365, 180])].map(p => p);
  for (let i = 1; i < 6; i++) { const x = 365 + i * 25; veins.push(dline(x, 180 + 0, x + 12, 180 - 14 - (3 - Math.abs(3 - i)) * 6)); }
  L2.push({
    id: 'texture', icon: '🧶', title: 'Textures', mat: 'Giấy, bút chì HB và 2B, tẩy. Cho bé sờ vật thật: lông thú nhồi bông, gỗ, lá cây, viên gạch.',
    pt: 'Mục tiêu: dùng nét khác nhau để tả cảm giác bề mặt (lông, vân gỗ, lá, gạch). Kiểm tra: bốn ô trông khác nhau rõ rệt, nét lông cùng hướng, vân gỗ chạy song song, gạch xếp so le.',
    check: ['Do the four boxes look different?', 'Do the fur strokes all point the same way?', 'Are the bricks in a staggered pattern?'],
    steps: [stp('Draw four boxes on your page.', { s: P.map(([x, y]) => frame(x, y, x + 220, y + 150)) }),
    stp('Fur: draw lots of tiny curved strokes, all in the same direction.', { s: fur, w: 3 }),
    stp('Wood: draw wavy lines side by side, then a little knot.', { s: [...wood.map(p => p), dell(480, 140, 14, 9)], w: 3 }),
    stp('A leaf: draw the pointy shape, a line down the middle, and little veins.', { s: [dparam(40, t => [350 + 160 * t, 325 - 58 * Math.sin(Math.PI * t) ** .8]), dparam(40, t => [350 + 160 * t, 325 + 58 * Math.sin(Math.PI * t) ** .8]), dline(350, 325, 510, 325), ...[0, 1, 2, 3, 4].flatMap(i => { const x = 385 + i * 24, h = 58 * Math.sin(Math.PI * (x + 14 - 350) / 160) ** .8 - 8; return [dline(x, 325, x + 14, 325 - h), dline(x, 325, x + 14, 325 + h)]; })], w: 3 }),
    stp('Bricks: draw rows of boxes. Start each row a little further along.', { s: brick, w: 3 })]
  });
}
// 8. Khuôn mặt cân đối
L2.push({
  id: 'face', icon: '🙂', title: 'A face', mat: 'Giấy, bút chì HB và 2B, tẩy. Cho bé nhìn mặt mình trong gương.',
  pt: 'Mục tiêu: hiểu tỉ lệ khuôn mặt: mắt nằm ở GIỮA đầu, mũi ở giữa mắt và cằm, miệng ở khoảng một phần ba từ mũi xuống cằm, tai nằm giữa đường mắt và mũi. Kiểm tra các vị trí này.',
  check: ['Are the eyes halfway down the head?', 'Is the nose halfway between the eyes and the chin?', 'Are the ears between the eyes and the nose?'],
  steps: [stp('Draw a big oval for the head.', { s: [dell(300, 225, 105, 145)] }),
  stp('Draw two light lines: one down the middle and one across the middle. The eyes will sit on the cross line.', { s: [dline(300, 70, 300, 380), dline(190, 225, 410, 225)], g: true }),
  stp('Draw two eyes on the cross line, with a space between them.', { s: [dell(255, 225, 26, 13), dell(345, 225, 26, 13), dell(255, 225, 6, 6), dell(345, 225, 6, 6)] }),
  stp('Draw the nose halfway between the eyes and the chin.', { s: [dline(292, 250, 285, 295), dell(300, 298, 17, 9, 0, 180)] }),
  stp('Draw the mouth about one third of the way from the nose to the chin.', { s: [dell(300, 322, 40, 18, 15, 165)] }),
  stp('Draw the ears. They go between the eye line and the nose.', { s: [dell(195, 265, 15, 36, 90, 270), dell(405, 265, 15, 36, -90, 90)] }),
  stp('Add eyebrows and hair. Now it looks like a real person!', { s: [bez([228, 195], [255, 178], [282, 195]), bez([318, 195], [345, 178], [372, 195]), dell(300, 225, 112, 152, 195, 345)] })]
});
// 9. Bố cục chia ba
{
  L2.push({
    id: 'thirds', icon: '🖼️', title: 'Placing things', mat: 'Giấy, bút chì HB, thước, tẩy.',
    pt: 'Mục tiêu (bố cục): chia khung thành 3×3 phần, đặt vật chính ở chỗ hai đường giao nhau và đường chân trời ở đường một phần ba thay vì chính giữa. Kiểm tra: vật chính không nằm giữa khung, còn khoảng trống hài hòa.',
    check: ['Is the horizon NOT in the middle?', 'Is the tree on a crossing point?', 'Is there empty space to look at?'],
    steps: [stp('Draw a rectangle for your picture.', { s: [frame(60, 50, 540, 410)] }),
    stp('Divide it into three parts across and three parts down with light lines.', { s: [dline(220, 50, 220, 410), dline(380, 50, 380, 410), dline(60, 170, 540, 170), dline(60, 290, 540, 290)], g: true }),
    stp('Draw the ground line (the horizon) on the lower line, not in the middle.', { s: [dline(60, 290, 540, 290)] }),
    stp('Draw a tree where two lines cross, on the left.', { s: [dline(212, 290, 210, 235), dline(228, 290, 230, 235), dell(220, 195, 60, 55)] }),
    stp('Put the sun where two lines cross on the right.', { s: [dell(380, 170, 28, 28)] }),
    stp('Add some birds in the empty space.', { s: [[[430, 230], [445, 220], [460, 232]], [[460, 232], [475, 220], [490, 230]], [[300, 120], [312, 110], [325, 122]], [[325, 122], [338, 110], [350, 120]]] })]
  });
}
// 10. Xa và gần
L2.push({
  id: 'nearfar', icon: '🌳', title: 'Near and far', mat: 'Giấy, bút chì HB, tẩy.',
  pt: 'Mục tiêu: vật gần thì to và thấp trên trang giấy, vật xa thì nhỏ và cao hơn, gần đường chân trời. Kiểm tra: ba cây to–vừa–nhỏ, cây gần nằm thấp nhất, con đường hẹp dần về phía xa.',
  check: ['Is the nearest tree the biggest?', 'Is the farthest tree the smallest and higher up?', 'Does the path get narrower?'],
  steps: [stp('Draw a frame and a line across for the horizon.', { s: [frame(60, 50, 540, 420), dline(60, 250, 540, 250)] }),
  stp('Draw a BIG tree at the front. It is close, so it is large and low on the page.', { s: [dline(118, 410, 120, 320), dline(162, 410, 160, 320), dell(140, 255, 78, 70)] }),
  stp('Draw a medium tree behind. It is farther away, so it is smaller and higher.', { s: [dline(292, 335, 293, 290), dline(318, 335, 317, 290), dell(305, 258, 44, 40)] }),
  stp('Draw a small tree far away, near the horizon.', { s: [dline(428, 278, 428, 262), dline(438, 278, 438, 262), dell(433, 248, 24, 22)] }),
  stp('Draw a path that gets narrower as it goes far away.', { s: [dline(215, 420, 440, 280), dline(330, 420, 448, 282)] })]
});
// 11. Màu nóng – lạnh (hoàng hôn)
L2.push({
  id: 'sunset', icon: '🌅', title: 'Warm and cool colours', hint: 'Warm colours (red, orange, yellow) feel close and hot. Cool colours (blue, purple) feel far and calm.', mat: 'Giấy, bút chì màu hoặc sáp màu: vàng, cam, đỏ, tím, xanh dương.',
  pt: 'Mục tiêu: màu nóng (vàng, cam, đỏ) ở gần mặt trời; màu lạnh (tím, xanh) ở xa. Kiểm tra: màu chuyển dần, không tô kín một màu; vùng quanh mặt trời ấm, trên cao và biển lạnh.',
  check: ['Is the sky near the sun warm (yellow, orange)?', 'Is the top of the sky cool (purple)?', 'Is the sea cool (blue)?'],
  steps: [stp('Draw a frame, the sea line, and half a sun sitting on it.', { s: [frame(60, 60, 540, 400), dline(60, 300, 540, 300), dell(300, 300, 60, 60, 180, 360)] }),
  stp('Colour the sun yellow. Colour the sky around it orange. These are warm colours.', { x: [fillR(60, 160, 480, 140, '#fb923c', .5), `<path d="M240 300 A60 60 0 0 1 360 300 Z" fill="#facc15"/>`] }),
  stp('Colour the top of the sky purple. Purple is a cool colour.', { x: [fillR(60, 60, 480, 100, '#a855f7', .4)] }),
  stp('Colour the sea blue, and add yellow lines for the sun’s reflection.', { x: [fillR(60, 300, 480, 100, '#3b82f6', .45), ...[0, 1, 2, 3, 4].map(i => `<line x1="${270 + i * 15}" y1="${312 + i * 17}" x2="${330 - i * 15}" y2="${312 + i * 17}" stroke="#facc15" stroke-width="6" stroke-linecap="round"/>`)] })]
});

PAPER_LEVELS.push({ id: 2, title: 'Level 2 · Light, form and looking', groups: [{ h: 'Make things look round and solid', items: L2.slice(0, 5) }, { h: 'Look, place and colour', items: L2.slice(5) }] });

/* =====================================================================================
   CẤP 3 — Space, scenes and paint
   ===================================================================================== */
const L3 = [];
// 1. Phối cảnh một điểm tụ: con đường
{
  const vp = [300, 190], dashes = [[0, .12], [.2, .3], [.37, .45], [.51, .58], [.63, .68], [.72, .76], [.8, .83]], ts = [.1, .35, .55, .7, .8, .88];
  const poles = side => ts.map(t => { const bx = side < 0 ? 90 + 210 * t : 510 - 210 * t, by = 420 - 230 * t, H = 360 * (1 - t), bar = 18 * (1 - t) + 4; return [dline(bx, by, bx, by - H), dline(bx - bar, by - H + 6, bx + bar, by - H + 6)]; }).flat();
  const tops = side => ts.map(t => [side < 0 ? 90 + 210 * t : 510 - 210 * t, 60 + 130 * t + 6]);
  L3.push({
    id: 'road', icon: '🛣️', title: 'Long road', mat: 'Giấy, bút chì HB, thước (nếu cần), tẩy. Cho bé nhìn ra đường ray, con đường hoặc hành lang thật.',
    pt: 'Mục tiêu (phối cảnh một điểm tụ): mọi đường song song đi xa đều gặp nhau ở một điểm trên đường chân trời. Kiểm tra: mép đường, hàng cột và dây điện đều hướng về điểm đó; các vạch và cột nhỏ dần, sát dần khi xa.',
    check: ['Do the road edges meet at the dot?', 'Do the poles get smaller and closer together?', 'Do the dashes get shorter far away?'],
    steps: [stp('Draw a frame. Draw the horizon, a line across, at eye level.', { s: [frame(60, 60, 540, 420), dline(60, 190, 540, 190)] }),
    stp('Put a dot in the middle of the horizon. This is the vanishing point, where the lines meet.', { x: [dotX(300, 190, 'vanishing point', 16, -14)] }),
    stp('Draw two road edges from the bottom, going to the dot.', { s: [dline(150, 420, 300, 190), dline(450, 420, 300, 190)] }),
    stp('Draw dashes down the middle. Far away they get shorter and closer.', { s: dashes.map(([a, b]) => dline(300, 420 - 230 * a, 300, 420 - 230 * b)) }),
    stp('Draw poles on the left. They get shorter and closer together as they go far away.', { s: poles(-1) }),
    stp('Draw poles on the right, and join the tops with wires.', { s: [...poles(1), tops(-1), tops(1)] }),
    stp('Shade the road a little, to make it look like a road.', { x: [fillP([[150, 420], [450, 420], [300, 190]], SHD, .28)] })]
  });
}
// 2. Hộp trong phối cảnh
{
  const vp = [300, 160], back = (c, k) => pt(c, vp, k);
  const b1 = { TL: [130, 260], TR: [250, 260], BR: [250, 360] }, bt = { TL: back(b1.TL, .28), TR: back(b1.TR, .28), BR: back(b1.BR, .28) };
  const c2 = { TL: [350, 290], TR: [440, 290], BL: [350, 360] }, b2 = { TL: back(c2.TL, .3), TR: back(c2.TR, .3), BL: back(c2.BL, .3) };
  const side1 = [b1.TR, bt.TR, bt.BR, b1.BR], side2 = [c2.TL, b2.TL, b2.BL, c2.BL];
  L3.push({
    id: 'boxes', icon: '📦', title: 'Boxes in space', mat: 'Giấy, bút chì HB, thước, tẩy. Cho bé nhìn một hộp thật đặt thấp hơn tầm mắt.',
    pt: 'Mục tiêu: dùng cùng một điểm tụ cho nhiều hộp. Kiểm tra: các cạnh đi xa của cả hai hộp cùng hướng về điểm đỏ; hộp bên trái thấy mặt bên phải, hộp bên phải thấy mặt bên trái.',
    check: ['Do the slanted edges of both boxes point to the dot?', 'Does the left box show its right side?', 'Does the right box show its left side?'],
    steps: [stp('Draw the horizon and put the vanishing point dot on it.', { s: [dline(60, 160, 540, 160)], x: [dotX(300, 160, 'vanishing point', 16, -14)] }),
    stp('Draw the front of the first box: a rectangle on the left, below the horizon.', { s: [frame(130, 260, 250, 360)] }),
    stp('Draw light lines from three corners to the dot. These show where the box goes.', { s: [dline(...b1.TL, ...vp), dline(...b1.TR, ...vp), dline(...b1.BR, ...vp)], g: true }),
    stp('Choose how deep the box is. Draw the back edges and join them up.', { s: [dline(...b1.TL, ...bt.TL), dline(...b1.TR, ...bt.TR), dline(...b1.BR, ...bt.BR), dline(...bt.TL, ...bt.TR), dline(...bt.TR, ...bt.BR)] }),
    stp('Draw a second box on the right of the dot. You will see its left side.', { s: [frame(350, 290, 440, 360), dline(...c2.TL, ...b2.TL), dline(...c2.TR, ...b2.TR), dline(...c2.BL, ...b2.BL), dline(...b2.TL, ...b2.TR), dline(...b2.TL, ...b2.BL)] }),
    stp('Shade the side faces to make the boxes look solid.', { s: [...hatch((x, y) => pip(side1, x, y), [240, 220, 270, 365], 6, 1), ...hatch((x, y) => pip(side2, x, y), [340, 280, 420, 365], 6, -1)], w: hatchW })]
  });
}
// 3. Tĩnh vật
{
  const A = appleO(170, 310, 68), tbl = 380;
  L3.push({
    id: 'still', icon: '🍎', title: 'Still life', hint: 'Try colouring it with coloured pencils. Use the same light direction for all the objects.', mat: 'Giấy, bút chì HB–2B–4B, tẩy. Bày một quả táo, một cốc và một cuốn sách trên bàn, chiếu đèn từ bên trái.',
    pt: 'Mục tiêu: bày và vẽ tĩnh vật theo trình tự: khung nhóm vật → hình lớn → chi tiết → bóng. Kiểm tra: cả ba vật có cùng hướng sáng, bóng đổ cùng một phía, các vật chạm bàn (có bóng tiếp xúc), cỡ tương quan hợp lý.',
    check: ['Is the light in the same direction for all three?', 'Do all the shadows fall on the same side?', 'Do the objects sit on the table?'],
    steps: [stp('Set up an apple, a mug and a book on a table. Draw the table edge.', { s: [dline(60, tbl, 540, tbl)] }),
    stp('Look at all three together. Draw one big light shape around the whole group.', { s: [frame(80, 170, 520, 385)], g: true }),
    stp('Draw the apple on the left.', { s: [A, bez([170, 238], [168, 215], [180, 198])] }),
    stp('Draw the mug in the middle: an oval on top, two sides, a curved bottom, and a handle.', { s: [dell(320, 215, 50, 15), dline(270, 215, 270, 365), dline(370, 215, 370, 365), dell(320, 365, 50, 15, 0, 180), bez([370, 245], [410, 285], [370, 325])] }),
    stp('Draw the book standing on the right: a tall rectangle, a spine line, and page lines.', { s: [frame(435, 200, 505, 380), dline(450, 200, 450, 380), dline(462, 215, 462, 365), dline(470, 215, 470, 365)] }),
    stp('Light comes from the left. Shade each object on its right side.', { x: [arrowSVG(20, 120, 100, 150)], s: [...hatch((x, y) => pip(A, x, y) && (x - 170) + (y - 310) > 30, [100, 240, 245, 380], 7, -1), ...cylHatch(320, 50, 215, 365, 15, 335, 368, 6), ...hatch((x, y) => x > 478, [435, 200, 505, 380], 6, 1)], w: hatchW }),
    stp('Draw shadows on the table, all on the right of each object.', { x: [fillE(240, 384, 66, 9, SHD, .45), fillE(400, 384, 48, 8, SHD, .45), fillE(535, 384, 28, 7, SHD, .45)] })]
  });
}
// 4. Phong cảnh có chiều sâu
{
  const far = x => 200 + 22 * Math.sin(x / 55), mid = x => 270 + 28 * Math.sin(x / 70 + 1.2), near = x => 340 + 20 * Math.sin(x / 90 + 2.5);
  const curve = f => dparam(60, t => [40 + 520 * t, f(40 + 520 * t)]), poly = f => [...curve(f), [560, 420], [40, 420]];
  L3.push({
    id: 'landscape', icon: '🏞️', title: 'Hills and sky', hint: 'Far things are light and blurry. Near things are dark and clear. That is how you make deep space!', mat: 'Giấy, bút chì HB–2B–4B (hoặc bút chì màu), tẩy.',
    pt: 'Mục tiêu (chiều sâu): xa thì nhạt, gần thì đậm; xếp lớp đồi chồng lên nhau. Kiểm tra: ba lớp đồi nhạt–vừa–đậm, cây ở tiền cảnh đậm và rõ nhất, bầu trời để nhẹ.',
    check: ['Are the far hills the lightest?', 'Is the tree at the front the darkest?', 'Do the hills overlap each other?'],
    steps: [stp('Draw a frame. Then draw the faraway hills with a light, wavy line.', { s: [frame(40, 40, 560, 420), curve(far)] }),
    stp('Draw the middle hills, lower down on the page. They overlap the far hills.', { s: [curve(mid)] }),
    stp('Draw the hill at the front, lower still.', { s: [curve(near)] }),
    stp('Draw a big tree at the front, with a trunk and a round crown.', { s: [dline(432, 358, 430, 275), dline(450, 358, 452, 275), dell(441, 235, 62, 52)] }),
    stp('Draw the sun and a few clouds in the sky.', { s: [dell(120, 100, 28, 28), dell(300, 100, 40, 18, 180, 360), dell(350, 105, 32, 16, 180, 360)] }),
    stp('Shade each layer: the far hills very lightly, the middle a bit more, the front the darkest.', { x: [fillP(poly(far), SHD, .1), fillP(poly(mid), SHD, .16), fillP(poly(near), SHD, .24), fillE(441, 235, 62, 52, SHD, .3)] })]
  });
}
// 5. Nguồn sáng
{
  const Bs = [[130, 'L'], [300, 'T'], [470, 'R']], ball = (cx, f) => hatch((x, y) => Math.hypot(x - cx, y - 235) < 48 && f(x - cx, y - 235), [cx - 50, 185, cx + 50, 285], 6, 1);
  L3.push({
    id: 'light', icon: '💡', title: 'Where is the light?', mat: 'Giấy, bút chì HB và 2B, tẩy. Thí nghiệm: dùng đèn pin chiếu quả bóng từ các hướng khác nhau cho bé quan sát bóng.',
    pt: 'Mục tiêu: bóng luôn nằm ở phía đối diện nguồn sáng. Hãy thử thí nghiệm đèn pin với một quả bóng trước khi vẽ. Kiểm tra: bóng của quả 1 sang phải, quả 2 ngay dưới, quả 3 sang trái; phần tối trên quả bóng cũng ngược hướng sáng.',
    check: ['Is the shadow always on the opposite side from the light?', 'Is each ball dark on the side away from the light?'],
    steps: [stp('Draw the ground line and three balls in a row.', { s: [dline(40, 285, 560, 285), dell(130, 235, 48, 48), dell(300, 235, 48, 48), dell(470, 235, 48, 48)] }),
    stp('Ball 1: light comes from the LEFT. Shade the right side and draw the shadow to the right.', { x: [arrowSVG(30, 130, 100, 150), fillE(205, 288, 72, 9, SHD, .45)], s: ball(130, dx => dx > 12), w: hatchW }),
    stp('Ball 2: light comes from ABOVE. Shade the bottom and draw the shadow right underneath.', { x: [arrowSVG(300, 40, 300, 120), fillE(300, 289, 58, 9, SHD, .45)], s: ball(300, (dx, dy) => dy > 12), w: hatchW }),
    stp('Ball 3: light comes from the RIGHT. Shade the left side and draw the shadow to the left.', { x: [arrowSVG(570, 130, 500, 150), fillE(395, 288, 72, 9, SHD, .45)], s: ball(470, dx => dx < -12), w: hatchW }),
    stp('Look! The shadow is always on the opposite side from the light.', {})]
  });
}
// 6. Người đúng tỉ lệ
{
  const tick = k => 48 + 64 * k;
  L3.push({
    id: 'person', icon: '🧍', title: 'A whole person', mat: 'Giấy, bút chì HB, tẩy, thước. Cho bé tự đứng trước gương và đếm đầu.',
    pt: 'Mục tiêu (tỉ lệ): người cao khoảng năm đầu; thân hai đầu, chân hai đầu. Kiểm tra: các vạch chia đều, đầu chiếm một ô, chân dài bằng thân, tay dài tới nửa đùi.',
    check: ['Is the person five heads tall?', 'Are the legs as long as the body?', 'Do the arms reach the middle of the legs?'],
    steps: [stp('Draw five light marks down the side, all the same distance apart. Each space is one head.', { s: [0, 1, 2, 3, 4, 5].map(k => dline(150, tick(k), 220, tick(k))), g: true }),
    stp('Draw the head in the first space.', { s: [dell(300, 80, 30, 32)] }),
    stp('Draw the neck and the body in the next two spaces.', { s: [dline(292, 112, 292, 125), dline(308, 112, 308, 125), dpoly([[262, 125], [338, 125], [330, 250], [270, 250]], true)] }),
    stp('Draw the legs in the last two spaces.', { s: [dpoly([[270, 250], [270, 360], [298, 360], [299, 250]]), dpoly([[301, 250], [302, 360], [330, 360], [330, 250]])] }),
    stp('Draw the arms. The hands reach about halfway down the legs.', { s: [dpoly([[262, 130], [238, 250], [252, 254], [272, 160]]), dpoly([[338, 130], [362, 250], [348, 254], [328, 160]])] }),
    stp('Add feet, a face and hair to finish.', { s: [dell(280, 366, 18, 8, 0, 360), dell(320, 366, 18, 8, 0, 360), dell(290, 78, 3, 3), dell(310, 78, 3, 3), dell(300, 92, 10, 6, 10, 170), dell(300, 74, 36, 36, 190, 350)] })]
  });
}
// 7. Phác nhanh: chim bay
L3.push({
  id: 'bird', icon: '🕊️', title: 'Bird in flight', mat: 'Giấy, bút chì mềm 2B hoặc 4B, tẩy. Cho bé xem ảnh hoặc video chim bay trước khi vẽ.',
  pt: 'Mục tiêu (vẽ nhanh, phác chuyển động): vẽ lướt thật nhanh, nét dài thoải mái. Kiểm tra: cánh có đường cong mượt, thân nghiêng chứ không nằm ngang cứng, bé không dừng tay để sửa từng nét.',
  check: ['Are the lines smooth and quick?', 'Does the wing curve up?', 'Does the bird look like it is moving?'],
  steps: [stp('Draw a long tilted oval for the body. Draw it in one quick go.', { s: [dellr(300, 260, 95, 38, -.25)] }),
  stp('Add a round head at the front.', { s: [dell(392, 222, 28, 26)] }),
  stp('Draw a small pointy beak.', { s: [dpoly([[416, 214], [452, 226], [416, 236]], true)] }),
  stp('Draw one big wing: a long curve up and a long curve back.', { s: [[...bez([275, 235], [250, 95], [140, 75]), ...bez([140, 75], [200, 150], [330, 245])]] }),
  stp('Draw the tail with two or three quick lines.', { s: [dline(215, 275, 120, 300), dline(215, 285, 130, 325), dline(215, 292, 150, 345)] }),
  stp('Add an eye and three feather lines on the wing.', { s: [dell(400, 218, 4, 4), bez([260, 205], [220, 150], [175, 112]), bez([285, 215], [245, 165], [215, 135]), bez([305, 228], [275, 190], [250, 160])] })]
});
// 8. Màu nước: bầu trời
{
  const gradDef = '<defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".8"/><stop offset="1" stop-color="#3b82f6" stop-opacity=".04"/></linearGradient></defs>';
  L3.push({
    id: 'wash', icon: '🎨', title: 'Watercolour sky', hint: 'Let the paint dry flat. Do not touch it while it is wet!', mat: 'Giấy vẽ màu nước (hoặc giấy dày), màu nước, cọ lớn và cọ nhỏ, cốc nước, khăn giấy, băng dính giấy dán mép.',
    pt: 'Mục tiêu: học “lướt nước” (wash), “ướt trên ướt” và “thấm bớt bằng khăn giấy” để tạo mây. Kiểm tra: màu xanh đậm ở trên nhạt dần xuống chân trời, màu hồng hòa vào mềm mại, mây là chỗ sáng; đồi tối vẽ SAU khi lớp nền khô. Nên tập trên giấy nháp trước.',
    check: ['Does the blue get lighter near the horizon?', 'Did you keep the clouds soft?', 'Did you wait for the sky to dry before the hills?'],
    steps: [stp('Tape your paper down. Draw a frame lightly with a pencil.', { s: [frame(60, 60, 540, 400)] }),
    stp('Wet the sky area with clean water and a big brush. The paper should shine.', { x: [fillR(60, 60, 480, 250, '#7dd3fc', .15)] }),
    stp('Paint blue from the top. Use more water as you go down, so it fades.', { x: [gradDef + '<rect x="60" y="60" width="480" height="250" fill="url(#skyg)"/>'] }),
    stp('While it is still wet, touch a little pink near the horizon. It will melt in. This is wet-in-wet.', { x: [fillE(300, 270, 190, 26, '#f472b6', .5, 'filter="url(#blr)"')] }),
    stp('Press a tissue on the wet paint and lift it off. Soft clouds appear!', { x: [fillE(190, 140, 62, 18, '#fff', .8, 'filter="url(#blr)"'), fillE(380, 190, 74, 16, '#fff', .8, 'filter="url(#blr)"')] }),
    stp('Let it dry. Then paint dark hills at the bottom, with less water and stronger colour.', { x: [fillP([[60, 400], [60, 320], [150, 290], [240, 320], [330, 280], [430, 315], [540, 285], [540, 400]], '#166534', .75), fillP([[60, 400], [60, 360], [200, 338], [360, 362], [540, 340], [540, 400]], '#14532d', .8)] })]
  });
}
// 9. Sáp màu chống thấm
{
  const star = (cx, cy, r) => dpoly([0, 1, 2, 3, 4].map(k => [cx + r * Math.cos((-90 + 144 * k) * Math.PI / 180), cy + r * Math.sin((-90 + 144 * k) * Math.PI / 180)]), true).map(p => p.join(',')).join(' ');
  const sparkle = op => `<g fill="#fef08a" stroke="#eab308" stroke-width="2" opacity="${op}"><circle cx="400" cy="140" r="52"/><polygon points="${star(150, 130, 24)}"/><polygon points="${star(230, 250, 18)}"/><polygon points="${star(120, 300, 16)}"/><polygon points="${star(470, 290, 20)}"/></g>`;
  L3.push({
    id: 'resist', icon: '🌙', title: 'Moon and stars', hint: 'Wax and water do not mix. That is why the moon stays bright!', mat: 'Giấy dày, sáp màu trắng/vàng (hoặc nến), màu nước xanh đậm hoặc mực loãng, cọ to.',
    pt: 'Mục tiêu (kỹ thuật chống thấm): sáp đẩy màu nước ra nên hình vẽ bằng sáp “hiện lên” khi quét màu. Kiểm tra: bé ấn sáp đủ mạnh, quét màu đều một lượt, không chà đi chà lại.',
    check: ['Did you press hard with the wax?', 'Do the moon and stars stay bright?', 'Is the dark paint smooth?'],
    steps: [stp('Draw a frame lightly with a pencil.', { s: [frame(60, 60, 540, 400)] }),
    stp('Press hard with a white or yellow wax crayon. Draw a big moon and some stars. It is hard to see!', { x: [sparkle(.3)] }),
    stp('Now paint dark blue all over the paper. The wax pushes the paint away!', { x: [fillR(60, 60, 480, 340, '#1e3a8a', .85), sparkle(1)] }),
    stp('Add a few dots of white or yellow crayon for more stars once it is dry.', { x: [`<g fill="#fff"><circle cx="90" cy="90" r="4"/><circle cx="320" cy="100" r="4"/><circle cx="510" cy="200" r="4"/><circle cx="330" cy="330" r="4"/><circle cx="90" cy="220" r="4"/></g>`] })]
  });
}
// 10. Bốn mùa
{
  const X = [105, 235, 365, 495], trunk = x => [dline(x - 9, 365, x - 7, 250), dline(x + 9, 365, x + 7, 250)];
  L3.push({
    id: 'seasons', icon: '🍂', title: 'Four seasons tree', hint: 'Colour pencils or pastels work well. Use broad, bold strokes.', mat: 'Giấy, bút chì HB, bút chì màu hoặc phấn dầu/phấn màu: hồng, xanh lá, cam, đỏ, nâu, trắng.',
    pt: 'Mục tiêu: cùng một cái cây thay đổi theo mùa bằng màu sắc. Kiểm tra: bốn cây cùng thân và vị trí, chỉ khác tán lá và màu; cây mùa đông có cành trụi; dùng màu ấm cho thu, màu tươi cho xuân.',
    check: ['Are all four trunks the same?', 'Does each tree have different colours?', 'Does the winter tree have bare branches?'],
    steps: [stp('Draw the ground line and four trunks that look the same.', { s: [dline(40, 365, 560, 365), ...X.flatMap(trunk)] }),
    stp('Spring: draw a round crown. Colour it light green with pink flowers.', { s: [dell(X[0], 205, 56, 52)], x: [fillE(X[0], 205, 56, 52, '#86efac', .7), ...[[-22, -15], [18, -25], [10, 12], [-15, 20], [30, 0]].map(([a, b]) => `<circle cx="${X[0] + a}" cy="${205 + b}" r="7" fill="#f9a8d4"/>`)] }),
    stp('Summer: draw a big full crown. Colour it deep green.', { s: [dell(X[1], 205, 60, 56)], x: [fillE(X[1], 205, 60, 56, '#16a34a', .75)] }),
    stp('Autumn: draw a crown. Colour it orange, red and yellow. Add falling leaves.', { s: [dell(X[2], 205, 56, 52)], x: [fillE(X[2], 205, 56, 52, '#fb923c', .75), fillE(X[2] - 18, 195, 24, 22, '#ef4444', .6), fillE(X[2] + 20, 220, 22, 20, '#facc15', .7), `<circle cx="${X[2] - 30}" cy="340" r="6" fill="#ef4444"/><circle cx="${X[2] + 25}" cy="352" r="6" fill="#fb923c"/>`] }),
    stp('Winter: no crown. Draw bare branches, and some snow on the ground.', { s: [dline(X[3], 250, X[3], 180), dline(X[3], 215, X[3] - 40, 165), dline(X[3], 215, X[3] + 40, 165), dline(X[3], 190, X[3] - 22, 140), dline(X[3], 190, X[3] + 22, 140)], x: [fillR(430, 362, 130, 8, '#e0f2fe', 1)] })]
  });
}
// 11. Dự án cuối
L3.push({
  id: 'project', icon: '🏆', title: 'My own picture', hint: 'You did it! Show your picture to someone. Tell them how you made it.', mat: 'Giấy A4 hoặc A3, bút chì HB–2B–4B, tẩy, bút chì màu/màu nước/phấn tùy ý.',
  pt: 'Dự án cuối: bé tự chọn chủ đề (cái cây, ngôi nhà, con vật, góc phòng…) và áp dụng mọi điều đã học: bố cục chia ba, xa–gần, nguồn sáng, đậm nhạt và màu. Hãy khuyến khích và hỏi bé về lựa chọn của mình, đừng sửa hộ. Có thể chụp ảnh lưu vào Gallery.',
  check: ['Is the main thing big and on a third line?', 'Did you show far and near?', 'Do all the shadows go the same way?', 'Did you use warm and cool colours?'],
  steps: [stp('Choose what to draw: a tree, a house, an animal, or your own idea!', {}),
  stp('Draw a frame. Lightly divide it into thirds.', { s: [frame(60, 50, 540, 410), dline(220, 50, 220, 410), dline(380, 50, 380, 410), dline(60, 170, 540, 170), dline(60, 290, 540, 290)], g: true }),
  stp('Draw the horizon on a third line, not in the middle.', { s: [dline(60, 290, 540, 290)] }),
  stp('Draw your main thing BIG, on a crossing point.', { x: [dotX(220, 290), dotX(380, 170), dotX(220, 170), dotX(380, 290)] }),
  stp('Add smaller things farther away, higher up and nearer the horizon.', {}),
  stp('Decide where the light comes from. Draw a little arrow in the corner.', { x: [sunX(80, 90), arrowSVG(110, 110, 190, 160)] }),
  stp('Shade away from the light and draw shadows. Press harder for dark, softly for light.', {}),
  stp('Add colour. Warm colours for things that are close, cool colours for things far away.', {})]
});

PAPER_LEVELS.push({ id: 3, title: 'Level 3 · Space, scenes and paint', groups: [{ h: 'Space and perspective', items: L3.slice(0, 3) }, { h: 'Scenes, people and movement', items: L3.slice(3, 7) }, { h: 'Painting and projects', items: L3.slice(7) }] });

/* Từ vựng cho từng bài vẽ: [từ tiếng Anh, nghĩa tiếng Việt, emoji]. Bé nghe và chạm vào từ trong câu hướng dẫn. */
const PAPER_WORDS = {
  sun: [['circle', 'hình tròn', '⭕'], ['rays', 'tia nắng', '☀️'], ['eyes', 'mắt', '👀'], ['smile', 'nụ cười', '😊']],
  house: [['square', 'hình vuông', '🟦'], ['roof', 'mái nhà', '🏠'], ['door', 'cửa ra vào', '🚪'], ['windows', 'cửa sổ', '🪟'], ['chimney', 'ống khói', '🏭']],
  flower: [['circle', 'hình tròn', '⭕'], ['petals', 'cánh hoa', '🌼'], ['stem', 'thân cây', '🌱'], ['leaf', 'chiếc lá', '🍃']],
  fish: [['body', 'thân', '🐟'], ['tail', 'đuôi', '🐠'], ['fin', 'vây', '🌊'], ['eye', 'mắt', '👁️']],
  snowman: [['ball', 'quả cầu', '⚪'], ['hat', 'cái mũ', '🎩'], ['nose', 'mũi', '🥕'], ['scarf', 'khăn quàng', '🧣']],
  cat: [['head', 'đầu', '🐱'], ['ears', 'tai', '👂'], ['whiskers', 'râu mèo', '〰️'], ['tail', 'đuôi', '🐈']],
  tone: [['light', 'nhạt, sáng', '🌕'], ['dark', 'đậm, tối', '🌑'], ['press', 'ấn', '👇'], ['softly', 'nhẹ nhàng', '🪶'], ['box', 'cái hộp', '📦']],
  line: [['line', 'đường kẻ', '➖'], ['straight', 'thẳng', '📏'], ['slowly', 'chậm rãi', '🐢']],
  zig: [['zigzag', 'đường ngoằn ngoèo', '⚡'], ['sharp', 'nhọn', '🔺'], ['slowly', 'chậm rãi', '🐢']],
  wave: [['wave', 'sóng', '🌊'], ['curve', 'đường cong', '〰️'], ['slowly', 'chậm rãi', '🐢']],
  circle: [['circle', 'hình tròn', '⭕'], ['round', 'tròn', '🔵'], ['slowly', 'chậm rãi', '🐢']],
  hatch: [['hatching', 'gạch bóng', '🖊️'], ['slanted', 'nghiêng', '📐'], ['lines', 'những đường kẻ', '〰️']],
  cross: [['cross', 'chéo nhau', '✖️'], ['hatching', 'gạch bóng', '🖊️'], ['lines', 'những đường kẻ', '〰️']],
  loops: [['loop', 'vòng lặp', '➰'], ['smooth', 'trơn, mượt', '🧈'], ['slowly', 'chậm rãi', '🐢']],
  spiral: [['spiral', 'hình xoắn ốc', '🌀'], ['round', 'tròn', '🔵'], ['slowly', 'chậm rãi', '🐢']],
  ball: [['light', 'ánh sáng', '💡'], ['shadow', 'cái bóng', '🌑'], ['highlight', 'điểm sáng', '✨'], ['dark', 'tối, đậm', '⚫'], ['shade', 'tô bóng', '✏️']],
  can: [['oval', 'hình bầu dục', '🥚'], ['straight', 'thẳng', '📏'], ['curve', 'đường cong', '〰️'], ['shade', 'tô bóng', '✏️'], ['side', 'bên cạnh', '↔️']],
  cube: [['square', 'hình vuông', '🟦'], ['corner', 'góc', '📐'], ['parallel', 'song song', '🟰'], ['top', 'mặt trên', '⬆️'], ['shadow', 'cái bóng', '🌑']],
  apple: [['round', 'tròn', '🔵'], ['stem', 'cuống', '🌱'], ['leaf', 'chiếc lá', '🍃'], ['highlight', 'điểm sáng', '✨'], ['shadow', 'cái bóng', '🌑']],
  mug: [['mug', 'cái cốc', '☕'], ['handle', 'quai cốc', '➰'], ['oval', 'hình bầu dục', '🥚'], ['table', 'cái bàn', '🪑'], ['shadow', 'cái bóng', '🌑']],
  vase: [['vase', 'bình hoa', '🏺'], ['space', 'khoảng trống', '⬜'], ['around', 'xung quanh', '🔄'], ['edge', 'mép, rìa', '📏'], ['darker', 'đậm hơn', '⚫']],
  texture: [['fur', 'lông thú', '🧸'], ['wood', 'gỗ', '🪵'], ['leaf', 'chiếc lá', '🍃'], ['bricks', 'những viên gạch', '🧱'], ['wavy', 'lượn sóng', '🌊']],
  face: [['head', 'đầu', '🙂'], ['eyes', 'mắt', '👀'], ['nose', 'mũi', '👃'], ['mouth', 'miệng', '👄'], ['ears', 'tai', '👂'], ['hair', 'tóc', '💇']],
  thirds: [['frame', 'khung tranh', '🖼️'], ['divide', 'chia ra', '➗'], ['horizon', 'đường chân trời', '🌅'], ['empty', 'trống', '⬜'], ['sun', 'mặt trời', '☀️']],
  nearfar: [['near', 'gần', '👈'], ['far', 'xa', '👉'], ['big', 'to', '🐘'], ['small', 'nhỏ', '🐜'], ['path', 'con đường nhỏ', '🛤️']],
  sunset: [['warm', 'ấm (màu)', '🔥'], ['cool', 'mát (màu)', '❄️'], ['orange', 'màu cam', '🟠'], ['purple', 'màu tím', '🟣'], ['sea', 'biển', '🌊']],
  road: [['road', 'con đường', '🛣️'], ['horizon', 'đường chân trời', '🌅'], ['vanishing point', 'điểm tụ (nơi các đường gặp nhau)', '🎯'], ['poles', 'cột điện', '⚡'], ['wires', 'dây điện', '〰️']],
  boxes: [['box', 'cái hộp', '📦'], ['corner', 'góc', '📐'], ['behind', 'phía sau', '⬅️'], ['deep', 'sâu', '🕳️'], ['solid', 'khối đặc', '🧊']],
  still: [['table', 'cái bàn', '🪑'], ['group', 'nhóm', '👥'], ['book', 'quyển sách', '📖'], ['light', 'ánh sáng', '💡'], ['shadow', 'cái bóng', '🌑']],
  landscape: [['hills', 'những ngọn đồi', '⛰️'], ['sky', 'bầu trời', '☁️'], ['far', 'xa', '👉'], ['front', 'phía trước', '👈'], ['shade', 'tô bóng', '✏️']],
  light: [['light', 'ánh sáng', '💡'], ['shadow', 'cái bóng', '🌑'], ['opposite', 'ngược lại', '↔️'], ['ball', 'quả bóng', '⚽']],
  person: [['head', 'đầu', '🙂'], ['body', 'thân người', '🧍'], ['arms', 'cánh tay', '💪'], ['legs', 'đôi chân', '🦵'], ['tall', 'cao', '📏']],
  bird: [['body', 'thân chim', '🐦'], ['head', 'cái đầu', '🙂'], ['beak', 'cái mỏ', '🐤'], ['wing', 'cánh', '🪽'], ['tail', 'cái đuôi', '🕊️'], ['quick', 'nhanh', '⚡']],
  wash: [['wet', 'ướt', '💧'], ['dry', 'khô', '☀️'], ['brush', 'cái cọ', '🖌️'], ['water', 'nước', '💦'], ['sky', 'bầu trời', '☁️']],
  resist: [['wax', 'sáp', '🕯️'], ['moon', 'mặt trăng', '🌙'], ['stars', 'các ngôi sao', '⭐'], ['paint', 'sơn, màu vẽ', '🎨'], ['night', 'ban đêm', '🌃']],
  seasons: [['spring', 'mùa xuân', '🌸'], ['summer', 'mùa hè', '☀️'], ['autumn', 'mùa thu', '🍂'], ['winter', 'mùa đông', '❄️'], ['tree', 'cái cây', '🌳']],
  project: [['idea', 'ý tưởng', '💡'], ['picture', 'bức tranh', '🖼️'], ['colour', 'màu sắc', '🖍️'], ['shadow', 'cái bóng', '🌑'], ['show', 'cho xem', '🙌']]
};

/* Hướng dẫn cho phụ huynh (hiện trong màn Phụ huynh) */
function paperGuide() {
  const d = dstate();
  return `<p>📝 Vẽ trên giấy: ${PAPER_LEVELS.map(L => { const its = L.groups.flatMap(g => g.items); return `Cấp ${L.id} <b>${its.filter(i => d.paper[i.id]).length}/${its.length}</b>`; }).join(' · ')} (bé bấm “I drew it!” sau khi vẽ xong từng bước trên giấy)</p>
  <details><summary><b>📘 Hướng dẫn cho phụ huynh: Cấp 2 và Cấp 3</b> (vật liệu, mục tiêu và điều cần kiểm tra trên bài vẽ của bé)</summary>
  ${PAPER_LEVELS.filter(L => L.id > 1).map(L => `<h4>${escH(L.title)}</h4><ul class="stats">${L.groups.flatMap(g => g.items).map(it => `<li><b>${it.icon} ${escH(it.title)}</b> ${d.paper[it.id] ? '✅' : ''}<br><i>Vật liệu:</i> ${escH(it.mat)}<br>${escH(it.pt)}</li>`).join('')}</ul>`).join('')}
  <p class="note">Máy không chấm được bài vẽ trên giấy. Bé tự đối chiếu với danh sách “Check your drawing”, còn bạn xem tranh thật và khen cụ thể (ví dụ: “bóng đổ rất đúng hướng”). Nên cho bé vẽ lại một bài vài lần và so sánh các lần.</p></details>`;
}
