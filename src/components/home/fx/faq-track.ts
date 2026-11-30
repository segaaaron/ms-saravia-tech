import { track } from '@/lib/analytics'

// `toggle` no burbujea: un solo listener delegado en captura sobre la portada. Solo al abrir.
export function initFaqTrack(root: HTMLElement): () => void {
  const h = (e: Event) => {
    const d = e.target
    if (!(d instanceof HTMLDetailsElement) || !d.open || !d.closest('.faq-list')) return
    track('faq-open', { index: [...root.querySelectorAll('.faq-list details')].indexOf(d) })
  }
  root.addEventListener('toggle', h, true)
  return () => root.removeEventListener('toggle', h, true)
}
