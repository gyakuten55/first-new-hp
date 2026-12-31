import { SHOP, TEL_HREF } from '@/lib/shop';
import { AssessLink } from './AssessLink';

/** スマホだけに出る、画面下の3つの連絡口 */
export function QuickBar() {
  return (
    <nav className="quick" aria-label="連絡先">
      <a href={TEL_HREF}>電話する</a>
      <a className="quick-line" href={SHOP.line} target="_blank" rel="noopener noreferrer">LINE</a>
      <AssessLink>無料買取査定</AssessLink>
    </nav>
  );
}
