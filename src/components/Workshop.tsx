import { Img } from './Img';

/** 整備工場の紹介（トップと会社案内） */
export function Workshop({ id, children }: { id?: string; children?: React.ReactNode }) {
  return (
    <section className="duo tone" id={id}>
      <Img name="workshop" widths={[800]} ratio={4 / 3} alt="整備工場で作業中のRX-7" sizes="(max-width: 860px) 100vw, 50vw" />
      <div>
        <h2>整備工場</h2>
        <p className="lead">店に併設した認証工場で、国家二級整備士が作業します。</p>
        <p>車検、板金塗装、車高調や足まわりの取り付けも承ります。</p>
        {children}
      </div>
    </section>
  );
}
