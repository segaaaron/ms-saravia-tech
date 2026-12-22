import { BAR_AVAIL, BAR_SLUG, DISH_PHOTO } from '../brasa/brasaShared'
import { EN_NAMES, menuSeed } from './panelShared'

/* Fotos de plato y de bebida: las mismas de la web (`brasaShared`: DISH_PHOTO, BAR_SLUG), sin copiar tablas. Los platos
   se asocian por su nombre en español; las bebidas por su posición en cada pestaña del bar (la carta del panel conserva el orden).
   Lo que no tiene foto (ensalada, pan, hongos…) devuelve la textura real de madera quemada + icono: nunca una letra. */
const BAR_TAB: Record<string, string> = { 'Cócteles': 'cocteles', Cervezas: 'cervezas', 'Sin alcohol': 'naturales' }
const drinks: Record<string, string> = {}
const seen: Record<string, number> = {}
for (const m of menuSeed) {
  const tab = BAR_TAB[m.cat]; if (!tab) continue
  const slug = BAR_SLUG[tab]?.[seen[tab] = (seen[tab] ?? -1) + 1]
  if (slug && BAR_AVAIL.has(slug)) drinks[m.name] = `/demos/brasa/br-bar-${slug}.webp`
}
const es = (n: string) => Object.keys(EN_NAMES).find(k => EN_NAMES[k] === n) ?? n
export const photoOf = (n: string): string | null => {
  const k = es(n)
  return drinks[k] ?? (DISH_PHOTO[k] ? `/demos/brasa/br-plato-${DISH_PHOTO[k]}.webp` : null)
}
export const PH_TEX = '/demos/brasa/br-tex-madera-quemada.webp'
