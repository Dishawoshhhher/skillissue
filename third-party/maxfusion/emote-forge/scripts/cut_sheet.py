#!/usr/bin/env python3
"""
emote-forge sheet cutter. Requires Pillow (pip install pillow); nothing else.

Takes a transparent-background contact sheet (PNG with alpha) and cuts it into one
PNG per emote, at natural size. Nothing is ever enlarged. Each emote is padded to a
square with transparent margin. An icon is only downsized when a platform's maximum
edge is smaller than the icon itself.

Usage:
  python scripts/cut_sheet.py --sheet output/sheet.png --out output/emotes --platform kick
  python scripts/cut_sheet.py --sheet output/sheet.png --out output/emotes --platform all

Platforms: kick, twitch, youtube, discord, all.

Output:
  <out>/<platform>/r<row>c<col>.png   one file per emote, row-major from the sheet
  <out>/<platform>/names.csv          file, suggested_name (blank), rules for that platform
"""

import argparse
import csv
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow is required: pip install pillow")

# Verified against each platform's own help pages, 2026-09-02.
PLATFORMS = {
    "kick": {
        "max_edge": 500,
        "min_edge": None,
        "rules": "PNG, up to 500x500, under 1 MB. Name: what viewers type in chat. Upload: Streamer Dashboard > Channel > Community > [+] under Channel Emotes. 60 channel emotes per channel; 24 subscriber-only for Affiliates and Verified channels.",
    },
    "twitch": {
        "max_edge": 4096,
        "min_edge": 112,
        "rules": "PNG, square, transparent, 112 to 4096 px, under 1 MB (auto-resize mode makes the 56 and 28 px versions). Code: your channel prefix + the name you enter, letters and numbers only. Upload: Creator Dashboard > Viewer Rewards > Emotes > Subscriber Emotes (set a prefix first). Affiliates start with 5 slots (max 20 by sub points); Partners start with 10 (max 60). Emotes may be reviewed before going live.",
    },
    "youtube": {
        "max_edge": 480,
        "min_edge": 48,
        "rules": "PNG, 48x48 preferred up to 480x480, under 1 MB. Name: 3 to 10 letters or numbers, unique within the emoji family; family name 3 to 10 characters. Upload: YouTube Studio > Monetization > Memberships > 'Your badges and emoji' > Edit. Slots start at 4 and grow to 54 with member count.",
    },
    "discord": {
        "max_edge": 128,
        "min_edge": None,
        "rules": "PNG, 128x128 recommended, under 256 KB. Name: 2 to 32 characters, letters, numbers, underscores. Upload: Server Settings > Emoji > Upload Emoji.",
    },
}


def load_alpha(sheet: Path) -> Image.Image:
    im = Image.open(sheet)
    if im.mode != "RGBA":
        if "A" not in im.getbands():
            sys.exit(
                f"{sheet} has no alpha channel (mode {im.mode}). "
                "The cutter needs a sheet generated with a transparent background."
            )
        im = im.convert("RGBA")
    return im


def find_islands(im: Image.Image, alpha_threshold: int = 16):
    """Connected components on the alpha mask, merged across small gaps so a bust and its
    floating props (hearts, Zzz, sweat drop) stay one emote. Returns bounding boxes."""
    w, h = im.size
    alpha = im.getchannel("A").point(lambda a: 255 if a > alpha_threshold else 0)
    # Merge gap: 8% of an expected cell width. Bridges floating props, keeps neighbors apart.
    gap = max(2, int((w / 9) * 0.08))
    from PIL import ImageFilter
    merged = alpha.filter(ImageFilter.MaxFilter(2 * gap + 1))
    px = merged.load()
    seen = bytearray(w * h)
    boxes = []
    for y in range(h):
        for x in range(w):
            if px[x, y] and not seen[y * w + x]:
                # flood fill (iterative)
                minx = maxx = x
                miny = maxy = y
                stack = [(x, y)]
                seen[y * w + x] = 1
                count = 0
                while stack:
                    cx, cy = stack.pop()
                    count += 1
                    if cx < minx: minx = cx
                    if cx > maxx: maxx = cx
                    if cy < miny: miny = cy
                    if cy > maxy: maxy = cy
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny] and not seen[ny * w + nx]:
                            seen[ny * w + nx] = 1
                            stack.append((nx, ny))
                boxes.append((minx, miny, maxx + 1, maxy + 1, count))
    # Drop specks smaller than 0.3% of a cell.
    cell_area = (w / 9) * (h / 6)
    boxes = [b for b in boxes if b[4] >= cell_area * 0.003]
    # Tighten each box back to the true alpha (undo the dilation margin).
    tight = []
    true_alpha = im.getchannel("A")
    for (x0, y0, x1, y1, _) in boxes:
        region = true_alpha.crop((x0, y0, x1, y1))
        bb = region.point(lambda a: 255 if a > alpha_threshold else 0).getbbox()
        if bb:
            tight.append((x0 + bb[0], y0 + bb[1], x0 + bb[2], y0 + bb[3]))
    return tight


