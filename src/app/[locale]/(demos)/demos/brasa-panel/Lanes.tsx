'use client'

import { EmptyTicket } from './BpArt'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent as RPointerEvent } from 'react'
import { isDrag, isStill } from '@/components/home/fx/caps'
import { BpEmo as Emo } from './BpEmo'
import { laneCopy } from './bpCopy'
import { ix } from './bpUtil'
import type { PanelCtx } from './useBrasaPanel'

type Col = PanelCtx['v']['cocinaColumns'][number]
type Card = Col['cards'][number]
type LaneKey = 'pedido' | 'fuego' | 'listo'

/* El ticket sale por la derecha (320 ms, `--bp-out`) y después cambia el estado: los demás suben por el riel. */
const out = (e: MouseEvent<HTMLElement>, fn: () => void) => { const card = e.currentTarget.closest('.bp-card'); if (!card || isStill()) { fn(); return } card.classList.add('bp-out'); setTimeout(fn, 300) }
const ORDER: LaneKey[] = ['pedido', 'fuego', 'listo']
const NOPE = 'button,a,textarea,input,select,summary,label,[role=button]'
const THRESH = 6

/* Arrastre por Pointer Events (solo escritorio con ratón, ver `isDrag`). El ticket sigue al puntero con transform; los rieles se marcan con data-drop/data-over (sin re-render). */
function useDrag(ref: { current: Card }, lane: LaneKey, onMoved: (to: LaneKey, code: string, kb?: boolean) => void) {
  const stop = useRef<(() => void) | null>(null)
  useEffect(() => () => stop.current?.(), [])
  return (e: RPointerEvent<HTMLElement>) => {
    if (e.button !== 0 || e.pointerType !== 'mouse' || !isDrag() || (e.target as HTMLElement).closest(NOPE)) return
    e.preventDefault()
    const card = e.currentTarget; const li = card.closest<HTMLElement>('.bp-tkt-w'); const board = card.closest<HTMLElement>('.bp-lanes'); if (!li || !board) return
    const cols = Array.from(board.querySelectorAll<HTMLElement>('[data-lane-col]'))
    const from = ORDER.indexOf(lane); const x0 = e.clientX, y0 = e.clientY, s0 = window.scrollY
    let cx = x0, cy = y0, on = false
    const t0 = ref.current
    const valid = (i: number) => (i === from + 1 && !!t0.aFn) || (i === from - 1 && ref.current.showRecallLink)
    const place = () => { card.style.transform = `translate3d(${cx - x0}px,${cy - y0 + window.scrollY - s0}px,0)` }
    const hit = () => { const b = board.getBoundingClientRect(); if (cy < b.top || cy > b.bottom) return -1; return cols.findIndex(c => { const r = c.getBoundingClientRect(); return cx >= r.left && cx <= r.right }) }
    const mark = () => { const h = hit(); cols.forEach((c, i) => { const k = ORDER.indexOf(c.dataset.laneCol as LaneKey); if (i !== from && valid(k)) c.setAttribute('data-drop', ''); else c.removeAttribute('data-drop'); if (h === i) c.setAttribute('data-over', ''); else c.removeAttribute('data-over') }) }
    const back = (wobble: boolean) => {
      const cur = card.style.transform || 'none'; card.removeAttribute('data-drag'); li.removeAttribute('data-drag'); card.style.transform = ''
      if (isStill()) return
      card.animate(wobble ? [{ transform: cur }, { transform: 'rotate(-3deg)', offset: .4 }, { transform: 'rotate(3deg)', offset: .7 }, { transform: 'none' }] : [{ transform: cur }, { transform: 'none' }], { duration: 300, easing: ease(card) })
    }
    const end = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); window.removeEventListener('keydown', key); window.removeEventListener('scroll', scroll); cols.forEach(c => { c.removeAttribute('data-drop'); c.removeAttribute('data-over') }); stop.current = null }
    const move = (ev: PointerEvent) => { cx = ev.clientX; cy = ev.clientY; if (!on) { if (Math.hypot(cx - x0, cy - y0) < THRESH) return; on = true; card.setAttribute('data-drag', ''); li.setAttribute('data-drag', '') } place(); mark() }
    const scroll = () => { if (on) { place(); mark() } }
    const cancel = () => { end(); if (on) back(true) }
    const key = (ev: KeyboardEvent) => { if (ev.key === 'Escape') cancel() }
    const up = () => {
      const h = on ? hit() : -2; end(); if (!on) return
      const to = h < 0 ? -1 : ORDER.indexOf(cols[h].dataset.laneCol as LaneKey)
      if (to === from + 1 && t0.aFn) {
        const fn = ref.current.aFn as () => void; const finish = () => { onMoved(ORDER[to], t0.code); fn() }
        if (isStill()) { card.removeAttribute('data-drag'); li.removeAttribute('data-drag'); card.style.transform = ''; finish(); return }
        card.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'forwards' }).onfinish = finish
      } else if (to === from - 1 && ref.current.showRecallLink) { back(false); ref.current.askRecall() }
      else back(true)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel); window.addEventListener('keydown', key); window.addEventListener('scroll', scroll, { passive: true })
    stop.current = () => { end(); if (on) { card.removeAttribute('data-drag'); li.removeAttribute('data-drag'); card.style.transform = '' } }
  }
}
const ease = (el: Element) => getComputedStyle(el).getPropertyValue('--bp-riel').trim() || 'ease-out'

