"""Rasterise the simple shapes used by a vision preview SVG. Requires Pillow."""
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image, ImageDraw, ImageColor


def render(source):
    root = ET.parse(source).getroot()
    scale = 3
    image = Image.new("RGB", (300 * scale, 230 * scale), "#FFFFFF")
    draw = ImageDraw.Draw(image)

    def coords(points, offset):
        return [((x + offset[0]) * scale, (y + offset[1]) * scale) for x, y in points]

    def path_points(data):
        tokens = re.findall(r"[A-Za-z]|[-+]?(?:\d*\.\d+|\d+)", data)
        i, cmd, x, y, start, control = 0, "", 0, 0, (0, 0), None
        paths, points = [], []
        sizes = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "Q": 4, "T": 2}
        while i < len(tokens):
            if tokens[i].isalpha():
                cmd = tokens[i]
                i += 1
                if cmd.upper() == "Z":
                    points.append(start)
                    continue
            op, relative = cmd.upper(), cmd.islower()
            if op not in sizes:
                raise ValueError("Unsupported SVG command: " + cmd)
            count = sizes[op]
            values = list(map(float, tokens[i:i+count]))
            i += count
            ox, oy = (x, y) if relative else (0, 0)
            if op in ("M", "L"):
                x, y = values[0]+ox, values[1]+oy
                if op == "M":
                    if points:
                        paths.append(points)
                    points, start = [], (x, y)
                    cmd = "l" if relative else "L"
                points.append((x, y))
                control = None
            elif op in ("H", "V"):
                if op == "H": x = values[0] + ox
                else: y = values[0] + oy
                points.append((x, y))
                control = None
            else:
                if op == "C":
                    a, b = (values[0]+ox, values[1]+oy), (values[2]+ox, values[3]+oy)
                    end = (values[4]+ox, values[5]+oy)
                elif op == "Q":
                    a = (values[0]+ox, values[1]+oy)
                    end = (values[2]+ox, values[3]+oy)
                else:
                    a = (2*x-control[0], 2*y-control[1]) if control else (x, y)
                    end = (values[0]+ox, values[1]+oy)
                for n in range(1, 25):
                    t, u = n/24, 1-n/24
                    if op == "C":
                        points.append((u**3*x+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*end[0],
                                       u**3*y+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*end[1]))
                    else:
                        points.append((u*u*x+2*u*t*a[0]+t*t*end[0], u*u*y+2*u*t*a[1]+t*t*end[1]))
                x, y = end
                control = a if op in ("Q", "T") else None
        if points: paths.append(points)
        return paths

    def visit(el, offset=(0, 0)):
        tag = el.tag.split("}")[-1]
        if tag in ("defs", "title"):
            return
        a = el.attrib
        if "transform" in a:
            m = re.fullmatch(r"translate\(([\d.]+) ([\d.]+)\)", a["transform"])
            if not m: raise ValueError("Unsupported transform")
            offset = (offset[0]+float(m[1]), offset[1]+float(m[2]))
        fill, stroke = a.get("fill", "#000000"), a.get("stroke")
        if tag == "rect":
            x, y = float(a.get("x", 0)), float(a.get("y", 0))
            w, h = float(a["width"]), float(a["height"])
            if fill.startswith("url("):
                gradient = next(e for e in root.iter() if e.get("id") == fill[5:-1])
                colors = [ImageColor.getrgb(e.get("stop-color")) for e in gradient]
                for row in range(image.height):
                    t = row/(image.height-1)
                    draw.line((0, row, image.width, row), fill=tuple(round(c*(1-t)+d*t) for c, d in zip(*colors)))
            else:
                box = coords([(x, y), (x+w, y+h)], offset)
                draw.rounded_rectangle(box, radius=float(a.get("rx", 0))*scale, fill=fill)
        elif tag == "circle":
            x, y, r = float(a.get("cx", 0)), float(a.get("cy", 0)), float(a["r"])
            draw.ellipse(coords([(x-r, y-r), (x+r, y+r)], offset), fill=fill)
        elif tag == "path":
            for points in path_points(a["d"]):
                p = coords(points, offset)
                if fill != "none": draw.polygon(p, fill=fill)
                if stroke:
                    width = max(1, round(float(a.get("stroke-width", 1))*scale))
                    draw.line(p, fill=stroke, width=width, joint="curve")
                    r = width/2
                    for x, y in (p[0], p[-1]): draw.ellipse((x-r, y-r, x+r, y+r), fill=stroke)
        for child in el:
            visit(child, offset)

    visit(root)
    return image.resize((600, 460), Image.Resampling.LANCZOS)


if __name__ == "__main__":
    source = Path(sys.argv[1])
    render(source).save(source.with_suffix(".png"))
