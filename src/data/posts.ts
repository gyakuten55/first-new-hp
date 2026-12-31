import type { Post } from '../lib/post';

/**
 * 見た目を確認するための見本の記事。microCMS につないだら、このファイルごと消す。
 * SAMPLE が true の間は、ブログを検索結果とサイトマップに出さない。
 */
export const SAMPLE = true;

const BASIC = { id: 'basic', name: '買取の基礎' };
const MODEL = { id: 'model', name: '車種別' };
const NOTE = '<p>これは見た目を確認するための見本の記事です。</p>';

const photo = (url: string, width: number, height: number, alt: string) => ({ url, width, height, alt });

export const POSTS: Post[] = [
  {
    id: 'expired-shaken',
    publishedAt: '2026-12-28T01:00:00.000Z',
    revisedAt: '2026-12-30T01:00:00.000Z',
    title: '車検が切れたスポーツカーを売るときの流れと必要な書類',
    description: '車検が切れた車も、車検を取り直さずにそのまま売れます。引き取りの方法、査定までに用意しておくもの、入金までの流れをまとめました。',
    category: BASIC,
    eyecatch: photo('/img/shop/truck-1400.webp', 1400, 1050, '引き取ったRX-7を載せた積載車'),
    content: `${NOTE}
<p>しばらく乗らないうちに車検が切れてしまった車も、そのまま買い取れます。<strong>売るために車検を取り直す必要はありません。</strong>車検の有無にかかわらず、車の状態と相場で査定します。</p>
<h2 id="h-move">車は動かさずに待つ</h2>
<p>車検が切れた車は公道を走れません。店まで乗ってくることはできないので、積載車で引き取りに伺います。車を運ぶ費用は当社が負担します。</p>
<figure><img src="/img/shop/carrier-1478.webp" alt="積載車に載せたAE86トレノ" width="1478" height="1108"><figcaption>夜の引き取り。車検が切れた車は積載車で運びます。</figcaption></figure>
<h3>エンジンがかからないとき</h3>
<p>バッテリーが上がっている、長く動かしていないといった場合は、お申し込みのときにお知らせください。当日の積み込みの準備が変わります。</p>
<h2 id="h-docs">用意しておく書類</h2>
<p>査定の日にすべてそろっていなくてもかまいません。先に見つけておくと、契約から入金までが早くなります。</p>
<table><tbody>
<tr><th colspan="1" rowspan="1"><p>書類</p></th><th colspan="1" rowspan="1"><p>ある場所・取り方</p></th></tr>
<tr><td colspan="1" rowspan="1"><p>車検証</p></td><td colspan="1" rowspan="1"><p>車のグローブボックスに入っていることが多い</p></td></tr>
<tr><td colspan="1" rowspan="1"><p>自賠責保険証明書</p></td><td colspan="1" rowspan="1"><p>車検証と一緒に保管</p></td></tr>
<tr><td colspan="1" rowspan="1"><p>リサイクル券</p></td><td colspan="1" rowspan="1"><p>車検証と一緒に保管</p></td></tr>
<tr><td colspan="1" rowspan="1"><p>印鑑登録証明書</p></td><td colspan="1" rowspan="1"><p>お住まいの市区町村で取得</p></td></tr>
</tbody></table>
<blockquote><p>普通車の場合の例です。車の名義や住所が車検証と違うときは、ほかの書類が必要になります。</p></blockquote>
<h2 id="h-check">査定で見るところ</h2>
<p>車検の残りよりも、車そのものの状態を見ます。</p>
<ul><li>修復歴と、下回りやフロアの錆</li><li>エンジンとミッションの状態</li><li>装着しているパーツと、取り外した純正部品の有無</li><li>整備記録簿と、これまでの整備の内容</li></ul>
<h2 id="h-flow">申し込みから入金まで</h2>
<ol><li>フォーム、LINE、お電話でお申し込み</li><li>ご希望の日時と場所で出張査定</li><li>買取額のご提示とご契約</li><li>書類の確認後にお振り込み</li></ol>
<p>流れと条件は<a href="/kaitori">買取のページ</a>にもまとめています。</p>`,
  },
  {
    id: 'loan',
    publishedAt: '2026-12-21T01:00:00.000Z',
    revisedAt: '2026-12-21T01:00:00.000Z',
    title: 'ローンが残っている車を売るには',
    description: 'ローンの途中でも車は売れます。残債の精算のしかたと、先に確認しておくことをまとめました。',
    category: BASIC,
    eyecatch: photo('/img/shop/yard-1700.webp', 1700, 1080, '店の前に並ぶ在庫車'),
    content: `${NOTE}<h2>残債は買取額から精算</h2><p>残っているローンは当社で一括返済の手続きをして、買取額から精算します。お客様がご自分で完済してからお持ちいただく必要はありません。</p><h2>先に確認しておくこと</h2><p>車検証の「所有者」の欄と、ローンの残りの金額を確認しておくと、査定の日に話が早く進みます。</p>`,
  },
  {
    id: 'parts',
    publishedAt: '2026-12-14T01:00:00.000Z',
    revisedAt: '2026-12-14T01:00:00.000Z',
    title: '社外パーツと整備記録は査定でどう見るか',
    description: '装着しているパーツと整備記録は、どちらも査定の対象です。',
    category: BASIC,
    eyecatch: photo('/img/shop/workshop-800.webp', 800, 600, '整備中のRX-7'),
    content: `${NOTE}<h2>パーツは付けたままで</h2><p>スポーツカーを扱うスタッフが、装着しているパーツまで確認します。取り外した純正部品が残っていれば、一緒にお見せください。</p><h2>整備記録簿も用意する</h2><p>いつ、何を交換したかが分かる記録も査定に含めます。</p>`,
  },
  {
    id: 'rx-7',
    publishedAt: '2026-12-07T01:00:00.000Z',
    revisedAt: '2026-12-07T01:00:00.000Z',
    title: 'RX-7を売る前に確認しておくこと',
    description: 'RX-7の査定の前に、手元で確認できることをまとめました。',
    category: MODEL,
    eyecatch: photo('/img/blog/rx7.webp', 800, 600, '青いRX-7'),
    content: `${NOTE}<h2>グレードと年式</h2><p>車検証の型式と初度登録年月を確認しておきます。</p><h2>エンジンの整備の記録</h2><p>オーバーホールや点検の記録が残っていれば、査定の日にご用意ください。</p>`,
  },
  {
    id: 'documents',
    publishedAt: '2026-11-30T01:00:00.000Z',
    revisedAt: '2026-11-30T01:00:00.000Z',
    title: '査定の前にそろえておく書類',
    description: '車検証や自賠責保険証明書など、売却のときに使う書類の一覧です。',
    category: BASIC,
    eyecatch: photo('/img/blog/gtr-interior.webp', 1313, 640, 'GT-Rの運転席'),
    content: `${NOTE}<h2>車に積んである書類</h2><p>車検証、自賠責保険証明書、リサイクル券は、グローブボックスにまとめて入っていることが多い書類です。</p><h2>役所で取る書類</h2><p>普通車の名義変更には、印鑑登録証明書を使います。</p>`,
  },
  {
    id: 'gt-r',
    publishedAt: '2026-11-23T01:00:00.000Z',
    revisedAt: '2026-11-23T01:00:00.000Z',
    title: 'GT-Rを売る前に確認しておくこと',
    description: 'GT-Rの査定の前に、手元で確認できることをまとめました。',
    category: MODEL,
    eyecatch: photo('/img/blog/gtr.webp', 800, 600, 'シルバーのGT-R'),
    content: `${NOTE}<h2>年式とグレード</h2><p>車検証の型式と初度登録年月を確認しておきます。</p><h2>点検の記録</h2><p>これまでの点検と整備の記録が残っていれば、査定の日にご用意ください。</p>`,
  },
  {
    id: 'trade-in',
    publishedAt: '2026-11-16T01:00:00.000Z',
    revisedAt: '2026-11-16T01:00:00.000Z',
    title: '買取と下取りの違い',
    description: '次の車を買う店に引き取ってもらうのが下取り、車だけを売るのが買取です。',
    category: BASIC,
    eyecatch: photo('/img/blog/gtr-front.webp', 1310, 640, 'GT-Rのフロント'),
    content: `${NOTE}<h2>下取り</h2><p>次の車を買う店に、いまの車を引き取ってもらう方法です。金額は購入の代金から差し引かれます。</p><h2>買取</h2><p>車だけを売る方法です。次の車を買うかどうかに関係なく売れます。</p>`,
  },
];
