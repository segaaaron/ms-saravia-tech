// Recursos de la landing PULSE (public/demos/pulse/). `page.tsx` comprueba cuáles existen y pasa `avail`:
// sin el archivo no se pide (ni 404) y la sección usa su foto interina. Al llegar entran solos, sin tocar código.
export const HERO_VIDEO_D = ['pl-hero-d.webm', 'pl-hero-d.mp4'] as const
export const HERO_VIDEO_M = ['pl-hero-m.mp4'] as const
export const DIA = ['0600', '1200', '1930', '2200'] as const

export const ASSET_NAMES = [
  ...HERO_VIDEO_D, ...HERO_VIDEO_M, 'pl-hero-poster-d.webp', 'pl-hero-poster-m.webp',
  'pl-dia-0600-d.webp', 'pl-dia-1200-d.webp', 'pl-dia-1930-d.webp', 'pl-dia-2200-d.webp',
  'pl-dia-0600-m.webp', 'pl-dia-1200-m.webp', 'pl-dia-1930-m.webp', 'pl-dia-2200-m.webp',
  'pl-func-pagos.webp', 'pl-func-clases.webp', 'pl-func-recepcion.webp', 'pl-func-retencion.webp',
  'pl-sala-fuerza.webp', 'pl-sala-cardio.webp', 'pl-sala-estudio.webp', 'pl-sala-funcional.webp',
] as const
export type AssetName = (typeof ASSET_NAMES)[number]
export type Avail = Record<AssetName, boolean>

export const APHOTO = '/demos/pulse/'
