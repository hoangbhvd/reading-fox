#!/usr/bin/env python3
"""Tạo giọng đọc tự nhiên (edge-tts) cho từng câu trong các đoạn văn, ghi vào pack/ (gộp với gói đang có).
Chạy:  tools/tts-pack.sh        (tự tạo .venv và cài edge-tts lần đầu)
Văn bản truyện được gửi tới dịch vụ đọc của Microsoft để tạo tệp âm thanh."""
import asyncio, hashlib, json, os, subprocess, sys
import edge_tts
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PACK = os.path.join(ROOT, 'pack'); CL = os.path.join(PACK, 'clips'); os.makedirs(CL, exist_ok=True)
VOICE = os.environ.get('TTS_VOICE', 'en-US-JennyNeural'); RATE = os.environ.get('TTS_RATE', '-12%')
sents = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'tools', 'story-sentences.js')]))
idxp = os.path.join(PACK, 'index.json')
try: idx = json.load(open(idxp))
except Exception: idx = {'clips': {}, 'custom': {}}
idx.setdefault('clips', {}); idx.setdefault('custom', {})
async def one(key, text, sem):
    name = 't-' + hashlib.md5(key.encode()).hexdigest()[:16] + '.mp3'
    path = os.path.join(CL, name)
    async with sem:
        if not os.path.exists(path) or idx['clips'].get(key) != 'pack/clips/' + name:
            for k in range(3):
                try: await edge_tts.Communicate(text, VOICE, rate=RATE).save(path); break
                except Exception as e:
                    if k == 2: print('lỗi:', text, e); return False
                    await asyncio.sleep(2)
    idx['clips'][key] = 'pack/clips/' + name; return True
async def main():
    sem = asyncio.Semaphore(4)
    r = await asyncio.gather(*[one(k, t, sem) for k, t in sents.items() if k not in idx['clips'] or not os.path.exists(os.path.join(ROOT, idx['clips'][k]))])
    json.dump(idx, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'Xong: {sum(r)} câu mới, tổng {len(sents)} câu có giọng. Giờ: git add -A && git commit -m "Giọng đọc đoạn văn" && git push')
asyncio.run(main())
