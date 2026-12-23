"""Generate planner brand assets. Requires Pillow (python -m pip install Pillow)."""
from pathlib import Path
from xml.sax.saxutils import escape
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "app"
RES = ROOT / "android/app/src/main/res"
BG = "#173D35"
CREAM = "#F8EEDB"
GOLD = "#F5BE62"
SAGE = "#79B99A"
TEAL = "#43A183"


def rounded(x, y, w, h, r):
    k = r * 0.55228475
    return [("M", x+r, y), ("L", x+w-r, y), ("C", x+w-r+k, y, x+w, y+r-k, x+w, y+r),
            ("L", x+w, y+h-r), ("C", x+w, y+h-r+k, x+w-r+k, y+h, x+w-r, y+h),
            ("L", x+r, y+h), ("C", x+r-k, y+h, x, y+h-r+k, x, y+h-r),
            ("L", x, y+r), ("C", x, y+r-k, x+r-k, y, x+r, y), ("Z",)]


def circle(x, y, r):
    k = r * 0.55228475
    return [("M", x+r, y), ("C", x+r, y+k, x+k, y+r, x, y+r),
            ("C", x-k, y+r, x-r, y+k, x-r, y),
            ("C", x-r, y-k, x-k, y-r, x, y-r),
            ("C", x+k, y-r, x+r, y-k, x+r, y), ("Z",)]


MARK = [
    (CREAM, rounded(112, 140, 288, 248, 40)),
    (BG, rounded(130, 158, 252, 212, 23)),
    (CREAM, rounded(170, 112, 20, 54, 10)),
    (CREAM, rounded(322, 112, 20, 54, 10)),
    (CREAM, rounded(130, 194, 252, 12, 6)),
    (GOLD, circle(304, 251, 27)),
    (SAGE, [("M", 140, 307), ("C", 194, 266, 245, 273, 291, 300),
            ("C", 325, 320, 349, 306, 372, 291), ("L", 372, 345),
            ("C", 372, 354, 363, 360, 353, 360), ("L", 159, 360),
            ("C", 149, 360, 140, 354, 140, 345), ("Z",)]),
    (TEAL, [("M", 140, 329), ("C", 199, 304, 234, 313, 277, 331),
            ("C", 317, 347, 350, 330, 372, 317), ("L", 372, 345),
            ("C", 372, 354, 363, 360, 353, 360), ("L", 159, 360),
            ("C", 149, 360, 140, 354, 140, 345), ("Z",)])
]


def path_data(commands):
    return " ".join(c[0] + " ".join(f"{v:.2f}".rstrip("0").rstrip(".") if v else "0" for v in c[1:]) for c in commands)


def svg_mark():
    return "".join(f'<path fill="{color}" d="{path_data(path)}"/>' for color, path in MARK)


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text + "\n", encoding="utf-8")


def svg_icon(size, rounded_bg=True):
    bg = f'<rect width="512" height="512" rx="{110 if rounded_bg else 0}" fill="{BG}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 512 512">{bg}{svg_mark()}</svg>'


def raster(size, background=True, rounded_bg=True):
    scale = 3 if size < 600 else 1
    n = size * scale
    image = Image.new("RGBA", (n, n))
    draw = ImageDraw.Draw(image)
    f = n / 512
    if background:
        draw.rounded_rectangle((0, 0, n-1, n-1), radius=110*f if rounded_bg else 0, fill=BG)
    for color, commands in MARK:
        pts = []
        for c in commands:
            if c[0] in ("M", "L"):
                pts.append((c[1], c[2]))
            elif c[0] == "C":
                x0, y0 = pts[-1]
                x1, y1, x2, y2, x3, y3 = c[1:]
                for i in range(1, 25):
                    t = i / 24
                    u = 1-t
                    pts.append((u**3*x0+3*u*u*t*x1+3*u*t*t*x2+t**3*x3,
                                u**3*y0+3*u*u*t*y1+3*u*t*t*y2+t**3*y3))
        draw.polygon([(x*f, y*f) for x, y in pts], fill=color)
    return image.resize((size, size), Image.Resampling.LANCZOS) if scale != 1 else image


def main():
    write(APP / "brand-mark.svg", svg_icon(512))
    write(APP / "favicon.svg", svg_icon(32))
    for size in (192, 512):
        write(APP / f"icon-{size}.svg", svg_icon(size))
        raster(size).save(APP / f"icon-{size}.png")
        raster(size, rounded_bg=False).save(APP / f"maskable-{size}.png")
    raster(180).save(APP / "apple-touch-icon.png")
    raster(64).save(APP / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    write(APP / "brand-lockup.svg",
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 112" role="img" aria-label="Your Year Planner">'
          f'<g transform="scale(.21875)"><rect width="512" height="512" rx="110" fill="{BG}"/>{svg_mark()}</g>'
          f'<text x="132" y="72" fill="{BG}" font-family="Georgia, serif" font-size="43">Your Year Planner</text></svg>')
    vector = ('<?xml version="1.0" encoding="utf-8"?>\n'
              '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" '
              'android:height="108dp" android:viewportWidth="512" android:viewportHeight="512">\n' +
              "\n".join(f'  <path android:fillColor="{color}" android:pathData="{escape(path_data(path))}"/>' for color, path in MARK) +
              "\n</vector>")
    write(RES / "drawable-v24/ic_launcher_foreground.xml", vector)
    write(RES / "values/ic_launcher_background.xml",
          f'<?xml version="1.0" encoding="utf-8"?><resources><color name="ic_launcher_background">{BG}</color></resources>')
    for path in RES.glob("mipmap-*/ic_launcher*.png"):
        with Image.open(path) as old:
            size = old.width
        foreground = "foreground" in path.name
        image = raster(size, background=not foreground, rounded_bg="round" not in path.name)
        if "round" in path.name:
            mask = Image.new("L", (size, size))
            ImageDraw.Draw(mask).ellipse((0, 0, size-1, size-1), fill=255)
            image.putalpha(mask)
        image.save(path)
    for path in RES.rglob("splash.png"):
        with Image.open(path) as old:
            w, h = old.size
        image = Image.new("RGB", (w, h), BG)
        size = round(min(w, h) * .34)
        mark = raster(size)
        image.paste(mark, ((w-size)//2, (h-size)//2), mark)
        image.save(path)


if __name__ == "__main__":
    main()
