import { AssessmentForm } from './AssessmentForm';
import { Reach } from './Reach';

/** 無料買取査定の申し込み。買取のページと、ブログの記事の下に出す */
export function Assess() {
  return (
    <section className="split" id="form">
      <div className="split-info on-dark">
        <div>
          <h2>無料買取査定</h2>
          <p>お電話とLINEでも受け付けています。</p>
          <Reach line="車の写真を送って相談できます。" />
        </div>
      </div>
      <div className="split-form"><AssessmentForm /></div>
    </section>
  );
}
