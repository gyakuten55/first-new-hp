#!/usr/bin/env python3
"""在庫写真の壁と床だけを暗くして、スタジオで撮ったような画像を作る。

一覧用（既定）
  在庫データ src/data/inventory.json を見て、まだ作っていない車の分だけ
  public/cars/<掲載番号>/studio.webp と studio-s.webp を書き出す。
  作った車は src/data/studio.json に記録する。GitHub Actions が毎日、在庫の取り込みの後に実行する。

トップの最初に出る車（--hero）
  public/img/hero/ に <掲載番号>-2000.webp / -1100.webp / -mask.webp を書き出す。
  窓ガラスには明るい壁が写り込むので、scripts/hero.json の glass に窓の輪郭
  （左上を 0,0、右下を 1,1 とした座標）を書くと、そこだけ暗くする。exp は車体の明るさ。
  どちらも省略できる。書き出したら src/lib/hero.ts に車を足す。

やっているのは、車の切り抜き（BiRefNet というモデルを手元で動かす）と明るさの調整だけ。
車の形や傷は描き変えない。車のページには元の写真もすべて載せている。

準備
  pip install -r scripts/requirements.txt
  モデル: https://huggingface.co/onnx-community/BiRefNet-ONNX の onnx/model.onnx（約 900MB。リポジトリには入れない）

使い方
  python scripts/make-studio.py --model model.onnx
  python scripts/make-studio.py --model model.onnx --hero AU7517000415 AU7496920885
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
HERO = ROOT / 'public/img/hero'
CARS = ROOT / 'public/cars'
INVENTORY = ROOT / 'src/data/inventory.json'
DONE = ROOT / 'src/data/studio.json'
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


def frame(matte, photo):
    """どの車も同じ大きさ、同じ接地位置に見えるように切り出す枠を決める"""
    a = np.asarray(matte) > 128
    xs, ys = np.where(a.sum(0) > 8)[0], np.where(a.sum(1) > 8)[0]
    l, r, t, b = xs[0], xs[-1], ys[0], ys[-1]
    w = max((r - l) / .91, (b - t) / (.78 * .625))
    h = w * .625
    x, y = (l + r) / 2 - w / 2, b - h * .89
    return int(x), int(y), int(x + w), int(y + h)


def grade(photo, matte, glass=(), exp=1.0, floor_y=.655, box=None):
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
    if box:  # 床に残す色は、その車の色の映り込みだけにする
        chroma = (flin - (flin @ LUM)[..., None])[solid > 0].mean(0)
        size = float(np.linalg.norm(chroma))
        u = chroma / max(size, 1e-6)
        sat = np.maximum(sat @ u, 0)[..., None] * u * min(size / .06, 1)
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

    if box:  # 枠が写真の外に出る所は、背景と同じ色で足す
        l, t, r, b = box
        pad = [(max(-t, 0), max(b - h, 0)), (max(-l, 0), max(r - w, 0))]
        inside = smooth(xx, 0, .05) * smooth(1 - xx, 0, .05) * smooth(yy, 0, .05) * smooth(1 - yy, 0, .05)
        bg = bg * inside[..., None] + PAGE ** 2.2 * (1 - inside[..., None])
        l, t = l + pad[1][0], t + pad[0][0]
        cut_to = np.s_[t:t + box[3] - box[1], l:l + box[2] - box[0]]
        a = np.pad(a, pad)[cut_to]
        bg, c = (np.stack([np.pad(v[..., i], pad, constant_values=float(PAGE[i] ** 2.2)) for i in range(3)], -1)[cut_to] for v in (bg, c))
        h, w = a.shape
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        yy, xx = yy / h, xx / w
    alpha = a[..., None]
    full = np.clip(bg * (1 - alpha) + c * alpha, 0, 1) ** (1 / 2.2)
    edge = (smooth(xx, -.05, .30) * smooth(1 - xx, -.08, .20) * smooth(yy, -.04, .22) * smooth(1 - yy, 0, .22))[..., None]
    keep = np.where(alpha > .5, 1, edge)
    full = np.maximum(full * keep + PAGE * (1 - keep), PAGE)
    # 暗いグラデーションの縞を防ぐ、ごく弱いノイズ
    full = np.clip(full + np.random.default_rng(1).normal(0, .0045, (h, w))[..., None], 0, 1)
    return Image.fromarray((full * 255).round().astype('uint8')), Image.fromarray((a * 255).round().astype('uint8'))


def make_hero(session, car, photo):
    c = json.loads((ROOT / 'scripts/hero.json').read_text()).get(car, {})
    full, alpha = grade(photo, cut(session, photo), c.get('glass', ()), c.get('exp', 1.0))
    HERO.mkdir(parents=True, exist_ok=True)
    for w in (2000, 1100):
        full.resize((w, w * 3 // 4), Image.LANCZOS).save(HERO / f'{car}-{w}.webp', quality=82, method=6)
    hole = ImageOps.invert(alpha.resize((1400, 1050), Image.LANCZOS))
    mask = Image.new('RGBA', hole.size, (0, 0, 0, 0))
    mask.putalpha(hole)
    mask.save(HERO / f'{car}-mask.webp', quality=50, alpha_quality=80, method=6)


def make_studio(matte, photo, folder):
    # 黒い車が背景に沈まないよう、暗い車ほど明るめに仕上げる
    body = np.asarray(photo).astype(np.float32)[np.asarray(matte) > 250] / 255
    exp = float(np.interp(np.median(body ** 2.2 @ LUM), [.01, .06, .35], [1.55, 1.2, 1.0]))
    full, _ = grade(photo, matte, exp=exp, box=frame(matte, photo))
    for name, w in (('studio', 1600), ('studio-s', 880)):
        full.resize((w, w * 5 // 8), Image.LANCZOS).save(folder / f'{name}.webp', quality=82, method=6)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--model', required=True)
    ap.add_argument('--hero', nargs='+', metavar='掲載番号', default=[])
    args = ap.parse_args()

    cars = sorted(json.loads(INVENTORY.read_text())['cars'], key=lambda c: c['since'], reverse=True)
    main_no = {c['id']: c['photos'][0]['no'] for c in cars}
    # {掲載番号: 元にした写真の番号}。先頭の写真が差し替わったら作り直す
    done = {k: v for k, v in (json.loads(DONE.read_text()) if DONE.exists() else {}).items() if k in main_no}
    todo = args.hero or [k for k, no in main_no.items() if done.get(k) != no or not (CARS / k / 'studio-s.webp').exists()]

    session = None
    for car in todo:
        photo = Image.open(CARS / car / f'{main_no[car]}.webp').convert('RGB')
        if session is None:
            session = load(args.model)
        if args.hero:
            make_hero(session, car, photo)
        else:
            make_studio(cut(session, photo), photo, CARS / car)
            done[car] = main_no[car]
            save(done)
        print(car, flush=True)
    if not args.hero:
        save(done)


def save(done):
    DONE.write_text(json.dumps(dict(sorted(done.items())), indent=1) + '\n')


def load(model):
    import onnxruntime as ort
    opt = ort.SessionOptions()
    opt.enable_cpu_mem_arena = False  # 使い回しを切らないと 2 枚目で数十 GB 確保しようとする
    opt.enable_mem_pattern = False
    return ort.InferenceSession(model, opt, providers=['CPUExecutionProvider'])


if __name__ == '__main__':
    main()
