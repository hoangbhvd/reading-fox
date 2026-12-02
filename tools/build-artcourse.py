#!/usr/bin/env python3
"""Đóng gói giáo án vẽ RIÊNG TƯ: giáo án JSON (của phụ huynh, không commit) + hình lấy từ ebook + giọng đọc AI → artcourse.json
để nhập ở Admin → Sao lưu → "Nhập sách riêng".
Dùng:  .venv/bin/python tools/build-artcourse.py private/drawing_course.json <ebook.pdf> [-o artcourse.json]"""
import argparse, asyncio, base64, glob, hashlib, json, os, re, subprocess, tempfile
import edge_tts
ap = argparse.ArgumentParser(); ap.add_argument('course'); ap.add_argument('pdf'); ap.add_argument('-o'); a = ap.parse_args()
out = a.o or os.path.join(os.path.dirname(a.pdf), '_import', 'artcourse.json'); os.makedirs(os.path.dirname(out), exist_ok=True)
cache = os.path.join(os.path.dirname(out), 'voice-cache'); os.makedirs(cache, exist_ok=True)
course = json.load(open(a.course)); lessons = [l for p in course['parts'] for l in p['lessons']]
need = sorted({s['img'] for l in lessons for s in l['steps']})
clips = {}
pgs = [int(k.split('.')[0]) for k in need]
with tempfile.TemporaryDirectory() as td:
    subprocess.run(['pdfimages', '-j', '-p', '-f', str(min(pgs)), '-l', str(max(pgs)), a.pdf, os.path.join(td, 'i')], check=True, capture_output=True)
    pages = {}
    for f in glob.glob(os.path.join(td, 'i-*')):
        _, pg, num = os.path.basename(f).split('.')[0].split('-'); pages.setdefault(int(pg), []).append((int(num), f))
    for key in need:
        pg, k = map(int, key.split('.')); lst = sorted(pages.get(pg, []))
        if k >= len(lst): print('thiếu hình', key); continue
        f = lst[k][1]                                   # pdfimages -j giữ nguyên JPEG gốc của sách
        if not f.endswith('.jpg'): print('hình không phải JPEG, bỏ qua', key); continue
        clips['db:' + key] = 'data:image/jpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
key = lambda s: 't:' + re.sub(r'\s+', ' ', re.sub(r"[^a-z' ]+", ' ', s.lower())).strip()
sents = {}
for l in lessons:
    for t in [l['goal']] + [s['t'] for s in l['steps']]:
        for m in re.finditer(r'[^.!?]+[.!?]*"?\s*', t):
            if re.search('[A-Za-z]', m.group(0)): sents[key(m.group(0).strip())] = m.group(0).strip()
async def one(k, text, sem):
    f = os.path.join(cache, hashlib.md5(k.encode()).hexdigest() + '.mp3')
    async with sem:
        if not os.path.exists(f):
            for i in range(3):
                try: await edge_tts.Communicate(text, os.environ.get('TTS_VOICE', 'en-US-JennyNeural'), rate='-12%').save(f); break
                except Exception as e:
                    if i == 2: print('lỗi giọng:', text, e); return
                    await asyncio.sleep(2)
    clips[k] = 'data:audio/mpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
async def main():
    sem = asyncio.Semaphore(6); await asyncio.gather(*[one(k, t, sem) for k, t in sents.items()])
asyncio.run(main())
json.dump({'kind': 'reading-fox-books', 'v': 1, 'stories': [], 'artCourse': course, 'clips': clips}, open(out, 'w'), separators=(',', ':'))
print(f"{len(lessons)} bài, {len(need)} hình, {sum(k.startswith('t:') for k in clips)}/{len(sents)} câu có giọng → {out} ({os.path.getsize(out)/1e6:.1f} MB)")
