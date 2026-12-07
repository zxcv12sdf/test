# -*- coding: utf-8 -*-
"""
纯手工点阵文字图生成器（直接逐像素放置，不经任何字体引擎）
规格：31x15 像素 / 24bit / 纯黑 (0,0,0) / 纯色背景 RGB(200,214,225) / 水平垂直居中
字形：3x5 手工点阵（Q 带下伸尾部 6 行；'-' 和 '_' 为单点宽避免粘连）
布局：7字符 -> 4px步进(带1px字距)；9字符 -> 3px步进(紧凑)
"""
import struct, zipfile
import numpy as np
from PIL import Image

W, H = 31, 15
BG, FG = (200, 214, 225), (0, 0, 0)

GLYPHS = {  # 3x5，用于 7 字符短标签（恢复之前的方式：4px 步进）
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

GLYPHS7 = {  # 3x7，用于 9 字符长标签（顶满全宽 31px）
    '0': ["###", "#.#", "#.#", "#.#", "#.#", "#.#", "###"],
    '2': ["###", "..#", ".#.", "#..", "#..", "#..", "###"],
    '3': ["###", "..#", ".#.", "##.", ".#.", "..#", "###"],
    '7': ["###", "..#", ".#.", ".#.", ".#.", ".#.", ".#."],
    'Q': ["###", "#.#", "#.#", "#.#", "#.#", "###", "..#"],  # 尾部下伸一行
    'G': ["###", "#..", "#..", "#.#", "#.#", "#.#", "###"],
    'D': ["##.", "#.#", "#.#", "#.#", "#.#", "#.#", "##."],
    'S': ["###", "#..", "#..", "###", "..#", "..#", "###"],
    'A': [".#.", "#.#", "#.#", "###", "#.#", "#.#", "#.#"],
    'B': ["##.", "#.#", "#.#", "##.", "#.#", "#.#", "##."],
    'T': ["###", ".#.", ".#.", ".#.", ".#.", ".#.", ".#."],
    '-': ["...", "...", "...", "###", "...", "...", "..."],
    '_': ["...", "...", "...", "...", "...", "...", "###"],
}


def render(text: str):
    grid = np.full((H, W), 0, dtype=int)  # 0=背景 1=黑

    if "_" in text:
        # 长标签：3x7 字形，3px 步进，加 1px 间隙顶满 31px（首尾顶边）
        glyphs = GLYPHS7
        n = len(text)
        extra = W - n * 3                     # 可分配的间隙数
        all_gap = extra >= n - 1              # 每个字符间都能留 1px
        gap_at = {1, 4, 5, 7}                 # 9字符时优先断开 0|X、3|2、2|0、_|T
        xs, x = [], 0
        for i in range(n):
            xs.append(x)
            x += 3
            if i < n - 1 and (all_gap or i in gap_at):
                x += 1
        y0 = 4
    else:
        # 短标签：3x5 字形，4px 步进（之前的方式）
        glyphs = GLYPHS
        n = len(text)
        xs = [2 + i * 4 for i in range(n)]
        y0 = 5

    for i, ch in enumerate(text):
        g = glyphs[ch]
        for r, row in enumerate(g):
            for c, v in enumerate(row):
                if v == '#' and xs[i] + c < W:
                    grid[y0 + r, xs[i] + c] = 1

    img_arr = np.array(Image.new("RGB", (W, H), BG))
    img_arr[grid == 1] = FG
    return Image.fromarray(img_arr)


def save_and_verify(text: str, out_base: str):
    img = render(text)
    img.save(f"{out_base}.png")
    img.save(f"{out_base}.bmp")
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
    print(f"[{out_base.split('/')[-1]}] {w}x{h} {bpp}bit 双色验证={'OK' if ok else colors}")
    return img


LABELS = ["70Q-320", "70Q-GD", "70S-320", "70S-GD", "70A-320", "70A-GD", "70B-320", "70B-GD",
          "70Q-320_T", "70Q-GD_T", "70S-320_T", "70S-GD_T",
          "70A-320_T", "70A-GD_T", "70B-320_T", "70B-GD_T",
          "70Q-320_S", "70Q-GD_S", "70S-320_S", "70S-GD_S",
          "70A-320_S", "70A-GD_S", "70B-320_S", "70B-GD_S"]

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:                      # 单条模式
        save_and_verify(sys.argv[1], f"/workspace/{sys.argv[1]}")
    else:                                       # 批量模式
        for t in LABELS:
            save_and_verify(t, f"/workspace/{t}")
        # 总包
        import glob
        files = sorted(glob.glob("/workspace/70*.png") + glob.glob("/workspace/70*.bmp"))
        with zipfile.ZipFile("/workspace/dotmatrix-labels-all.zip", "w", zipfile.ZIP_STORED) as z:
            for fp in files:
                z.write(fp, fp.split("/")[-1])
        print(f"总包: {len(files)} 文件 -> dotmatrix-labels-all.zip")
