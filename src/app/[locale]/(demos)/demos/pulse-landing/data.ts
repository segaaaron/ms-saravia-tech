// Datos del «día en el gimnasio» de PULSE (de 06:00 a 22:00). Una sola fuente para el héroe y el momento.
export const H0 = 6
export const H1 = 22
export const SPAN = H1 - H0

// Llegadas por hora (índice 0 = 06:00 … 16 = 22:00). Tres picos: 07:00, 12:30 y 19:00.
export const RATE = [12, 34, 28, 16, 12, 14, 30, 26, 10, 9, 14, 24, 36, 40, 22, 10, 4]

// [hora, importe]: cobros del día. Los avisos de TOASTS usan estos mismos importes.
export const PAYMENTS: [number, number][] = [
  [6.5, 29], [7.2, 59], [8, 59], [9.5, 99], [11, 29], [12.3, 59], [14, 59], [16.5, 29], [17.6, 99], [18.4, 59], [19.2, 59], [20.5, 29],
]

// t = hora de la clase; se va llenando en las 4 h previas
export const CLASSES = [
  { t: 7, label: '07:00', cap: 18 },
  { t: 12, label: '12:00', cap: 16 },
  { t: 19.5, label: '19:30', cap: 20 },
]
export const WAIT_AT = 19.5

// Avisos del panel: `plan` indexa los nombres de plan; `d` = horas visible
export const TOASTS: { t: number; d: number; kind: 'pay' | 'wait'; plan: 0 | 1 | 2; amt: number }[] = [
  { t: 7.2, d: 1.6, kind: 'pay', plan: 1, amt: 59 },
  { t: 9.5, d: 1.6, kind: 'pay', plan: 2, amt: 99 },
  { t: 12.3, d: 1.6, kind: 'pay', plan: 1, amt: 59 },
  { t: 17.6, d: 1.6, kind: 'pay', plan: 2, amt: 99 },
  { t: 19.5, d: 1.0, kind: 'wait', plan: 1, amt: 0 },
  { t: 20.5, d: 2, kind: 'pay', plan: 0, amt: 29 },
]

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function rateAt(h: number) {
  const x = clamp(h - H0, 0, SPAN)
  const i = Math.min(Math.floor(x), SPAN - 1)
  return RATE[i] + (RATE[i + 1] - RATE[i]) * (x - i)
}
// Acumulado por trapecios entre horas
export function checkins(h: number) {
  const x = clamp(h - H0, 0, SPAN)
  let s = 0
  for (let i = 0; i < SPAN && i < x; i++) {
    const w = Math.min(1, x - i)
    const r2 = RATE[i] + (RATE[i + 1] - RATE[i]) * w
    s += ((RATE[i] + r2) / 2) * w
  }
  return Math.round(s)
}
export const occupancy = (h: number) => Math.min(96, Math.round(rateAt(h) * 2.2))
export const revenue = (h: number) => PAYMENTS.reduce((s, [t, a]) => (t <= h ? s + a : s), 0)
export const classFill = (t: number, cap: number, h: number) => Math.round(clamp((h - (t - 4)) / 3.5, 0, 1) * cap)
