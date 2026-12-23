'use client'

import Image from 'next/image'
// Link locale-aware: recibe href sin prefijo (`/demos/<slug>`) y añade `/es` según el locale actual.
import { Link } from '@/i18n/navigation'
import { track } from '@/lib/analytics'
import MaskIcon from './_fx/MaskIcon'

// Iconos de la galería (public/demos/galeria/iconos, trazo 1,5): uno por tipo de pieza.
const KIND_IC = { Web: 'ic-monitor', Panel: 'ic-grid', App: 'ic-smartphone' } as const
const ic = (n: string) => `/demos/galeria/iconos/${n}.svg`

export type GalleryCardData = {
  href: string
  /** captura real 1600x1000 de la demo (ausente = marco oscuro sin imagen) */
  thumb?: string
  /** 3 pliegues reales apilados (1600x3000): al pasar el cursor la captura se desplaza mostrando más página */
  tall?: string
  kind: 'Web' | 'Panel' | 'App'
  /** objeto 3D de la demo (render con alfa) y su sprite de giro de 24 fotogramas; ambos opcionales */
  obj?: string
  spin?: string
  name: string
  /** categoría + descripción: solo para lectores de pantalla */
  desc: string
  view: string
  priority?: boolean
}

// Tarjeta de cristal neutro (.dg-t-galeria, .dg-lite: rejilla larga sin desenfoque en vivo, §3.5; barrido .dg-r-sweep) con la captura real y el nombre en una línea.
// El objeto 3D flota en la esquina inferior derecha rebasando el borde 24 px (fuera del cristal, que recorta por el barrido).
export default function GalleryCard({ data }: { data: GalleryCardData }) {
  return (
    <Link
      href={data.href}
      className="gcard reveal"
      onClick={() => track('demo-open', { demo: data.href.split('/').pop() || data.href, placement: 'gallery' })}
    >
      <article className="gcard-glass dg-lite dg-r-sweep" data-dg-live>
        <div className="gcard-shot">
          {(data.tall ?? data.thumb) && (
            <Image className={data.tall ? 'gcard-scroll' : undefined} src={(data.tall ?? data.thumb)!} alt="" fill sizes="(min-width:1240px) 600px, (min-width:1000px) 50vw, (min-width:640px) 50vw, 100vw" quality={78} priority={data.priority} style={{ objectFit: 'cover', objectPosition: 'top center' }} />
          )}
          <span className="gcard-frame" aria-hidden />
          <span className="gcard-play" aria-hidden><MaskIcon src={ic('ic-play')} size={22} /></span>
        </div>
        <div className="gcard-cap">
          <h2 className="gcard-name">{data.name}</h2>
          <span className="gcard-kind" aria-hidden><MaskIcon src={ic(KIND_IC[data.kind])} size={16} />{data.kind}<MaskIcon className="gcard-go" src={ic('ic-external-link')} size={16} /></span>
        </div>
        <span className="gcard-sr">{data.kind} · {data.desc} · {data.view}</span>
      </article>
      {data.obj && (
        <span className="gcard-obj" aria-hidden>
          <Image src={data.obj} alt="" width={512} height={512} sizes="150px" />
          {data.spin && <span className="gcard-spin" style={{ backgroundImage: `url(${data.spin})` }} />}
        </span>
      )}
      <style>{css}</style>
    </Link>
  )
}

