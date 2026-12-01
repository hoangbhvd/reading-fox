'use strict';
/* Môn TIẾNG VIỆT — CHƯA LÀM (khung sẵn). Kế hoạch: Tiếng Việt: học vần, tập đọc, chính tả (giọng đọc vi-VN).
   Khi làm: thay `start` bằng màn hình thật của môn, thêm `report` (phần hiển thị trong màn Phụ huynh) và đổi `ready: true`.
   Lưu tiến độ riêng trong S.vietnamese (S là trạng thái chung trong shared.js; nhớ gọi save()). */

const VIETNAMESE_SUBJECT = { id: 'vietnamese', name: 'Tiếng Việt', icon: '🇻🇳', color: '#ff7b7b', ready: false, soon: 'Học vần, tập đọc và chính tả — sắp có!' };
registerSubject({ ...VIETNAMESE_SUBJECT, start: () => comingSoon(VIETNAMESE_SUBJECT) });
