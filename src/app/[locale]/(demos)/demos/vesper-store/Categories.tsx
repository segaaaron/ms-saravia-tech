'use client'
import type { MouseEvent } from 'react'

/* Cuatro mosaicos editoriales 3:4 (sustituyen a las fotos `pack-*` repetidas del catálogo). Con foto de categoría
   (VS_AVAILABLE.cat) la leyenda va en vidrio de leche sobre la imagen; mientras no exista, cada mosaico es un campo de
   color de la paleta de la casa con numeral y nombre en Bodoni: ninguna imagen se repite ni se dibuja a mano. */
export type CatTile = { val: string; label: string; count: number; photo: string | null; onClick: (e: MouseEvent) => void }
const TONE: Record<string, string> = { calzado: 'a', abrigos: 'b', prendas: 'c', accesorios: 'd' }

export default function Categories({ tiles, label, countWord, cta }: { tiles: CatTile[]; label: string; countWord: string; cta: string }) {
  return (
    <section className="vs-cats-sec" aria-label={label}>
      <ul className="vs-cats-grid">
        {tiles.map((t, i) => (
          <li key={t.val}>
            <a href="#shop" onClick={t.onClick} className="vs-cat" data-tone={TONE[t.val] ?? 'a'} data-photo={t.photo ? '1' : '0'} aria-label={`${t.label}, ${t.count} ${countWord}`}>
              {t.photo && <span className="vs-cat-ph" aria-hidden style={{ backgroundImage: `url(${t.photo})` }} />}
              <span className="vs-cat-n" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
              <span className="vs-cat-it" aria-hidden>{t.label}</span>
              <span className={'vs-cat-leg' + (t.photo ? ' dg-lite dg-t-vesper' : '')}>
                <b>{t.label}</b>
                <span>{t.count} {countWord} <i aria-hidden>·</i> <em>{cta}</em></span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
