import type { Metadata } from 'next';
import Link from 'next/link';
import { Hero } from '@/components/Hero';
import { Img } from '@/components/Img';
import { heroFrom } from '@/lib/hero';
import { pageName, SHOP, TEL_HREF } from '@/lib/shop';

export const metadata: Metadata = {
  title: '採用情報',
  description: '千葉県白井市のスポーツカー専門店ファーストの正社員募集。買取、カーアドバイザー、整備。愛車での通勤OK、車は原価で購入できます。',
  alternates: { canonical: '/careers' },
};

const ROWS: [string, string][] = [
  ['職種', '買取、カーアドバイザー、整備'],
  ['雇用形態', '正社員'],
  ['給与', '月給25万円〜＋インセンティブ\n平均年収600万円以上'],
  ['年収例', '620万円（買取・入社1年目）\n600万円（カーアドバイザー・入社1年目）\n650万円（整備・入社1年目）'],
  ['勤務時間', '10:00〜19:00（実働8時間）\n残業は月平均10時間未満'],
  ['休日・休暇', '週休2日制（火曜定休＋第1・第3月曜）\n有給休暇、GW・夏季・年末年始（各1週間）'],
  ['勤務地', `${SHOP.address}\n北総線「白井駅」から車で約7分。転勤なし、愛車での通勤OK`],
  ['福利厚生', '社会保険完備、制服貸与、社員割引（原価で車を購入できます）、中型免許の取得支援、社員旅行（年2回）'],
];

export default function CareersPage() {
  return (
    <>
      <Hero cars={heroFrom('CT9A')} {...pageName('/careers')} />
      <section className="duo first">
        <Img name="staff" widths={[800, 1400]} ratio={1477 / 1108} alt="ファーストのスタッフ" sizes="(max-width: 860px) 100vw, 50vw" />
        <div>
          <h2>募集要項</h2>
          <p className="lead">買取、カーアドバイザー、整備の正社員を募集しています。</p>
          <p>ご応募、ご質問はフォームまたはお電話で受け付けています。</p>
          <div className="btns">
            <Link className="btn" href="/contact#form">応募フォーム</Link>
            <a href={TEL_HREF}>{SHOP.tel}</a>
          </div>
        </div>
      </section>
      <section className="wrap sec">
        <table className="table">
          <tbody>{ROWS.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
        </table>
      </section>
    </>
  );
}
