#!/usr/bin/env python3
"""Gera www/artes-manifest.js e www/artes-manifest.json a partir de www/artes/*,
com extração automática da cor dominante vibrante de cada imagem (100% offline).
Também cria as miniaturas da galeria em www/artes-thumbs/ (requer Pillow)."""

import colorsys
import json
import os
import re
import subprocess
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
ARTES_DIR = ROOT / "www" / "artes"
OUT_JS = ROOT / "www" / "artes-manifest.js"
OUT_JSON = ROOT / "www" / "artes-manifest.json"
THUMBS_DIR = ROOT / "www" / "artes-thumbs"
THUMB_SIZE = (320, 430)  # cobre o cartão da galeria (109x146) em telas 3x
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif"}

FALLBACK_PALETTES = {
    "black-clover": {"accent": "#ef4444", "rgb": "239, 68, 68", "text": "#ffffff"},
    "bleach": {"accent": "#f43f5e", "rgb": "244, 63, 94", "text": "#ffffff"},
    "inazuma": {"accent": "#38bdf8", "rgb": "56, 189, 248", "text": "#04121b"},
    "inazuma-eleven": {"accent": "#38bdf8", "rgb": "56, 189, 248", "text": "#04121b"},
    "haikyuu": {"accent": "#f97316", "rgb": "249, 115, 22", "text": "#1a0802"},
    "hxh": {"accent": "#10b981", "rgb": "16, 185, 129", "text": "#031d13"},
    "hunter-x-hunter": {"accent": "#10b981", "rgb": "16, 185, 129", "text": "#031d13"},
    "kaze-ga": {"accent": "#38bdf8", "rgb": "56, 189, 248", "text": "#04121b"},
    "mob-psycho": {"accent": "#a855f7", "rgb": "168, 85, 247", "text": "#ffffff"},
    "botafogo": {"accent": "#e4e4e7", "rgb": "228, 228, 231", "text": "#09090b"},
    "solo-leveling": {"accent": "#a855f7", "rgb": "168, 85, 247", "text": "#ffffff"},
    "mashle": {"accent": "#facc15", "rgb": "250, 204, 21", "text": "#09090b"},
    "blue-lock": {"accent": "#38bdf8", "rgb": "56, 189, 248", "text": "#04121b"},
    "jujutsu": {"accent": "#818cf8", "rgb": "129, 140, 248", "text": "#ffffff"},
    "vagabond": {"accent": "#f59e0b", "rgb": "245, 158, 11", "text": "#09090b"},
    "aot": {"accent": "#10b981", "rgb": "16, 185, 129", "text": "#031d13"},
    "tensura": {"accent": "#38bdf8", "rgb": "56, 189, 248", "text": "#04121b"},
    "fate": {"accent": "#eab308", "rgb": "234, 179, 8", "text": "#09090b"},
    "hero-x": {"accent": "#f4f4f5", "rgb": "244, 244, 245", "text": "#09090b"},
    "made-in-abyss": {"accent": "#fef08a", "rgb": "254, 240, 138", "text": "#09090b"},
    "magi": {"accent": "#0ea5e9", "rgb": "14, 165, 233", "text": "#ffffff"},
    "kuroko": {"accent": "#f43f5e", "rgb": "244, 63, 94", "text": "#ffffff"},
    "got": {"accent": "#f59e0b", "rgb": "245, 158, 11", "text": "#09090b"},
    "breaking-bad": {"accent": "#22c55e", "rgb": "34, 197, 94", "text": "#052e16"},
    "lol": {"accent": "#38bdf8", "rgb": "56, 189, 248", "text": "#04121b"},
    "valorant": {"accent": "#ff4655", "rgb": "255, 70, 85", "text": "#ffffff"},
    "elden-ring": {"accent": "#eab308", "rgb": "234, 179, 8", "text": "#09090b"},
    "tower-of-god": {"accent": "#38bdf8", "rgb": "56, 189, 248", "text": "#04121b"},
    "yowamushi-pedal": {"accent": "#facc15", "rgb": "250, 204, 21", "text": "#09090b"},
    "cardio-ippo": {"accent": "#ef4444", "rgb": "239, 68, 68", "text": "#ffffff"},
}


def natural_key(name: str):
    return [int(part) if part.isdigit() else part.lower() for part in re.split(r"(\d+)", name)]


def format_display_name(filename: str) -> str:
    stem = Path(filename).stem
    clean = re.sub(r"[_#]+", " ", stem)
    clean = re.sub(r"\s+", " ", clean).strip()
    return (clean or "Arte")[:24]