function Ticket({ t, lane, ctx, onMoved }: { t: Card; lane: LaneKey; ctx: PanelCtx; onMoved: (to: LaneKey, code: string, kb?: boolean) => void }) {
  const { c } = ctx
  const L = laneCopy(ctx)
  const [all, setAll] = useState(false)
  const lines = all ? t.items : t.items.slice(0, 4)
  const mixed = t.items.some(i => i.bar) && t.items.some(i => !i.bar)
  const ref = useRef(t); ref.current = t
  const down = useDrag(ref, lane, onMoved)
  const nextLane = lane === 'pedido' ? 'fuego' : 'listo'
  const kindIcon = t.kind === 'table' ? '🍽️' : t.kind === 'delivery' ? '🛵' : '🛍️'

  return (
    <article className="bp-card bp-tkt dg-lite" data-tone={t.tone} data-lane={lane} aria-label={L.ticketAria(t.code, L.lane[lane], t.mins)} tabIndex={-1} aria-describedby="bp-tkt-hint" onPointerDown={down}>
      <header className="bp-tkt-h">
        <b className="bp-mono bp-code">{t.code}</b>
        <span className="bp-kchip"><Emo e={kindIcon} />{t.chip}</span>
        <span className="bp-timer bp-mono" data-tone={t.tone} title={t.flag ? L.lateT(t.flag) : undefined}><Emo e="⏱" />{t.timerLabel}{t.flag && <b className="bp-flag" aria-label={L.lateT(t.flag)}> · {L.late(t.flag)}</b>}</span>
      </header>
      <ul className="bp-tkt-lines">
        {lines.map((it, ii) => (
          <li key={ii}>
            {mixed && <span className="bp-ls" title={it.bar ? c.station.barra : c.station.cocina}><Emo e={it.bar ? '🍸' : '👨‍🍳'} /><span className="bp-sr">{it.bar ? c.station.barra : c.station.cocina}</span></span>}
            <span className="bp-mono bp-q">{it.qty}×</span>
            <span className="bp-n">{it.name}{it.hasNote && <span className="bp-note bp-note-s"><Emo e="✎" />{it.note}</span>}</span>
          </li>
        ))}
      </ul>
      {t.items.length > 4 && <button type="button" className="bp-btn bp-more-l" data-v="link" aria-expanded={all} onClick={() => setAll(a => !a)}>{all ? L.fewer : L.moreLines(t.items.length - 4)}</button>}
      {t.dlv && <p className="bp-dlv" title={t.dlv}><Emo e="🛵" /><span>{t.dlv}</span></p>}
      {t.alert && <p className="bp-alert" data-tone={t.alert.tone} role="status"><Emo e="⚠️" />{t.alert.text}</p>}
      {t.hasNote && <div className="bp-note"><Emo e="✎" /><div><div>{t.noteText}</div><small>— {t.noteBy}</small></div></div>}
      <footer className="bp-tkt-f">
        <span className="bp-cust">{t.customer}</span>
        {t.price && <b className="serif bp-price-t">{t.price}</b>}
      </footer>
      <div className="bp-acts">
        {t.hasAction && t.aFn && <button type="button" className="bp-act bp-btn d-press" data-v={lane === 'pedido' ? 'ember' : 'ok'} onClick={(e) => { const kb = e.detail === 0; out(e, () => { onMoved(nextLane, t.code, kb); (t.aFn as () => void)() }) }}>{L.moveTo[nextLane]}</button>}
        {t.showRecallLink && <button type="button" className="bp-btn" data-v="link" onClick={t.askRecall}>{t.recallLabel}</button>}
        {t.showCancelLink && <button type="button" className="bp-btn" data-v="link" onClick={t.askCancel}>{c.kds.cancelLink}</button>}
      </div>
      {t.isRecalling && (
        <div className="bp-inline" data-tone="brass">
          <p>{t.recallLabel} {c.kds.motivoIntro}</p>
          <textarea value={t.recallNote} onChange={t.setRecallNote} placeholder={c.kds.motivoPh} className="bp-chip bp-ta" aria-label={c.kds.motivoPh} />
          <div className="bp-inline-a"><button type="button" className="bp-btn" data-v="brass" onClick={t.doRecall}>{c.kds.regresar}</button><button type="button" className="bp-btn" data-v="ghost" onClick={t.noRecall}>{c.kds.cancel}</button></div>
        </div>
      )}
      {t.isCanceling && (
        <div className="bp-inline" data-tone="teja">
          <p>{c.kds.cancelConfirm}</p>
          <div className="bp-inline-a"><button type="button" className="bp-btn" data-v="teja" onClick={t.doCancel}>{c.kds.siCancelar}</button><button type="button" className="bp-btn" data-v="ghost" onClick={t.noCancel}>{c.kds.no}</button></div>
        </div>
      )}
    </article>
  )
}

