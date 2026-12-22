import Image from 'next/image'
import { UtensilsCrossed } from 'lucide-react'
import { PH_TEX, photoOf } from './dishPhoto'

/* Miniatura de plato: la foto de la web; sin foto, la textura real de madera quemada con el icono de cubiertos (nunca una letra). */
export default function DishPh({ name }: { name: string }) {
  const ph = photoOf(name)
  return (
    <span className="bp-dish-ph" aria-hidden>
      <Image src={ph ?? PH_TEX} alt="" width={64} height={64} sizes="64px" />
      {!ph && <UtensilsCrossed className="bp-dish-ic" size={22} strokeWidth={1.75} />}
    </span>
  )
}