def vibrant_from_rgb_pixels(pixels, fallback):
    best_score = -1.0
    best_r, best_g, best_b = 239, 68, 68
    found = False
    for r, g, b in pixels:
        h, l, s = colorsys.rgb_to_hls(r / 255.0, g / 255.0, b / 255.0)
        if l < 0.14 or l > 0.90:
            continue
        score = s * 2.2 + (1.0 - abs(l - 0.54))
        if score > best_score:
            best_score = score
            best_r, best_g, best_b = r, g, b
            found = True

    if not found:
        return dict(fallback)

    h, l, s = colorsys.rgb_to_hls(best_r / 255.0, best_g / 255.0, best_b / 255.0)
    adj_s = s if s < 0.12 else max(0.58, min(0.92, s * 1.15))
    adj_l = max(0.54, min(0.68, l))
    rr, gg, bb = [round(c * 255) for c in colorsys.hls_to_rgb(h, adj_l, adj_s)]
    hex_col = f"#{rr:02x}{gg:02x}{bb:02x}"
    yiq = (rr * 299 + gg * 587 + bb * 114) / 1000.0
    return {
        "accent": hex_col,
        "rgb": f"{rr}, {gg}, {bb}",
        "text": "#09090b" if yiq >= 165 else "#ffffff",
    }


def extract_colors_windows_batch(file_paths):
    """Extrai cor dominante de varias imagens em lote usando System.Drawing do Windows."""
    if os.name != "nt" or not file_paths:
        return {}

    ps_script = r"""
Add-Type -AssemblyName System.Drawing
$inputPaths = $input | ForEach-Object { $_ }
$out = @{}
foreach ($p in $inputPaths) {
  if (-not (Test-Path $p)) { continue }
  try {
    $img = [System.Drawing.Image]::FromFile($p)
    $bmp = New-Object System.Drawing.Bitmap 36, 36
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.DrawImage($img, 0, 0, 36, 36)
    $g.Dispose()
    $img.Dispose()
    $bestScore = -1.0
    $br = 239; $bg = 68; $bb = 68; $found = $false
    $lumaSum = 0.0; $lumaCnt = 0
    for ($y = 0; $y -lt 36; $y++) {
      for ($x = 0; $x -lt 36; $x++) {
        $px = $bmp.GetPixel($x, $y)
        if ($px.A -lt 180) { continue }
        $lumaSum += (0.299 * $px.R + 0.587 * $px.G + 0.114 * $px.B)
        $lumaCnt += 1
        $r = $px.R / 255.0; $gr = $px.G / 255.0; $b = $px.B / 255.0
        $max = [Math]::Max($r, [Math]::Max($gr, $b))
        $min = [Math]::Min($r, [Math]::Min($gr, $b))
        $l = ($max + $min) / 2.0
        if ($l -lt 0.14 -or $l -gt 0.90) { continue }
        $s = 0.0
        if ($max -ne $min) {
          $d = $max - $min
          if ($l -gt 0.5) { $s = $d / (2.0 - $max - $min) } else { $s = $d / ($max + $min) }
        }
        $score = $s * 2.2 + (1.0 - [Math]::Abs($l - 0.54))
        if ($score -gt $bestScore) {
          $bestScore = $score; $br = $px.R; $bg = $px.G; $bb = $px.B; $found = $true
        }
      }
    }
    $bmp.Dispose()
    $avgLuma = if ($lumaCnt -gt 0) { [Math]::Round($lumaSum / $lumaCnt) } else { 90 }
    if ($found) { $out[$p] = @($br, $bg, $bb, $avgLuma) }
  } catch {}
}
$out | ConvertTo-Json -Compress
"""
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            input="\n".join(str(p) for p in file_paths),
            capture_output=True,
            text=True,
            timeout=30,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            raw = json.loads(proc.stdout.strip())
            return raw if isinstance(raw, dict) else {}
    except Exception:
        pass
    return {}


def extract_color_pil(path: Path, fallback):
    try:
        from PIL import Image  # type: ignore

        with Image.open(path) as im:
            im = im.convert("RGB").resize((36, 36))
            pxs = list(im.getdata())
            col = vibrant_from_rgb_pixels(pxs, fallback)
            luma = round(sum(0.299 * r + 0.587 * g + 0.114 * b for r, g, b in pxs) / max(1, len(pxs)))
            col["luma"] = luma
            return col
    except Exception:
        return None


