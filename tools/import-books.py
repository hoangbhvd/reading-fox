#!/usr/bin/env python3
"""Chuyển các sách đã tách sẵn (mỗi sách = <tên>.json + thư mục <tên>/ chứa ảnh) thành MỘT tệp gói sách để nhập vào app
(trang Ghi âm → Sao lưu → "Nhập sách riêng"). Gói KHÔNG nằm trong repo và các sách được đánh dấu private.
Dùng:  python3 tools/import-books.py <thư-mục-chứa-json> [-o gói.json] [--level F] [--pdf]  (--pdf: đối chiếu chữ với PDF bằng pdftotext)"""
import argparse, base64, glob, io, json, os, re, subprocess, sys
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('-o'); ap.add_argument('--level', default='F'); ap.add_argument('--pdf', action='store_true')
ap.add_argument('--maxpx', type=int, default=800); ap.add_argument('--quality', type=int, default=74)
a = ap.parse_args()
out = a.o or os.path.join(a.src, '_import', 'books-level-%s.json' % a.level)
os.makedirs(os.path.dirname(out), exist_ok=True)

NOISE = re.compile(r'(?i:readinga-z|Reading A.?Z|Word Count|Visit www|Correlation|Pinnell|Recovery Reading|All rights reserved|Table of Contents|Photo Credits|^\s*(Index|Glossary)\b)|\bDRA\b')
def undouble(w):
    h = len(w) // 2
    return w[:h] if len(w) % 2 == 0 and h > 1 and w[:h] == w[h:] else w
def lines_of(page):
    L = [l.strip() for l in page['text'].split('\n')]
    L = [l for l in L if l]
    if L and re.fullmatch(r'\d+', L[0]) and not re.fullmatch(r'\d+', L[-1]):      # trang in ngược: chữ bị đảo thứ tự dòng và từ
        L = [' '.join(reversed(l.split())) for l in reversed(L)]
    return L
def dedouble_page(t):
    toks = t.split()
    d = [bool(re.fullmatch(r'(.{1,}?)\1', w)) and len(w) >= 2 for w in toks]
    if toks and sum(d) / len(toks) > .5: toks = [undouble_tok(w) if f else w for w, f in zip(toks, d)]
    return ' '.join(toks)
def undouble_tok(w):
    m = re.fullmatch(r'(.+?)\1', w); return m.group(1) if m else w
