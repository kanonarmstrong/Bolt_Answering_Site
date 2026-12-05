#!/usr/bin/env python3
"""AFMBP-2740 — the home page testimonial cards' photos and logos, from the owner's Figma exports.

Figma: home 3027:2394 (cards Obie 3027:2663, Makal = Young's 3027:2676, Jamie 3027:2689) and phone
3033:2722 fill each card with the same crop of the same source image; the crop boxes below are those
fills, in the source's own pixels (both frames give the same box). Every crop is the 980 x 536 master
card's shape (3023:2279), so the page shows each photo whole with object-fit: cover.

The sources are not in git (two of them are 4-10 MB photos). Get them from Figma (the image fills of the
nodes above, e.g. the Figma MCP's get_design_context or download_assets) into one folder and run:

  python3 -I tools/testimonial-images.py --src DIR       write assets/testimonials/*.webp
  python3 -I tools/testimonial-images.py --src DIR --check   compare with assets/testimonials/

Encoding: the photos sit under the card's 49% black overlay, so lossy WebP quality 80 (as the trade
pages' overlaid capes backgrounds, tools/webp-images.py 'bg'); the 1640 px copy for 2x screens only
where the crop is that wide (Obie's source is 980 px). Logos keep their transparency: whichever of
lossless or lossy (quality 90, alpha lossless) is smaller, 200 px square (96.6 Figma px in an 812 px
card is 80 px on a 1920 screen; 200 covers 2x and a little more). The sources' ICC profiles are sRGB,
which browsers assume for untagged images, so none is embedded. Needs Python 3 and Pillow.
"""
import argparse, io, os, sys

from PIL import Image, ImageChops

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets', 'testimonials')

# output stem, Figma export file, crop box (left, top, right, bottom) in source pixels, widths
PHOTOS = [
    ('obie', 'imgImage5X472Dpi1.png', (0, 248, 980, 784), [980]),
    ('youngs', 'imgIridialXzL2JNf1MaQUnsplash1.png', (0, 0, 4096, 2240), [820, 1640]),
    ('jamie', 'imgFramesForYourHeartIOlhaIaxpDaUnsplash1.png', (462, 1293.9, 2132.9, 2207.8), [820, 1640]),
]
LOGOS = [
    ('logo-obie', 'imgGrayscaleObieSonsContractingLogo1.png'),
    ('logo-youngs', 'imgGrayscaleYoungsPlumbingLogo1.png'),
    ('logo-jamie', 'imgJamieSantiagoElectricBadge1.png'),
]
CARD = 980 / 536
LOGO_PX = 200


def photo_files(src):
    for stem, name, box, widths in PHOTOS:
        im = Image.open(os.path.join(src, name)).convert('RGB')
        crop = im.crop(tuple(round(v) for v in box))
        for w in widths:
            h = round(w / CARD)
            out = crop if crop.size == (w, h) else crop.resize((w, h), Image.LANCZOS)
            buf = io.BytesIO()
            out.save(buf, 'WEBP', quality=80, method=6)
            yield f'{stem}-{w}.webp', buf.getvalue()


def logo_files(src):
    for stem, name in LOGOS:
        im = Image.open(os.path.join(src, name)).convert('RGBA').resize((LOGO_PX, LOGO_PX), Image.LANCZOS)
        ll, lossy = io.BytesIO(), io.BytesIO()
        im.save(ll, 'WEBP', lossless=True, method=6)
        im.save(lossy, 'WEBP', quality=90, alpha_quality=100, method=6)
        yield f'{stem}.webp', min(ll.getvalue(), lossy.getvalue(), key=len)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True, help='folder with the Figma exports')
    ap.add_argument('--check', action='store_true', help='compare with assets/testimonials/ instead of writing')
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    bad = 0
    for name, data in list(photo_files(a.src)) + list(logo_files(a.src)):
        path = os.path.join(OUT, name)
        if not a.check:
            with open(path, 'wb') as f:
                f.write(data)
            im = Image.open(io.BytesIO(data))
            print(f'{name}: {im.size[0]}x{im.size[1]} {im.mode}, {len(data) // 1024} KB')
            continue
        have = open(path, 'rb').read() if os.path.exists(path) else b''
        if have == data:
            print(f'OK   {name}')
            continue
        if not have:
            print(f'FAIL {name}: missing'); bad += 1; continue
        x, y = Image.open(io.BytesIO(have)), Image.open(io.BytesIO(data))
        same = x.size == y.size and x.mode == y.mode and not ImageChops.difference(x, y).getbbox()
        print(f'{"OK  " if same else "FAIL"} {name}: other bytes, {"same pixels" if same else "different pixels"}')
        bad += not same
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
