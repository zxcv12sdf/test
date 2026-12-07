# -*- coding: utf-8 -*-
"""
点阵文字图生成器（r2 风格固定版）
规格：31x15 像素 / 24bit / 纯黑文字 (0,0,0) / 纯色背景 RGB(200,214,225)
     Times New Roman 单色点阵渲染（像素对齐、无多余像素）/ 水平垂直居中
输出：<名称>.png（31x15）+ <名称>.bmp
用法：python3 gen_dotmatrix.py "70Q-320" [输出名]
"""
import sys, struct
import numpy as np
from PIL import Image, ImageFont

W, H = 31, 15
BG, FG = (200, 214, 225), (0, 0, 0)
FONT = "/workspace/fonts/times.ttf"


def render(text: str, out_base: str):
    img = None
    for size in range(14, 5, -1):
        f = ImageFont.truetype(FONT, size)
        mask, off = f.getmask2(text, mode="1")
        mw, mh = mask.size
        if mw <= W - 1 and mh <= H - 1:
            img = Image.new("RGB", (W, H), BG)
            px = img.load()
            x0, y0 = (W - mw) // 2, (H - mh) // 2
            for yy in range(mh):
                for xx in range(mw):
                    if mask.getpixel((xx, yy)):
                        px[x0 + xx + off[0], y0 + yy + off[1]] = FG
            break
    if img is None:
        raise SystemExit(f"文字过长，无法放入 {W}x{H}: {text}")

    img.save(f"{out_base}.png")
    img.save(f"{out_base}.bmp")

    # 字节级验证 BMP 只含两种颜色
    data = open(f"{out_base}.bmp", "rb").read()
    off_px = struct.unpack("<I", data[10:14])[0]
    w, h = struct.unpack("<ii", data[18:26])
    bpp = struct.unpack("<H", data[28:30])[0]
    row = ((w * 3 + 3) // 4) * 4
    colors = set()
    for y in range(h):
        r_ = data[off_px + y * row: off_px + y * row + w * 3]
        for x in range(w):
            colors.add((r_[x * 3 + 2], r_[x * 3 + 1], r_[x * 3]))
    ok = colors == {tuple(FG), tuple(BG)}
    print(f"[{out_base.split('/')[-1]}] {w}x{h} {bpp}bit 字号={size}px 双色验证={'OK' if ok else colors}")


if __name__ == "__main__":
    text = sys.argv[1]
    base = sys.argv[2] if len(sys.argv) > 2 else text
    render(text, f"/workspace/{base}")
