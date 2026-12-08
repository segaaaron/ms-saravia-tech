'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
import {
  Check, MapPin, Smartphone, Gauge, Palette, Puzzle, ShieldCheck, LayoutGrid,
  Lock, CreditCard, MessageSquare, Map as MapIcon, Bell, Server, Sparkles, WifiOff,
  UsersRound, Image as ImageIcon, BarChart3, Watch,
} from 'lucide-react'
import CtaButton from '@/components/ui/CtaButton'
import { fadeInUp } from '@/lib/motion'
import { track, umamiAttrs } from '@/lib/analytics'
import {
  estimate, formatUsd,
  CATEGORIES, PLATFORMS, TIERS, DESIGNS, COMPLIANCES, FEATURES,
  type Region, type CategoryKey, type PlatformKey, type TierKey, type DesignKey, type ComplianceKey, type FeatureKey,
} from '@/lib/estimate'

const FEATURE_ICON: Record<FeatureKey, typeof Lock> = {
  auth: Lock, social: UsersRound, payments: CreditCard, realtime: MessageSquare,
  maps: MapIcon, push: Bell, media: ImageIcon, backend: Server,
  analytics: BarChart3, ai: Sparkles, iot: Watch, offline: WifiOff,
}

// Botón segmentado accesible (aria-pressed, foco visible, ≥44px táctil).
function SegBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="min-h-[44px] rounded-md px-2 sm:px-3 py-2.5 text-xs sm:text-sm font-medium leading-tight transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        border: active ? '1px solid var(--color-indigo-600)' : '1px solid var(--color-line)',
        background: active ? 'rgba(79,70,229,0.08)' : 'var(--color-white)',
        color: active ? 'var(--color-indigo-700)' : 'var(--color-ink-600)',
        outlineColor: 'var(--color-indigo-600)',
      }}
    >
      {children}
    </button>
  )
}

// Encabezado de grupo con icono (estructura + escaneo rápido).
function GroupHead({ icon: Icon, children }: { icon: typeof Lock; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <Icon size={15} style={{ color: 'var(--color-indigo-600)' }} />
      <h3 className="text-sm font-semibold" style={{ color: 'var(--color-ink-900)' }}>{children}</h3>
    </div>
  )
}

