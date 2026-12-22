'use client'
// <img> con estado diseñado de fallo: tarjeta de color con la palabra, sin icono de imagen rota.
import { useState, type CSSProperties, type Ref } from 'react'
import { IMG } from './data'

/* eslint-disable @next/next/no-img-element */
export default function Img({
  name, alt = '', word, className, style, eager, imgRef, src,
}: {
  name: string; alt?: string; word?: string; className?: string; style?: CSSProperties
  eager?: boolean; imgRef?: Ref<HTMLImageElement>; src?: string | false
}) {
  const [bad, setBad] = useState(false)
  if (bad) {
    return (
      <span className={`qp-fail ${className ?? ''}`} style={style} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
        {word ?? alt}
      </span>
    )
  }
  return (
    <img
      ref={imgRef}
      src={src === false ? undefined : (src ?? IMG(name))}
      alt={alt}
      className={className}
      style={style}
      draggable={false}
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setBad(true)}
    />
  )
}
