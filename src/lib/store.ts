/** 買取の条件 */
export const BUYING: { title: string; text: string }[] = [
  { title: '出張査定は全国無料', text: '離島を含め全国に伺います。陸送費、書類作成の手数料もかかりません。' },
  { title: '車検切れ・ローン中の車も買取', text: '残債は当社で一括返済の手続きを行い、買取額から精算します。' },
  { title: '最短即日のお振り込み', text: '必要書類の確認後、即日お振り込みします。現金でのお支払いもできます。' },
  { title: '社外パーツ・整備記録も査定', text: 'スポーツカーを扱うスタッフが、装着パーツと整備記録まで確認します。' },
];

/** 納車写真の枚数（public/img/customers/1.webp から連番） */
export const HANDOVERS = 142;
export const handover = (n: number, small = true) => `/img/customers/${n}${small ? '-s' : ''}.webp`;
