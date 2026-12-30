import { RESULTS } from '@/lib/results';

/** 他社の査定額とファーストの買取額を並べた表 */
export function Ledger() {
  return (
    <table className="ledger">
      <thead>
        <tr>
          <th scope="col">車種</th>
          <th scope="col" className="n old">他社の査定</th>
          <th scope="col" className="n">当社の買取額</th>
        </tr>
      </thead>
      <tbody>
        {RESULTS.map((r) => (
          <tr key={r.img}>
            <th scope="row">{r.maker} {r.model}<small>{r.detail.join('　')}</small></th>
            <td className="n old">{r.other}万円</td>
            <td className="n new">{r.first}万円</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
