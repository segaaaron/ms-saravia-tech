'use client'

import { ChevronDown, CircleAlert } from 'lucide-react'
import Odo from './Odometer'
import { Emo } from '../_fx/Emo'
import { CONTENT, Icon, QrGrid, hover } from './brasaShared'
import type { BrasaCtx } from './useBrasa'

export default function CartDrawer({ ctx }: { ctx: BrasaCtx }) {
  const { addMore, c, cart, delAddr, delErr, mesaErr, setMesaErr, mesaIds, delWin, lang: lg, setDelAddr, setDelWin, cartItems, cartRef, checkout, closeCart, closeTab, goCarta, hideBill, lang, mesaNum, mesaPlaceholder, money, orderCode, orderDone, orderDrink, orderMode, orderModes, requestBill, setMesaNum, showActiveCart, showBill, showEmptyCart, showTab, tabRounds, tabTotalFmt } = ctx
  return (
    <>
          <div onClick={closeCart} style={{ position: 'fixed', inset: 0, zIndex: 95, background: 'rgba(14,9,5,.62)', animation: 'brasaFadeUp .2s ease both' }} />
          <div ref={cartRef} role="dialog" aria-modal="true" aria-label={c.cart.title} tabIndex={-1} className="dg b-dark br-drawer">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '20px 22px', borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ color: 'var(--ember-t)' }}><Icon name="bag" size={18} /></span><span className="serif" style={{ fontSize: 22, fontWeight: 600 }}>{c.cart.title}</span></div>
              <button onClick={closeCart} aria-label={c.a11y.close} {...hover({ background: 'var(--surface)' }, { background: 'var(--surface2)' })} style={{ width: 44, height: 44, borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--ink)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
            </div>
    
            {orderDone && (
              <div style={{ flex: 1, overflow: 'auto', padding: '22px 22px 30px' }}>
                {/* ===== CUENTA ABIERTA ===== */}
                {showTab && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 20 }}>
                      <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: '50%', background: 'rgba(46,125,85,.14)', color: '#2e7d55', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'brasaPop .4s ease both' }}><Icon name="bagcheck" size={34} /></div>
                      <div><h2 className="serif" style={{ fontSize: 24, fontWeight: 600, margin: 0, lineHeight: 1.05 }}>{c.cart.tabTitle}</h2><p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>{c.cart.tabSentPre}{orderCode}{c.cart.tabSentSuf}</p></div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginBottom: 18 }}>
                      {tabRounds.map((r, i) => (
                        <div key={i} className="br-print" style={{ border: '1px solid var(--line)', borderRadius: 14, background: 'var(--surface)', padding: '14px 15px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--ember-t)' }}>{r.label}</span><span style={{ fontSize: 12, color: 'var(--muted)' }}>{r.mode} · {r.time}</span></div>
                            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>{r.subtotal}</span>
                          </div>
                          <div style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>{r.itemsLine}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 4px', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', marginBottom: 20 }}>
                      <span style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--muted)' }}>{c.cart.tabTotal}</span>
                      <span className="serif" style={{ fontSize: 28, fontWeight: 600, color: 'var(--ink)' }}>{tabTotalFmt}</span>
                    </div>
                    <div className="dcards-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 11 }}>
                      <button onClick={addMore} {...hover({ borderColor: 'var(--line)' }, { borderColor: 'var(--ember)' })} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 5, background: 'var(--surface2)', border: '1px solid var(--line)', color: 'var(--ink)', padding: 15, borderRadius: 14, cursor: 'pointer', textAlign: 'left' }}><span style={{ fontSize: 19 }}><Emo e="🍽️" /></span><span style={{ fontSize: 13, fontWeight: 600 }}>{c.cart.addDishes}</span><span style={{ fontSize: 12, color: 'var(--muted)' }}>{c.cart.addDishesSub}</span></button>
                      <button onClick={orderDrink} {...hover({ borderColor: 'var(--line)' }, { borderColor: 'var(--ember)' })} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 5, background: 'var(--surface2)', border: '1px solid var(--line)', color: 'var(--ink)', padding: 15, borderRadius: 14, cursor: 'pointer', textAlign: 'left' }}><span style={{ fontSize: 19 }}><Emo e="🍸" /></span><span style={{ fontSize: 13, fontWeight: 600 }}>{c.cart.orderDrink}</span><span style={{ fontSize: 12, color: 'var(--muted)' }}>{c.cart.orderDrinkSub}</span></button>
                    </div>
                    <button onClick={requestBill} disabled={tabRounds.length === 0} {...hover({ background: 'var(--ember)' }, { background: '#a53d1e' })} style={{ width: '100%', background: 'var(--ember)', color: '#fff', border: 'none', padding: 15, borderRadius: 13, cursor: 'pointer', fontSize: 14.5, fontWeight: 600, opacity: tabRounds.length === 0 ? .45 : 1 }}>{c.cart.requestBillPre}{tabTotalFmt}</button>
                  </>
                )}
    
                {/* ===== PAGAR / QR ===== */}
                {showBill && (
                  <div style={{ textAlign: 'center' }}>
                    <h2 className="serif" style={{ fontSize: 26, fontWeight: 600, margin: '0 0 6px' }}>{c.cart.payTitle}</h2>
                    <p style={{ margin: '0 auto 20px', fontSize: 13, color: 'var(--muted)', lineHeight: 1.55, maxWidth: '34ch' }}>{c.cart.payDesc}</p>
                    <div style={{ border: '1px solid var(--line)', borderRadius: 16, background: 'var(--surface)', padding: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}><span style={{ fontSize: 13, color: 'var(--muted)' }}>{c.cart.payTotal}</span><span className="serif" style={{ fontSize: 30, fontWeight: 600 }}>{tabTotalFmt}</span></div>
                      <div style={{ padding: 12, background: '#fff', borderRadius: 12, border: '1px solid var(--line)' }}><QrGrid box={150} /></div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.cart.payFooter}</div>
                    </div>
                    <button onClick={closeTab} {...hover({ filter: 'none' }, { filter: 'brightness(1.08)' })} style={{ marginTop: 18, width: '100%', background: '#2e7d55', color: '#fff', border: 'none', padding: 14, borderRadius: 12, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>{c.cart.paidClose}</button>
                    <button onClick={hideBill} {...hover({ color: 'var(--muted)' }, { color: 'var(--ember-t)' })} style={{ marginTop: 9, width: '100%', background: 'transparent', color: 'var(--muted)', border: 'none', padding: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>{c.cart.keepOrdering}</button>
                  </div>
                )}
              </div>
            )}
    
            {showEmptyCart && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px 30px', gap: 14 }}>
                <span style={{ opacity: .35, transform: 'scale(2.4)', color: 'var(--muted)' }}><Icon name="bag" size={18} /></span>
                <div className="serif" style={{ fontSize: 22, fontWeight: 600, marginTop: 14 }}>{c.cart.emptyTitle}</div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.55, maxWidth: '30ch' }}>{c.cart.emptyDesc}</p>
                <button onClick={goCarta} {...hover({ background: 'var(--ember)' }, { background: '#a53d1e' })} style={{ marginTop: 8, background: 'var(--ember)', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: 40, cursor: 'pointer', fontSize: 13.5, fontWeight: 600 }}>{c.cart.viewMenu}</button>
              </div>
            )}
    
            {showActiveCart && (
              <>
                <div style={{ padding: '16px 22px 8px' }}>
                  <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.14em', color: 'var(--muted)', marginBottom: 9 }}>{c.cart.howWant}</div>
                  <div className="br-seg" role="group" aria-label={c.cart.howWant} style={{ ['--i' as string]: (['mesa', 'llevar', 'delivery'] as const).indexOf(orderMode) }}>
                    <span aria-hidden="true" className="br-seg-thumb" />
                    {orderModes.map((m, i) => (
                      <button key={i} type="button" onClick={m.onClick} aria-pressed={orderMode === (['mesa', 'llevar', 'delivery'] as const)[i]}>{m.label}</button>
                    ))}
                  </div>
                  {orderMode === 'delivery' && (
                    <div className="br-del">
                      <label><span>{lg === 'es' ? 'Dirección de entrega' : 'Delivery address'}</span>
                        <input id="brasa-del-addr" name="street-address" autoComplete="street-address" value={delAddr} onChange={(e) => setDelAddr(e.target.value)} aria-invalid={!!delErr} aria-describedby={delErr ? 'brasa-del-err' : undefined} placeholder={lg === 'es' ? 'Calle, número y piso' : 'Street, number and floor'} />
                        {!!delErr && <p id="brasa-del-err" role="alert" className="b-err"><CircleAlert aria-hidden="true" size={14} />{delErr}</p>}
                      </label>
                      <label><span>{lg === 'es' ? 'Ventana horaria' : 'Delivery window'}</span>
                        <select value={delWin} onChange={(e) => setDelWin(e.target.value)}>
                          <option value="asap">{lg === 'es' ? 'Lo antes posible (~35 min)' : 'As soon as possible (~35 min)'}</option>
                          <option value="19-20">19:00 – 20:00</option><option value="20-21">20:00 – 21:00</option><option value="21-22">21:00 – 22:00</option>
                        </select>
                      </label>
                    </div>
                  )}
                  {orderMode === 'mesa' && (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 11 }}>
                        <span style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{c.cart.tableNum}</span>
                        <span style={{ position: 'relative', flex: 1, display: 'block' }}><input id="brasa-mesa-num" list="brasa-mesa-list" autoCapitalize="characters" autoComplete="off" aria-label={c.cart.tableNum} aria-invalid={!!mesaErr} aria-describedby={mesaErr ? 'brasa-mesa-err' : undefined} value={mesaNum} onChange={(e) => { setMesaNum(e.target.value); setMesaErr('') }} placeholder={mesaPlaceholder} style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface2)', border: '1px solid ' + (mesaErr ? '#e5544a' : 'var(--line)'), borderRadius: 10, padding: '9px 12px', fontSize: 13, color: 'var(--ink)' }} /><ChevronDown aria-hidden="true" size={16} style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', pointerEvents: 'none' }} /></span>
                        <datalist id="brasa-mesa-list">{mesaIds.map((id) => <option key={id} value={id} />)}</datalist>
                      </div>
                      {!!mesaErr && <p id="brasa-mesa-err" role="alert" className="b-err"><CircleAlert aria-hidden="true" size={14} />{mesaErr}</p>}
                      <div style={{ fontSize: 12, color: 'var(--muted2)', marginTop: 6, lineHeight: 1.4 }}>{c.cart.oneTabPre}<strong style={{ color: 'var(--ink2)' }}>{c.cart.oneTabBold}</strong>{c.cart.oneTabSuf}</div>
                    </>
                  )}
                </div>
                <div style={{ flex: 1, overflow: 'auto', padding: '12px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {cartItems.map((c) => (
                    <div key={c.id} style={{ border: '1px solid var(--line)', borderRadius: 14, padding: 10, background: 'var(--surface)', display: 'flex', flexDirection: 'column', gap: 9 }}>
                      <div style={{ display: 'flex', gap: 13, alignItems: 'center' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {!!c.img && <img src={c.img} alt="" loading="lazy" width={52} height={52} style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.25 }}>{c.name}</div>
                          <div style={{ fontSize: 13, color: 'var(--ember-t)', fontWeight: 700, marginTop: 2 }}>{c.lineFmt}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                          <button onClick={c.dec} aria-label={'− ' + c.name} style={{ width: 44, height: 44, borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface2)', color: 'var(--ink)', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>−</button>
                          <span style={{ fontSize: 14, fontWeight: 600, minWidth: 16, textAlign: 'center' }}><Odo value={c.qty} /></span>
                          <button onClick={c.inc} aria-label={'+ ' + c.name} style={{ width: 44, height: 44, borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface2)', color: 'var(--ink)', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>+</button>
                        </div>
                      </div>
                      <input aria-label={CONTENT[lang].cart.notePh} value={c.note} onChange={c.setNote} placeholder={CONTENT[lang].cart.notePh} style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 9, padding: '8px 11px', fontSize: 12.5, color: 'var(--ink)', fontFamily: 'inherit' }} />
                    </div>
                  ))}
                </div>
                <div style={{ padding: '18px 22px', borderTop: '1px solid var(--line)', background: 'var(--surface)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}><span style={{ fontSize: 13, color: 'var(--muted)' }}>{c.cart.total}</span><span className="serif" style={{ fontSize: 28, fontWeight: 600 }}>{money(cart.reduce((s, i) => s + i.price * i.qty, 0))}</span></div>
                  <button onClick={checkout} {...hover({ background: 'var(--ember)' }, { background: '#a53d1e' })} style={{ width: '100%', background: 'var(--ember)', color: '#fff', border: 'none', padding: 15, borderRadius: 12, cursor: 'pointer', fontSize: 15, fontWeight: 600 }}>{c.cart.confirmOrder}</button>
                </div>
              </>
            )}
          </div>
        </>
  )
}
