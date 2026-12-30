/** 幅ちがいの WebP を書き出し済みの、店の写真 */
export function Img({ name, widths, ratio, alt, sizes = '100vw', className, eager, style }: {
  name: string; widths: number[]; ratio: number; alt: string; sizes?: string; className?: string; eager?: boolean; style?: React.CSSProperties;
}) {
  const url = (w: number) => `/img/shop/${name}-${w}.webp`;
  const w = Math.max(...widths);
  return (
    <img
      className={className}
      style={style}
      src={url(w)}
      srcSet={widths.length > 1 ? widths.map((v) => `${url(v)} ${v}w`).join(', ') : undefined}
      sizes={sizes}
      width={w}
      height={Math.round(w / ratio)}
      alt={alt}
      loading={eager ? undefined : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
    />
  );
}
