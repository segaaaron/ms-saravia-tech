'use client'

import { BpEmo as Emo } from './BpEmo'
import { BPL } from './bpCopy'
import type { PanelCtx } from './useBrasaPanel'

const SHIFT: [number, number][] = [[12, 20], [12, 21], [16, 24], [13, 22]]

export default function EquipoView({ ctx }: { ctx: PanelCtx }) {
  const { c, es, v } = ctx
  const L = BPL[es ? 'es' : 'en']
  return (
    <>
      <div className="bp-intro dg-lite"><Emo e="👥" /><div><b>{c.equipo.tocaIntro1}</b> {c.equipo.tocaIntro2}</div></div>
      <section className="dg-lite bp-pane bp-pane-m" aria-label={es ? 'Turnos de hoy' : "Today's shifts"}>
        <div className="bp-pane-h"><h3 className="serif">{es ? 'Turnos de hoy' : "Today's shifts"}</h3><span className="bp-mono bp-dim">12 — 24 h</span></div>
        {v.teamList.map((p, i) => { const [a, b] = SHIFT[i % SHIFT.length]; const at = { left: `${((a - 12) / 12) * 100}%`, width: `${((b - a) / 12) * 100}%` }; return (
          <div key={p.email} className="bp-shift">
            <div className="bp-shift-p"><span className="bp-ini">{p.initial}</span><div><div className="bp-row-t">{p.name}</div><div className="bp-dim">{p.roleLabel}</div></div></div>
            <div className="bp-shift-b" role="img" aria-label={`${a}:00 – ${b}:00`}><i style={at} /><span className="bp-mono bp-shift-t" style={at}>{a}:00 – {b}:00</span></div>
          </div>
        ) })}
      </section>
      <div className="bp-team">
        {v.teamList.map((p) => (
          <button type="button" key={p.email} onClick={p.select} aria-pressed={p.isSel} className="dg-lite bp-tile d-press">
            <span className="bp-av bp-av-l" aria-hidden>{p.initial}</span>
            <div><div className="bp-row-t">{p.name}</div><div className="bp-dim">{p.roleLabel}</div><div className="bp-dim bp-ell">{p.email}</div></div>
            <span className="bp-dim" aria-hidden>›</span>
          </button>
        ))}
      </div>
      {v.hasMemberDetail && v.memberDetail && (
        <div className="dg-lite bp-member">
          <div className="bp-member-h">
            <div className="bp-member-id">
              <span className="bp-av bp-av-l" aria-hidden>{v.memberDetail.initial}</span>
              <div><div className="serif bp-member-n">{v.memberDetail.name}</div><div className="bp-dim">{v.memberDetail.roleLabel} · {c.equipo.desempenoHoy}</div></div>
            </div>
            <button type="button" className="bp-x" onClick={v.memberDetail.close} aria-label={L.close}>✕</button>
          </div>
          <div className="bp-cards bp-cards-m">
            {v.memberDetail.kpis.map((k, i) => (
              <div key={i} className="bp-well bp-stat" data-tone={k.tone}>
                <div className="bp-eyebrow">{k.label}</div>
                <div className="bp-mono bp-stat-n bp-tone">{k.value}</div>
              </div>
            ))}
          </div>
          {v.memberDetail.methods && (
            <div className="bp-cards bp-cards-m">
              {v.memberDetail.methods.map((m, i) => (
                <div key={i} className="bp-well bp-stat bp-meth-c" data-tone={m.tone}>
                  <Emo e={m.icon} />
                  <div><div className="bp-dim">{m.label}</div><b className="bp-tone">{m.value}</b></div>
                </div>
              ))}
            </div>
          )}
          <div className="bp-eyebrow bp-brass-t">{v.memberDetail.rowHead}</div>
          {v.memberDetail.rowsEmpty && <div className="bp-dim bp-pad">{c.equipo.sinActividad}</div>}
          {v.memberDetail.rowsHas && (
            <div className="bp-well bp-rows">
              {v.memberDetail.rows.map((r, i) => (
                <div key={i} className="bp-row bp-row-m">
                  <span className="bp-mono bp-dim">{r.time}</span>
                  <div><div className="bp-row-t bp-ell">{r.label}</div><div className="bp-dim">{r.method} · {r.count}</div></div>
                  <b className="bp-ok-t">{r.total}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
