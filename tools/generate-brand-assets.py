"""Generate web and Android icons from the supplied transparent planner logo.
Requires Pillow. Run from any directory with python tools/generate-brand-assets.py.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import base64
import io

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "app"
RES = ROOT / "android/app/src/main/res"
WHITE = "#ffffff"
INK = "#205767"
SOURCE = ROOT / "branding/yyp-logo.png"


def mark(size, fraction=0.84):
    source = Image.open(SOURCE).convert("RGBA")
    limit = round(size * fraction)
    source.thumbnail((limit, limit), Image.Resampling.LANCZOS)
    # Resize upwards as well for larger splash screens.
    scale = min(limit / source.width, limit / source.height)
    source = source.resize((round(source.width * scale), round(source.height * scale)), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size))
    canvas.alpha_composite(source, ((size - source.width) // 2, (size - source.height) // 2))
    return canvas


def tile(size, rounded=False, fraction=0.72):
    canvas = Image.new("RGBA", (size, size), WHITE)
    canvas.alpha_composite(mark(size, fraction))
    if rounded:
        mask = Image.new("L", (size, size))
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=size * .20, fill=255)
        canvas.putalpha(mask)
    return canvas


def embedded(image):
    stream = io.BytesIO()
    image.save(stream, format="PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(stream.getvalue()).decode("ascii")


def svg(path, size, image):
    data = embedded(image)
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}"><image width="{size}" height="{size}" href="{data}"/></svg>\n', encoding="utf-8")


def main():
    svg(APP / "brand-mark.svg", 384, mark(384, .98))
    svg(APP / "favicon.svg", 64, tile(64, True, .84))
    for size in (192, 512):
        svg(APP / f"icon-{size}.svg", size, tile(size, True))
        tile(size, True).save(APP / f"icon-{size}.png", optimize=True)
        tile(size, False, .60).save(APP / f"maskable-{size}.png", optimize=True)
    tile(180).save(APP / "apple-touch-icon.png", optimize=True)
    tile(64, True, .84).save(APP / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    data = embedded(mark(96, .98))
    (APP / "brand-lockup.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 112" role="img" aria-label="Your Year Planner"><image x="0" y="8" width="96" height="96" href="{data}"/><text x="112" y="72" fill="{INK}" font-family="Georgia, serif" font-size="43">Your Year Planner</text></svg>\n', encoding="utf-8")
    (RES / "values/ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?><resources><color name="ic_launcher_background">#FFFFFF</color></resources>\n', encoding="utf-8")
    for path in RES.glob("mipmap-*/ic_launcher*.png"):
        with Image.open(path) as old:
            size = old.width
        if "foreground" in path.name:
            image = mark(size, 66 / 108)
        else:
            image = tile(size, False, .72)
            if "round" in path.name:
                mask = Image.new("L", (size, size))
                ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
                image.putalpha(mask)
        image.save(path, optimize=True)
    for path in RES.rglob("splash.png"):
        with Image.open(path) as old:
            width, height = old.size
        image = Image.new("RGBA", (width, height), WHITE)
        size = round(min(width, height) * .34)
        image.alpha_composite(mark(size, .98), ((width - size) // 2, (height - size) // 2))
        image.convert("RGB").save(path, optimize=True)


if __name__ == "__main__":
    main()
