'use client'

export type Dish = { name: string; price: string; meta: string; story: string; fire: string; photo: string; num: string; ing: string[] }

// «Dishes that define the house»: el plato a sangre sobre el oscuro de la parrilla. Sin palabra gigante detrás (patrón reservado a
// AURA y VESPER, §4.1 de la nota 2026-12-16). Cambiar de plato: la foto funde (opacity/transform).
export default function DishStage({ dishes, idx, onGo, paused, onTogglePause, onHold, L }: {
  dishes: Dish[]; idx: number; onGo: (i: number) => void; paused: boolean; onTogglePause: () => void; onHold: (h: boolean) => void
  L: { eyebrow: string; title: string; seeMenu: string; has: string; reserve: string; prev: string; next: string; play: string; pause: string; slide: (i: number, n: number) => string; onMenu: () => void; onReserve: () => void }
}) {
  const d = dishes[idx]
  const btn = { minHeight: 44, minWidth: 44, borderRadius: '50%', border: '1px solid rgba(246,240,230,.4)', background: 'rgba(20,10,5,.4)', color: '#f6f0e6', cursor: 'pointer', fontSize: 18 } as const
  return (
    <section className="b-dark bds" aria-roledescription="carousel" aria-label={L.title} onMouseEnter={() => onHold(true)} onMouseLeave={() => onHold(false)} onFocus={() => onHold(true)} onBlur={() => onHold(false)}>
      <style>{`
        .bds{position:relative;overflow:hidden;background:#1a0f09;color:#f6f0e6;min-height:min(86svh,780px);display:grid;align-items:stretch}
        .bds-photo{position:absolute;right:0;top:0;bottom:0;width:56vw;-webkit-mask-image:radial-gradient(closest-side at 50% 62%,#000 52%,transparent 98%);mask-image:radial-gradient(closest-side at 50% 62%,#000 52%,transparent 98%)}
        .bds-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity 600ms ease,transform 1200ms var(--d-ease-out,ease);opacity:0;transform:scale(1.06)}
        .bds-photo img[data-on="1"]{opacity:1;transform:none}
        .bds-in{position:relative;z-index:2;display:flex;flex-direction:column;justify-content:space-between;min-height:min(86svh,780px);gap:28px;padding:clamp(32px,5vw,64px) max(26px,calc((100vw - 1240px) / 2 + 26px))}
        .bds-txt{max-width:min(420px,38vw);margin-top:auto}
        @media (min-width:641px) and (max-width:900px){.bds-in{padding-inline:26px!important}}
        @media (max-width:900px){.bds{min-height:0}.bds-in{min-height:0}.bds-photo{position:relative;width:100%;height:78vw;order:2;margin-top:-6vw}.bds-in{padding:40px 22px 20px}.bds-txt{max-width:none}.bds-photo{margin-top:0}.bds{display:flex;flex-direction:column}.bds-in{order:1}}
        @media (prefers-reduced-motion:reduce){.bds *{transition:none!important;animation:none!important}}
      `}</style>
      <div className="bds-photo" aria-hidden="true">
        {dishes.map((x, i) => {
          if (!x.photo) return null
          // eslint-disable-next-line @next/next/no-img-element
          return <img key={i} src={x.photo} alt="" loading={i === 0 ? 'eager' : 'lazy'} data-on={i === idx ? '1' : '0'} />
        })}
      </div>
      <div className="bds-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div><div style={{ fontSize: 12, letterSpacing: '.16em', textTransform: 'uppercase', color: '#f2b98a', fontWeight: 600, marginBottom: 8 }}>{L.eyebrow}</div><h2 className="serif" style={{ margin: 0, fontSize: 'clamp(28px,3vw,40px)', fontWeight: 600 }}>{L.title}</h2></div>
          <button onClick={L.onMenu} style={{ background: 'none', border: '1px solid rgba(246,240,230,.4)', color: '#f6f0e6', padding: '0 20px', minHeight: 44, borderRadius: 40, cursor: 'pointer', fontSize: 13.5, fontWeight: 600 }}>{L.seeMenu}</button>
        </div>
        <div className="bds-txt" role="group" aria-roledescription="slide" aria-label={L.slide(idx + 1, dishes.length)} aria-live="polite">
          <div style={{ fontSize: 12, letterSpacing: '.16em', textTransform: 'uppercase', color: '#f2b98a', marginBottom: 10, fontWeight: 600 }}>{d.num} / {String(dishes.length).padStart(2, '0')} · {d.fire}</div>
          <h3 className="serif" style={{ margin: '0 0 10px', fontSize: 'clamp(30px,3.4vw,46px)', fontWeight: 600, lineHeight: 1.05 }}>{d.name}</h3>
          <p style={{ margin: '0 0 16px', fontSize: 14.5, lineHeight: 1.6, color: '#e9d9c6' }}>{d.story}</p>
          <div style={{ fontSize: 12, letterSpacing: '.12em', textTransform: 'uppercase', color: '#f0d9c4', marginBottom: 8, fontWeight: 600 }}>{L.has}</div>
          <div style={{ fontSize: 13.5, color: '#f0d9c4', marginBottom: 22 }}>{d.ing.join(' · ')}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <div className="serif" style={{ fontSize: 38, fontWeight: 600 }}>{d.price}</div>
            <button onClick={L.onReserve} style={{ background: '#f6f0e6', color: '#2a1209', border: 'none', padding: '0 26px', minHeight: 48, borderRadius: 40, cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>{L.reserve}</button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 4 }}>
          <button style={btn} aria-label={L.prev} onClick={() => onGo(idx - 1)}><span aria-hidden>‹</span></button>
          <button style={btn} aria-label={L.next} onClick={() => onGo(idx + 1)}><span aria-hidden>›</span></button>
          <button style={{ ...btn, marginLeft: 6 }} aria-label={paused ? L.play : L.pause} aria-pressed={paused} onClick={onTogglePause}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{paused ? <path d="M7 4.5v15l13-7.5z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}</svg>
          </button>
          <div className="bds-dots" style={{ display: 'flex' }}>
          {dishes.map((_, i) => <button key={i} onClick={() => onGo(i)} aria-label={L.slide(i + 1, dishes.length)} aria-current={i === idx ? 'true' : undefined} style={{ height: 44, minWidth: 44, padding: '0 6px', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><span style={{ display: 'block', height: 3, width: i === idx ? 30 : 16, background: '#f6f0e6', opacity: i === idx ? 1 : .3, transition: 'all .3s' }} /></button>)}
          </div>
        </div>
      </div>
    </section>
  )
}
