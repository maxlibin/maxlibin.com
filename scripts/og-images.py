#!/usr/bin/env python3
"""Generate 1200x630 share images for every post into public/og/<slug>.png.

Run from the repo root after adding or retitling a post:

    python3 scripts/og-images.py          # only posts without an image
    python3 scripts/og-images.py --all    # regenerate everything

Needs Pillow (`pip install pillow`) and the Inter font. Set OG_FONT_DIR if
Inter isn't in /usr/share/fonts/opentype/inter (on macOS, install Inter and
point OG_FONT_DIR at the folder holding Inter-Bold.otf and Inter-Medium.otf).
Posts without an image fall back to public/og/default.png in the page head.
"""
import os
import re
import sys
from datetime import datetime
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
PAD = 80
BG = (17, 17, 17)
FG = (245, 245, 245)
MUTED = (163, 163, 163)
ACCENT = (64, 192, 160)

ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = Path(os.environ.get("OG_FONT_DIR", "/usr/share/fonts/opentype/inter"))
BOLD = str(FONT_DIR / "Inter-Bold.otf")
MEDIUM = str(FONT_DIR / "Inter-Medium.otf")


def frontmatter(text: str) -> dict:
    block = text.split("---", 2)[1]
    data = {}
    for line in block.splitlines():
        m = re.match(r"^(\w+):\s*(.*)$", line)
        if not m:
            continue
        value = m.group(2).strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1].replace('\\"', '"').replace("''", "'")
        data[m.group(1)] = value
    return data


def wrap(draw: ImageDraw.ImageDraw, text: str, font, width: int) -> list:
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=font) <= width:
            line = trial
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def avatar(size: int):
    path = ROOT / "public" / "avatar.jpg"
    if not path.exists():
        return None
    img = Image.open(path).convert("RGB").resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size * 4, size * 4), fill=255)
    img.putalpha(mask.resize((size, size), Image.LANCZOS))
    return img


def render(title: str, kicker: str, out: Path) -> None:
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 0, 14, H), fill=ACCENT)

    max_w = W - PAD * 2
    for size in (68, 60, 54, 48, 42):
        font = ImageFont.truetype(BOLD, size)
        lines = wrap(draw, title, font, max_w)
        if len(lines) <= 4:
            break
    lines = lines[:4]
    line_h = int(size * 1.15)

    small = ImageFont.truetype(MEDIUM, 28)
    draw.text((PAD, PAD - 6), kicker, font=small, fill=MUTED)

    y = PAD + 64
    for line in lines:
        draw.text((PAD, y), line, font=font, fill=FG)
        y += line_h

    face = avatar(64)
    base_y = H - PAD - 64
    x = PAD
    if face:
        img.paste(face, (PAD, base_y), face)
        x = PAD + 64 + 20
    name = ImageFont.truetype(BOLD, 28)
    draw.text((x, base_y + 2), "Max Li", font=name, fill=FG)
    draw.text((x, base_y + 36), "maxlibin.com", font=small, fill=MUTED)

    img.save(out, "PNG", optimize=True)


def main() -> None:
    regenerate = "--all" in sys.argv
    out_dir = ROOT / "public" / "og"
    out_dir.mkdir(parents=True, exist_ok=True)

    default = out_dir / "default.png"
    if regenerate or not default.exists():
        render(
            "AI engineer building and shipping AI apps solo",
            "Ex-Ahrefs frontend engineer · Singapore",
            default,
        )

    made = 0
    for md in sorted((ROOT / "content" / "blog").glob("*.md")):
        out = out_dir / f"{md.stem}.png"
        if out.exists() and not regenerate:
            continue
        data = frontmatter(md.read_text(encoding="utf-8"))
        date = datetime.fromisoformat(data["date"].replace("Z", "+00:00"))
        render(data["title"], date.strftime("%B %-d, %Y"), out)
        made += 1
    print(f"Wrote {made} post images to {out_dir.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
