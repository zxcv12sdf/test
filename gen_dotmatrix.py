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

GLYPHS = {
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


def render(text: str):
    grid = np.full((H, W), 0, dtype=int)  # 0=背景 1=黑

    def stamp(seq, x0, y0, adv):
        """seq: [(字符, 列宽)] 按步进逐个盖章"""
        cx = x0
        for ch, cw in seq:
            g = GLYPHS[ch]
            for r, row in enumerate(g):
                for c, v in enumerate(row):
                    if v == '#' and cx + c < W:
                        grid[y0 + r, cx + c] = 1
            cx += cw

    if "_" in text:  # 两行：主标签 + 后缀行（如 70Q-320_T）
        main, suf = text.split("_")
        mw = len(main) * 4 - 1
        stamp([(ch, 3) for ch in main], (W - mw) // 2, 3, 4)
        sw = (len(suf) + 1) * 4 - 1          # "_T" 两个字符
        stamp([('_', 3)] + [(ch, 3) for ch in suf], (W - sw) // 2, 9, 4)
    else:            # 单行
        n = len(text)
        total_w = n * 4 - 1
        stamp([(ch, 3) for ch in text], (W - total_w) // 2, 5, 4)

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
          "70A-320_T", "70B-320_T", "70Q-320_S", "70Q-GD_S",
          "70S-320_S", "70S-GD_S", "70A-320_S", "70B-320_S"]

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
