export function Price({ value, label = '支払総額' }: { value: string | null; label?: string }) {
  if (value === null || !/^\d/.test(value)) return <p className="price"><b>応談</b></p>;
  return <p className="price"><span className="lbl">{label}</span><b>{value}</b>万円</p>;
}
