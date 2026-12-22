'use client'


import { QrGrid, hover } from './brasaShared'
import type { BrasaCtx } from './useBrasa'

export default function PayQR({ ctx }: { ctx: BrasaCtx }) {
  const { assets, c, closeQR, confirmPaid, payAmount, payBreak, payRef, payCashier, payState, qrRef, setPayState } = ctx
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div onClick={closeQR} style={{ position: 'absolute', inset: 0, background: 'rgba(20,14,8,.6)', backdropFilter: 'blur(5px)' }} />
          <div ref={qrRef} role="dialog" aria-modal="true" aria-labelledby="brasa-pay-h" tabIndex={-1} className="dg b-dark" style={{ position: 'relative', width: 'min(400px,94vw)', maxHeight: '96vh', overflow: 'auto', padding: 30, textAlign: 'center', animation: 'brasaDrawerIn .35s cubic-bezier(.2,.7,.2,1) both' }}>
            <button onClick={closeQR} aria-label={c.a11y.close} {...hover({ background: 'var(--surface2)' }, { background: 'var(--surface3)' })} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, borderRadius: '50%', border: '1px solid var(--line)', background: 'var(--surface2)', color: 'var(--ink)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
            {payState === 'ok' ? (
              <div role="status">
                {assets.pagado
                  // Sello «PAGADO» (Blender): baja y estampa (translateY + escala, 300 ms)
                  // eslint-disable-next-line @next/next/no-img-element
                  ? (
                    <div className="br-stampbox">
                      {/* sombra de contacto: aparece cuando el sello toca el papel */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="br-stamp-sh" src="/demos/brasa/3d/br-pagado-sombra.webp" alt="" width={1200} height={1200} />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="br-stamp" src="/demos/brasa/3d/br-pagado.webp" alt="" width={1200} height={1200} />
                    </div>
                  )
                  : <div style={{ width: 84, height: 84, margin: '10px auto 18px', borderRadius: '50%', background: 'var(--ok-bg)', color: 'var(--ok)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="30" style={{ animation: 'brasaDraw 400ms var(--d-ease-out, ease) both' }} /></svg>
                </div>}
                <h3 id="brasa-pay-h" className="serif" style={{ fontSize: 28, margin: '0 0 6px', fontWeight: 600 }}>{c.pay.paid(payAmount, payRef)}</h3>
                <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 6px' }}>{payBreak}</p>
                <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 22px' }}>{c.msg.paymentReceived}</p>
                <button onClick={closeQR} {...hover({ background: 'var(--ink)', color: 'var(--bg)' }, { background: 'var(--ember)', color: '#fff' })} style={{ width: '100%', background: 'var(--ink)', color: 'var(--bg)', border: 'none', padding: 14, borderRadius: 40, cursor: 'pointer', fontSize: 14, fontWeight: 600, minHeight: 48 }}>{c.pay.done}</button>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--ember-t)', marginBottom: 8, fontWeight: 600 }}>{c.pay.secure}</div>
                <h3 id="brasa-pay-h" className="serif" style={{ fontSize: 28, margin: '0 0 4px', fontWeight: 600 }}>{c.pay.scanToPay}</h3>
                <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 20px' }}>{payRef} · {payAmount}<br />{payBreak}</p>
                <div style={{ display: 'inline-block', position: 'relative', overflow: 'hidden', padding: 16, background: '#fff', borderRadius: 16, boxShadow: '0 10px 30px -12px rgba(20,14,8,.4)', opacity: payState === 'error' ? .35 : 1 }}><QrGrid box={210} /></div>
                {payState === 'wait' ? (
                  <div role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, margin: '18px 0 6px', fontSize: 13, color: 'var(--muted)' }}><span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '50%', background: '#3f9d5a', animation: 'brasaEmber 1.4s infinite' }} />{c.pay.waiting}</div>
                ) : (
                  <div role="alert" style={{ margin: '18px 0 6px', border: '1px solid var(--ember-t)', background: 'rgba(200,80,46,.08)', borderRadius: 12, padding: '12px 14px', fontSize: 13, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.45 }}>{c.pay.failed}</div>
                )}
                <div aria-hidden="true" style={{ display: 'flex', gap: 9, justifyContent: 'center', marginTop: 14 }}>{c.pay.methods.map((p, i) => <span key={i} style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', border: '1px solid var(--line)', padding: '5px 10px', borderRadius: 7 }}>{p}</span>)}</div>
                {payState === 'wait' ? (
                  <>
                    <button onClick={confirmPaid} {...hover({ background: 'var(--ink)', color: 'var(--bg)' }, { background: 'var(--ember)', color: '#fff' })} style={{ width: '100%', marginTop: 20, background: 'var(--ink)', color: 'var(--bg)', border: 'none', padding: 14, borderRadius: 40, cursor: 'pointer', fontSize: 14, fontWeight: 600, minHeight: 48 }}>{c.pay.simulate}</button>
                    <button onClick={() => setPayState('error')} style={{ width: '100%', marginTop: 6, background: 'transparent', color: 'var(--muted)', border: 'none', padding: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600, minHeight: 44 }}>{c.pay.simulateFail}</button>
                  </>
                ) : (
                  <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                    <button onClick={() => setPayState('wait')} style={{ flex: 1, background: 'var(--ember)', color: '#fff', border: 'none', padding: 14, borderRadius: 40, cursor: 'pointer', fontSize: 14, fontWeight: 600, minHeight: 48 }}>{c.pay.retry}</button>
                    <button onClick={payCashier} style={{ flex: 1, background: 'transparent', color: 'var(--ink)', border: '1px solid var(--line2)', padding: 14, borderRadius: 40, cursor: 'pointer', fontSize: 14, fontWeight: 600, minHeight: 48 }}>{c.pay.payCashier}</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
  )
}
