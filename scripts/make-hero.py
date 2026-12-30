#!/usr/bin/env python3
"""トップの最初に出る車の画像を、店の在庫写真から作る（トップ専用。在庫一覧には使わない）。

やっていること
  1. 写真から車だけの型（マスク）を取る（BiRefNet という切り抜き用モデルを手元で動かす）
  2. 壁と床を暗くする。車の色・形・傷は描き変えない。床の映り込みも写真のもの
  3. public/img/hero/ に <掲載番号>-2000.webp / -1100.webp / -mask.webp を書き出す

準備
  pip install numpy opencv-python-headless pillow onnxruntime
  モデル: https://huggingface.co/onnx-community/BiRefNet-ONNX の onnx/model.onnx（約 900MB。リポジトリには入れない）

使い方
  python scripts/make-hero.py --model model.onnx <掲載番号>=<写真のパス> ...
  例) python scripts/make-hero.py --model ~/model.onnx AU7517000415=public/cars/AU7517000415/0.webp

窓ガラスには明るい壁が写り込んでいるので、scripts/hero.json の glass に窓の輪郭
（左上を 0,0、右下を 1,1 とした座標）を書くと、そこだけ暗くする。exp は車体の明るさ。
どちらも省略できる。書き出したら src/lib/hero.ts に車を足す。
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/img/hero'
LUM = np.array([.2126, .7152, .0722], np.float32)
PAGE = np.array([12, 13, 14], np.float32) / 255  # サイトの背景 #0c0d0e


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def cut(session, photo):
    a = np.asarray(photo.resize((1024, 1024), Image.LANCZOS), dtype=np.float32) / 255
    a = (a - [.485, .456, .406]) / [.229, .224, .225]
    y = session.run(None, {session.get_inputs()[0].name: a.transpose(2, 0, 1)[None].astype(np.float32)})[-1][0, 0]
    if y.min() < 0 or y.max() > 1:
        y = 1 / (1 + np.exp(-y))
    return Image.fromarray((y * 255).astype('uint8')).resize(photo.size, Image.LANCZOS)


def grade(photo, matte, glass=(), exp=1.0, floor_y=.655):
    im = np.asarray(photo).astype(np.float32) / 255
    a = np.asarray(matte).astype(np.float32) / 255
    h, w = a.shape
    # 型を 1px 締め、縁の色を車体側から補って白い壁のにじみを消す
    a = np.clip((cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3))), (0, 0), 1.0) - .12) / .80, 0, 1)
    solid = (a > .985).astype(np.float32)
    num = cv2.GaussianBlur(im * solid[..., None], (0, 0), 5)
    den = cv2.GaussianBlur(solid, (0, 0), 5)[..., None]
    fg = np.where((solid < 1)[..., None] & (den > 1e-3), num / np.maximum(den, 1e-3), im)
    lin, flin = im ** 2.2, fg ** 2.2
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    yy /= h
    xx /= w
    lum = (lin @ LUM)[..., None]

    # 壁：継ぎ目だけ残し、車の後ろに弱い光を 1 つ置く
    base = cv2.GaussianBlur(lum[..., 0], (0, 0), 60)[..., None]
    seams = np.clip(lum / np.maximum(base, 1e-3), .55, 1.25) ** 2.2
    pool = np.exp(-(((xx - .56) / .40) ** 2 + ((yy - .36) / .26) ** 2))[..., None]
    wall = seams * (.004 + .034 * pool) * np.array([.93, .98, 1.06], np.float32)

    # 床：濡れた床の映り込みはそのまま、茶色みだけ抜いて暗くする
    fl = smooth(yy, floor_y - .03, floor_y + .05)[..., None]
    ref = np.concatenate([lin[int(h * .80):, :int(w * .10)].reshape(-1, 3), lin[int(h * .80):, int(w * .92):].reshape(-1, 3)])
    tint = (ref / np.maximum(ref @ LUM, 1e-3)[:, None]).mean(0) - 1
    sat = (lin - lum) - .80 * lum * tint.astype(np.float32)
    near = np.exp(-(((xx - .50) / .50) ** 2))[..., None] * np.clip(1 - (yy - .78) / .36, .25, 1)[..., None]
    gray = lum * np.array([.96, .98, 1.04], np.float32)
    floor = (np.clip(gray, 0, 1) ** 1.65) * .34 * near + np.clip(sat, -.2, 1) * .34 * near
    bg = np.clip(wall * (1 - fl) + floor * fl, 0, 1)

    # 車：露出を下げて締める
    cl = (flin @ LUM)[..., None]
    c = np.clip(cl + (flin - cl) * 1.08, 0, 1) ** 1.22 * .86 * exp
    c = c * (1 - .45 * smooth(yy, .56, .74))[..., None] * (1 - .22 * smooth(xx, .80, .97))[..., None] * (1 - .18 * (1 - smooth(xx, .04, .20)))[..., None]
    if glass:
        g = np.zeros((h, w), np.float32)
        for poly in glass:
            cv2.fillPoly(g, [(np.array(poly) * [w, h]).astype(np.int32)], 1.0, cv2.LINE_AA)
        g = cv2.GaussianBlur(g, (0, 0), 2)[..., None]
        c = c * (1 - g) + (c ** 1.35) * .30 * np.array([.94, .99, 1.05], np.float32) * g

    alpha = a[..., None]
    full = np.clip(bg * (1 - alpha) + c * alpha, 0, 1) ** (1 / 2.2)
    edge = (smooth(xx, -.05, .30) * smooth(1 - xx, -.08, .20) * smooth(yy, -.04, .22) * smooth(1 - yy, 0, .22))[..., None]
    keep = np.where(alpha > .5, 1, edge)
    full = np.maximum(full * keep + PAGE * (1 - keep), PAGE)
    # 暗いグラデーションの縞を防ぐ、ごく弱いノイズ
    full = np.clip(full + np.random.default_rng(1).normal(0, .0045, (h, w))[..., None], 0, 1)
    return Image.fromarray((full * 255).round().astype('uint8')), Image.fromarray((a * 255).round().astype('uint8'))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--model', required=True)
    ap.add_argument('cars', nargs='+', metavar='掲載番号=写真')
    args = ap.parse_args()

    import onnxruntime as ort
    opt = ort.SessionOptions()
    opt.enable_cpu_mem_arena = False  # 使い回しを切らないと 2 枚目で数十 GB 確保しようとする
    opt.enable_mem_pattern = False
    session = ort.InferenceSession(args.model, opt, providers=['CPUExecutionProvider'])
    config = json.loads((ROOT / 'scripts/hero.json').read_text())
    OUT.mkdir(parents=True, exist_ok=True)

    for item in args.cars:
        car, path = item.split('=', 1)
        photo = Image.open(path).convert('RGB')
        c = config.get(car, {})
        full, alpha = grade(photo, cut(session, photo), c.get('glass', ()), c.get('exp', 1.0))
        for w in (2000, 1100):
            full.resize((w, w * 3 // 4), Image.LANCZOS).save(OUT / f'{car}-{w}.webp', quality=82, method=6)
        hole = ImageOps.invert(alpha.resize((1400, 1050), Image.LANCZOS))
        mask = Image.new('RGBA', hole.size, (0, 0, 0, 0))
        mask.putalpha(hole)
        mask.save(OUT / f'{car}-mask.webp', quality=50, alpha_quality=80, method=6)
        print(car)


if __name__ == '__main__':
    main()
