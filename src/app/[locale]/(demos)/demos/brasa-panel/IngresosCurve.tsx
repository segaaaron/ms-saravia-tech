'use client'

/* Una sola curva de brasa: ingresos de los últimos 60 min (12 tramos de 5 min), con el pico marcado. Datos reales del estado. */
export default function IngresosCurve({ data, es }: { data: number[]; es: boolean }) {
  const W = 640, H = 170, P = 14
  const max = Math.max(1, ...data)
  const pts = data.map((d, i) => [P + (i * (W - 2 * P)) / (data.length - 1), H - 26 - (d / max) * (H - 60)] as const)
  const path = pts.reduce((a, p, i, arr) => {
    if (!i) return `M${p[0]},${p[1]}`
    const q = arr[i - 1], mx = (q[0] + p[0]) / 2
    return `${a} C${mx},${q[1]} ${mx},${p[1]} ${p[0]},${p[1]}`
  }, '')
  const peak = data.indexOf(Math.max(...data))
  const total = data.reduce((s, d) => s + d, 0)
  const empty = total === 0
  const ago = (11 - peak) * 5
  return (
    <figure className="bp-curve" role="img" aria-label={empty ? (es ? 'Sin ventas en la última hora' : 'No sales in the last hour') : (es ? `Ingresos de la última hora, pico de $${Math.round(data[peak])} hace ${ago} minutos` : `Revenue over the last hour, peak $${Math.round(data[peak])} ${ago} minutes ago`)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
        <defs><linearGradient id="bpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="bp-stop" stopOpacity=".55" /><stop offset="1" className="bp-stop" stopOpacity="0" /></linearGradient></defs>
        {[0, 1, 2].map(i => <line key={i} x1={P} x2={W - P} y1={H - 26 - i * ((H - 60) / 2)} y2={H - 26 - i * ((H - 60) / 2)} className="bp-grid-l" strokeDasharray="2 6" />)}
        {!empty && <path d={`${path} L${W - P},${H - 26} L${P},${H - 26} Z`} fill="url(#bpg)" className="bp-area" />}
        <path d={path} fill="none" strokeWidth="2.4" strokeLinecap="round" pathLength={1} className="bp-line bp-draw" />
      </svg>
      {!empty && <span className="bp-peak" style={{ left: `${(pts[peak][0] / W) * 100}%`, top: `${(pts[peak][1] / H) * 100}%` }}><i aria-hidden /><b className="bp-mono">${Math.round(data[peak])}</b></span>}
      {empty && <figcaption className="bp-curve-empty">{es ? 'Sin ventas en la última hora' : 'No sales in the last hour'}</figcaption>}
      <div className="bp-curve-x bp-mono" aria-hidden><span>−60′</span><span>−30′</span><span>{es ? 'ahora' : 'now'}</span></div>
    </figure>
  )
}
