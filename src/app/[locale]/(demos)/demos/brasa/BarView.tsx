'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useGlbMount } from '../_fx/useGlbMount'
import { Icon, barCatDefs, set2x } from './brasaShared'
import { EtiquetaBotella, OndaHumo } from './TrazosBrasa'
import type { BrasaCtx } from './useBrasa'

const Shaker3D = dynamic(() => import('./Shaker3D'), { ssr: false })

// Tinte de la bebida: color medio de la foto (canvas 8×8, mismo origen) al 12 % en `--bc`; el CSS lo anima con @property al pasar el cursor.
const tint = (img: HTMLImageElement) => {
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 8
    const cx = cv.getContext('2d', { willReadFrequently: true })!; cx.drawImage(img, 0, 0, 8, 8)
    const d = cx.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2] }
    const n = d.length / 4
    img.closest<HTMLElement>('.bb-card')?.style.setProperty('--bc', `rgba(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)},.12)`)
  } catch { /* sin tinte */ }
}
// Iconos por pestaña; «sin alcohol» = cóctel sin alcohol.
const BAR_IC: Record<string, string> = { cocteles: 'ic-cocktail', cervezas: 'ic-beer', naturales: 'ic-salad', vinos: 'ic-wine', sinalcohol: 'ic-mocktail' }
const T = { es: { retry: 'Reintentar' }, en: { retry: 'Retry' } }

// Bar (§2.1): cabecera con la foto de la barra en penumbra y la coctelera de acero (GLB) al frente; pestañas `.dg`; rejilla 4:5.
// Cambiar de pestaña: la coctelera se agita y la rejilla se descubre de izquierda a derecha. Sin la foto o el GLB (aún no
// entregados) la cabecera queda solo con la foto/brasa y el texto: sin petición a un archivo que no existe.
export default function BarView({ ctx }: { ctx: BrasaCtx }) {
  const { assets, barCat, barCats, barItems, c, isAuthed, isGuest, lang, openLogin } = ctx
  const stageRef = useRef<HTMLDivElement>(null)
  const mount = useGlbMount(stageRef)
  const [lost, setLost] = useState(false)
  const [ready, setReady] = useState(false)
  const [shake, setShake] = useState(0)
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } setShake((n) => n + 1) }, [barCat])
  const onReady = useCallback(() => setReady(true), [])
  const onLost = useCallback(() => setLost(true), [])
  const show3d = assets.coctelera && mount && !lost
  return (
    <div key="v-bar" className="bb-view">
      <header className="b-dark bb-hero">
        {assets.barra && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="bb-hero-img" src="/demos/brasa/br-bar-barra-d.webp" alt="" width={1672} height={941} decoding="async" fetchPriority="high" />
        )}
        <div className="bb-hero-veil" aria-hidden="true" />
        <OndaHumo n={2} className="br-onda br-onda-bar" />
        <div className="bb-hero-tx">
          <div className="br-eyebrow">{c.barView.eyebrow}</div>
          <h1 className="serif">{c.barView.title}</h1>
          <p>{c.barView.desc}</p>
        </div>
        <div ref={stageRef} className="bb-3d" aria-hidden="true" data-ready={ready ? '1' : '0'}>
          {show3d && <Shaker3D shake={shake} onReady={onReady} onLost={onLost} />}
        </div>
      </header>

      <div role="group" aria-label={c.barView.title} className="dg bb-tabs">
        {barCats.map((cat, i) => <button key={i} type="button" onClick={cat.onClick} aria-pressed={barCat === barCatDefs[i][0]}><Icon name={BAR_IC[barCatDefs[i][0]]} size={18} />{cat.label}</button>)}
      </div>

      {barItems.length === 0 ? (
        <div role="alert" className="dg-lite bb-err"><p>{lang === 'es' ? 'La carta del bar no cargó' : 'The bar menu did not load'}</p><button type="button" className="cm-add" onClick={() => location.reload()}>{T[lang].retry}</button></div>
      ) : (
        <div key={barCat} className="bb-grid">
          {barItems.map((b, i) => (
            <article key={barCat + i} className="dg-lite bb-card" data-dg-live style={{ animationDelay: i * 40 + 'ms' }}>
              {b.photo ? (
                <div className="bb-ph">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.photo} srcSet={set2x(b.photo, 800)} sizes="(max-width:760px) 46vw, 290px" alt={b.name} loading="lazy" decoding="async" width={1600} height={2000} onLoad={(e) => tint(e.currentTarget)} ref={(el) => { if (el?.complete && el.naturalWidth) tint(el) }} />
                  {!!b.prep && <span className="mono bb-prep">{b.prep}</span>}
                  <span className="mono bb-tag"><EtiquetaBotella className="bb-tag-art" /><span className="bb-tag-p">{b.price}</span></span>
                </div>
              ) : (
                <div aria-hidden="true" className="brasa-bar-num serif">{b.num}</div>
              )}
              <div className="bb-tx">
                {!b.photo && !!b.prep && <span className="mono bb-prep-t">{b.prep}</span>}
                <h3 className="serif">{b.name}</h3>
                <p>{b.desc}</p>
                <div className="bb-act">
                  <span className={`mono bb-price${b.photo ? ' bb-price-m' : ''}`}>{b.price}</span>
                  {isAuthed && <button type="button" onClick={b.onAdd} aria-label={c.a11y.add(b.name)} title={c.barView.addBtn} className="bb-add"><Icon name="plus" size={18} /></button>}
                  {isGuest && <button type="button" onClick={openLogin} className="cm-add cm-add-ghost">{c.carta.loginToOrder}</button>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
