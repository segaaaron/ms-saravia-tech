// Estado real del pedido (lo escribe el panel): pastilla con punto y color semántico, legible en claro y oscuro.
export default function StatusPill({ st, block }: { st: { k: string; label: string; extra: string } | null; block?: boolean }) {
  if (!st) return null
  return (
    <span className={'br-st-w' + (block ? ' br-st-b' : '')}>
      <span className={'br-st br-st-' + st.k}>{st.label}</span>
      {st.extra && <span className="br-st-x">{st.extra}</span>}
    </span>
  )
}
