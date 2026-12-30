import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="page-head wrap" style={{ minHeight: '60svh' }}>
      <h1>ページが見つかりません</h1>
      <p>移動または削除された可能性があります。</p>
      <div className="btns" style={{ marginTop: 32 }}>
        <Link className="btn" href="/inventory">在庫車を見る</Link>
        <Link className="btn line" href="/">トップページ</Link>
      </div>
    </div>
  );
}
