#!/usr/bin/env python3
"""Tạo giọng AI (edge-tts) cho phần Ôn thi và Tiếng Việt: tiếng Anh và tiếng Việt, ghi vào voice/.
Chạy:  .venv/bin/python tools/tts-exam.py      (chạy lại sau khi sửa câu hỏi/lời giải thích)
Chỉ các câu do app soạn được gửi tới dịch vụ đọc của Microsoft."""
import asyncio, json, os, re, subprocess, sys
import edge_tts
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'voice'); os.makedirs(OUT, exist_ok=True)
VOICES = {'en': ('en-US-JennyNeural', '-12%'), 'vi': ('vi-VN-HoaiMyNeural', '-5%')}
sents = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'tools', 'exam-sentences.js')]))
def clean(lang, t):
    if lang == 'vi':  # chữ viết HOA để nhấn mạnh dễ bị đọc đánh vần
        t = ' '.join(w.lower() if len(w) > 1 and w.isupper() else w for w in t.split())
        t = t.replace('−', ' trừ ').replace('+', ' cộng ').replace('=', ' bằng ')
    else:
        t = re.sub(r'_+', ' blank ', t)
        t = t.replace('−', ' minus ').replace('+', ' plus ').replace('=', ' equals ')
    t = re.sub(r'[^\w\s.,!?:;\'"()\-…]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()
done = [0]
async def one(key, lang, text, sem, failed):
    path = os.path.join(OUT, key + '.mp3')
    if os.path.exists(path) and os.path.getsize(path) > 500: return
    say = clean(lang, text)
    if not re.search(r'\w', say): return
    async with sem:
        for k in range(6):
            try:
                v, r = VOICES[lang]
                await asyncio.wait_for(edge_tts.Communicate(say, v, rate=r).save(path + '.part'), 20); os.replace(path + '.part', path)
                done[0] += 1
                if done[0] % 100 == 0: print(done[0], 'câu mới', flush=True)
                return
            except Exception as e:
                if k == 5: failed.append((key, text, str(e)))
                await asyncio.sleep(1 + k)
async def main():
    sem, failed = asyncio.Semaphore(12), []
    await asyncio.gather(*[one(k, l, t, sem, failed) for k, (l, t) in sents.items()])
    for f in os.listdir(OUT):
        if f != 'index.json' and (f.split('.')[0] not in sents or f.endswith('.part')): os.remove(os.path.join(OUT, f))
    have = sorted(k for k in sents if os.path.exists(os.path.join(OUT, k + '.mp3')))
    json.dump({'keys': have}, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
    size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) / 1e6
    print(f'{len(have)}/{len(sents)} câu có giọng AI, {size:.1f} MB')
    for x in failed[:10]: print('lỗi:', x)
    sys.exit(1 if failed else 0)
asyncio.run(main())
