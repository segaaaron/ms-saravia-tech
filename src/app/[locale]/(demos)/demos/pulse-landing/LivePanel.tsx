'use client'
// Panel de PULSE recreado en HTML (sin capturas). `applyHour` lo pinta para una hora del día escribiendo solo
// transform/opacity (+ texto cuando una cifra cambia de verdad). El héroe lo llama una vez (07:30); el momento, por fotograma.
import { TriangleAlert, CircleCheck } from './pulseIcons'
import { CLASSES, H0, RATE, SPAN, TOASTS, WAIT_AT, checkins, classFill, occupancy, revenue } from './data'

export type PanelText = {
  title: string; checkins: string; revenue: string; occ: string; perHour: string; classes: string; hour: string
  paid: string; plan: string; plans: [string, string, string]; classNames: [string, string, string]; waitShort: string; idle: string; waitToast: string
}

const W = 400, HH = 120
const px = (i: number) => i * (W / SPAN)
const py = (r: number) => 112 - r * 2.55
function pathD() {
  const P = RATE.map((r, i) => [px(i), py(r)])
  let d = `M${P[0][0]} ${P[0][1].toFixed(1)}`
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}
const D = pathD()

export function LivePanel({ t, name }: { t: PanelText; name: string }) {
  return (
    <div className="plp" aria-hidden="true">
      <div className="plp-main">
        <div className="plp-top">
          <b>{name}</b>
          <span className="plp-chip"><i aria-hidden />{t.hour} <span data-k="hr" className="plp-num">07:30</span></span>
        </div>
        <div className="plp-kpis">
          <div className="plp-kpi"><span>{t.checkins}</span><b className="plp-num" data-k="ci">0</b></div>
          <div className="plp-kpi"><span>{t.revenue}</span><b className="plp-num" data-k="rev">$0</b></div>
          <div className="plp-kpi"><span>{t.occ}</span><b className="plp-num" data-k="occ">0%</b></div>
        </div>
        <div className="plp-grid">
          <div className="plp-card">
            <div className="plp-ct">{t.perHour}</div>
            <div className="plp-plot">
              <div className="plp-clip" data-k="cover"><div className="plp-clip" data-k="cover2">
                <svg viewBox={`0 0 ${W} ${HH}`} aria-hidden>
                  <defs><linearGradient id="plg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#C8FF2E" stopOpacity=".28" /><stop offset="1" stopColor="#C8FF2E" stopOpacity="0" /></linearGradient></defs>
                  <path d={`${D}L${W} ${HH}L0 ${HH}Z`} fill="url(#plg)" />
                  <path data-k="path" d={D} fill="none" stroke="#C8FF2E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div></div>
              <svg viewBox={`0 0 ${W} ${HH}`} aria-hidden>
                {[0, 1, 2, 3].map((g) => <line key={g} x1="0" x2={W} y1={20 + g * 30} y2={20 + g * 30} stroke="rgba(255,255,255,.07)" strokeWidth="1" />)}
                <circle data-k="dot" r="5" cx="0" cy="0" fill="#C8FF2E" stroke="#1C1D20" strokeWidth="2.5" />
              </svg>
            </div>
            <div className="plp-axis" aria-hidden><span>06</span><span>10</span><span>14</span><span>18</span><span>22</span></div>
          </div>
          <div className="plp-card">
            <div className="plp-ct">{t.classes}</div>
            {CLASSES.map((c, i) => (
              <div className="plp-cls" key={c.label}>
                <div className="plp-clh"><span>{t.classNames[i]} <i>{c.label}</i></span><b className="plp-num" data-k={`cn${i}`}>0/{c.cap}</b></div>
                <div className="plp-bar"><i data-k={`bar${i}`} /></div>
              </div>
            ))}
            <span className="plp-wait" data-k="wait"><TriangleAlert size={12} strokeWidth={2} aria-hidden /> {t.waitShort}</span>
          </div>
        </div>
        <div className="plp-feed">
          <div className="plp-toast idle"><span>{t.idle}</span></div>
          {TOASTS.map((ev, i) => (
            <div className={`plp-toast ${ev.kind}`} data-k={`toast${i}`} key={i}>
              {ev.kind === 'pay' ? <CircleCheck size={16} strokeWidth={2} aria-hidden /> : <TriangleAlert size={16} strokeWidth={2} aria-hidden />}
              <span>{ev.kind === 'pay' ? `${t.paid} · ${t.plan} ${t.plans[ev.plan]} · $${ev.amt}` : `${t.classNames[2]} ${CLASSES[2].label} · ${t.waitToast}`}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

type Cache = {
  q: (k: string) => HTMLElement
  ys: { x: number; y: number }[]
  toast: number[]
  last: Record<string, string | number>
  wait: number
}
const caches = new WeakMap<HTMLElement, Cache>()

function init(root: HTMLElement): Cache {
  const q = (k: string) => root.querySelector<HTMLElement>(`[data-k="${k}"]`)!
  const path = root.querySelector<SVGPathElement>('[data-k="path"]')!
  const L = path.getTotalLength()
  const ys: { x: number; y: number }[] = []
  for (let i = 0; i <= 200; i++) { const p = path.getPointAtLength((L * i) / 200); ys.push({ x: p.x, y: p.y }) }
  const c: Cache = { q, ys, toast: TOASTS.map(() => 0), last: {}, wait: 0 }
  caches.set(root, c)
  return c
}

function yAt(ys: Cache['ys'], x: number) {
  let lo = 0, hi = ys.length - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ys[m].x < x) lo = m; else hi = m }
  const a = ys[lo], b = ys[hi]
  return b.x === a.x ? a.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x)
}

const hhmm = (h: number) => {
  const m = Math.round(h * 12) * 5 // pasos de 5 min
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
}

// Devuelve true mientras algo siga animándose (avisos que entran o salen).
export function applyHour(root: HTMLElement, h: number, dt: number, still = false): boolean {
  const c = caches.get(root) ?? init(root)
  const set = (k: string, v: string | number, el: HTMLElement) => { if (c.last[k] !== v) { c.last[k] = v; el.textContent = String(v) } }
  const frac = (h - H0) / SPAN
  set('hr', hhmm(h), c.q('hr'))
  set('ci', checkins(h), c.q('ci'))
  set('rev', '$' + revenue(h), c.q('rev'))
  set('occ', occupancy(h) + '%', c.q('occ'))
  const x = frac * 400
  c.q('cover').style.transform = `translateX(${(-(1 - frac) * 100).toFixed(2)}%)`
  c.q('cover2').style.transform = `translateX(${((1 - frac) * 100).toFixed(2)}%)`
  c.q('dot').style.transform = `translate(${x.toFixed(1)}px,${yAt(c.ys, x).toFixed(1)}px)`
  CLASSES.forEach((k, i) => {
    const n = classFill(k.t, k.cap, h)
    set('cn' + i, `${n}/${k.cap}`, c.q('cn' + i))
    c.q('bar' + i).style.transform = `scaleX(${(n / k.cap).toFixed(3)})`
  })
  const k = 1 - Math.exp(-dt * 14)
  let moving = false
  const w = h >= WAIT_AT ? 1 : 0
  c.wait = dt ? c.wait + (w - c.wait) * k : w
  if (Math.abs(w - c.wait) < 0.01) c.wait = w
  c.q('wait').style.opacity = String(c.wait)
  moving ||= c.wait !== w
  TOASTS.forEach((ev, i) => {
    const tgt = h >= ev.t && h < ev.t + ev.d ? 1 : 0
    let o = dt ? c.toast[i] + (tgt - c.toast[i]) * k : tgt
    if (Math.abs(tgt - o) < 0.01) o = tgt
    if (o !== c.toast[i]) {
      c.toast[i] = o
      const el = c.q('toast' + i)
      el.style.opacity = String(o)
      el.style.transform = still ? 'none' : `translateY(${((1 - o) * 8).toFixed(1)}px)`
    }
    moving ||= o !== tgt
  })
  return moving
}
