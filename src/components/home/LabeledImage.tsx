import Image, { type ImageProps } from 'next/image'
import { getTranslations } from 'next-intl/server'
import type { Pic } from '@/assets/home/locale-images'
import { LABELS } from '@/assets/home/labels'
import LabelFit from './LabelFit'

// Imagen sin texto grabado + rótulos en HTML encima (solicitud 030). Cada rótulo se coloca en % de
// la imagen con su caja del OCR; `font-size = 0,8 × alto de la caja` (la caja incluye descendentes)
// expresado en cqw del escenario (`container-type:inline-size`), así escala con la imagen.
// Los rótulos son `aria-hidden`: ilustran una interfaz dibujada, la imagen ya tiene `alt` (o está
// oculta a las ayudas técnicas) y repetirlos duplicaría la lectura. Sin `labels`, imagen normal.
// `data-s3d` (movimiento ligado al scroll) va en el escenario cuando hay rótulos, para que se muevan con la imagen.
type Props = Omit<ImageProps, 'src' | 'alt'> & { pic: Pic; alt?: string; stageClassName?: string; 'data-s3d'?: string }

export default async function LabeledImage({ pic, alt = '', stageClassName, quality = 90, 'data-s3d': s3d, ...img }: Props) {
  const items = pic.labels ? LABELS[pic.labels] : undefined
  if (!pic.labels || !items) return <Image className={stageClassName} data-s3d={s3d} src={pic.src} alt={alt} quality={quality} {...img} />
  const texts = (await getTranslations('home.labels')).raw(pic.labels) as string[]
  const { width: W, height: H } = pic.src
  return (
    <div className={`lbl-stage${stageClassName ? ` ${stageClassName}` : ''}`} data-s3d={s3d}>
      <div className="lbl-box">
      <Image src={pic.src} alt={alt} quality={quality} {...img} />
      <span className="lbl-layer" aria-hidden="true">
        {items.map((l, i) => {
          const [head, ...rest] = (texts[i] ?? '').split(' + ')
          const fs = ((0.8 * l.h * H) / W / l.l) * (l.s ?? 1) // cqw por línea
          return (
            <span
              key={i}
              className={`lbl${l.a === 'c' ? ' lbl-c' : ''}${l.l === 2 && !rest.length ? ' lbl-wrap' : ''}`}
              style={{ left: `${l.x}%`, top: `${l.y}%`, width: `${l.w}%`, height: `${l.h}%`, fontSize: `${fs.toFixed(3)}cqw`, fontWeight: l.wt, color: l.c, transform: `rotate(${l.r}deg)` }}
            >
              {l.l === 2 && rest.length ? <><b>{head}</b><small>{rest.join(' + ')}</small></> : head}
            </span>
          )
        })}
        <LabelFit />
      </span>
      </div>
    </div>
  )
}