const css = `
.gcard{position:relative;display:block;text-decoration:none;color:inherit;border-radius:20px;animation:gcard-in .7s cubic-bezier(.16,1,.3,1) both}
.gcard-glass{border-radius:20px;padding:8px;display:flex;flex-direction:column;gap:0}
.gcard-shot{position:relative;aspect-ratio:16/10;border-radius:13px;overflow:hidden;background:linear-gradient(160deg,#121a2a,#0a0f1a);box-shadow:0 0 0 1px rgba(255,255,255,.06) inset}
.gcard-shot img{transition:transform .7s cubic-bezier(.2,.7,.2,1)}
.gcard-shot img.gcard-scroll{transition:object-position 3.6s cubic-bezier(.45,.05,.25,1)}
@media (hover:hover) and (prefers-reduced-motion:no-preference){.gcard:hover .gcard-shot img.gcard-scroll,.gcard:focus-visible .gcard-shot img.gcard-scroll{object-position:50% 100%!important}.gcard:hover .gcard-shot img:not(.gcard-scroll){transform:scale(1.035)}}
.gcard-cap{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:6px 10px 4px 8px}
.gcard-name{margin:0;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 1.02rem var(--font-manrope),sans-serif;letter-spacing:-.01em;color:#EAF0F7}
.gcard-kind{flex:none;display:inline-flex;align-items:center;gap:7px;font:500 11px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.18em;text-transform:uppercase;color:#7f8da1;transition:color .25s}
.gcard-go{width:0!important;opacity:0;margin-left:-7px;transition:width .3s cubic-bezier(.16,1,.3,1),opacity .25s,margin .3s}
.gcard:hover .gcard-go,.gcard:focus-visible .gcard-go{width:16px!important;opacity:1;margin-left:0}
.gcard-frame{position:absolute;inset:10px;pointer-events:none;color:rgba(234,240,247,.55);background:currentColor;-webkit-mask:url(/demos/galeria/svg/gl-marco-visor.svg) 0 0/100% 100% no-repeat;mask:url(/demos/galeria/svg/gl-marco-visor.svg) 0 0/100% 100% no-repeat}
.gcard-play{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;display:grid;place-items:center;border-radius:50%;color:#EAF0F7;background:rgba(6,8,16,.55);box-shadow:0 0 0 1px rgba(255,255,255,.18) inset;opacity:0;transform:scale(.9);transition:opacity .25s,transform .35s cubic-bezier(.16,1,.3,1);pointer-events:none}
@media (hover:hover){.gcard:hover .gcard-play,.gcard:focus-visible .gcard-play{opacity:1;transform:none}}
.gcard:hover .gcard-kind{color:#EAF0F7}
.gcard-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.gcard:focus-visible{outline:2px solid #00E5FF;outline-offset:4px}
.gcard-obj{position:absolute;right:clamp(-24px,-2vw,-12px);bottom:34px;width:clamp(84px,32%,150px);aspect-ratio:1;pointer-events:none;filter:drop-shadow(0 18px 18px rgba(0,0,0,.55));z-index:2}
.gcard-obj img{width:100%;height:auto;display:block}
.gcard-spin{position:absolute;inset:0;opacity:0;background-size:2400% 100%;background-repeat:no-repeat}
@media (hover:hover) and (prefers-reduced-motion:no-preference){.gcard:hover .gcard-spin,.gcard:focus-visible .gcard-spin{opacity:1;animation:gcard-spin .8s steps(23) 1 both}.gcard:hover .gcard-obj img,.gcard:focus-visible .gcard-obj img{opacity:0}}
@keyframes gcard-spin{from{background-position:0 0}to{background-position:100% 0}}
@keyframes gcard-in{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
/* La entrada espera a que la tarjeta asome (initReveal en _GalleryGrid) */
.reveal-on .gcard:not(.in){opacity:0;animation:none}
/* Táctil: la tarjeta del centro de la pantalla (.is-live) hace lo que en escritorio hace el cursor */
@media (hover:none) and (prefers-reduced-motion:no-preference){
.gcard.is-live .gcard-shot img.gcard-scroll{object-position:50% 100%!important}
.gcard.is-live .gcard-shot img:not(.gcard-scroll){transform:scale(1.035)}
.gcard.is-live .gcard-spin{opacity:1;animation:gcard-spin .8s steps(23) 1 both}
.gcard.is-live .gcard-obj:has(.gcard-spin) img{opacity:0}
.gcard.is-live .dg-r-sweep::after{transform:translateX(140%);transition:transform .9s ease}
}
@media (prefers-reduced-motion:reduce){.gcard{animation:none}.gcard-shot img{transition:none}}
`