export default function AppCostEstimator({
  region,
  countryLabel,
}: {
  region: Region
  countryLabel?: string | null
}) {
  const t = useTranslations('estimator')
  const locale = useLocale()

  // La región viene FIJA del server (geo por IP) — no editable. Un usuario de USA/Canadá
  // no puede cambiar a LATAM para ver precios más bajos.
  const [category, setCategory] = useState<CategoryKey>('other')
  const [platform, setPlatform] = useState<PlatformKey>('hybrid')
  const [tier, setTier] = useState<TierKey>('standard')
  const [design, setDesign] = useState<DesignKey>('standard')
  const [compliance, setCompliance] = useState<ComplianceKey>('none')
  const [features, setFeatures] = useState<FeatureKey[]>(['auth', 'push'])

  const result = useMemo(
    () => estimate({ region, category, platform, tier, design, compliance, features }),
    [region, category, platform, tier, design, compliance, features],
  )

  const toggleFeature = (k: FeatureKey) =>
    setFeatures((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]))

  // Analytics del estimador. `interacted` evita disparar `estimate-complete` en el montaje:
  // el componente vive en el árbol de la home, así que sin esta guarda cada visita a la home
  // (aunque nadie tocara el estimador) inflaría el evento con la config por defecto.
  const interacted = useRef(false)
  const change = (field: string, value: string) => {
    interacted.current = true
    track('estimate-change', { field, value })
  }

  // `estimate-complete` = el usuario tocó algo y el precio se asentó (debounce 1.2s tras el
  // último cambio). Trae la config completa + el rango en USD → sabemos qué presupuesto se pide.
  useEffect(() => {
    if (!interacted.current) return
    const id = window.setTimeout(() => {
      track('estimate-complete', {
        usd_low: result.low,
        usd_high: result.high,
        weeks: result.weeks,
        region,
        category,
        platform,
        tier,
        design,
        compliance,
        features_count: features.length,
      })
    }, 1200)
    return () => window.clearTimeout(id)
  }, [result, region, category, platform, tier, design, compliance, features])

  const contactHref = `${locale === 'es' ? '/es' : ''}/?source=estimator#contact`
  const range = `${formatUsd(result.low)} – ${formatUsd(result.high)}`

  return (
    // overflow-x-clip, no overflow-hidden: `hidden` convierte a esta sección en el
    // scroll-container del panel `lg:sticky` de abajo, y un contenedor que no scrollea nunca
    // deja que el sticky se fije — el panel de resultados scrolleaba 1:1 en vez de acompañar.
    // `clip` recorta igual los glows decorativos sin crear scroll-container.
    <section id="estimate" className="relative pt-6 pb-24 overflow-x-clip" style={{ background: 'var(--color-porcelain)' }}>
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header. Entrada por CSS (.hero-rise), no por framer: esto es el encabezado de la
            página, siempre above-the-fold, y con `initial="hidden"` el h1 salía en opacity:0
            dentro del HTML servido. El LCP quedaba a la espera de que hidratara el JS —
            3072 ms en móvil throttled, contra ~700 ms del resto de la página.
            Sin eyebrow (v3 § 3): el label ya no existe como pastilla mono/mayúscula. */}
        <div className="text-center mb-14 space-y-4">
          <h1
            className="hero-rise hero-rise-1 font-display-l text-4xl sm:text-5xl"
            style={{ color: 'var(--color-ink-900)' }}
          >
            {t('title')}
          </h1>
          <p className="hero-rise hero-rise-2 text-lg max-w-2xl mx-auto" style={{ color: 'var(--color-ink-600)' }}>
            {t('subtitle')}
          </p>
        </div>

        <m.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="grid gap-6 lg:grid-cols-[1.45fr_1fr]"
        >
          {/* ── Controls ── */}
          <div
            className="rounded-lg p-6 sm:p-8 space-y-7 border"
            style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)' }}
          >
            {/* Region — FIJA por geolocalización (server), no editable */}
            <div className="space-y-2">
              <GroupHead icon={MapPin}>{t('regionLabel')}</GroupHead>
              <div
                className="flex items-center gap-2 rounded-md px-4 py-3 border"
                style={{ borderColor: 'var(--color-line)', background: 'var(--color-porcelain)' }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--color-indigo-600)' }} />
                <span className="text-sm font-medium" style={{ color: 'var(--color-ink-900)' }}>{countryLabel || t(`region.${region}`)}</span>
              </div>
              <p className="text-xs" style={{ color: 'var(--color-ink-600)' }}>{t('regionAuto')}</p>
            </div>

            {/* Category */}
            <div className="space-y-3">
              <GroupHead icon={LayoutGrid}>{t('categoryLabel')}</GroupHead>
              <div className="grid grid-cols-2 gap-2.5">
                {CATEGORIES.map((c) => (
                  <SegBtn key={c.key} active={category === c.key} onClick={() => { setCategory(c.key); change('category', c.key) }}>{t(`category.${c.key}`)}</SegBtn>
                ))}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-ink-600)' }}>{t('categoryHint')}</p>
            </div>

            {/* Platform */}
            <div className="space-y-3">
              <GroupHead icon={Smartphone}>{t('platformLabel')}</GroupHead>
              <div className="grid grid-cols-2 gap-2.5">
                {PLATFORMS.map((p) => (
                  <SegBtn key={p.key} active={platform === p.key} onClick={() => { setPlatform(p.key); change('platform', p.key) }}>{t(`platform.${p.key}`)}</SegBtn>
                ))}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-ink-600)' }}>{t(`platformHint.${platform}`)}</p>
            </div>

            {/* Scope */}
            <div className="space-y-3">
              <GroupHead icon={Gauge}>{t('tierLabel')}</GroupHead>
              <div className="grid grid-cols-3 gap-2.5">
                {TIERS.map((tr) => (
                  <SegBtn key={tr.key} active={tier === tr.key} onClick={() => { setTier(tr.key); change('tier', tr.key) }}>{t(`tier.${tr.key}`)}</SegBtn>
                ))}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-ink-600)' }}>{t(`tierHint.${tier}`)}</p>
            </div>

            {/* Design */}
            <div className="space-y-3">
              <GroupHead icon={Palette}>{t('designLabel')}</GroupHead>
              <div className="grid grid-cols-3 gap-2.5">
                {DESIGNS.map((d) => (
                  <SegBtn key={d.key} active={design === d.key} onClick={() => { setDesign(d.key); change('design', d.key) }}>{t(`design.${d.key}`)}</SegBtn>
                ))}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-ink-600)' }}>{t(`designHint.${design}`)}</p>
            </div>

            {/* Security & compliance */}
            <div className="space-y-3">
              <GroupHead icon={ShieldCheck}>{t('complianceLabel')}</GroupHead>
              <div className="grid grid-cols-3 gap-2.5">
                {COMPLIANCES.map((c) => (
                  <SegBtn key={c.key} active={compliance === c.key} onClick={() => { setCompliance(c.key); change('compliance', c.key) }}>{t(`compliance.${c.key}`)}</SegBtn>
                ))}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-ink-600)' }}>{t(`complianceHint.${compliance}`)}</p>
            </div>

            {/* Features */}
            <div className="space-y-3">
              <GroupHead icon={Puzzle}>{t('featuresLabel')}</GroupHead>
              <div className="flex flex-wrap gap-2">
                {FEATURES.map((f) => {
                  const on = features.includes(f.key)
                  const Icon = on ? Check : FEATURE_ICON[f.key]
                  return (
                    <button
                      key={f.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        interacted.current = true
                        toggleFeature(f.key)
                        track('estimate-feature', { feature: f.key, on: !on })
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xs px-3.5 py-1.5 text-[13px] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{
                        border: on ? '1px solid var(--color-indigo-600)' : '1px solid var(--color-line)',
                        background: on ? 'rgba(79,70,229,0.08)' : 'var(--color-white)',
                        color: on ? 'var(--color-indigo-700)' : 'var(--color-ink-600)',
                        outlineColor: 'var(--color-indigo-600)',
                      }}
                    >
                      <Icon size={13} style={{ color: on ? 'var(--color-indigo-600)' : 'var(--color-ink-400)' }} />
                      {t(`features.${f.key}`)}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* ── Result ── Momento de firma (spec § 4.7/§ 7): tarjeta blanca sobre el campo sun
              a sangre, sombra en vez de degradado/cristal (v3 § 3 regla 5). */}
          <div className="lg:sticky lg:top-24 lg:self-start rounded-xl p-3" style={{ background: 'var(--color-sun-400)' }}>
            <div
              className="relative overflow-hidden rounded-lg p-7 border"
              style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)', boxShadow: '0 20px 40px -16px rgb(27 25 64 / 0.18)' }}
            >
              <div className="relative">
                <p className="text-xs font-semibold" style={{ color: 'var(--color-ink-600)' }}>{t('resultLabel')}</p>
                <div
                  aria-live="polite"
                  aria-atomic="true"
                  aria-label={`${t('resultLabel')}: ${range} ${t('resultRange')}`}
                  className="mt-2 font-display-m text-[32px] sm:text-[38px] tabular-nums"
                  style={{ color: 'var(--color-ink-900)' }}
                >
                  {/* popLayout, no mode="wait": con "wait" la salida (0.2s) y la entrada (0.2s)
                      son secuenciales, así que cada vez que movías un slider el precio nuevo
                      tardaba 0.4s en aparecer y en el medio no había número. popLayout saca el
                      viejo del flujo y superpone ambos, sin salto de layout ni espera. */}
                  <AnimatePresence mode="popLayout" initial={false}>
                    <m.span
                      key={range}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.14, ease: 'easeOut' }}
                      className="inline-block"
                    >
                      {range}
                    </m.span>
                  </AnimatePresence>
                </div>
                <p className="mt-1 text-xs" style={{ color: 'var(--color-ink-600)' }}>{t('resultRange')}</p>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[12px] font-semibold" style={{ color: 'var(--color-ink-600)' }}>{t('timelineLabel')}</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums" style={{ color: 'var(--color-ink-900)' }}>~{result.weeks} {t('weeks')}</p>
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold" style={{ color: 'var(--color-ink-600)' }}>{t('effortLabel')}</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums" style={{ color: 'var(--color-ink-900)' }}>~{result.hours.toLocaleString('en-US')} {t('hours')}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between rounded-md px-4 py-3 border" style={{ background: 'var(--color-porcelain)', borderColor: 'var(--color-line)' }}>
                  <span className="text-[12px] font-semibold" style={{ color: 'var(--color-ink-600)' }}>{t('maintenanceLabel')}</span>
                  <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--color-ink-900)' }}>{formatUsd(result.maintenance)} <span className="font-normal" style={{ color: 'var(--color-ink-600)' }}>{t('perYear')}</span></span>
                </div>

                <p className="mt-5 flex items-start gap-2 text-[12px] leading-[1.6]" style={{ color: 'var(--color-ink-600)' }}>
                  <Check size={13} className="mt-0.5 shrink-0" style={{ color: 'var(--color-indigo-600)' }} />
                  {t('includedNote')}
                </p>
                <p className="mt-2 text-[12px] leading-[1.6]" style={{ color: 'var(--color-ink-600)' }}>{t('disclaimer')}</p>

                <div className="mt-6 border-t pt-6" style={{ borderColor: 'var(--color-line)' }}>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-ink-900)' }}>{t('ctaTitle')}</p>
                  <CtaButton
                    href={contactHref}
                    className="mt-4 w-full"
                    dataUmami={umamiAttrs('estimate-cta-click', {
                      usd_low: String(result.low),
                      usd_high: String(result.high),
                      weeks: String(result.weeks),
                    })}
                  >{t('ctaButton')}</CtaButton>
                </div>
              </div>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  )
}
