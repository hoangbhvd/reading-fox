#!/bin/bash
# Cài (hoặc gỡ với tham số "remove") dịch vụ nền: khi thư mục Downloads có thay đổi, chạy tools/auto-publish.sh.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; LABEL="com.readingfox.autopublish"; PL="$HOME/Library/LaunchAgents/$LABEL.plist"
if [ "$1" = "remove" ]; then launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null; rm -f "$PL"; echo "Đã gỡ."; exit 0; fi
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PL" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$ROOT/tools/auto-publish.sh</string></array>
  <key>WatchPaths</key><array><string>$HOME/Downloads</string></array>
  <key>ThrottleInterval</key><integer>20</integer>
  <key>StandardErrorPath</key><string>$HOME/Library/Logs/reading-fox-publish.err</string>
</dict></plist>
PLIST
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null
launchctl bootstrap "gui/$(id -u)" "$PL" && echo "Đã cài. Từ giờ, khi bạn xuất tệp sao lưu vào Downloads, Mac tự tạo giọng và đẩy lên web. Log: ~/Library/Logs/reading-fox-publish.log"
