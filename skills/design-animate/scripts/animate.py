#!/usr/bin/env python3
"""design-animate CLI — one tool for the whole SVG/PNG → animated GIF pipeline.

  python animate.py inspect DESIGN                  map the design (grid, inventory / detected boxes)
  python animate.py zoom    DESIGN x y w h          close-up with a fine coordinate grid
  python animate.py build   DESIGN [--spec FILE]    assemble preview page + headless sanity check
  python animate.py stills  DESIGN t1,t2,.. [--crop x,y,w,h]   contact sheet of chosen instants
  python animate.py render  DESIGN --out X.gif [--fps 25] [--max-mb 10] [--workers 4]
  python animate.py open    DESIGN|FILE             open preview page (or any file) in the default app

DESIGN is an .svg or a raster (.png/.jpg/.webp/.gif → first frame). All working files live in
<design dir>/<stem>.anim/ : spec.js (you write it), page.html, grid.png, inventory.txt, boxes.png …
Every command prints only a short summary so agents spend few tokens.
"""
import argparse, base64, io, json, os, pathlib, re, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ProcessPoolExecutor

HERE = pathlib.Path(__file__).resolve().parent
RASTER = {'.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp'}


def workdir(design: pathlib.Path) -> pathlib.Path:
    d = design.parent / f'{design.stem}.anim'
    d.mkdir(exist_ok=True)
    return d


def stage_markup(design: pathlib.Path):
    """Return (<svg> markup, width, height). Raster → svg wrapping a base64 <image id=da-base>."""
    if design.suffix.lower() == '.svg':
        s = design.read_text(encoding='utf8')
        s = re.sub(r'^\s*<\?xml[^>]*>\s*', '', s)
        m = re.search(r'viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)', s)
        if m:
            w, h = float(m.group(1)), float(m.group(2))
        else:
            w = float(re.search(r'<svg[^>]*\swidth="([\d.]+)', s).group(1)); h = float(re.search(r'<svg[^>]*\sheight="([\d.]+)', s).group(1))
        return s, int(round(w)), int(round(h))
    from PIL import Image
    im = Image.open(design); im.seek(0); im = im.convert('RGBA')
    w, h = im.size
    buf = io.BytesIO(); im.save(buf, 'PNG', optimize=False)
    uri = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs></defs>'
            f'<image id="da-base" href="{uri}" x="0" y="0" width="{w}" height="{h}"/></svg>'), w, h


def page_html(design, spec_js, title):
    stage, w, h = stage_markup(design)
    tpl = (HERE / 'page.html').read_text(encoding='utf8')
    rt = (HERE / 'runtime.js').read_text(encoding='utf8')
    boxes = {}
    bf = workdir(design) / 'boxes.txt'
    if bf.exists():
        for ln in bf.read_text(encoding='utf8').splitlines()[1:]:
            f = ln.split('\t'); boxes[int(f[0])] = [int(v) for v in f[2].split(',')]
    rt = f'window.DA_BOXES = {json.dumps(boxes)};\n' + rt
    return (tpl.replace('{{TITLE}}', title).replace('{{W}}', str(w)).replace('{{H}}', str(h))
               .replace('{{STAGE}}', stage).replace('{{RUNTIME}}', rt).replace('{{SPEC}}', spec_js)), w, h


def launch(pw, w, h):
    b = pw.chromium.launch()
    pg = b.new_page(viewport={'width': w, 'height': h})
    return b, pg


def load(pg, page: pathlib.Path):
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type in ('error',) and errs.append(m.text))
    pg.goto(page.resolve().as_uri() + '?capture')
    pg.wait_for_function('window.__ok || window.__err', timeout=60000)
    err = pg.evaluate('window.__err || null')
    if err: errs.insert(0, err)
    return errs


def dims(page: pathlib.Path):
    m = re.search(r'data-w="(\d+)" data-h="(\d+)"', page.read_text(encoding='utf8')[:4000])
    return int(m.group(1)), int(m.group(2))


