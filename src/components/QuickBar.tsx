import Link from 'next/link';
import { SHOP, TEL_HREF } from '@/lib/shop';

/** スマホだけに出る、画面下の3つの連絡口 */
export function QuickBar() {
  return (
    <nav className="quick" aria-label="連絡先">
      <a href={TEL_HREF}>電話する</a>
      <a className="quick-line" href={SHOP.line} target="_blank" rel="noopener noreferrer">LINE</a>
      <Link href="/kaitori#form">無料買取査定</Link>
    </nav>
  );
}
