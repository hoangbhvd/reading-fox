#!/usr/bin/env python3
"""Lấy hình minh hoạ của phần Drawing trong ebook vẽ (của phụ huynh) thành một GÓI RIÊNG để nhập vào app
(Admin → Sao lưu → "Nhập sách riêng"). Hình không nằm trong mã nguồn, không đưa lên web.
Dùng:  python3 tools/extract-artbook.py <ebook.pdf> [-o artbook.json]      (cần pdfimages và Pillow)"""
import argparse, base64, glob, io, json, os, re, subprocess, tempfile
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('pdf'); ap.add_argument('-o'); a = ap.parse_args()
out = a.o or os.path.join(os.path.dirname(a.pdf), '_import', 'artbook.json'); os.makedirs(os.path.dirname(out), exist_ok=True)
need = set(re.findall(r"bs\('(\d+\.\d+)'", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'drawing3.js'), encoding='utf8').read()))
with tempfile.TemporaryDirectory() as td:
    subprocess.run(['pdfimages', '-j', '-p', '-f', '22', '-l', '121', a.pdf, os.path.join(td, 'i')], check=True, capture_output=True)
    pages = {}
    for f in sorted(glob.glob(os.path.join(td, 'i-*'))):
        _, pg, num = os.path.basename(f).split('.')[0].split('-'); pages.setdefault(int(pg), []).append((int(num), f))
    clips = {}
    for key in sorted(need):
        pg, k = map(int, key.split('.')); lst = sorted(pages.get(pg, []))
        if k >= len(lst): print('thiếu hình', key); continue
        im = Image.open(lst[k][1]).convert('RGB'); im.thumbnail((1100, 900), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, 'JPEG', quality=86, optimize=True)
        clips['db:' + key] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
json.dump({'kind': 'reading-fox-books', 'v': 1, 'stories': [], 'clips': clips}, open(out, 'w'), separators=(',', ':'))
print(f'{len(clips)}/{len(need)} hình → {out} ({os.path.getsize(out)/1e6:.1f} MB)')