# ---------------------------------------------------------------- inspect
def grid_image(src_png, out_png, step=100, scale=1.0):
    from PIL import Image, ImageDraw, ImageFont
    im = Image.open(src_png).convert('RGB')
    if scale != 1: im = im.resize((int(im.width * scale), int(im.height * scale)))
    d = ImageDraw.Draw(im, 'RGBA')
    try: font = ImageFont.truetype('arial.ttf', 18 if scale > 1 else max(12, int(20 * scale)))
    except Exception: font = ImageFont.load_default()
    for v in range(0, int(im.width / scale) + 1, step):
        x = v * scale; d.line([(x, 0), (x, im.height)], fill=(255, 0, 90, 110 if v % 500 else 200), width=1)
        d.text((x + 2, 2), str(v), fill=(255, 0, 90, 255), font=font)
    for v in range(0, int(im.height / scale) + 1, step):
        y = v * scale; d.line([(0, y), (im.width, y)], fill=(255, 0, 90, 110 if v % 500 else 200), width=1)
        d.text((2, y + 2), str(v), fill=(255, 0, 90, 255), font=font)
    im.save(out_png)


def detect_boxes(png, wd):
    """Raster: find tile/card/pill-like rectangles (icons, badges, buttons) → boxes.txt + boxes.png"""
    import cv2, numpy as np
    img = cv2.imread(str(png)); gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(cv2.GaussianBlur(gray, (3, 3), 0), 30, 90)
    edges = cv2.morphologyEx(edges, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    cnts, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    g = gray.astype(np.float32); H_, W_ = g.shape

    def ring(x, y, w, h, d):          # mean of a 3px ring at offset d outside(+)/inside(-) the box
        x0, y0, x1, y1 = max(0, x - d), max(0, y - d), min(W_, x + w + d), min(H_, y + h + d)
        outer = g[y0:y1, x0:x1]; ix0, iy0 = 3, 3
        inner = outer[iy0:-iy0 or None, ix0:-ix0 or None]
        return (outer.sum() - inner.sum()) / max(1, outer.size - inner.size)

    cand = []
    for c in cnts:
        x, y, w, h = cv2.boundingRect(c)
        if w < 30 or h < 24 or w > img.shape[1] * .6 or h > img.shape[0] * .4: continue
        fill = cv2.contourArea(cv2.convexHull(c)) / (w * h)
        if fill < .72: continue
        core = g[y + h // 5: y + h - h // 5, x + w // 5: x + w - w // 5]
        if core.size == 0 or core.std() < 14: continue                  # flat background cell
        if abs(ring(x, y, w, h, -4) - ring(x, y, w, h, 5)) < 10: continue  # no real border contrast
        ar = w / h
        kind = 'tile' if .75 <= ar <= 1.33 and w <= 160 else 'pill' if ar >= 2.5 and h <= 90 else 'card' if w >= 120 and h >= 80 else None
        if kind: cand.append([x, y, w, h, kind])
    # drop boxes contained in a bigger box of the same kind; merge near-duplicates
    cand.sort(key=lambda b: -b[2] * b[3]); keep = []
    for b in cand:
        x, y, w, h, k = b
        if any(k2 == k and x >= X - 4 and y >= Y - 4 and x + w <= X + W + 4 and y + h <= Y + H + 4 for X, Y, W, H, k2 in keep): continue
        keep.append(b)
    keep.sort(key=lambda b: (b[1] // 40, b[0]))
    lines = [f'{i}\t{k}\t{x},{y},{w},{h}\tcentre {x + w // 2},{y + h // 2}' for i, (x, y, w, h, k) in enumerate(keep)]
    (wd / 'boxes.txt').write_text('id\tkind\tx,y,w,h\n' + '\n'.join(lines), encoding='utf8')
    vis = img.copy()
    col = {'tile': (0, 220, 255), 'pill': (255, 120, 0), 'card': (120, 255, 0)}
    for i, (x, y, w, h, k) in enumerate(keep):
        cv2.rectangle(vis, (x, y), (x + w, y + h), col[k], 2)
        cv2.putText(vis, str(i), (x + 2, y + 16), cv2.FONT_HERSHEY_SIMPLEX, .55, (255, 255, 255), 3)
        cv2.putText(vis, str(i), (x + 2, y + 16), cv2.FONT_HERSHEY_SIMPLEX, .55, (0, 0, 200), 1)
    cv2.imwrite(str(wd / 'boxes.png'), vis)
    from collections import Counter
    return Counter(b[4] for b in keep)


def cmd_inspect(a):
    design = pathlib.Path(a.design).resolve(); wd = workdir(design)
    from playwright.sync_api import sync_playwright
    html, w, h = page_html(design, '', design.stem)
    tmp = wd / '_inspect.html'; tmp.write_text(html, encoding='utf8')
    with sync_playwright() as pw:
        b, pg = launch(pw, w, h); load(pg, tmp)
        pg.screenshot(path=str(wd / 'preview.png'))
        inv = pg.evaluate('A.inventory()') if design.suffix.lower() == '.svg' else []
        b.close()
    tmp.unlink()
    grid_image(wd / 'preview.png', wd / 'grid.png', 100)
    print(f'work dir: {wd}\nsize: {w}x{h}\n- preview.png  clean render\n- grid.png     preview + 100px coordinate grid  (read this to place things)')
    if inv:
        (wd / 'inventory.txt').write_text('idx\ttag\tx,y wxh\tpaint / details\n' + '\n'.join(inv), encoding='utf8')
        from collections import Counter
        print(f'- inventory.txt {len(inv)} top-level elements  {dict(Counter(l.split(chr(9))[1] for l in inv))}  (grep it by region/colour; select with A.find({{idx|near|inside|fill|d}}))')
    else:
        c = detect_boxes(wd / 'preview.png', wd)
        print(f'- boxes.txt / boxes.png  detected {dict(c)}  (raster: animate with A.sprite([x,y,w,h]) + overlay FX)')
    if not (wd / 'spec.js').exists():
        shutil.copy(HERE.parent / 'templates' / 'spec.template.js', wd / 'spec.js')
        print('- spec.js      starter written — edit it, then `build`')


def cmd_zoom(a):
    design = pathlib.Path(a.design).resolve(); wd = workdir(design)
    from PIL import Image
    src = wd / 'preview.png'
    if not src.exists(): sys.exit('run inspect first')
    x, y, w, h = a.x, a.y, a.w, a.h
    crop = Image.open(src).crop((x, y, x + w, y + h))
    sc = max(1, min(4, 900 // max(w, h)))
    tmp = wd / '_zoom.png'; crop.save(tmp)
    grid_image(tmp, wd / 'zoom.png', step=a.step, scale=sc)
    # relabel: grid_image labels relative → prefix offsets
    from PIL import ImageDraw, ImageFont
    im = Image.open(wd / 'zoom.png'); d = ImageDraw.Draw(im)
    d.rectangle([0, im.height - 26, im.width, im.height], fill=(0, 0, 0))
    d.text((6, im.height - 22), f'origin ({x},{y})  labels are +offsets  scale x{sc}', fill=(255, 255, 0))
    im.save(wd / 'zoom.png'); tmp.unlink()
    print(f'{wd / "zoom.png"}  (absolute = ({x},{y}) + label)')


def cmd_build(a):
    design = pathlib.Path(a.design).resolve(); wd = workdir(design)
    spec = pathlib.Path(a.spec) if a.spec else wd / 'spec.js'
    html, w, h = page_html(design, spec.read_text(encoding='utf8'), design.stem + ' · animation')
    page = wd / 'page.html'; page.write_text(html, encoding='utf8')
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b, pg = launch(pw, w, h); errs = load(pg, page)
        info = pg.evaluate('({D: A.D, warn: A.warnings, n: document.querySelectorAll(".da-g").length})') if not errs else {}
        b.close()
    if errs:
        print('BUILD FAILED:\n  ' + '\n  '.join(errs[:5])); sys.exit(1)
    print(f'page: {page}\nloop {info["D"]}s · {info["n"]} animated groups' + (f'\nWARNINGS:\n  ' + '\n  '.join(info['warn']) if info['warn'] else ' · no warnings'))
    if a.copy_to:
        dst = pathlib.Path(a.copy_to); shutil.copy(page, dst); print(f'copied → {dst}')


def page_of(a):
    p = pathlib.Path(a.design).resolve()
    return p if p.suffix == '.html' else workdir(p) / 'page.html'


def cmd_stills(a):
    page = page_of(a); w, h = dims(page)
    times = [float(t) for t in a.times.split(',')]
    from playwright.sync_api import sync_playwright
    from PIL import Image, ImageDraw
    clip = None
    if a.crop:
        x, y, cw, ch = [int(v) for v in a.crop.split(',')]; clip = {'x': x, 'y': y, 'width': cw, 'height': ch}
    shots = []
    with sync_playwright() as pw:
        b, pg = launch(pw, w, h); errs = load(pg, page)
        if errs: print('ERRORS:', errs[:3])
        for t in times:
            pg.evaluate(f'A.renderAt({t})')
            shots.append(Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert('RGB'))
        b.close()
    cols = a.cols or min(len(shots), 4 if shots[0].width < shots[0].height * 1.5 else 2)
    tw = min(shots[0].width, a.width // cols); th = int(shots[0].height * tw / shots[0].width)
    rows = (len(shots) + cols - 1) // cols
    sheet = Image.new('RGB', (tw * cols, (th + 22) * rows), 'white'); d = ImageDraw.Draw(sheet)
    for i, (t, im) in enumerate(zip(times, shots)):
        X, Y = (i % cols) * tw, (i // cols) * (th + 22)
        sheet.paste(im.resize((tw, th)), (X, Y + 22)); d.text((X + 4, Y + 4), f't={t:.2f}s', fill=(200, 0, 60))
    out = page.parent / 'stills.png'; sheet.save(out)
    print(out)


def _worker(args):
    page, w, h, jobs, outdir = args
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b, pg = launch(pw, w, h); load(pg, pathlib.Path(page))
        for i, t in jobs:
            pg.evaluate(f'A.renderAt({t})')
            pg.screenshot(path=os.path.join(outdir, f'f{i:05d}.png'))
        b.close()
    return len(jobs)


def encode(frames, fps, out, scale, colors=256):
    vf = (f'scale=iw*{scale}:-1:flags=lanczos,' if scale != 1 else '') + \
         f'split[a][b];[a]palettegen=max_colors={colors}:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', str(fps), '-i', os.path.join(frames, 'f%05d.png'),
                    '-vf', vf, '-loop', '0', str(out)], check=True)
    return out.stat().st_size / 1e6


def cmd_render(a):
    page = page_of(a); w, h = dims(page)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b, pg = launch(pw, w, h); errs = load(pg, page); D = pg.evaluate('A.D'); b.close()
    if errs: sys.exit('page errors: ' + '; '.join(errs[:3]))
    n = round(D * a.fps); frames = page.parent / 'frames'
    shutil.rmtree(frames, ignore_errors=True); frames.mkdir()
    t0 = time.time(); W_ = max(1, min(a.workers, n))
    jobs = [[(i, i / a.fps) for i in range(k, n, W_)] for k in range(W_)]
    with ProcessPoolExecutor(W_) as ex:
        list(ex.map(_worker, [(str(page), w, h, j, str(frames)) for j in jobs]))
    cap = time.time() - t0
    out = pathlib.Path(a.out).resolve()
    tries = [(1, 256), (.85, 256), (.75, 256), (.64, 224), (.5, 192), (.4, 160)]
    for sc, col in tries:
        mb = encode(str(frames), a.fps, out, sc, col)
        if mb <= a.max_mb: break
    if not a.keep_frames: shutil.rmtree(frames, ignore_errors=True)
    print(f'{out}\n{mb:.2f} MB · {int(w * sc)}x{int(h * sc)} · {a.fps} fps · {n} frames · {D}s loop · captured in {cap:.0f}s with {W_} workers'
          + ('' if mb <= a.max_mb else f'  ⚠ still over {a.max_mb} MB — lower --fps'))


def cmd_open(a):
    p = pathlib.Path(a.design).resolve()
    if p.suffix.lower() not in ('.html', '.gif'): p = workdir(p) / 'page.html'   # a design → its live preview
    if sys.platform.startswith('win'): os.startfile(str(p))
    elif sys.platform == 'darwin': subprocess.run(['open', str(p)])
    else: subprocess.run(['xdg-open', str(p)])
    print(f'opened {p}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    p = sp.add_parser('inspect'); p.add_argument('design'); p.set_defaults(fn=cmd_inspect)
    p = sp.add_parser('zoom'); p.add_argument('design'); [p.add_argument(k, type=int) for k in 'xywh']; p.add_argument('--step', type=int, default=20); p.set_defaults(fn=cmd_zoom)
    p = sp.add_parser('build'); p.add_argument('design'); p.add_argument('--spec'); p.add_argument('--copy-to'); p.set_defaults(fn=cmd_build)
    p = sp.add_parser('stills'); p.add_argument('design'); p.add_argument('times'); p.add_argument('--crop'); p.add_argument('--cols', type=int); p.add_argument('--width', type=int, default=1800); p.set_defaults(fn=cmd_stills)
    p = sp.add_parser('render'); p.add_argument('design'); p.add_argument('--out', required=True); p.add_argument('--fps', type=float, default=25)
    p.add_argument('--max-mb', type=float, default=10); p.add_argument('--workers', type=int, default=4); p.add_argument('--keep-frames', action='store_true'); p.set_defaults(fn=cmd_render)
    p = sp.add_parser('open'); p.add_argument('design'); p.set_defaults(fn=cmd_open)
    a = ap.parse_args(); a.fn(a)


if __name__ == '__main__':
    main()
