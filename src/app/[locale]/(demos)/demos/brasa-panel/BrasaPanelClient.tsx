'use client'

import { Flame } from './BpArt'
import { useState } from 'react'
import { BpEmo as Emo } from './BpEmo'
import Odo from './Odo'
import Rail from './Rail'
import MoreSheet from './MoreSheet'
import { PANEL_CSS } from './panelStyles'
import { BPL } from './bpCopy'
import { DemoLang } from '../types'
import { useBrasaPanel } from './useBrasaPanel'
import LoginView from './LoginView'
import ResumenView from './ResumenView'
import ChannelFilter from './ChannelFilter'
import KanbanView from './KanbanView'
import StationView from './StationView'
import MeseroView from './MeseroView'
import ReservasView from './ReservasView'
import MesasView from './MesasView'
import MenuView from './MenuView'
import EquipoView from './EquipoView'
import HistCView from './HistCView'
import HistBView from './HistBView'
import HistMView from './HistMView'
import CajaView from './CajaView'
import FinanzasView from './FinanzasView'
import RendimientoView from './RendimientoView'

export default function BrasaPanelClient({ lang }: { lang: DemoLang }) {
  const ctx = useBrasaPanel({ lang })
  const { c, boot, es, loading, online, back, loadError, v } = ctx
  const L = BPL[es ? 'es' : 'en']
  const [more, setMore] = useState(false)
  const clock = new Date(v.now)
  const hms = [clock.getHours(), clock.getMinutes(), clock.getSeconds()].map(n => String(n).padStart(2, '0')).join(':')
  const km = v.kitchenMon
  // El fondo de vidrio depende del tipo de vista (N16 §2.2); a ≤640 px lo sustituye la pieza vertical.
  const bg = (v.isCaja || v.isFinanzas || v.isRend) ? 'caja' : (v.isKanban || v.isStation || v.isHistC || v.isHistB || v.isMenu) ? 'cocina' : 'salon'
  // El riel solo acompaña al Resumen: en Caja, Finanzas, Equipo… quitaba ancho y no aportaba nada a la tarea.
  const solo = !v.isResumen
  return (
    <div className={`bp dg-t-brasa-panel brasa-root${boot ? ' bp-boot' : ''}`}>
      <style>{PANEL_CSS}</style>
      {v.isLogged && <div aria-hidden className="bp-bg" data-bg={bg}><i className="bp-bgimg" data-p="salon" /><i className="bp-bgimg" data-p="cocina" /><i className="bp-bgimg" data-p="caja" /><i className="bp-bgimg" data-p="m" /><i className="bp-lamp-h" /></div>}

      {v.notLogged && <LoginView ctx={ctx} />}

      {v.isLogged && (
        <>
          <header className="bp-head">
            <div className="bp-brandrow">
              <span className="bp-logo"><Emo e="🔥" /></span>
              <div><div className="serif bp-brand">BRASA</div><div className="bp-eyebrow">{L.pass}</div></div>
            </div>
            <div className="bp-metrics">
              <div className="bp-m"><span className="bp-eyebrow">{L.service}</span><b className="bp-mono bp-clock" suppressHydrationWarning>{hms}</b></div>
              <div className="bp-m"><span className="bp-eyebrow">{L.serviceCovers}</span><b className="bp-covers"><Odo value={v.covers} /></b></div>
              <div className="bp-m"><span className="bp-eyebrow">{km.label}</span><b className="bp-kit" data-tone={km.tone}><i aria-hidden />{km.stLabel}</b></div>
            </div>
            <div className="bp-who">
              <span className="bp-av" aria-hidden>{v.staffInitial}</span>
              <div className="bp-who-t"><b>{v.staffName}</b><small>{v.roleLabel}</small></div>
              <button type="button" className="bp-ib d-press" aria-disabled={!online || undefined} title={online ? c.refresh.replace('↻ ', '') : L.refreshOff}
                onClick={(e) => { if (!online) return; v.refresh(); const i = e.currentTarget.querySelector('[data-spin]'); const ease = getComputedStyle(e.currentTarget).getPropertyValue('--bp-ease-out').trim() || 'ease-out'; i?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 400, easing: ease }) }}
                aria-label={c.refresh.replace('↻ ', '')}><span data-spin className="bp-spin"><Emo e="bp-ic-actualizar" /></span></button>
              <button type="button" className="bp-ib d-press" onClick={v.logout} aria-label={c.logoutTitle} title={c.logoutTitle}><Emo e="⎋" /></button>
            </div>
          </header>
          <nav className="bp-tabs" aria-label={L.views}>
            <div className="bp-tabs-in dg-lite">
              {v.nav.map(n => (
                <button key={n.i} type="button" className={`bp-tab d-press${n.main ? '' : ' is-more'}`} aria-current={n.on ? 'page' : undefined} data-i={n.i} onClick={n.onClick}>
                  <span className="bp-ti" aria-hidden><Emo e={n.emoji} /></span><span className="bp-tl">{n.label}</span>{n.badge && <b className="bp-badge bp-mono">{n.badge}</b>}
                </button>
              ))}
              {v.hasMore && (
                <button type="button" id="bp-more-btn" className="bp-tab-more d-press" aria-haspopup="dialog" aria-expanded={more} aria-current={v.moreOn ? 'page' : undefined} onClick={() => setMore(true)}>
                  <span className="bp-ti" aria-hidden><Emo e="⋯" /></span><span className="bp-tl">{L.more}</span>
                </button>
              )}
            </div>
          </nav>
          {more && <MoreSheet items={v.moreItems} title={L.moreViews} closeLabel={L.close} onClose={() => setMore(false)} />}
          {!online && <div role="status" aria-live="polite" className="bp-band" data-tone="brass"><Emo e="📡" /><span>{L.offline}</span></div>}
          {online && back && <div role="status" aria-live="polite" className="bp-band" data-tone="ok"><Emo e="✓" /><span>{L.online}</span></div>}
          <div className={`bp-main${solo ? ' is-solo' : ''}`}>
            {!solo && <Rail ctx={ctx} />}
            <main className="bp-view">
              <div className="bp-title"><h1 className="serif">{v.viewTitle}</h1><p>{v.viewSubtitle}</p></div>
              {loadError && <div role="alert" className="bp-band bp-band-err"><Emo e="⚠️" /><span>{L.loadErr}</span><button type="button" className="bp-btn d-press" data-v="ghost" onClick={v.refresh}>{L.retry}</button></div>}
              {loading && <p className="bp-load" role="status"><Flame />{L.loading}</p>}
              {/* RESUMEN */}
              {v.isResumen && <ResumenView ctx={ctx} />}

              {/* Filtro de canal (y de estación para el admin) */}
              {v.isBoardLike && !v.isMesero && <ChannelFilter ctx={ctx} />}

              {/* OPERACIONES (admin): tres rieles */}
              {v.isKanban && <KanbanView ctx={ctx} />}

              {/* COCINA + BARRA: tres rieles */}
              {v.isStation && <StationView ctx={ctx} />}

              {/* MESERO: tablero por acción */}
              {v.isMesero && <MeseroView ctx={ctx} />}

              {v.isReservas && <ReservasView ctx={ctx} />}
              {v.isMesas && <MesasView ctx={ctx} />}
              {v.isMenu && <MenuView ctx={ctx} />}
              {v.isEquipo && <EquipoView ctx={ctx} />}
              {v.isHistC && <HistCView ctx={ctx} />}
              {v.isHistB && <HistBView ctx={ctx} />}
              {v.isHistM && <HistMView ctx={ctx} />}
              {v.isCaja && <CajaView ctx={ctx} />}
              {v.isFinanzas && <FinanzasView ctx={ctx} />}
              {v.isRend && <RendimientoView ctx={ctx} />}
            </main>
          </div>
        </>
      )}
    </div>
  )
}
