'use client'
import { useEffect, useRef } from 'react'

// Rótulos HTML sobre la imagen (LabeledImage): su caja sale del OCR del texto original en inglés, y las traducciones
// pueden ser más largas y pisar los iconos dibujados al lado. Cada rótulo que no cabe baja su `font-size` (en cqw) en
// la proporción exacta que le falta. Como todo va en cqw, la proporción vale para cualquier ancho: se mide una vez con
// las fuentes cargadas, y otra vez si la capa estaba oculta (display:none) y aparece al cambiar de tamaño.
export default function LabelFit() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const layer = ref.current?.parentElement
    if (!layer) return
    const fit = () => layer.querySelectorAll<HTMLElement>('.lbl:not([data-fit])').forEach((el) => {
      if (!el.offsetWidth) return
      // Centrado, el desborde se reparte a ambos lados y scrollWidth solo ve el derecho: medir alineado a la izquierda.
      el.style.justifyContent = 'flex-start'
      const over = el.scrollWidth / el.clientWidth
      el.style.justifyContent = ''
      const fs = parseFloat(el.style.fontSize)
      if (over > 1.01 && fs) el.style.fontSize = `${(fs / over).toFixed(3)}cqw`
      el.dataset.fit = ''
    })
    // Medir antes de cargar las fuentes daría anchos de la fuente de reserva: nada se mide hasta `fonts.ready`.
    let ready = false, alive = true
    const ro = new ResizeObserver(() => { if (ready) fit() })
    document.fonts.ready.then(() => { if (!alive) return; ready = true; fit(); ro.observe(layer) })
    return () => { alive = false; ro.disconnect() }
  }, [])
  return <span ref={ref} hidden />
}
