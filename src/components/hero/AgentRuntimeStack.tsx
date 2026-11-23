'use client'
import { useEffect, useRef, useState } from 'react'

// Único elemento 3D del sitio (decisión del dueño, .claude/diseno/direccion-visual.md § 14).
// Despiece de 4 capas en CSS 3D (perspective + preserve-3d + translateZ), SIN three.js (R10) y
// sin animación infinita (R5): juega una vez al entrar en pantalla, "Run again" la repite a
// petición de quien mira. El HTML del servidor ya pinta la pose de reposo TERMINADA (visible
// sin JS); este componente solo añade la clase que dispara la secuencia de entrada.
export default function AgentRuntimeStack({
  label,
  runAgainLabel,
  ariaLabel,
}: {
  label: { trigger: string; model: string; tools: string; output: string }
  runAgainLabel: string
  ariaLabel: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [played, setPlayed] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !played) {
            setPlayed(true)
            setPlaying(true)
            io.disconnect()
          }
        })
      },
      { threshold: 0.5 }
    )
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const replay = () => {
    setPlaying(false)
    // Reinicia la animación CSS: sin este truco, re-añadir la misma clase no la vuelve a
    // disparar porque el navegador no detecta cambio de estado.
    requestAnimationFrame(() => requestAnimationFrame(() => setPlaying(true)))
  }

  return (
    <div
      ref={ref}
      className={`agent-stack relative w-full h-[230px] ${playing ? 'is-playing' : ''}`}
      role="group"
      aria-label={ariaLabel}
    >
      <div className="agent-stack-3d">
        {/* Etiquetas de capa como texto plano, no mono (v3 § 3.1: el mono es solo para código/
            registro real, ver el <p> del log abajo). */}
        <div className="agent-layer agent-layer-trigger border" style={{ background: 'var(--color-sky-100)', borderColor: 'var(--color-line)' }}>
          <span className="absolute left-3.5 top-2.5 text-[11px] font-semibold" style={{ color: 'var(--color-ink-600)' }}>
            {label.trigger}
          </span>
        </div>
        <div className="agent-layer agent-layer-model border" style={{ background: 'var(--color-lime-100)', borderColor: 'var(--color-line)' }}>
          <span className="absolute left-3.5 top-2.5 text-[11px] font-semibold" style={{ color: 'var(--color-ink-600)' }}>
            {label.model}
          </span>
        </div>
        <div className="agent-layer agent-layer-tools border" style={{ background: 'var(--color-coral-100)', borderColor: 'var(--color-line)' }}>
          <span className="absolute left-3.5 top-2.5 text-[11px] font-semibold" style={{ color: 'var(--color-ink-600)' }}>
            {label.tools}
          </span>
        </div>
        <div
          className="agent-layer agent-layer-output rounded-lg p-4 border"
          style={{ background: 'var(--color-porcelain)', borderColor: 'var(--color-line)', boxShadow: '0 20px 40px -16px rgb(27 25 64 / 0.25)' }}
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b" style={{ borderColor: 'var(--color-line)' }}>
            <div className="flex items-center gap-1.5">
              <span className="agent-dot w-2 h-2 rounded-full" style={{ background: 'var(--color-lime-400)' }} />
              <span className="text-[11px] font-bold" style={{ color: 'var(--color-ink-900)' }}>{label.output}</span>
            </div>
            <button
              type="button"
              onClick={replay}
              className="motion-reduce:hidden min-h-6 inline-flex items-center text-[11px] font-semibold bg-transparent border-0 p-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
              style={{ color: 'var(--color-indigo-700)' }}
            >
              {runAgainLabel} ↻
            </button>
          </div>
          <p className="text-[11px] font-mono leading-relaxed p-2.5 rounded-xl" style={{ color: 'var(--color-ink-600)', background: 'var(--color-white)' }}>
            <span className="agent-log-line agent-log-1 block">&gt; Claude executing pipeline...</span>
            <span className="agent-log-line agent-log-2 block font-semibold" style={{ color: 'var(--color-success-800)' }}>✓ Tool call resolved</span>
            <span className="agent-log-line agent-log-3 block font-semibold" style={{ color: 'var(--color-indigo-700)' }}>→ Workflow routed autonomously</span>
          </p>
        </div>
      </div>
    </div>
  )
}
