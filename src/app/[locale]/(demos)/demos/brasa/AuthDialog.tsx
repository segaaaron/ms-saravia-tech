'use client'


import { Icon, hover } from './brasaShared'
import type { BrasaCtx } from './useBrasa'

export default function AuthDialog({ ctx }: { ctx: BrasaCtx }) {
  const { applyAuthMode, auEmail, auName, auPass, auPhone, authErr, authInput, authMode, authRef, authSubmit, c, closeAuth, setAuEmail, setAuName, setAuPass, setAuPhone, stopProp } = ctx
  return (
    <div onClick={closeAuth} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(14,9,5,.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 22, animation: 'brasaFadeUp .25s ease both' }}>
          <div ref={authRef} role="dialog" aria-modal="true" aria-labelledby="brasa-auth-h" tabIndex={-1} onClick={stopProp} className="dg b-dark" style={{ position: 'relative', width: '100%', maxWidth: 430, maxHeight: '100%', overflow: 'auto', padding: '30px 30px 26px', animation: 'brasaRise .3s ease both' }}>
            <button type="button" onClick={closeAuth} aria-label={c.a11y.close} {...hover({ background: 'var(--surface2)' }, { background: 'var(--surface3)' })} style={{ position: 'absolute', top: 14, right: 14, width: 44, height: 44, borderRadius: '50%', border: '1px solid var(--line)', background: 'var(--surface2)', color: 'var(--ink)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(150deg,var(--ember),#7d2a15)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px -6px var(--ember)', color: '#fff' }}><Icon name="flame" size={19} /></span>
              <span className="serif" aria-hidden="true" style={{ fontSize: 22, fontWeight: 600, letterSpacing: '.2em', paddingLeft: '.1em' }}>BRASA</span>
            </div>
            <h2 id="brasa-auth-h" className="serif" style={{ fontSize: 27, fontWeight: 600, margin: '14px 0 4px' }}>{authMode === 'register' ? c.auth.regTitle : c.auth.loginTitle}</h2>
            <p style={{ margin: '0 0 20px', fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.5 }}>{authMode === 'register' ? c.auth.regDesc : c.auth.loginDesc}</p>
            <form noValidate onSubmit={(e) => { e.preventDefault(); authSubmit() }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {authMode === 'register' && (
                  <>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--muted)' }}>{c.auth.nameLabel}</span><input name="name" autoComplete="name" value={auName} onChange={(e) => setAuName(e.target.value)} placeholder={c.auth.namePh} style={authInput} /></label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--muted)' }}>{c.auth.phoneLabel}</span><input name="tel" type="tel" inputMode="tel" autoComplete="tel" value={auPhone} onChange={(e) => setAuPhone(e.target.value)} placeholder={c.auth.phonePh} style={authInput} /></label>
                  </>
                )}
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--muted)' }}>{c.auth.emailLabel}</span><input name="email" autoComplete="email" value={auEmail} onChange={(e) => setAuEmail(e.target.value)} type="email" placeholder={c.auth.emailPh} aria-describedby={authErr ? 'brasa-auth-err' : undefined} style={authInput} /></label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--muted)' }}>{c.auth.passLabel}</span><input name="password" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} value={auPass} onChange={(e) => setAuPass(e.target.value)} type="password" placeholder={c.auth.passPh} style={authInput} /></label>
              </div>
              {!!authErr && <div id="brasa-auth-err" role="alert" style={{ marginTop: 13, background: 'rgba(200,80,46,.1)', border: '1px solid rgba(200,80,46,.3)', color: 'var(--ember-t)', borderRadius: 10, padding: '10px 12px', fontSize: 12.5, lineHeight: 1.45 }}>{authErr}</div>}
              <button type="submit" {...hover({ background: 'var(--ember)' }, { background: '#a53d1e' })} style={{ marginTop: 18, width: '100%', background: 'var(--ember)', color: '#fff', border: 'none', padding: 14, borderRadius: 12, cursor: 'pointer', fontSize: 14.5, fontWeight: 600, minHeight: 48 }}>{authMode === 'register' ? c.auth.createBtn : c.auth.loginBtn}</button>
            </form>
            {authMode === 'register' && <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--muted)' }}>{c.auth.haveAccount}<button type="button" onClick={() => applyAuthMode('login')} style={{ background: 'none', border: 'none', color: 'var(--ember-t)', fontWeight: 600, cursor: 'pointer', fontSize: 13, padding: '10px 4px', minHeight: 44 }}>{c.auth.loginLink}</button></div>}
            {authMode === 'login' && <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--muted)' }}>{c.auth.noAccount}<button type="button" onClick={() => applyAuthMode('register')} style={{ background: 'none', border: 'none', color: 'var(--ember-t)', fontWeight: 600, cursor: 'pointer', fontSize: 13, padding: '10px 4px', minHeight: 44 }}>{c.auth.registerLink}</button></div>}
          </div>
        </div>
  )
}
