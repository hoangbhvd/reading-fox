#!/usr/bin/env python3
"""Tạo giọng đọc AI (edge-tts) cho từng câu của một gói sách riêng, ghi ra MỘT tệp gói giọng (không đưa vào repo).
Dùng:  .venv/bin/python tools/tts-books.py <books.json> [-o voices.json]
Nhập tệp giọng vào app bằng cùng nút "Nhập sách riêng" (Ghi âm → Sao lưu). Văn bản được gửi tới dịch vụ đọc của Microsoft."""
import argparse, asyncio, base64, hashlib, json, os, re
import edge_tts
ap = argparse.ArgumentParser(); ap.add_argument('books'); ap.add_argument('-o'); a = ap.parse_args()
out = a.o or os.path.join(os.path.dirname(a.books), 'voices-' + os.path.basename(a.books).replace('books-', ''))
cache = os.path.join(os.path.dirname(a.books), 'voice-cache'); os.makedirs(cache, exist_ok=True)
VOICE = os.environ.get('TTS_VOICE', 'en-US-JennyNeural'); RATE = os.environ.get('TTS_RATE', '-12%')
key = lambda s: 't:' + re.sub(r'\s+', ' ', re.sub(r"[^a-z' ]+", ' ', s.lower())).strip()      # giống sentKey trong core.js
bk = json.load(open(a.books)); sents = {}
for st in bk['stories']:
    for page in st['text'].split('\n---\n'):
        for m in re.finditer(r'[^.!?]+[.!?]*"?\s*', page):
            t = m.group(0).strip()
            if re.search(r'[A-Za-z]', t): sents.setdefault(key(t), re.sub(r'^[\s”“"]+', '', t))
print(len(sents), 'câu')
async def one(k, text, sem, res):
    f = os.path.join(cache, hashlib.md5(k.encode()).hexdigest() + '.mp3')
    async with sem:
        if not os.path.exists(f):
            for i in range(3):
                try: await edge_tts.Communicate(text, VOICE, rate=RATE).save(f); break
                except Exception as e:
                    if i == 2: print('lỗi:', text, e); return
                    await asyncio.sleep(2)
    res[k] = 'data:audio/mpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
async def main():
    sem, res = asyncio.Semaphore(6), {}
    await asyncio.gather(*[one(k, t, sem, res) for k, t in sents.items()])
    json.dump({'kind': 'reading-fox-books', 'v': 1, 'stories': [], 'clips': res}, open(out, 'w'), separators=(',', ':'))
    print(f'{len(res)}/{len(sents)} câu có giọng → {out} ({os.path.getsize(out)/1e6:.1f} MB)')
asyncio.run(main())
