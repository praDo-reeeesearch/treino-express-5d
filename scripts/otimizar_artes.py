#!/usr/bin/env python3
"""Converte as artes JPG/PNG de www/artes/* para WebP, mantendo a resolução.

Uso: python scripts/otimizar_artes.py
O original só é substituído quando o WebP fica menor. Requer Pillow.
"""

import io
import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

ARTES_DIR = Path(__file__).resolve().parent.parent / "www" / "artes"
QUALITY = 78


def convert(path: Path):
    before = path.stat().st_size
    target = path.with_suffix(".webp")
    if target.exists():
        print(f"Ignorado (já existe {target.name}): {path.name}")
        return before, before
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im)
        im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=QUALITY, method=6)
    data = buf.getvalue()
    if len(data) >= before:
        return before, before
    target.write_bytes(data)
    path.unlink()
    return before, len(data)


def main():
    files = sorted(p for p in ARTES_DIR.glob("*/*") if p.suffix.lower() in {".jpg", ".jpeg", ".png"})
    with ThreadPoolExecutor(os.cpu_count()) as pool:
        sizes = list(pool.map(convert, files))
    before, after = sum(s[0] for s in sizes), sum(s[1] for s in sizes)
    print(f"{len(files)} artes: {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