def clean_body(L):
    keep = []
    for l in L:
        if re.fullmatch(r'\d{1,3}', l) or re.search(r'•\s*Level\s*[A-Z]\s*\d*$', l) or re.search(r'\bLevel [A-Z]\s+\d+$', l) or re.search(r'Level [A-Z] Benchmark Book\s*\d*$', l): continue
        if re.match(r'(Written|Illustrated) by', l): continue
        keep.append(l)
    t = re.sub(r'\s+', ' ', re.sub(r'(?<!\S)[•·]+(?!\S)', ' ', ' '.join(keep))).strip()
    t = ' '.join(undouble_tok(w) if re.fullmatch(r'[A-Za-z]{6,}', w) and len(w) % 2 == 0 and w[:len(w)//2] == w[len(w)//2:] else w for w in t.split())
    return dedouble_page(t)
def top_images(page):
    """ảnh nằm trong nửa trên của trang (phần hiển thị thật), bỏ logo/ảnh nhỏ"""
    ims = []
    for im in page.get('images', []):
        x0, y0, x1, y1 = im['bbox'][0]
        if im['width'] < 200 or im['height'] < 120 or (x1 - x0) < 60: continue
        cy = (y0 + y1) / 2
        if 0 <= cy <= page.get('height', 396) + 5: ims.append((im, x0, y0, x1, y1))
    return ims
def compose(srcdir, ims):
    if not ims: return None
    if len(ims) == 1:
        img = Image.open(os.path.join(srcdir, os.path.basename(ims[0][0]['path']))).convert('RGB')
    else:
        X0 = min(i[1] for i in ims); Y0 = min(i[2] for i in ims); X1 = max(i[3] for i in ims); Y1 = max(i[4] for i in ims)
        k = a.maxpx / max(X1 - X0, 1); img = Image.new('RGB', (int((X1 - X0) * k), int((Y1 - Y0) * k)), 'white')
        for im, x0, y0, x1, y1 in sorted(ims, key=lambda t: (t[3] - t[1]) * (t[4] - t[2]), reverse=True):
            p = Image.open(os.path.join(srcdir, os.path.basename(im['path']))).convert('RGB').resize((max(1, int((x1 - x0) * k)), max(1, int((y1 - y0) * k))))
            img.paste(p, (int((x0 - X0) * k), int((y0 - Y0) * k)))
    s = min(1, a.maxpx / max(img.size)); 
    if s < 1: img = img.resize((int(img.width * s), int(img.height * s)), Image.LANCZOS)
    b = io.BytesIO(); img.save(b, 'JPEG', quality=a.quality, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def pdf_text(pdf, n):
    t = subprocess.run(['pdftotext', '-f', str(n), '-l', str(n), '-x', '0', '-y', '0', '-W', '612', '-H', '396', '-layout', pdf, '-'], capture_output=True, text=True).stdout
    return clean_body([l.strip() for l in t.split('\n') if l.strip()])

stories, clips, report = [], {}, []
for jf in sorted(glob.glob(os.path.join(a.src, '*.json'))):
    name = os.path.basename(jf)[:-5]
    try: j = json.load(open(jf))
    except Exception: continue
    if 'pages' not in j: continue
    srcdir = os.path.join(a.src, j.get('image_dir') or name)
    pages = j['pages']
    # tên sách: các dòng ở trang bìa sau dòng "LEVELED BOOK • F", đến trước "Written by"/"Retold by"
    def title_from(pg):
        t, on = [], False
        for l in [x.strip() for x in pg['text'].split('\n')]:
            if not l: continue
            if re.search(r'LEVELED|BENCHMARK|READER', l): on = True; continue
            if re.match(r'(Written|Illustrated|Retold|A Reading|Table of)\b|www\.|Visit ', l): break
            if on: t.append(l)
        t = re.sub(r'\s+', ' ', ' '.join(undouble(w) for w in ' '.join(t).split())).strip()
        return re.split(r'\s*(?:•|Ser\s*i\s*es|Series|Written by)', t)[0].strip()
    def title_from_credits(pgs):
        """bìa không có chữ tên sách (tên chỉ là ảnh): lấy dòng đứng trước "A Reading A–Z Level X Leveled Book" ở trang cuối"""
        for pg in pgs:
            L = [x.strip() for x in pg['text'].split('\n') if x.strip()]
            for i, l in enumerate(L):
                if re.match(r'A Reading A.?Z', l) and i > 0:
                    t = re.sub(r'\s+', ' ', ' '.join(undouble(w) for w in ' '.join(L[:i]).split())).strip()
                    if t and not re.search(r'readinga-z', t, re.I): return t
        return ''
    TITLE_FIX = {'raz_lf35_whereiscub': 'Where Is Cub?'}
    title = TITLE_FIX.get(name) or title_from(pages[0]) or title_from_credits(pages[-4:]) or name
    sid = 'r' + re.sub(r'[^a-z0-9]', '', name.replace('raz_', ''))
    ti = top_images(pages[0]); cover = compose(srcdir, [max(ti, key=lambda t: (t[3] - t[1]) * (t[4] - t[2]))] if ti else [])   # bìa: ảnh lớn nhất
    if cover: clips['sc:' + sid] = cover
    texts, mism = [], 0
    for pg in pages[2:]:
        raw = ' '.join(lines_of(pg))
        if not raw.strip() or NOISE.search(raw): continue
        body = clean_body(lines_of(pg))
        if not body: continue
        if a.pdf:
            ref = pdf_text(os.path.join(a.src, j['file']), pg['page'])
            if re.sub(r'\W', '', ref).lower() != re.sub(r'\W', '', body).lower(): mism += 1; report.append((name, pg['page'], body, ref))
        n = len(texts); texts.append(body)
        img = compose(srcdir, top_images(pg))
        if img: clips['si:%s:%d' % (sid, n)] = img
    if not texts: report.append((name, 0, 'NO TEXT', '')); continue
    stories.append({'id': sid, 'title': title, 'level': a.level, 'private': True, 'text': '\n---\n'.join(texts)})
    print(f'{name:32s} {len(texts):2d} trang | {title}' + (f'  [lệch PDF: {mism}]' if a.pdf else ''))
json.dump({'kind': 'reading-fox-books', 'v': 1, 'stories': stories, 'clips': clips}, open(out, 'w'), separators=(',', ':'))
print(f'\n{len(stories)} sách, {len(clips)} ảnh → {out} ({os.path.getsize(out)/1e6:.1f} MB)')
for r in report[:12]: print('LỆCH', r)
