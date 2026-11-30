'use client'
import { useEffect, useMemo, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { track } from '@/lib/analytics'
import {
  estimate, formatUsd, regionFromCountry,
  CATEGORIES, PLATFORMS, TIERS, DESIGNS, COMPLIANCES, FEATURES,
  type CategoryKey, type PlatformKey, type TierKey, type DesignKey, type ComplianceKey, type FeatureKey,
} from '@/lib/estimate'
import { budgetFor, emitEstimate, projectTypeFor } from './estimate-bridge'

// Cotizador de la portada. Misma lógica que AppCostEstimator (lib/estimate.ts no cambia); controles
// nativos (fieldset/legend + radio/checkbox) en vez de botones aria-pressed.
const REGION_TIMEOUT_MS = 2500

type Group<K extends string> = { name: string; label: string; keys: readonly { key: K }[]; value: K; set: (k: K) => void }

export default function EstimatorPanel() {
  const t = useTranslations('estimator')
  const th = useTranslations('home.estimator')
  const locale = useLocale()

  const [category, setCategory] = useState<CategoryKey>('other')
  const [platform, setPlatform] = useState<PlatformKey>('hybrid')
  const [tier, setTier] = useState<TierKey>('standard')
  const [design, setDesign] = useState<DesignKey>('standard')
  const [compliance, setCompliance] = useState<ComplianceKey>('none')
  const [features, setFeatures] = useState<FeatureKey[]>(['auth', 'push'])
  const [touched, setTouched] = useState(false)
  const [announce, setAnnounce] = useState('')

  // Región: la fija el servidor por IP (no editable: un visitante de EE. UU. no ve la tarifa LATAM).
  // Mientras llega la respuesta no se muestran cifras que dependan de ella (sin CLS: placeholder 12ch).
  const [geo, setGeo] = useState<{ status: 'loading' | 'ready'; country: string }>({ status: 'loading', country: '' })
  useEffect(() => {
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => ctrl.abort(), REGION_TIMEOUT_MS)
    fetch('/api/region', { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<{ country?: unknown }>) : { country: '' }))
      .then((d) => setGeo({ status: 'ready', country: typeof d.country === 'string' ? d.country : '' }))
      .catch(() => setGeo({ status: 'ready', country: '' })) // timeout / sin red: por idioma, sin aviso
      .finally(() => window.clearTimeout(timer))
    return () => { ctrl.abort(); window.clearTimeout(timer) }
  }, [])

  const region = regionFromCountry(geo.country, locale)
  const regionName = useMemo(() => {
    try {
      return (geo.country && new Intl.DisplayNames([locale], { type: 'region' }).of(geo.country)) || t(`region.${region}`)
    } catch {
      return t(`region.${region}`)
    }
  }, [geo.country, locale, region, t])

  const result = useMemo(
    () => estimate({ region, category, platform, tier, design, compliance, features }),
    [region, category, platform, tier, design, compliance, features],
  )
  const loading = geo.status === 'loading'
  const range = `${formatUsd(result.low)} – ${formatUsd(result.high)}`

  // Anuncio para lectores de pantalla: solo el rango, con debounce (el resto no es live).
  useEffect(() => {
    if (!touched || loading) return
    const id = window.setTimeout(() => setAnnounce(th('live', { range, weeks: result.weeks })), 400)
    return () => window.clearTimeout(id)
  }, [touched, loading, range, result.weeks, th])

  // `estimate-complete`: el usuario tocó algo y el precio se asentó (1,2 s). Nunca en el montaje.
  useEffect(() => {
    if (!touched || loading) return
    const id = window.setTimeout(() => {
      track('estimate-complete', {
        usd_low: result.low, usd_high: result.high, weeks: result.weeks, region, category, platform, tier, design, compliance,
        features_count: features.length,
      })
    }, 1200)
    return () => window.clearTimeout(id)
  }, [touched, loading, result, region, category, platform, tier, design, compliance, features])

  const pick = <K extends string>(field: string, set: (k: K) => void) => (k: K) => {
    setTouched(true); set(k); track('estimate-change', { field, value: k })
  }
  const toggle = (k: FeatureKey) => {
    const on = !features.includes(k)
    setTouched(true)
    setFeatures((p) => (on ? [...p, k] : p.filter((x) => x !== k)))
    track('estimate-feature', { feature: k, on })
  }

  const groups: Group<string>[] = [
    { name: 'category', label: t('categoryLabel'), keys: CATEGORIES, value: category, set: pick('category', setCategory as (k: string) => void) },
    { name: 'platform', label: t('platformLabel'), keys: PLATFORMS, value: platform, set: pick('platform', setPlatform as (k: string) => void) },
    { name: 'tier', label: t('tierLabel'), keys: TIERS, value: tier, set: pick('tier', setTier as (k: string) => void) },
    { name: 'design', label: t('designLabel'), keys: DESIGNS, value: design, set: pick('design', setDesign as (k: string) => void) },
    { name: 'compliance', label: t('complianceLabel'), keys: COMPLIANCES, value: compliance, set: pick('compliance', setCompliance as (k: string) => void) },
  ]
  const hintOf = (name: string, value: string) => (name === 'category' ? t('categoryHint') : t(`${name}Hint.${value}`))

  const handoff = (e: React.MouseEvent) => {
    e.preventDefault()
    track('estimate-cta-click', { usd_low: String(result.low), usd_high: String(result.high), weeks: String(result.weeks) })
    const message = th('summary.text', {
      category: t(`category.${category}`), platform: t(`platform.${platform}`), tier: t(`tier.${tier}`),
      design: t(`design.${design}`), compliance: t(`compliance.${compliance}`),
      features: features.length ? features.map((k) => t(`features.${k}`)).join(', ') : th('summary.none'),
      range, weeks: result.weeks, region: regionName,
    })
    emitEstimate({ projectType: projectTypeFor(platform), budget: budgetFor(result.low, result.high), message, source: 'estimator' })
  }

  const placeholder = <span className="est-ph" aria-hidden="true" />

  return (
    <div className="est-grid">
      <form className="card-light est-form" aria-label={th('formAria')} onSubmit={(e) => e.preventDefault()}>
        <noscript><p>{th('noscript')}</p></noscript>
        {groups.map((g) => (
          <fieldset key={g.name} aria-describedby={`hint-${g.name}`}>
            <legend>{g.label}</legend>
            <div className="est-opts">
              {g.keys.map(({ key }) => (
                <label className="seg" key={key}>
                  <input type="radio" name={g.name} value={key} checked={g.value === key} onChange={() => g.set(key)} />
                  <span>{t(`${g.name}.${key}`)}</span>
                </label>
              ))}
            </div>
            <p className="est-hint" id={`hint-${g.name}`}>{hintOf(g.name, g.value)}</p>
          </fieldset>
        ))}
        <fieldset>
          <legend>{t('featuresLabel')}</legend>
          <div className="est-chips">
            {FEATURES.map(({ key }) => (
              <label className="chip" key={key}>
                <input type="checkbox" name="features" value={key} checked={features.includes(key)} onChange={() => toggle(key)} />
                <span>{t(`features.${key}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      {/* El nombre accesible es el texto visible (WCAG 2.5.3): sin aria-label. */}
      <a className="est-bar" href="#est-result">
        <span><i className="eb-l">{th('barLabel')}</i> <b>{loading ? placeholder : range}</b></span>
        <span>{th('barLink')} <span aria-hidden="true">↓</span></span>
      </a>

      <aside id="est-result" className="est-result" aria-labelledby="est-result-h" aria-busy={loading}>
        <h3 id="est-result-h">{t('resultLabel')}</h3>
        <p key={range} className={`est-range${touched && !loading ? ' is-tick' : ''}`}>{loading ? placeholder : range}</p>
        <p className="est-usd">{t('resultRange')}</p>
        <p className="est-region">
          <i aria-hidden="true" />
          <span>{loading ? th('detecting') : <>{th('pricesFor')} <b>{regionName}</b></>}</span>
          <small>{t('regionAuto')}</small>
        </p>
        <dl className="est-dl">
          <div><dt>{t('timelineLabel')}</dt><dd>~{result.weeks} {t('weeks')}</dd></div>
          <div><dt>{t('effortLabel')}</dt><dd>~{result.hours.toLocaleString('en-US')} {t('hours')}</dd></div>
          <div><dt>{t('maintenanceLabel')}</dt><dd>{loading ? placeholder : `${formatUsd(result.maintenance)} ${t('perYear')}`}</dd></div>
        </dl>
        <p className="est-inc">{t('includedNote')}</p>
        <p className="est-disc">{t('disclaimer')}</p>
        <div className="est-cta">
          <p>{t('ctaTitle')}</p>
          <a className="button" href="#contact" onClick={handoff}>{t('ctaButton')}</a>
        </div>
      </aside>
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  )
}
