'use client'


import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { Icon, QrGrid, hover, nearFree } from './brasaShared'
import type { BrasaCtx } from './useBrasa'

// Placa «Reservado» de latón (Blender, 16 fotogramas con alfa): gira 180° y se posa. Los fotogramas se precargan antes de arrancar.
function Plate({ lang }: { lang: string }) {
  const [f, setF] = useState(0)
  const src = (i: number) => `/demos/brasa/3d/br-reservado-${String(i).padStart(2, '0')}.webp`
  useEffect(() => {
    if (isStill()) { setF(15); return }
    let i = 0, id = 0, dead = false
    let left = 16
    const go = () => { id = window.setInterval(() => { i++; setF(i); if (i >= 15) clearInterval(id) }, 62) }
    for (let k = 0; k < 16; k++) { const im = new Image(); im.onload = im.onerror = () => { if (!dead && --left === 0) go() }; im.src = src(k) }
    return () => { dead = true; clearInterval(id) }
  }, [])
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="br-plate" src={src(f)} alt={lang === 'es' ? 'Placa de mesa reservada' : 'Reserved table plaque'} width={1000} height={1000} />
}

// Rejilla de horas con pulgar: el fondo de la hora elegida se desliza por el riel (transform+size) de una a otra.
function Slots({ children, sel }: { children: React.ReactNode; sel: number }) {
  const box = useRef<HTMLDivElement>(null), th = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const place = () => {
      const b = box.current?.querySelectorAll<HTMLElement>(':scope > button')[sel], t = th.current
      if (!t) return
      if (!b) { t.style.opacity = '0'; return }
      t.style.opacity = '1'; t.style.width = b.offsetWidth + 'px'; t.style.height = b.offsetHeight + 'px'
      t.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`
    }
    place()
    const ro = new ResizeObserver(place); if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [sel])
  return <div ref={box} className="dcards-4 br-slots" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 9 }}><span ref={th} aria-hidden="true" className="br-slot-thumb" />{children}</div>
}

export default function ReservarView({ ctx }: { ctx: BrasaCtx }) {
  const { assets, lang, c, confirmRes, cur, dateChips, goCarta, noSlot, partyChips, qDateI, qParty, qTurno, resCode, resEmail, resErr, resHRef, resInput, resName, resNote, resPhone, resStep, resSteps, resSummary, resSummaryTop, resTable, resetRes, setResEmail, setResName, setResNote, setResPhone, step1Bg, step1Color, step1Cursor, step2Bg, step2Color, step2Cursor, takeSlot, timeSlots, toStep1, toStep2, toStep3, turnoTabs, zones } = ctx
  return (
    <div key="v-res" className="br-res b-dark">
          <div aria-hidden="true" className="br-res-bg" data-step={String(resStep)} />
          <div style={{ textAlign: 'center', marginBottom: 14 }}><div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.14em', color: 'var(--ember-t)', marginBottom: 10 }}>{c.res.eyebrow}</div><h1 ref={resHRef} tabIndex={-1} className="serif" style={{ fontSize: 'clamp(34px,5vw,52px)', margin: 0, fontWeight: 600, outline: 'none' }}>{c.res.title}</h1></div>
          {/* stepper */}
          <p role="status" className="brasa-visually-hidden">{resStep === 'done' ? c.res.doneTitle : c.res.steps[(resStep as number) - 1]}</p>
          <ol className="brasa-steps" aria-label={c.res.steps.join(' · ')} style={{ listStyle: 'none', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8, margin: '26px 0 34px' }}>
            {resSteps.map((s, i) => (
              <li key={i} aria-current={cur === Number(s.n) ? 'step' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 28, height: 28, borderRadius: '50%', background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 700 }}>{s.n}</span>
                <span style={{ fontSize: 13, fontWeight: 500, color: s.textColor }}>{s.label}</span>
                {s.hasBar && <span aria-hidden="true" className="brasa-step-bar" style={{ width: 34, height: 2, background: 'var(--line2)', margin: '0 4px' }} />}
              </li>
            ))}
          </ol>
    
          {/* STEP 1 */}
          {resStep === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, animation: 'brSlide .42s var(--riel) both' }}>
              <div className="dg br-res-card">
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 15 }}>{c.res.chooseDay}</div>
                <div className="brasa-dates" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(74px,1fr))', gap: 10 }}>
                  {dateChips.map((d, i) => (
                    <button key={i} onClick={d.onClick} aria-pressed={qDateI === i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, minWidth: 0, padding: '12px 8px', borderRadius: 13, border: `1px solid ${d.border}`, background: d.bg, color: d.color, cursor: 'pointer', transition: 'all .18s' }}><span style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.04em', opacity: qDateI === i ? 1 : .75 }}>{d.dow}</span><span className="serif" style={{ fontSize: 22, fontWeight: 600 }}>{d.day}</span><span style={{ fontSize: 12, opacity: qDateI === i ? 1 : .7 }}>{d.mon}</span></button>
                  ))}
                </div>
              </div>
              <div className="dcol-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 24 }}>
                <div className="dg-lite" style={{ padding: 26 }}>
                  <div style={{ display: 'flex', alignItems: 'center', minHeight: 44, fontSize: 14, fontWeight: 600, marginBottom: 15 }}>{c.res.comensales}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 10 }}>
                    {partyChips.map((p, i) => (
                      <button key={i} onClick={p.onClick} aria-pressed={qParty === i + 1} aria-label={String(i + 1) + (i === 7 ? '+' : '')} style={{ width: '100%', height: 48, borderRadius: 12, border: `1px solid ${p.border}`, background: p.bg, color: p.color, cursor: 'pointer', fontSize: 15, fontWeight: 600, transition: 'all .18s' }}>{p.label}</button>
                    ))}
                  </div>
                  <p style={{ margin: '14px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>{c.res.moreThan8}</p>
                </div>
                <div className="dg-lite" style={{ padding: 26 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 }}><div style={{ fontSize: 14, fontWeight: 600 }}>{c.res.hora}</div>
                    <div style={{ display: 'flex', background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 9, overflow: 'hidden' }}>
                      {turnoTabs.map((t, i) => <button key={i} onClick={t.onClick} aria-pressed={qTurno === (i === 0 ? 'comida' : 'cena')} style={{ background: t.bg, color: t.color, border: 'none', padding: '8px 18px', minHeight: 44, cursor: 'pointer', fontSize: 12.5, fontWeight: 600 }}>{t.label}</button>)}
                    </div>
                  </div>
                  <Slots sel={timeSlots.findIndex((x) => x.sel)}>
                    {timeSlots.map((t, i) => (
                      <button key={i} onClick={t.onClick} aria-pressed={t.sel} aria-disabled={t.past || undefined} aria-label={t.past ? t.label + ', ' + c.res.past : (t.taken ? t.label + ', ' + c.res.taken : undefined)} style={{ padding: '11px 4px', minHeight: 44, borderRadius: 10, border: `1px solid ${t.border}`, background: t.bg, color: t.color, cursor: t.cursor, fontSize: 13, fontWeight: 600, textDecoration: t.deco, transition: 'all .15s' }}>{t.label}{t.past && <span style={{ display: 'block', fontSize: 12, fontWeight: 500, textDecoration: 'none' }}>{c.res.past}</span>}</button>
                    ))}
                  </Slots>
                  {!!noSlot && (
                    <div role="alert" style={{ marginTop: 16, border: '1px solid var(--ember-t)', borderRadius: 12, background: 'rgba(200,80,46,.08)', padding: '14px 16px' }}>
                      <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.45 }}>{c.res.noSlot(noSlot)}</p>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                        {nearFree(noSlot).map((t) => <button key={t} onClick={() => takeSlot(t)} style={{ background: 'var(--ember)', color: '#fff', border: 'none', borderRadius: 40, padding: '10px 18px', minHeight: 44, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>{c.res.noSlotPick(t)}</button>)}
                      </div>
                    </div>
                  )}
                  {!!resErr.time && <p id="brasa-err-time" role="alert" className="b-err" style={{ marginTop: 12 }}>{resErr.time}</p>}
                </div>
              </div>
              <div className="br-res-nav" style={{ display: 'flex', justifyContent: 'flex-end' }}><button onClick={toStep2} style={{ background: step1Bg, color: step1Color, border: 'none', padding: '14px 30px', borderRadius: 40, cursor: step1Cursor, fontSize: 14, fontWeight: 600, minHeight: 48 }}>{c.res.chooseTable}</button></div>
            </div>
          )}
    
          {/* STEP 2: FLOOR PLAN */}
          {resStep === 2 && (
            <div style={{ animation: 'brSlide .42s var(--riel) both' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 20, fontSize: 12.5, color: 'var(--muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><span style={{ width: 16, height: 16, borderRadius: 5, background: 'var(--surface2)', border: '1px solid var(--line2)' }} />{c.res.free}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><span style={{ width: 16, height: 16, borderRadius: 5, background: 'var(--ember)' }} />{c.res.selected}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><span style={{ width: 16, height: 16, borderRadius: 5, background: 'var(--surface3)', opacity: .5 }} />{c.res.taken}</span>
                <span role="status" style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--ink)' }}>{resSummaryTop}</span>
                {qParty > 1 && <span style={{ flexBasis: '100%', color: 'var(--muted)' }}>{c.res.smallNote(qParty)}</span>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {zones.map((z, zi) => (
                  <div key={zi} className="dg-lite" style={{ padding: '22px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px 10px', marginBottom: 16 }}><span style={{ color: 'var(--ember-t)', display: 'flex' }}>{z.icon}</span><div className="serif" style={{ fontSize: 21, fontWeight: 600 }}>{z.name}</div><span style={{ fontSize: 12, color: 'var(--muted2)', flexBasis: '100%', minWidth: 0 }} className="brasa-zn">{z.note}</span></div>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      {z.tables.map((t, ti) => (
                        <button key={ti} onClick={t.onClick} aria-pressed={!t.taken && !t.small && resTable?.id === t.id} aria-disabled={t.taken || t.small || undefined} aria-label={t.id + ', ' + t.seatsLabel + (t.taken ? ', ' + c.res.taken : (t.small ? ', ' + c.res.tooSmall(qParty) : ''))} {...(t.taken || t.small ? {} : hover({ borderColor: t.border }, { borderColor: 'var(--ember)' }))} style={{ width: t.w, height: 64, borderRadius: t.radius, border: `1.5px solid ${t.border}`, background: t.bg, color: t.color, cursor: t.cursor, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, transition: 'all .18s', opacity: Number(t.opacity) }}><span style={{ fontSize: 13, fontWeight: 700 }}>{t.id}</span><span style={{ fontSize: 12, opacity: t.small ? 1 : .8 }}>{t.seatsLabel}</span>{t.small && !t.taken && <span style={{ fontSize: 12, fontWeight: 600 }}>{c.res.tooSmall(qParty)}</span>}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {!!resErr.table && <p role="alert" className="b-err" style={{ marginTop: 16 }}>{resErr.table}</p>}
              <div className="br-res-nav" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}><button onClick={toStep1} style={{ background: 'transparent', border: '1px solid var(--line2)', color: 'var(--ink)', padding: '14px 26px', borderRadius: 40, cursor: 'pointer', fontSize: 14, fontWeight: 600, minHeight: 48 }}>{c.res.backBtn}</button><button onClick={toStep3} style={{ background: step2Bg, color: step2Color, border: 'none', padding: '14px 30px', borderRadius: 40, cursor: step2Cursor, fontSize: 14, fontWeight: 600, minHeight: 48 }}>{c.res.continueBtn}</button></div>
            </div>
          )}
    
          {/* STEP 3: CONFIRM */}
          {resStep === 3 && (
            <form noValidate onSubmit={(e) => { e.preventDefault(); confirmRes() }} className="dcol-2" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24, animation: 'brSlide .42s var(--riel) both' }}>
              <div className="dg-lite" style={{ padding: 28 }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 18 }}>{c.res.yourData}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}><span style={{ fontSize: 12, color: 'var(--muted)' }}>{c.res.fullName}</span><input id="brasa-res-name" name="name" autoComplete="name" required aria-required="true" aria-invalid={!!resErr.name} aria-describedby={resErr.name ? 'brasa-err-name' : undefined} value={resName} onChange={(e) => setResName(e.target.value)} placeholder={c.res.yourNamePh} style={resInput} />{!!resErr.name && <p id="brasa-err-name" role="alert" className="b-err">{resErr.name}</p>}</label>
                  <div className="dcards-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}><span style={{ fontSize: 12, color: 'var(--muted)' }}>{c.res.phone}</span><input id="brasa-res-phone" name="tel" type="tel" inputMode="tel" autoComplete="tel" required aria-required="true" aria-invalid={!!resErr.phone} aria-describedby={resErr.phone ? 'brasa-err-phone' : undefined} value={resPhone} onChange={(e) => setResPhone(e.target.value)} placeholder={c.res.phonePh} style={resInput} />{!!resErr.phone && <p id="brasa-err-phone" role="alert" className="b-err">{resErr.phone}</p>}</label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}><span style={{ fontSize: 12, color: 'var(--muted)' }}>{c.res.email}</span><input id="brasa-res-email" name="email" type="email" autoComplete="email" required aria-required="true" aria-invalid={!!resErr.email} aria-describedby={resErr.email ? 'brasa-err-email' : undefined} value={resEmail} onChange={(e) => setResEmail(e.target.value)} placeholder={c.res.emailPh} style={resInput} />{!!resErr.email && <p id="brasa-err-email" role="alert" className="b-err">{resErr.email}</p>}</label>
                  </div>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}><span style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="ic-gift" size={15} />{c.res.noteLabel}</span><textarea name="note" value={resNote} onChange={(e) => setResNote(e.target.value)} rows={3} placeholder={c.res.notePh} style={{ ...resInput, fontSize: 13.5, resize: 'vertical', lineHeight: 1.5 }} /></label>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="dg-lite" style={{ padding: 24 }}>
                  <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--muted)', marginBottom: 14 }}>{c.res.summary}</div>
                  {resSummary.map((r, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 0', borderBottom: '1px solid var(--line)', fontSize: 13.5 }}><span style={{ color: 'var(--muted)' }}>{r.k}</span><span style={{ fontWeight: 600, textAlign: 'right' }}>{r.v}</span></div>)}
                  <p style={{ margin: '14px 0 0', fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>{c.res.holdNote}</p>
                </div>
                {Object.keys(resErr).length > 0 && <p role="alert" className="b-err" style={{ fontWeight: 600 }}>{c.res.fixFields}</p>}
                <button type="submit" {...hover({ background: 'var(--ember)' }, { background: '#a53d1e' })} style={{ background: 'var(--ember)', color: '#fff', border: 'none', padding: 16, borderRadius: 40, cursor: 'pointer', fontSize: 15, fontWeight: 700, minHeight: 52 }}>{c.res.confirmRes}</button>
                <button type="button" onClick={toStep2} style={{ background: 'transparent', border: '1px solid var(--line2)', color: 'var(--ink)', padding: 12, borderRadius: 40, cursor: 'pointer', fontSize: 13.5, fontWeight: 600, minHeight: 48 }}>{c.res.changeTable}</button>
              </div>
            </form>
          )}
    
          {/* STEP DONE */}
          {resStep === 'done' && (
            <div style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center', animation: 'brasaPop .5s cubic-bezier(.2,.7,.2,1) both' }}>
              {assets.reservado
                ? <Plate lang={lang} />
                : <div style={{ width: 74, height: 74, margin: '0 auto 20px', borderRadius: '50%', background: 'rgba(123,208,138,.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7bd08a' }}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="30" style={{ animation: 'brasaDraw 400ms var(--d-ease-out, ease) both' }} /></svg></div>}
              <h2 className="serif" style={{ fontSize: 34, margin: '0 0 8px', fontWeight: 600 }}>{c.res.doneTitle}</h2>
              <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 22px' }}>{c.res.doneDesc}</p>
              <div style={{ filter: 'drop-shadow(0 16px 18px rgba(0,0,0,.4))' }}><div className="dg dg-r-ticket br-print" style={{ padding: '26px 26px 34px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}><div><div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.res.resCodeLabel}</div><div className="mono" style={{ fontSize: 'clamp(20px,7vw,28px)', fontWeight: 600, letterSpacing: '.04em', whiteSpace: 'nowrap' }}>{resCode}</div></div>
                  <div style={{ padding: 12, background: '#fff', borderRadius: 12, border: '1px solid var(--line)' }}><QrGrid box={96} /></div>
                </div>
                {resSummary.map((r, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '1px dashed var(--line2)', fontSize: 13.5 }}><span style={{ color: 'var(--muted)' }}>{r.k}</span><span className="mono" style={{ fontWeight: 600 }}>{r.v}</span></div>)}
              </div></div>
              <div style={{ display: 'flex', gap: 12, marginTop: 18 }}><button onClick={goCarta} {...hover({ background: 'var(--ink)', color: 'var(--bg)' }, { background: 'var(--ember)', color: '#fff' })} style={{ flex: 1, background: 'var(--ink)', color: 'var(--bg)', border: 'none', padding: 14, borderRadius: 40, cursor: 'pointer', fontSize: 13.5, fontWeight: 600, minHeight: 48 }}>{c.res.viewMenu}</button><button onClick={resetRes} style={{ flex: 1, background: 'transparent', border: '1px solid var(--line2)', color: 'var(--ink)', padding: 14, borderRadius: 40, cursor: 'pointer', fontSize: 13.5, fontWeight: 600, minHeight: 48 }}>{c.res.newRes}</button></div>
            </div>
          )}
        </div>
  )
}
