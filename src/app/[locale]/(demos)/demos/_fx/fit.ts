// Ajusta una palabra a un ancho. Sin `axis` solo varía `font-size` (las fuentes de estas demos no tienen
// eje de ancho). Con `axis` (p. ej. Archivo, wdth 62–125) el cuerpo llena el ancho a `mid` y el eje absorbe el resto.
// El elemento debe ser inline-block y nowrap: se mide con `offsetWidth`.
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export type FitAxis = { tag: string; min: number; max: number; mid: number }

export function fitWord(el: HTMLElement, target: number, maxPx: number, axis?: FitAxis) {
  if (!target) return
  const set = (v: number) => { el.style.fontVariationSettings = `"${axis!.tag}" ${v}` }
  el.style.fontSize = '100px'
  if (axis) set(axis.mid)
  const w100 = el.offsetWidth || 1
  el.style.fontSize = Math.min((100 * target) / w100, maxPx) + 'px'
  if (!axis) return
  set(axis.min)
  const a = el.offsetWidth
  set(axis.max)
  const b = el.offsetWidth
  set(b > a ? clamp(axis.min + ((target - a) / (b - a)) * (axis.max - axis.min), axis.min, axis.max) : axis.mid)
}

export const clamp01 = (v: number) => clamp(v, 0, 1)
export const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2)