def order_boxes(boxes, sheet_h):
    """Row-major order: cluster by vertical center, then sort left to right."""
    row_tol = (sheet_h / 6) * 0.45
    boxes = sorted(boxes, key=lambda b: (b[1] + b[3]) / 2)
    rows, current, anchor = [], [], None
    for b in boxes:
        cy = (b[1] + b[3]) / 2
        if anchor is None or abs(cy - anchor) <= row_tol:
            current.append(b)
            anchor = cy if anchor is None else (anchor + cy) / 2
        else:
            rows.append(sorted(current, key=lambda r: r[0]))
            current, anchor = [b], cy
    if current:
        rows.append(sorted(current, key=lambda r: r[0]))
    return rows


def square_pad(im: Image.Image, min_edge=None) -> Image.Image:
    w, h = im.size
    edge = max(w, h)
    if min_edge and edge < min_edge:
        edge = min_edge  # padding only, the artwork itself is not scaled
    canvas = Image.new("RGBA", (edge, edge), (0, 0, 0, 0))
    canvas.paste(im, ((edge - w) // 2, (edge - h) // 2), im)
    return canvas


def export(sheet: Path, out: Path, platforms):
    im = load_alpha(sheet)
    rows = order_boxes(find_islands(im), im.size[1])
    total = sum(len(r) for r in rows)
    print(f"Found {total} emotes in {len(rows)} rows: {[len(r) for r in rows]}")
    for name in platforms:
        spec = PLATFORMS[name]
        folder = out / name
        folder.mkdir(parents=True, exist_ok=True)
        records = []
        for ri, row in enumerate(rows, start=1):
            for ci, box in enumerate(row, start=1):
                crop = im.crop(box)
                sq = square_pad(crop, spec["min_edge"])
                if spec["max_edge"] and sq.size[0] > spec["max_edge"]:
                    sq = sq.resize((spec["max_edge"], spec["max_edge"]), Image.LANCZOS)  # downsize only
                fname = f"r{ri}c{ci}.png"
                sq.save(folder / fname, optimize=True)
                records.append((fname, sq.size[0]))
        with open(folder / "names.csv", "w", newline="", encoding="utf-8") as f:
            wr = csv.writer(f)
            wr.writerow(["file", "size_px", "emote_name (fill in)", "rules"])
            for i, (fname, size) in enumerate(records):
                wr.writerow([fname, size, "", spec["rules"] if i == 0 else ""])
        print(f"{name}: {len(records)} files -> {folder}")


def main():
    ap = argparse.ArgumentParser(description="Cut a transparent emote sheet into per-platform emote PNGs at natural size.")
    ap.add_argument("--sheet", required=True, help="transparent PNG sheet")
    ap.add_argument("--out", required=True, help="output folder")
    ap.add_argument("--platform", default="all", choices=list(PLATFORMS) + ["all"])
    args = ap.parse_args()
    platforms = list(PLATFORMS) if args.platform == "all" else [args.platform]
    export(Path(args.sheet), Path(args.out), platforms)


if __name__ == "__main__":
    main()