/* Operaciones, Cocina y Barra: tres rieles Pedido · En fuego · Listo para servir y una franja plegada de anuladas. */
export default function Lanes({ ctx }: { ctx: PanelCtx }) {
  const { c, loading, v } = ctx
  const L = laneCopy(ctx)
  const [lane, setLane] = useState<LaneKey>('pedido')
  const root = useRef<HTMLElement>(null)
  const [pulse, setPulse] = useState<{ lane: LaneKey; n: number; code: string; kb: boolean } | null>(null)
  const moved = (to: LaneKey, code: string, kb = false) => setPulse(p => ({ lane: to, n: (p?.n ?? 0) + 1, code, kb }))
  /* Tras mover con teclado el foco sigue al ticket (o, si su riel está oculto en móvil, a la pestaña de ese riel); sin esto cae a body. */
  useEffect(() => {
    if (!pulse?.kb) return
    const id = requestAnimationFrame(() => { const li = root.current?.querySelector<HTMLElement>(`[data-code="${pulse.code}"]`); const card = li?.querySelector<HTMLElement>('.bp-card'); if (card?.offsetParent && li?.dataset.lane === pulse.lane) card.focus(); else document.getElementById(`bp-seg-${pulse.lane}`)?.focus() })
    return () => cancelAnimationFrame(id)
  }, [pulse])
  const pos = useRef(new Map<string, { y: number; lane: string }>())

  /* Los demás suben por el riel (FLIP, curva `--bp-riel`) y el ticket que cambia de riel aterriza desde la izquierda. Solo ante cambios de datos, nunca al cambiar de pestaña. */
  useLayoutEffect(() => {
    const el = root.current; if (!el) return
    const next = new Map<string, { y: number; lane: string }>()
    el.querySelectorAll<HTMLElement>('[data-code]').forEach(li => {
      if (!li.offsetParent || li.querySelector('.bp-out')) return
      const y = li.getBoundingClientRect().top + window.scrollY; const ln = li.dataset.lane || ''; next.set(li.dataset.code!, { y, lane: ln })
      const prev = pos.current.get(li.dataset.code!)
      if (!prev || isStill()) return
      if (prev.lane !== ln) li.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: ease(li) })
      else if (Math.abs(prev.y - y) > 1) li.animate([{ transform: `translateY(${prev.y - y}px)` }, { transform: 'none' }], { duration: 420, easing: ease(li) })
    })
    pos.current = next
  })

  const goAlert = () => {
    const col = v.cocinaColumns.find(k => k.cards.some(t => t.code === v.firstAlertCode)); if (col) setLane(col.key as LaneKey)
    requestAnimationFrame(() => document.querySelector(`[data-code="${v.firstAlertCode}"]`)?.scrollIntoView({ block: 'center', behavior: isStill() ? 'auto' : 'smooth' }))
  }
  return (
    <section ref={root} className="bp-ops" aria-label={L.opsAria}>
      <dl className="bp-ticker dg-lite">
        {v.tickerStations.map(s => (
          <div key={s.key}>
            <dt>{s.label}</dt>
            <dd><span className="bp-mono">{s.cola}</span> {L.inQueue} · {L.oldest} <span className="bp-mono">{s.oldestLabel}</span> · {s.crewNames} <span className="bp-st" data-tone={s.tone}>{s.stLabel}</span></dd>
          </div>
        ))}
        <div className="bp-alerts" aria-live="polite">
          {v.alertCount > 0
            ? <button type="button" className="bp-fchip d-press" data-tone="ember" onClick={goAlert} title={L.alertsGo}><Emo e="⚠️" />{L.alerts}<span className="bp-mono">{v.alertCount}</span></button>
            : <span className="bp-st" data-tone="ok"><Emo e="✓" />{L.noAlerts}</span>}
        </div>
      </dl>
      <div className="bp-seg" role="tablist" aria-label={L.lanes}>
        {v.cocinaColumns.map(col => (
          <button key={col.key} type="button" role="tab" id={`bp-seg-${col.key}`} aria-selected={lane === col.key} className="bp-segb" data-tone={col.tone} onClick={() => setLane(col.key as LaneKey)}>{L.laneShort[col.key as LaneKey]}<span key={pulse?.lane === col.key ? pulse.n : 0} className="bp-mono" data-pulse={pulse?.lane === col.key ? '' : undefined}>{col.count}</span></button>
        ))}
      </div>
      {v.cocinaEmpty && !loading && <div className="bp-empty-big dg-lite bp-empty" role="status"><EmptyTicket /><b className="serif">{c.kds.empty1}</b><span>{c.kds.empty2}</span></div>}
      <p id="bp-tkt-hint" className="bp-sr">{L.tktHint}</p>
      <div className="bp-lanes">
        {v.cocinaColumns.map(col => (
          <section key={col.key} className="bp-lane-col" data-lane-col={col.key} data-on={lane === col.key ? '' : undefined} aria-labelledby={`bp-lh-${col.key}`}>
            <header className="bp-lane-h">
              <div className="bp-lane-t"><h2 id={`bp-lh-${col.key}`} className="serif">{L.lane[col.key as LaneKey]}</h2><b key={pulse?.lane === col.key ? pulse.n : 0} className="bp-mono bp-count" data-tone={col.tone} data-pulse={pulse?.lane === col.key ? '' : undefined}>{col.count}</b></div>
              <p>{col.sub}</p>
            </header>
            <div className="bp-rielm" aria-hidden />
            {loading ? <ol className="bp-lane-l" aria-hidden><li><div className="bp-sk bp-sk-tk" /></li></ol> : (
              <ol className="bp-lane-l">
                {col.cards.map((t, i) => (
                  <li key={t.code} data-code={t.code} data-lane={col.key} className={`bp-tkt-w bp-in${t.fresh ? ' bp-print' : ''}`} style={ix(i)}>
                    <Ticket t={t} lane={col.key as LaneKey} ctx={ctx} onMoved={moved} />
                  </li>
                ))}
              </ol>
            )}
            {!loading && col.empty && <p className="bp-lane-empty">{L.noTickets}</p>}
          </section>
        ))}
      </div>
      {v.voidCards.length > 0 && (
        <details className="bp-void-strip dg-lite">
          <summary>{L.voided} · <span className="bp-mono">{v.voidCards.length}</span></summary>
          <ul>
            {v.voidCards.map(t => (
              <li key={t.code} className="bp-voidc">
                <div className="bp-voidc-h"><s className="bp-mono">{t.code}</s><span className="bp-st" data-tone="teja">{c.kds.canceladoBadge}</span><span className="bp-kchip">{t.chip}</span><span className="bp-cust">{t.customer}</span></div>
                <p className="bp-voidc-i">{t.items.map(it => <s key={it.name}>{it.qty}× {it.name}</s>)}</p>
                <small>{c.kds.canceladoPor} {t.canceledBy} · {t.canceledTime}</small>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
