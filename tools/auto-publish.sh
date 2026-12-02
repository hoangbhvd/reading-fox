#!/bin/bash
# Tự động: thấy tệp sao lưu mới (reading-fox-backup*.json) trong thư mục theo dõi
#   → node tools/pack.js → tools/tts-pack.sh → git commit (chỉ thư mục pack/) → git push.
# Biến tuỳ chọn: WATCH_DIR (mặc định ~/Downloads), DRY=1 (không git commit/push).
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT" || exit 1
WATCH_DIR="${WATCH_DIR:-$HOME/Downloads}"
LOG="${LOG:-$HOME/Library/Logs/reading-fox-publish.log}"; STATE="$ROOT/.autopublish-state"; LOCK="/tmp/reading-fox-publish.lock"
log() { echo "[$(date '+%F %T')] $*" >> "$LOG"; }
notify() { osascript -e "display notification \"$1\" with title \"Reading Fox\"" >/dev/null 2>&1; }
mkdir "$LOCK" 2>/dev/null || exit 0; trap 'rmdir "$LOCK"' EXIT
FILE="$(ls -t "$WATCH_DIR"/reading-fox-backup*.json 2>/dev/null | head -1)"
if [ -z "$FILE" ]; then ls "$WATCH_DIR" >/dev/null 2>>"$LOG" || log "Không đọc được $WATCH_DIR (thiếu quyền Files & Folders?)"; exit 0; fi
S1=$(stat -f %z "$FILE"); sleep 2; [ "$S1" = "$(stat -f %z "$FILE")" ] || { log "tệp còn đang tải, bỏ qua"; exit 0; }
SUM="$(shasum "$FILE" | cut -d' ' -f1)"; [ "$SUM" = "$(cat "$STATE" 2>/dev/null)" ] && exit 0
log "Tệp mới: $FILE"
if ! node tools/pack.js "$FILE" >> "$LOG" 2>&1; then log "pack.js lỗi"; notify "Lỗi khi tạo gói ghi âm (xem log)"; exit 1; fi
if ! tools/tts-pack.sh >> "$LOG" 2>&1; then log "tts-pack lỗi"; notify "Lỗi khi tạo giọng đọc (xem log)"; exit 1; fi
echo "$SUM" > "$STATE"
if [ -n "$DRY" ]; then log "DRY: xong, không push"; exit 0; fi
git add pack >> "$LOG" 2>&1
if git diff --cached --quiet; then log "Không có gì thay đổi"; exit 0; fi
git commit -qm "Cập nhật sách, ghi âm và giọng đọc (tự động)

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>" >> "$LOG" 2>&1
if git push -q >> "$LOG" 2>&1; then log "Đã push"; notify "Đã cập nhật sách và giọng đọc lên web (khoảng 1 phút nữa iPad thấy)"; else log "git push lỗi"; notify "git push lỗi (xem log)"; exit 1; fi
