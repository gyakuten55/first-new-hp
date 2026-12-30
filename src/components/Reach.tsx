import { SHOP, TEL_HREF } from '@/lib/shop';

/** フォームの横に置く、電話と LINE の案内 */
export function Reach({ line, children }: { line?: string; children?: React.ReactNode }) {
  return (
    <div className="reach">
      <p>
        <a className="tel" href={TEL_HREF}>{SHOP.tel}</a>
        {SHOP.hours}（{SHOP.closed}定休）
      </p>
      <p>
        <a className="btn" href={SHOP.line} target="_blank" rel="noopener noreferrer">LINEを開く</a>
        {line}
      </p>
      {children}
    </div>
  );
}
