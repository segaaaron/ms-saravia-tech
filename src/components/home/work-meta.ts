import valhalla from '@/assets/home/work-valhalla.webp'
import valhallaTablet from '@/assets/home/work-valhalla-tablet.webp'
import yasmin from '@/assets/home/work-yasmin.webp'
import luxury from '@/assets/home/work-luxury-atelier.webp'
import valhallaEn from '@/assets/home/work-valhalla-en.webp'
import valhallaTabletEn from '@/assets/home/work-valhalla-tablet-en.webp'
import luxuryEn from '@/assets/home/work-luxury-atelier-en.webp'

// Orden = i18n `home.work.projects`. Lo usan la portada (WorkShowcase) y /work.
// Luxury Atelier vive solo en i18n (sin caso de estudio). `shotEn` = hero real del sitio en inglés
// (Yasmin solo existe en español). `tablet` = tableta flotante (solo Valhalla).
export const WORK_META = [
  { slug: 'valhalla-resume', site: 'https://www.valhallaresume.com', shot: valhalla, shotEn: valhallaEn, tablet: valhallaTablet, tabletEn: valhallaTabletEn, z: '30px', esOnly: false },
  { slug: 'yasmin-medrano', site: 'https://yasminmedrano.com', shot: yasmin, shotEn: yasmin, tablet: null, tabletEn: null, z: '50px', esOnly: true },
  { slug: null, site: null, shot: luxury, shotEn: luxuryEn, tablet: null, tabletEn: null, z: '50px', esOnly: false },
] as const

export type WorkProject = { tag: string; title: string; res: string; desc: string; alt: string; altTablet?: string; url?: string }
