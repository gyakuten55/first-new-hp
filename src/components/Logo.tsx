/** 現行ロゴ（FIRST）を、原図に重ねながら直線と円弧で描き直したもの。色は文字色に従う */
export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1336 144" role="img" aria-label="FIRST" fill="currentColor">
      <path d="M1 .6h117.3v14.4H1zM1 66h117.3v14.4H15v63H1z" />
      <path d="M322 .6h14.2v142.8H322z" />
      <path d="M545.2 .6H625a40 40 0 0 1 4.6 79.7L665.6 143.4H649L611.4 80.6H559.1V143.4H545.2V66.3H625a25.65 25.65 0 0 0 0-51.3H545.2z" />
      <path d="M1003.4 .6V15H918.7a25.2 25.2 0 0 0 0 50.5H965.2a38.95 38.95 0 0 1 0 77.9H879.3V129.1H965.2a24.6 24.6 0 0 0 0-49.2H918.7a39.65 39.65 0 0 1 0-79.3z" />
      <path d="M1209.8 .6h125.6V15H1279.7V143.4H1265.4V15H1209.8z" />
    </svg>
  );
}
