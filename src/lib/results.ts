/** 旧サイトの「買取実績」画像に書かれていた内容をそのまま表に起こしたもの */
export interface Result { img: number; maker: string; model: string; detail: string[]; other: number; first: number }

export const RESULTS: Result[] = [
  { img: 5, maker: 'マツダ', model: 'RX-7 タイプRB Sパッケージ', detail: ['平成14年', '5MT'], other: 378, first: 410 },
  { img: 1, maker: 'トヨタ', model: 'マークII グランデ ツインカム', detail: ['7.3万km', '5MT'], other: 170, first: 215 },
  { img: 3, maker: '三菱', model: 'ランサー GSR エボリューションV', detail: ['平成10年', '13.1万km', '5MT'], other: 262, first: 300 },
  { img: 8, maker: 'ユーノス', model: 'ロードスター Rリミテッド', detail: ['平成7年', '12.6万km', '5MT'], other: 85, first: 118 },
  { img: 2, maker: 'ホンダ', model: 'S2000', detail: ['平成20年', '5.0万km', '6MT'], other: 364, first: 391 },
  { img: 7, maker: '三菱', model: 'ランサー GSR エボリューションX', detail: ['平成20年', '13.3万km', 'AT'], other: 287, first: 317 },
  { img: 4, maker: 'トヨタ', model: 'ソアラ 2.0ツインターボ', detail: ['昭和63年', '10.5万km', 'AT'], other: 130, first: 154 },
  { img: 6, maker: '三菱', model: 'ランサー GSR エボリューションX', detail: ['平成20年', '5.7万km', 'AT'], other: 152, first: 175 },
];
