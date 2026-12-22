'use client'

import { useEffect, useRef, useState } from 'react'
import { OndaHumo, SelloRedondo } from './TrazosBrasa'
import { Icon } from './brasaShared'
import type { BrasaCtx } from './useBrasa'

// Pie único de la demo: «el recibo». Un ticket térmico `.dg` centrado que sale de la impresora al llegar al final
// (clip-path con steps(20), una sola vez). Con movimiento reducido ya está impreso. Sin logotipo gigante (§2.1 de la nota).
const T = {
  es: { head: 'BRASA · PARRILLA DE FUEGO', tbl: 'MESA PARA TODOS', hours: 'HORARIO', where: 'DIRECCIÓN', phone: 'TEL', thanks: 'GRACIAS POR SENTARTE A LA MESA', stamp: 'Reservar mesa' },
  en: { head: 'BRASA · FIRE GRILL', tbl: 'A TABLE FOR EVERYONE', hours: 'HOURS', where: 'ADDRESS', phone: 'TEL', thanks: 'THANK YOU FOR SITTING AT OUR TABLE', stamp: 'Reserve a table' },
}

export default function ReceiptFooter({ ctx }: { ctx: BrasaCtx }) {
  const { c, lang, goReservar } = ctx
  const t = T[lang]
  const ref = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const dots = <span aria-hidden="true" className="br-rc-dots" />
  return (
    <footer ref={ref} className="b-dark br-foot">
      <OndaHumo n={1} className="br-onda br-onda-top" />
      <div className="br-rc-wrap">
        <div className={'dg dg-r-ticket br-rc' + (seen ? ' br-rc-on' : '')} data-seen={seen ? '1' : '0'}>
          <div className="mono br-rc-head">{t.head}</div>
          <h2 className="serif br-rc-title">{c.home.alwaysTitle}</h2>
          <p className="br-rc-desc">{c.home.alwaysDesc}</p>
          <div className="br-rc-rule" aria-hidden="true" />
          <div className="mono br-rc-sec">{t.hours}</div>
          {c.hoursRows.map((h, i) => <div key={i} className="mono br-rc-row"><span>{h.day}</span>{dots}<span>{h.time}</span></div>)}
          <div className="br-rc-rule" aria-hidden="true" />
          <div className="mono br-rc-sec">{t.where}</div>
          <div className="mono br-rc-row"><Icon name="ic-pin" size={15} /><span>{c.home.addr}</span></div>
          <div className="mono br-rc-row"><Icon name="ic-phone" size={15} /><span>{t.phone}</span>{dots}<span>+1 555 0100</span></div>
          <div className="br-rc-rule" aria-hidden="true" />
          <div className="mono br-rc-thanks">{t.thanks}</div>
          <div className="br-rc-seal"><SelloRedondo className="br-rc-seal-ring" /><button type="button" onClick={goReservar} className="br-rc-stamp mono">{t.stamp}</button></div>
        </div>
      </div>
    </footer>
  )
}