def load_previous_entries():
    """Entradas do manifesto atual por URL. Cores são reaproveitadas enquanto o arquivo não mudar."""
    try:
        previous = json.loads(OUT_JSON.read_text(encoding="utf-8"))
        return {e["url"]: e for items in previous.values() for e in items if isinstance(e, dict)}
    except Exception:
        return {}


def ensure_thumb(path: Path, theme_name: str, unchanged: bool):
    """Cria (se faltar ou se a arte mudou) a miniatura e devolve a URL relativa, ou None sem Pillow."""
    thumb = THUMBS_DIR / theme_name / f"{path.stem}.webp"
    if not (unchanged and thumb.exists()):
        try:
            from PIL import Image, ImageOps  # type: ignore

            with Image.open(path) as im:
                im = ImageOps.exif_transpose(im).convert("RGB")
                # Mesmo enquadramento do CSS (.thumb-img: object-fit cover, centralizado)
                im = ImageOps.fit(im, THUMB_SIZE, Image.LANCZOS)
                thumb.parent.mkdir(parents=True, exist_ok=True)
                im.save(thumb, "WEBP", quality=75, method=6)
        except Exception:
            return None
    return f"./artes-thumbs/{theme_name}/{quote(thumb.name)}"


def remove_orphan_thumbs(theme_files):
    """Apaga miniaturas de artes que não existem mais."""
    if not THUMBS_DIR.exists():
        return
    valid = {(theme, f"{f.stem}.webp") for theme, files in theme_files.items() for f in files}
    for thumb in THUMBS_DIR.glob("*/*.webp"):
        if (thumb.parent.name, thumb.name) not in valid:
            thumb.unlink()


def build_manifest():
    ARTES_DIR.mkdir(parents=True, exist_ok=True)
    all_images = []
    theme_files = {}

    for theme_dir in sorted((p for p in ARTES_DIR.iterdir() if p.is_dir()), key=lambda p: p.name.lower()):
        files = [
            f
            for f in theme_dir.iterdir()
            if f.is_file() and f.suffix.lower() in IMAGE_EXTS
        ]
        files.sort(key=lambda f: natural_key(f.name))
        theme_files[theme_dir.name] = files
        all_images.extend(files)

    has_pil = False
    try:
        import PIL  # noqa: F401
        has_pil = True
    except Exception:
        has_pil = False

    win_rgb_map = {} if has_pil else extract_colors_windows_batch(all_images)

    previous = load_previous_entries()
    manifest = {}
    for theme_name, files in theme_files.items():
        fallback = FALLBACK_PALETTES.get(theme_name, FALLBACK_PALETTES["black-clover"])
        items = []
        for f in files:
            col = None
            url = f"./artes/{theme_name}/{quote(f.name)}"
            size = f.stat().st_size
            old = previous.get(url, {})
            unchanged = old.get("bytes") == size and all(k in old for k in ("accent", "rgb", "text", "luma"))
            if unchanged:
                col = {k: old[k] for k in ("accent", "rgb", "text", "luma")}
            elif has_pil:
                col = extract_color_pil(f, fallback)
            elif str(f) in win_rgb_map:
                rgb = win_rgb_map[str(f)]
                if isinstance(rgb, list) and len(rgb) >= 3:
                    col = vibrant_from_rgb_pixels([(int(rgb[0]), int(rgb[1]), int(rgb[2]))], fallback)
                    col["luma"] = int(rgb[3]) if len(rgb) >= 4 else 90
            if not col:
                col = dict(fallback)
                col["luma"] = 90

            item = {
                "url": url,
                "name": format_display_name(f.name),
                "accent": col["accent"],
                "rgb": col["rgb"],
                "text": col["text"],
                "luma": col.get("luma", 90),
                "bytes": size,
            }
            thumb_url = ensure_thumb(f, theme_name, unchanged)
            if thumb_url:
                item["thumb"] = thumb_url
            items.append(item)
        manifest[theme_name] = items

    remove_orphan_thumbs(theme_files)

    OUT_JSON.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    js_content = (
        "// Arquivo gerado automaticamente por scripts/gerar_manifesto_artes.py\n"
        f"window.ARTES_MANIFEST = {json.dumps(manifest, indent=2, ensure_ascii=False)};\n"
    )
    OUT_JS.write_text(js_content, encoding="utf-8")

    total = sum(len(v) for v in manifest.values())
    print(f"Manifesto atualizado: {len(manifest)} temas, {total} imagens (cores pré-calculadas).")


if __name__ == "__main__":
    build_manifest()
