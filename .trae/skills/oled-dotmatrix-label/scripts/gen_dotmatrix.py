#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
OLED 点阵标签图生成器（纯手工字形，双色、无抗锯齿、无字体引擎）

用法:
  python3 gen_dotmatrix.py "70Q-320"                    # 单条, 输出到当前目录
  python3 gen_dotmatrix.py "70Q-320" "70Q-GD" --zip out # 批量 + 总包
  python3 gen_dotmatrix.py "AB-1" --w 31 --h 15 --bg 200,214,225 --fg 0,0,0

每条文字输出 <文字>.png 与 <文字>.bmp，并做 BMP 字节级双色验证；
批量时自动生成 8 倍放大总览图 sheet_preview.png，可用 --zip 打包全部结果。

只支持 GLYPHS5/GLYPHS7 中已定义的字符；新字符需手工补充字形后使用。
"""
import argparse
import glob
import os
import struct
import zipfile

import numpy as np
from PIL import Image

# ---------------- 默认规格（可用命令行覆盖） ----------------
W, H = 31, 15
BG = (200, 214, 225)  # 纯色背景
FG = (0, 0, 0)        # 纯黑文字

# ---------------- 手工字形（唯一字形来源，禁止字体引擎） ----------------
GLYPHS5 = {  # 3x5，短标签(<=7字符)：4px 步进、居中留边
    '0': ["###", "#.#", "#.#", "#.#", "###"],
    '2': ["###", "..#", "###", "#..", "###"],
    '3': ["###", "..#", "###", "..#", "###"],
    '7': ["###", "..#", ".#.", ".#.", ".#."],
    'Q': ["###", "#.#", "#.#", "#.#", "###", "..#"],  # 尾部下伸一行
    'G': ["###", "#..", "#.#", "#.#", "###"],
    'D': ["##.", "#.#", "#.#", "#.#", "##."],
    'S': ["###", "#..", "###", "..#", "###"],
    'A': ["###", "#.#", "###", "#.#", "#.#"],
    'B': ["##.", "#.#", "##.", "#.#", "##."],
    'T': ["###", ".#.", ".#.", ".#.", ".#."],
    '-': ["...", "...", ".#.", "...", "..."],
    '_': ["...", "...", "...", "...", "###"],
}

GLYPHS7 = {  # 3x7，长标签(8-9字符)：3px 步进、首尾顶满画布宽
    '0': ["###", "#.#", "#.#", "#.#", "#.#", "#.#", "###"],
    '2': ["###", "..#", ".#.", "#..", "#..", "#..", "###"],
    '3': ["###", "..#", ".#.", "##.", ".#.", "..#", "###"],
    '7': ["###", "..#", ".#.", ".#.", ".#.", ".#.", ".#."],
    'Q': ["###", "#.#", "#.#", "#.#", "#.#", "###", "..#"],
    'G': ["###", "#..", "#..", "#.#", "#.#", "#.#", "###"],
    'D': ["##.", "#.#", "#.#", "#.#", "#.#", "#.#", "##."],
    'S': ["###", "#..", "#..", "###", "..#", "..#", "###"],
    'A': [".#.", "#.#", "#.#", "###", "#.#", "#.#", "#.#"],
    'B': ["##.", "#.#", "#.#", "##.", "#.#", "#.#", "##."],
    'T': ["###", ".#.", ".#.", ".#.", ".#.", ".#.", ".#."],
    '-': ["...", "...", "...", "###", "...", "...", "..."],
    '_': ["...", "...", "...", "...", "...", "...", "###"],
}


def render(text: str, w: int, h: int, fg: tuple, bg: tuple) -> Image.Image:
    if "_" in text and len(text) > 8 or "_" not in text and len(text) > 7:
        glyphs, rows = GLYPHS7, 7          # 长标签
    else:
        glyphs, rows = GLYPHS5, 5          # 短标签

    missing = sorted({ch for ch in text if ch not in glyphs})
    if missing:
        raise SystemExit(f"未定义字形: {''.join(missing)}，请先在 GLYPHS 中手工补充")

    grid = np.zeros((h, w), dtype=int)     # 0=背景 1=前景
    n = len(text)

    if glyphs is GLYPHS7:
        # 横向顶满：3px 步进 + 间隙分配（优先断开 '-'/'_' 两侧，其余均匀）
        extra = w - n * 3
        if extra < 0:
            raise SystemExit(f"放不下: {text}")
        bounds = list(range(n - 1))
        punct = {i for i in bounds if text[i] in "-_"}
        gap_after = set(punct)
        rest = [i for i in bounds if i not in gap_after]
        need = min(extra, n - 1) - len(gap_after)
        if need > 0 and rest:
            step = max(1, len(rest) // need)
            gap_after |= set(rest[::step][:need])
        xs, x = [], 0
        for i in range(n):
            xs.append(x)
            x += 3 + (1 if i in gap_after else 0)
        y0 = (h - 7) // 2
    else:
        total = n * 4 - 1
        if total > w:
            raise SystemExit(f"放不下: {text}")
        xs = [(w - total) // 2 + i * 4 for i in range(n)]
        y0 = (h - rows) // 2

    for i, ch in enumerate(text):
        for r, row in enumerate(glyphs[ch]):
            for c, v in enumerate(row):
                if v == '#' and xs[i] + c < w:
                    grid[y0 + r, xs[i] + c] = 1

    arr = np.array(Image.new("RGB", (w, h), bg))
    arr[grid == 1] = fg
    return Image.fromarray(arr)


def save_and_verify(img: Image.Image, base: str, fg: tuple, bg: tuple) -> None:
    img.save(base + ".png")
    img.save(base + ".bmp")
    # 字节级验证：BMP 全部像素必须只含前景/背景两种颜色
    data = open(base + ".bmp", "rb").read()
    off = struct.unpack("<I", data[10:14])[0]
    w, h = struct.unpack("<ii", data[18:26])
    bpp = struct.unpack("<H", data[28:30])[0]
    row = ((w * 3 + 3) // 4) * 4
    colors = set()
    for y in range(abs(h)):
        r_ = data[off + y * row: off + y * row + w * 3]
        for x in range(w):
            colors.add((r_[x * 3 + 2], r_[x * 3 + 1], r_[x * 3]))
    ok = colors == {tuple(fg), tuple(bg)}
    print(f"[{os.path.basename(base)}] {w}x{abs(h)} {bpp}bit 双色验证={'OK' if ok else colors}")


def contact_sheet(bases: list, out: str, zoom: int = 8) -> None:
    cols = 2
    rows = (len(bases) + 1) // cols
    w, h = Image.open(bases[0] + ".png").size
    comp = Image.new("RGB", (cols * (w * zoom + 16) + 16, rows * (h * zoom + 6) + 6), (120, 120, 120))
    for i, b in enumerate(bases):
        img = Image.open(b + ".png").resize((w * zoom, h * zoom), Image.NEAREST)
        r, c = divmod(i, cols)
        comp.paste(img, (16 + c * (w * zoom + 16), 6 + r * (h * zoom + 6)))
    comp.save(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("texts", nargs="+", help="要生成的文字（每条一个参数）")
    ap.add_argument("--outdir", default=".")
    ap.add_argument("--w", type=int, default=W)
    ap.add_argument("--h", type=int, default=H)
    ap.add_argument("--bg", default="200,214,225", help="背景纯色 R,G,B")
    ap.add_argument("--fg", default="0,0,0", help="文字纯色 R,G,B")
    ap.add_argument("--zip", default=None, help="把全部 PNG+BMP 打包为该 ZIP 文件")
    args = ap.parse_args()

    fg, bg = tuple(int(v) for v in args.fg.split(",")), tuple(int(v) for v in args.bg.split(","))
    os.makedirs(args.outdir, exist_ok=True)
    bases = []
    for t in args.texts:
        base = os.path.join(args.outdir, t)
        save_and_verify(render(t, args.w, args.h, fg, bg), base, fg, bg)
        bases.append(base)

    contact_sheet(bases, os.path.join(args.outdir, "sheet_preview.png"))

    if args.zip:
        files = []
        for b in bases:
            files += [b + ".png", b + ".bmp"]
        with zipfile.ZipFile(args.zip, "w", zipfile.ZIP_STORED) as z:
            for fp in files:
                z.write(fp, os.path.basename(fp))
        print(f"总包: {len(files)} 文件 -> {args.zip}")


if __name__ == "__main__":
    main()
