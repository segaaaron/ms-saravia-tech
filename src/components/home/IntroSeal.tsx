import Image from 'next/image'
import seal from '@/assets/home/intro-seal.webp'

// Intro «Sello» (F3b). Marcado de servidor + animación SOLO CSS con `fill forwards`: sale en cada
// carga o recarga del documento sin esperar a hidratar. Se oculta con reduce-motion y con `:target`
// (CSS) y, si se llega por navegación interna, `HomeEffects` la oculta antes de pintar: el <script>
// de abajo solo corre cuando el HTML lo parsea el navegador (carga real); un DOM creado por React en
// una soft-nav no lo ejecuta, así que no lleva `data-boot`.
export default function IntroSeal() {
  return (
    <div className="ti ti-intro" aria-hidden="true" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: "document.currentScript.parentElement.setAttribute('data-boot','')" }} />
      <div className="ia">
        <div className="ia-rot"><div className="leaf l" /><div className="leaf r" /><i className="seam" /></div>
        <div className="seal">
          <Image className="b1" src={seal} alt="" width={320} height={320} sizes="136px" quality={90} loading="eager" />
          <Image className="b2" src={seal} alt="" width={320} height={320} sizes="136px" quality={90} loading="eager" />
        </div>
        <p className="ia-name">MS Tech Stack</p>
      </div>
    </div>
  )
}
