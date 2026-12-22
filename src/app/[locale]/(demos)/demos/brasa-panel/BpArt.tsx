/* Trazos propios. Inline para heredar currentColor y animarse con pathLength=1.
   Origen: public/demos/brasa-panel/svg/*.svg */
export function EmptyTicket() {
  return (
    <svg className="bp-art bp-art-ticket" viewBox="0 0 240 320" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 10h200v300h-200v-38l10-8-10-8v-34l10-8-10-8v-34l10-8-10-8v-34l10-8-10-8z" pathLength={1} />
      <path d="M55 90h130 M55 125h95 M55 160h120" pathLength={1} />
    </svg>
  )
}
export function Flame() {
  return (
    <svg className="bp-art bp-art-flame" viewBox="0 0 200 300" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M100 286c-56 0-82-39-67-91 8-29 30-45 31-91 28 21 31 46 31 61 30-34 34-73 28-111 39 36 68 93 61 147-7 51-39 85-84 85z" pathLength={1} />
      <path d="M100 260c-25 0-39-20-30-45 5-14 15-23 18-39 19 17 31 34 30 52-1 19-8 32-18 32z" pathLength={1} />
    </svg>
  )
}
export function StrikeInk() {
  return (
    <svg viewBox="0 0 400 16" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden>
      <path d="M4 11c38-8 63-2 94-6s52 4 91-1 72 4 112-2 58 3 95-1" pathLength={1} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
