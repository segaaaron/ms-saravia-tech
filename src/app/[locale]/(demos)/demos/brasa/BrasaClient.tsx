'use client'

import { useEffect, useRef } from 'react'
import { DemoLang } from '../types'
import { LoopProvider, useDgLive } from '../_fx/loop'
import type { BrasaAssets } from './page'
import './brasa.css'
import { Icon, hover } from './brasaShared'
import { useBrasa } from './useBrasa'
import AuthDialog from './AuthDialog'
import CartDrawer from './CartDrawer'
import StatusPill from './StatusPill'
import InicioView from './InicioView'
import ReservarView from './ReservarView'
import CartaView from './CartaView'
import BarView from './BarView'
import CuentaView from './CuentaView'
import PayQR from './PayQR'
import PerfilView from './PerfilView'
import ReceiptFooter from './ReceiptFooter'

export default function BrasaClient({ lang, assets }: { lang: DemoLang; assets: BrasaAssets }) {
  return <LoopProvider><BrasaShell lang={lang} assets={assets} /></LoopProvider>
}

function BrasaShell({ lang, assets }: { lang: DemoLang; assets: BrasaAssets }) {
  const ctx = useBrasa({ lang, assets })
  useDgLive(ctx.rootRef)
  const acctWrap = useRef<HTMLDivElement>(null)
  const menuWrap = useRef<HTMLDivElement>(null)
  // Desplegables de cabecera (cuenta y menú móvil): Escape (devuelve el foco a su botón) y clic fuera los cierran.
  // El velo `fixed` del menú no cubría la página (el header tiene backdrop-filter y es su bloque contenedor).
  useEffect(() => {
    if (!ctx.acctOpen && !ctx.menuOpen) return
    const wrap = ctx.acctOpen ? acctWrap : menuWrap
    const close = () => { if (ctx.acctOpen) closeAcct(); else setMenuOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); wrap.current?.querySelector<HTMLElement>('button')?.focus() } }
    const onDown = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) close() }
    document.addEventListener('keydown', onKey); document.addEventListener('pointerdown', onDown)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown) }
  }, [ctx.acctOpen, ctx.menuOpen]) // eslint-disable-line react-hooks/exhaustive-deps
  const { acctOpen, closeAcct, toggleMenu, goPerfil, authOpen, c, cartCount, cartOpen, goInicio, goReservar, isAuthed, isGuest, logout, menuOpen, myOrderLines, myResLines, navDefs, navLinks, openCart, openLogin, qrOpen, rootRef, setMenuOpen, theme, toast, toggleAcct, toggleTheme, user, userFirst, userInitial, view } = ctx
  return (
    <div ref={rootRef} data-theme={theme} className="dg-t-brasa" style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)', transition: 'background .4s' }}>
      <style>{`
        .brasa *{box-sizing:border-box}
        /* Contrastes medidos (WCAG AA): --ember es el RELLENO (texto blanco encima); --ember-t es el ámbar como TEXTO. */
        [data-theme="light"]{--bg:#f7f1e7;--surface:#fffdf8;--surface2:#f1e9db;--surface3:#ece1cd;--line:#e6dcc9;--line2:#c9bca3;--ink:#241d16;--ink2:#3f362b;--muted:#5f5547;--muted2:#6c6153;--ember:#bf4a26;--ember-t:#a53d1e;--ok:#256a47;--ok-bg:rgba(46,125,85,.14);--gold:#a97e34;--glass:rgba(247,241,231,.97)}
        [data-theme="dark"]{--bg:#1a0f09;--surface:#241710;--surface2:#2d1d13;--surface3:#38251a;--line:#3a2a1d;--line2:#5c4631;--ink:#f3e7d3;--ink2:#e2d4bd;--muted:#b8a48c;--muted2:#a89580;--ember:#c2491f;--ember-t:#e2803f;--ok:#7bd08a;--ok-bg:rgba(123,208,138,.14);--gold:#c79a5b;--glass:rgba(26,15,9,.97)}
        .brasa{font-family:var(--f-figtree),system-ui,sans-serif;-webkit-font-smoothing:antialiased}
        .brasa ::selection{background:var(--ember);color:#fff}
        .brasa input,.brasa select,.brasa textarea{font-family:inherit;color:var(--ink)}
        .brasa input::placeholder,.brasa textarea::placeholder{color:var(--muted2)}
        /* Foco visible en TODO lo interactivo (WCAG 2.4.7 / 2.4.11): aro de 2 px con 2 px de aire; sobre paneles oscuros se aclara. */
        .brasa :is(button,a,input,select,textarea,[tabindex]):focus-visible{outline:2px solid var(--ember-t);outline-offset:2px}
        .brasa .b-dark :is(button,a,input,select,textarea,[tabindex]):focus-visible{outline-color:#f2b98a}
        .brasa input:focus-visible,.brasa textarea:focus-visible,.brasa select:focus-visible{border-color:var(--ember-t)!important}
        .brasa [aria-invalid="true"]{border-color:var(--ember-t)!important}
        .brasa .b-err{--err:#ff8f86;color:var(--err);font-size:13px;line-height:1.4;margin:0;display:flex;align-items:flex-start;gap:6px}.brasa .b-err svg{flex-shrink:0;margin-top:1px}[data-theme="light"] .brasa .b-err{--err:#b3261e}
        .brasa #brasa-mesa-num::-webkit-calendar-picker-indicator{display:none!important}.brasa #brasa-mesa-num{padding-right:34px!important}
        .brasa h1{text-wrap:balance}
        .brasa h2,.brasa h3{text-wrap:balance}
        .brasa button:disabled{cursor:not-allowed}
        .brasa-visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
        .brasa-card-t{transition:transform var(--d-ui,220ms) var(--d-ease-out,ease),border-color var(--d-ui,220ms)}
        @media (hover:hover) and (pointer:fine){.brasa-card-t:hover{transform:translateY(-3px);border-color:var(--line2)}}
        @media (max-width:420px){.brasa-hd{gap:10px!important}.brasa-hd-name{display:none}.brasa-hd-acct{width:44px;height:44px;padding:0!important;justify-content:center}.brasa-hd-acct>span:first-child{width:36px!important;height:36px!important}}
        @media (max-width:640px){.brasa-q{grid-template-columns:1fr!important;padding:12px!important;border-radius:16px!important}.brasa-q .brasa-q-f{display:none!important}.brasa-q button{width:100%}}
        @media (max-width:1099px){.brasa-hd{min-height:64px}}
        /* Tablet: el .dnav genérico centra la cabecera; aquí se alinea al mismo eje que el contenido (26 px). */
        @media (min-width:721px) and (max-width:1099px){.brasa-hd{flex-wrap:nowrap!important;justify-content:flex-start!important;gap:14px!important}.brasa-hd-theme{margin-left:auto}}
        .brasa-hd-theme:focus-visible,.brasa-hd-cart:focus-visible{box-shadow:inset 0 -1px 0 currentColor}
        @media (max-width:640px){
          .brasa-dates{display:flex!important;overflow-x:auto;scroll-snap-type:x proximity;gap:8px!important;padding:2px 26px 10px;margin:0 -26px;scroll-padding-left:26px}
          .brasa-dates>button{flex:0 0 76px;scroll-snap-align:start}
          .brasa-steps{flex-wrap:nowrap!important;gap:10px!important}
          .brasa-steps>li{flex-direction:column;gap:6px!important;text-align:center;flex:1 1 0;min-width:0}
          .brasa-step-bar{display:none}
        }
        @media (max-width:640px){.brasa-wk-head>div:last-child{text-align:left!important}}
        @media (min-width:640px){.brasa-zn{flex-basis:auto!important}}
        .brasa-feat{flex-direction:row!important}
        .brasa-feat .brasa-feat-img{flex:0 0 46%;aspect-ratio:auto!important;min-height:320px}
        .brasa-feat .brasa-feat-img img{position:absolute;inset:0}
        .brasa-feat .brasa-feat-txt>button{width:auto!important;align-self:flex-start;padding:0 30px!important}
        .brasa-feat .brasa-feat-txt>p{flex:none!important}
        .brasa-feat .brasa-feat-txt{justify-content:center;padding:32px 36px!important}
        @media (max-width:760px){.brasa-feat{flex-direction:column!important}.brasa-feat .brasa-feat-img{flex:none;aspect-ratio:4/3!important;min-height:0}.brasa-feat .brasa-feat-txt>button{width:100%!important}.brasa-feat .brasa-feat-txt{padding:20px 22px!important}.brasa-list{grid-template-columns:minmax(0,1fr)!important}}
        .brasa-day{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr)}
        .brasa-day.rev .brasa-day-ph{order:2}
        .brasa-day.on{outline:2px solid var(--ember);outline-offset:-2px}
        .brasa-day-ph{position:relative;min-height:340px;overflow:hidden;background:#1a0f09}
        .brasa-day-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
        .brasa-day-scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,12,6,.25) 0%,transparent 35%,rgba(20,12,6,.78) 100%)}
        .brasa-day-body{display:flex;flex-direction:column;padding:22px 30px 22px;min-width:0}
        .brasa-day-th{flex:0 0 76px;width:76px;height:76px;border-radius:12px;overflow:hidden;border:1px solid rgba(232,140,86,.3);background:#1a0f09}
        .brasa-day-th img{width:100%;height:100%;object-fit:cover;display:block}
        @media (max-width:760px){.brasa-day{grid-template-columns:minmax(0,1fr)}.brasa-day.rev .brasa-day-ph{order:0}.brasa-day-ph{min-height:0;aspect-ratio:4/3}.brasa-day-body{padding:16px 20px 20px}}
        .brasa-bar-num{font-size:64px;font-style:italic;font-weight:500;line-height:1;color:var(--ember-t);opacity:.38;padding:18px 22px 4px}
        .brasa-bar:not(.ph){border-top:3px solid var(--ember)}
        .brasa-wk{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0 32px}
        @media (max-width:1000px){.brasa-wk{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media (max-width:560px){.brasa-wk{grid-template-columns:minmax(0,1fr)}}
        @keyframes brasaBump{0%{transform:scale(1)}45%{transform:scale(1.18)}100%{transform:scale(1)}}
        @keyframes brasaDraw{from{stroke-dashoffset:30}to{stroke-dashoffset:0}}
        .brasa .serif{font-family:var(--f-fraunces),serif;font-variant-numeric:lining-nums;font-variation-settings:'SOFT' 50}
        .brasa .mono{font-family:var(--f-plex),ui-monospace,monospace;font-variant-numeric:tabular-nums}
        @keyframes brasaFadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        @keyframes brasaViewIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        @keyframes brasaRise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
        @keyframes brasaDrawerIn{from{transform:translateY(30px);opacity:.3}to{transform:none;opacity:1}}
        @keyframes brasaEmber{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}
        .brasa-hero-img{object-position:75% 40%}
        @media (max-width:640px){.brasa-hero-img{object-position:50% 0;transform-origin:50% 0}.brasa-hero-veil{background:linear-gradient(180deg,rgba(20,14,8,.35) 0%,transparent 18%,transparent 100%)!important}}
        @keyframes brasaKenburns{from{transform:scale(1.05)}to{transform:scale(1.16)}}
        .brasa-ticket{--t:'';clip-path:inset(0 0 100% 0);animation:brasaPrint 1100ms cubic-bezier(.3,.7,.2,1) 250ms forwards;-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) bottom/16px 100% repeat-x;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) bottom/16px 100% repeat-x;font-variant-numeric:tabular-nums}
        @keyframes brasaPrint{from{clip-path:inset(0 0 100% 0);transform:translateY(-34px)}to{clip-path:inset(0 0 -4px 0);transform:none}}
        @media (prefers-reduced-motion:reduce){.brasa-ticket{clip-path:none;animation:none}}
        @keyframes brasaPop{0%{transform:scale(.9);opacity:0}60%{transform:scale(1.04)}100%{transform:scale(1);opacity:1}}
        @keyframes brasaToastIn{from{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%,0)}}
        .brasa-toast{top:84px}
        /* Con el cajón a pantalla completa (≤640) el aviso baja sobre el pie del cajón: no tapa el título ni el botón. */
        @media (max-width:640px){.brasa-toast-d{top:38%!important;bottom:auto}}
        @keyframes brasaSlideInRight{from{transform:translateX(100%)}to{transform:translateX(0)}}
      `}</style>

      <div className="brasa">

      {/* ============ HEADER ============ */}
      <header style={{ position: 'sticky', top: 0, zIndex: 40, background: 'var(--glass)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: '1px solid var(--line)' }}>
        <div className="dnav brasa-hd" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 26px', height: 70, display: 'flex', alignItems: 'center', gap: 26 }}>
          <button type="button" onClick={goInicio} aria-label="BRASA" style={{ display: 'flex', alignItems: 'center', gap: 11, cursor: 'pointer', flexShrink: 0, padding: 0, color: 'inherit', minHeight: 44 }}>
            <span style={{ width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(150deg,var(--ember),#7d2a15)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px -6px var(--ember)', color: '#fff' }}><Icon name="flame" size={19} /></span>
            <span className="serif" aria-hidden="true" style={{ fontSize: 25, fontWeight: 600, letterSpacing: '.2em', paddingLeft: '.1em' }}>BRASA</span>
          </button>
          {/* Menú de secciones inline (desktop) */}
          <nav className="dnav-hide" aria-label={c.a11y.mainNav} style={{ display: 'flex', gap: 4, marginLeft: 8 }}>
            {navLinks.map((n, i) => (
              <button key={i} onClick={n.onClick} aria-current={view === navDefs[i][0] ? 'page' : undefined} {...hover({ color: n.color }, { color: 'var(--ink)' })} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13.5, fontWeight: Number(n.weight), color: n.color, padding: '0 14px', minHeight: 44, borderRadius: 9, transition: 'color .2s' }}>{n.label}</button>
            ))}
          </nav>
          {/* Menú hamburguesa (móvil) — mismas secciones en un desplegable */}
          <div ref={menuWrap} className="dnav-only" style={{ position: 'relative', flexShrink: 0, order: -1 }}>
            <button
              onClick={toggleMenu}
              aria-label={c.a11y.mainNav}
              aria-expanded={menuOpen}
              {...hover({ background: 'var(--surface2)' }, { background: 'var(--surface)' })}
              style={{ width: 44, height: 44, borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--ink)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, lineHeight: 1 }}
            >
              {menuOpen
                ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>
                : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></svg>}
            </button>
            {menuOpen && (
              <div className="br-pop" style={{ position: 'absolute', top: 48, left: 0, minWidth: 210, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 14, boxShadow: '0 26px 56px -20px rgba(20,14,8,.55)', padding: 8, zIndex: 60, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {navLinks.map((n, i) => (
                  <button key={i} onClick={() => { n.onClick(); setMenuOpen(false) }} style={{ background: view === navDefs[i][0] ? 'var(--surface2)' : 'none', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: Number(n.weight), color: n.color, padding: '0 14px', minHeight: 44, borderRadius: 10, textAlign: 'left', transition: 'background .2s,color .2s' }}>{n.label}</button>
                ))}
              </div>
            )}
          </div>
          <div className="dnav-hide" style={{ flex: 1 }} />
          <button onClick={toggleTheme} title={c.header.themeTitle} aria-label={c.header.themeTitle} className="brasa-hd-theme" {...hover({ boxShadow: 'inset 0 -1px 0 transparent', color: 'var(--ink)' }, { boxShadow: 'inset 0 -1px 0 currentColor', color: 'var(--ember-t)' })} style={{ width: 44, height: 44, borderRadius: 0, border: 'none', background: 'transparent', color: 'var(--ink)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background .22s, border-color .22s, color .22s', flexShrink: 0 }}>{theme === 'light' ? <Icon name="moon" size={17} /> : <Icon name="sun" size={17} />}</button>
          <button onClick={openCart} title={c.header.cartTitle} aria-label={c.header.cartTitle + (cartCount > 0 ? ' (' + cartCount + ')' : '')} className="brasa-hd-cart" {...hover({ boxShadow: 'inset 0 -1px 0 transparent', color: 'var(--ink)' }, { boxShadow: 'inset 0 -1px 0 currentColor', color: 'var(--ember-t)' })} style={{ position: 'relative', width: 44, height: 44, borderRadius: 0, border: 'none', background: 'transparent', color: 'var(--ink)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background .22s, border-color .22s, color .22s', flexShrink: 0 }}>
            <Icon name="bag" size={18} />
            {cartCount > 0 && <span key={cartCount} aria-hidden="true" style={{ position: 'absolute', top: -3, right: -3, minWidth: 19, height: 19, padding: '0 4px', borderRadius: 10, background: 'var(--ember)', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', border: '2px solid var(--surface)', animation: 'brasaBump 260ms var(--d-ease-out, ease) both' }}>{cartCount}</span>}
          </button>
          {isGuest && (
            <button onClick={openLogin} {...hover({ background: 'var(--surface)' }, { background: 'var(--surface2)' })} style={{ background: 'var(--surface)', border: '1px solid var(--line)', color: 'var(--ink)', padding: '0 17px', minHeight: 44, borderRadius: 40, cursor: 'pointer', fontSize: 13.5, fontWeight: 600, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 7 }}><Icon name="users" size={16} />{c.header.login}</button>
          )}
          {isAuthed && (
            <div ref={acctWrap} style={{ position: 'relative', flexShrink: 0 }}>
              <button onClick={toggleAcct} aria-label={userFirst} className="brasa-hd-acct" aria-expanded={acctOpen} aria-haspopup="true" {...hover({ background: 'var(--surface)' }, { background: 'var(--surface2)' })} style={{ display: 'flex', alignItems: 'center', gap: 9, background: 'var(--surface)', border: '1px solid var(--line)', padding: '5px 14px 5px 5px', minHeight: 44, borderRadius: 40, cursor: 'pointer' }}>
                <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(150deg,var(--ember),#7d2a15)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>{userInitial}</span>
                <span className="brasa-hd-name" style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>{userFirst}</span>
              </button>
              {acctOpen && (
                <div className="dg br-pop" style={{ position: 'absolute', top: 52, right: 0, width: 288, background: undefined, border: '1px solid var(--line)', borderRadius: 16, boxShadow: '0 26px 56px -20px rgba(20,14,8,.55)', padding: 0, zIndex: 60, display: 'flex', flexDirection: 'column', maxHeight: 'calc(100dvh - 96px)', overflow: 'hidden' }}>
                  <div style={{ flex: '1 1 auto', minHeight: 0, overflowY: 'auto', padding: '17px 17px 4px', overscrollBehavior: 'contain' }}>
                  <div style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--ink)' }}>{user!.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 14 }}>{user!.email}</div>
                  <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.13em', color: 'var(--muted)', marginBottom: 9 }}>{c.acct.myRes}</div>
                  {myResLines.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                      {myResLines.slice(0, 3).map((r, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 10, padding: '9px 11px' }}><span style={{ fontSize: 12, color: 'var(--ink)' }}>{r.line}</span><span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ember-t)', whiteSpace: 'nowrap' }}>{r.code}</span></div>
                      ))}
                    </div>
                  )}
                  {myResLines.length === 0 && <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 14 }}>{c.acct.noRes}</div>}
                  {myOrderLines.length > 0 && (
                    <>
                      <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.13em', color: 'var(--muted)', marginBottom: 9 }}>{c.acct.myOrders}</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                        {myOrderLines.slice(0, 4).map((o, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 10, padding: '9px 11px' }}><span style={{ fontSize: 12, color: 'var(--ink)', minWidth: 0 }}>{o.line}<StatusPill st={o.st} block /></span><span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ember-t)', whiteSpace: 'nowrap' }}>{o.code}</span></div>
                        ))}
                      </div>
                    </>
                  )}
                  </div>
                  <div style={{ flex: '0 0 auto', padding: '10px 17px 17px', borderTop: '1px solid var(--line)' }}>
                  <button onClick={goPerfil} className="br-acct-link">{c.acct.profile}</button>
                  <button onClick={logout} {...hover({ background: 'var(--surface2)' }, { background: 'var(--surface3)' })} style={{ width: '100%', background: 'var(--surface2)', border: '1px solid var(--line)', color: 'var(--ink)', padding: 10, minHeight: 44, borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>{c.acct.logout}</button>
                  </div>
                </div>
              )}
            </div>
          )}
          <button onClick={goReservar} className="brasa-hd-reserve" {...hover({ background: 'var(--ink)', color: 'var(--bg)' }, { background: 'var(--ember)', color: '#fff' })} style={{ background: 'var(--ink)', color: 'var(--bg)', border: 'none', padding: '0 20px', minHeight: 44, borderRadius: 40, cursor: 'pointer', fontSize: 13.5, fontWeight: 600, flexShrink: 0 }}>{c.header.reserveTable}</button>
        </div>
      </header>

      {/* ==================== AUTH MODAL ==================== */}
      {authOpen && <AuthDialog ctx={ctx} />}

      {/* ==================== DRAWER DE PEDIDO ==================== */}
      {cartOpen && <CartDrawer ctx={ctx} />}

      <main id="brasa-main">
      {/* ==================== INICIO ==================== */}
      {view === 'inicio' && <InicioView ctx={ctx} />}

      {/* ==================== RESERVAR ==================== */}
      {view === 'reservar' && <ReservarView ctx={ctx} />}

      {/* ==================== CARTA / MENÚ ==================== */}
      {view === 'carta' && <CartaView ctx={ctx} />}

      {/* ==================== BAR ==================== */}
      {view === 'bar' && <BarView ctx={ctx} />}

      {/* ==================== CUENTA / QR ==================== */}
      {view === 'cuenta' && <CuentaView ctx={ctx} />}

      {/* ==================== PERFIL Y PEDIDOS ==================== */}
      {view === 'perfil' && <PerfilView ctx={ctx} />}
      </main>

      <ReceiptFooter ctx={ctx} />

      {/* QR MODAL: espera, fallo y éxito */}
      {qrOpen && <PayQR ctx={ctx} />}

      {/* TOAST */}
      {!!toast && !qrOpen && !authOpen && (
        <div role="status" className={cartOpen ? 'brasa-toast brasa-toast-d' : 'brasa-toast'} style={{ position: 'fixed', left: '50%', background: 'var(--ink)', color: 'var(--bg)', padding: '11px 18px', borderRadius: 8, fontSize: 13.5, zIndex: 120, display: 'flex', alignItems: 'center', gap: 10, animation: 'brasaToastIn .2s ease-out both', maxWidth: 'calc(100vw - 32px)' }}>{toast}</div>
      )}

      </div>
    </div>
  )
}
