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
- 写真はカーセンサーのものをそのまま使います（人手の加工は要りません）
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
| 納車写真 | `public/img/customers/` に連番（1280×960 の webp）で足し、`node scripts/customers.mjs` で縮小版を作って、`src/lib/store.ts` の枚数を直す。大きく見せる写真は `src/components/HandoverPhotos.tsx` の `BIG` |
| 最初の画面の車 | `src/lib/hero.ts` と `scripts/make-hero.py` |
| 各ページの英語の見出しと、最初に出る車 | 名前は `src/lib/shop.ts` の `NAV`（フッターにも出る）。車は各ページの `page.tsx` にある `heroFrom('型式')` |

## 最初の画面の車

トップと各ページで同じ車の画像を使い、最初に出る車だけを変えています。在庫写真の壁と床だけを暗くした画像です（車の色や形は描き変えていません）。在庫とは連動しないので、車が売れても直す必要はありません。入れ替えるときは `scripts/make-hero.py` の先頭にある手順で画像を作り、`src/lib/hero.ts` に足してください。

## Instagram

トップの Instagram は、Instagram 公式の埋め込み（`https://www.instagram.com/<アカウント>/embed/`）です。ページを開くたびに Instagram から最新 6 件を読み込むので、更新作業もキーの設定も要りません。アカウントは `src/lib/shop.ts` で変えられます。見た目を自由に作る場合は、Instagram API でのアカウント連携が必要です。

## ブログ

一覧（`/blog`）と記事（`/blog/<コンテンツID>`）のページです。**いまは見本の記事を表示しています**（`src/data/posts.ts`）。見本の間は、検索結果にもサイトマップにも出しません。

microCMS で作る API は 2 つです。

| API | フィールド ID | 種類 | 内容 |
| --- | --- | --- | --- |
| categories（リスト形式） | `name` | テキスト | カテゴリ名 |
| blogs（リスト形式） | `title` | テキスト（必須） | 題名 |
| | `description` | テキストエリア（必須） | 一覧の先頭と、検索結果に出る説明文 |
| | `category` | コンテンツ参照（categories） | カテゴリ |
| | `eyecatch` | 画像 | 横 1200px 以上。16:9 で表示する |
| | `content` | リッチエディタ（必須） | 本文。見出し 2 から目次を自動で作る |

つなぐときの手順です。

1. `src/lib/blog.ts` の `getPosts` と `getPost` を、microCMS から取り出す処理に差し替える（1 回に取れるのは 100 件まで）
2. `scripts/fonts.mjs` で、記事の文字もフォントに含める（含めないと、サイトの他の場所で使っていない漢字だけ別の書体になる）
3. microCMS の Webhook に Vercel の Deploy Hook を登録し、記事を公開するたびにビルドする
4. `src/data/posts.ts` と `public/img/blog/`、`SAMPLE` を消す

## フォント

日本語は Zen Kaku Gothic New です。サイトで使っている文字だけを入れたファイルを、ビルドの直前に `scripts/fonts.mjs` が自動で作ります。在庫が入れ替わって新しい漢字が増えても、手作業は要りません。

## 旧サイトからの切り替え

- 確認用の `*.vercel.app` は検索結果に出ない設定です（`next.config.ts`）。本番ドメインでは自動で外れます
- 旧 URL（`.html`、`/rental` など）は `next.config.ts` で新しいページへ転送します
- DNS の変更依頼文と変更前の控えは `docs/migration/` にあります。メールは XBIT のまま使います
