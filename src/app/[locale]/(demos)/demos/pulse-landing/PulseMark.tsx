/* Marca PULSE única de las 4 pantallas (landing, login, socio, dashboard). Un solo punto de cambio.
   El wordmark pl-logo.svg (240×56, aceptado) sustituye al texto «PULSE»; el isotipo pl-iso va aparte (`iso`).
   `iso`: solo el isotipo pl-iso (sin baldosa) para el carril estrecho del dashboard, que ya pinta su propia baldosa volt. */
import MaskIcon from '../_fx/MaskIcon'

export const PL_LOGO_READY = true
const FONT = 'var(--f-unb, var(--f-unbounded, var(--f-display, var(--f-pulse-display, system-ui))))'

export default function PulseMark({ height = 28, iso = false }: { height?: number; iso?: boolean }) {
  if (PL_LOGO_READY && !iso) {
    const url = 'url(/demos/pulse/svg/pl-logo.svg)'
    return <span role="img" aria-label="PULSE" style={{ display: 'inline-block', width: (height * 240) / 56, height, flex: 'none', background: 'currentColor', WebkitMaskImage: url, maskImage: url, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'left center', maskPosition: 'left center' }} />
  }
  // Isotipo del latido: pl-iso.svg por máscara; hereda currentColor.
  const icon = (size: number) => <MaskIcon src="/demos/pulse/svg/pl-iso.svg" size={size} style={{ verticalAlign: 'baseline' }} />
  if (iso) return icon(height)
  return (
    <span aria-hidden style={{ display: 'inline-flex', alignItems: 'center', gap: height * 0.36, flex: 'none', lineHeight: 1 }}>
      <span style={{ display: 'grid', placeItems: 'center', width: height, height, borderRadius: height * 0.3, background: '#C8FF2E', color: '#07080B' }}>{icon(height * 0.6)}</span>
      <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: height * 0.62, letterSpacing: '.06em', color: 'currentColor' }}>PULSE</span>
    </span>
  )
}
