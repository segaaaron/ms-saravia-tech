'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { initEnter } from './fx/enter'

// Qué entra con scroll en cada ruta. La portada, /work, /estimate y las demos que no están aquí ya tienen su propio movimiento.
const DEMOS: Record<string, [rise: string, zoom?: string]> = {
  'pulse-landing': ['.plm-head,.plm-host,.plm-miles>li,.pl-feat .pl-h2,.pl-feat .pl-lead,.pl-tile,.plf-stage>.pl-wrap,.plf-view,.pl-center,.pl-cols,.pl-quote,.plc .pl-wrap>*', '.pl-tile img'],
  'vesper-store': ['.vs-cats-grid>li,#shop>div:first-child,.vs-card,.vs-trust>div,.vs-quote,.vs-foot-head,.vs-nl', '.vs-cat img,.vs-card-media img'],
  qepi: ['.qp-line-head,.qp-card,.qp-pz-left,.qp-story-card,.qp-rev-grid>li,.qp-close,.qp-pass', '.qp-story-bg'],
  escuadra: ['.esc-box,.esc-hung,.esc-kit,.esc-quote-head,.esc-quote-panel,.esc-pick-hd>div,.esc-stats>div,.esc-steps>li,.esc-pro>.esc-cond,.esc-pro li,.esc-pro .pic,.esc-stores>.esc-cond,.esc-store,.esc-mapbox,.esc-foot-in>div'],
  brasa: ['.br-esp-in>h2,.br-esp-i,.br-rc-wrap', '.br-esp-i img'],
}
const INNER = 'article section>h2,article section>p,article section li,article section section,article section .gap-px,article section .grid>div,article section dl>div,article section>.flex,article section details,article figure,article>section.border,.blog-hub section>h2,.blog-hub section a'

export default function EnterEffects() {
  const path = usePathname()
  useEffect(() => {
    const demo = path.match(/\/demos\/([^/]+)/)?.[1]
    if (demo) return DEMOS[demo] ? initEnter(document, ...DEMOS[demo]) : undefined
    const main = document.getElementById('main')
    return main && !main.querySelector('.ti-home') ? initEnter(main, INNER, 'article .case-shot img') : undefined
  }, [path])
  return null
}
