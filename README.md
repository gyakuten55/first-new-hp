# 株式会社ファースト ホームページ

千葉県白井市のスポーツカー専門店ファースト（https://www.ad-first.jp）のサイトです。Next.js（App Router）で作り、Vercel で公開します。

## 手元で動かす

```bash
npm install
npm run dev        # http://localhost:3000
```

| コマンド | 内容 |
| --- | --- |
| `npm run build` / `npm start` | 本番ビルドと確認 |
| `npm run lint` / `npm run typecheck` / `npm test` | 検査とテスト |
| `npm run fetch-inventory` | カーセンサーから在庫を取り込む |

## 在庫車の更新

`.github/workflows/update-inventory.yml` が毎朝 5:40 ごろ（日本時間）にカーセンサーの掲載内容を取り込み、変更があればコミットします。Vercel はそのコミットを受けて自動で公開します。

- 車のデータは `src/data/inventory.json`、写真は `public/cars/<掲載番号>/`（1 台につき最大 16 枚）
- 掲載が終わった車は、データも写真も自動で消えます
- 一覧に表示されている台数と、取り込んだ台数が合わないときは、途中で止まって前日の内容を残します
- 一覧に出る暗い背景の画像は `scripts/make-studio.py` が作ります。同じ Action の中で、新しく入った車の分だけ自動で処理します。変えているのは背景と明るさだけで、車の形や傷はそのままです。元の写真も車のページにすべて載ります
- 色の絞り込みに使う系統は、カーセンサーの色名と写真から自動で決めます
- 急ぎで反映したいときは、GitHub の Actions →「在庫データの更新」→ Run workflow

**注意** 定期実行は GitHub の既定ブランチ（main）に置いたときだけ動きます。Settings → Actions → General → Workflow permissions を「Read and write」にしてください。

## フォーム（査定・問い合わせ）

`/api/assessment` と `/api/contact` が SMTP でメールを送ります。Vercel の Settings → Environment Variables に `.env.example` の項目を入れてください。入っていないときは「送信できませんでした」と表示し、送れたようには見せません。

## よく直す場所

| 直したいもの | ファイル |
| --- | --- |
| 電話・住所・営業時間・SNS | `src/lib/shop.ts` |
| 買取実績の表 | `src/lib/results.ts` |
| 買取の流れ・よくある質問 | `src/lib/buying.ts` |
| お客様の声 | `src/lib/voices.ts` |
| 納車写真 | `public/img/customers/` に連番で足し、`src/lib/store.ts` の枚数を直す |
| トップの最初に出る車 | `src/lib/hero.ts` と `scripts/make-studio.py --hero` |

## トップの最初に出る車

在庫写真の壁と床だけを暗くした画像です（車の色や形は描き変えていません）。売れた車は自動で「ご成約済み」になり、在庫中の車が先に出ます。入れ替えるときは `scripts/make-studio.py` の先頭にある手順で画像を作り、`src/lib/hero.ts` に足してください。

## 旧サイトからの切り替え

- 旧 URL（`.html`、`/rental` など）は `next.config.ts` で新しいページへ転送します
- DNS の変更依頼文と変更前の控えは `docs/migration/` にあります。メールは XBIT のまま使います
