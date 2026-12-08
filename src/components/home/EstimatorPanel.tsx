'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Bot, Globe, LayoutDashboard, PanelTop, ShoppingBag, Smartphone, Workflow } from 'lucide-react'
import { track } from '@/lib/analytics'
import {
  estimate, formatUsd, regionFromCountry, featuresFor, recurringFor,
  SERVICES, CATEGORIES, TIERS, DESIGNS, COMPLIANCES, DEFAULT_FEATURES, PHASED_WEEKS,
  type ServiceKey, type VariantKey, type CategoryKey, type TierKey, type DesignKey, type ComplianceKey, type FeatureKey,
} from '@/lib/estimate'
import { budgetFor, emitEstimate, projectTypeFor } from './estimate-bridge'

// Cotizador (portada y /estimate). Diseño: comunicacion-ia/entregas/2026-12-07-038-precios/diseno-cotizador.md.
// Controles nativos (fieldset/legend + radio/checkbox + details). La región no se muestra.
const REGION_TIMEOUT_MS = 2500
const ICONS: Record<ServiceKey, typeof Bot> = {
  landing: PanelTop, website: Globe, ecommerce: ShoppingBag, webapp: LayoutDashboard, mobile: Smartphone, agent: Bot, automation: Workflow,
}
type Memo = { variant: VariantKey; features: FeatureKey[] }
const initialMemo = (s: ServiceKey): Memo => ({
  variant: SERVICES.find((x) => x.key === s)!.variants[0].key, features: [...DEFAULT_FEATURES[s]],
})

type Group<K extends string> = { name: string; label: string; hint: string; keys: readonly { key: K }[]; value: K; set: (k: K) => void }

// `initialCountry`: /estimate lo resuelve en el servidor; la portada lo pide a /api/region.
export default function EstimatorPanel({ initialCountry }: { initialCountry?: string }) {
  const t = useTranslations('estimator')
  const th = useTranslations('home.estimator')
  const locale = useLocale()

  const [service, setService] = useState<ServiceKey>('mobile')
  // Variante y funciones se recuerdan por servicio durante la sesión (aprobado con el diseñador).
  const [memo, setMemo] = useState<Partial<Record<ServiceKey, Memo>>>({ mobile: { variant: 'hybrid', features: ['push'] } })
  const [category, setCategory] = useState<CategoryKey>('other')
  const [tier, setTier] = useState<TierKey>('standard')
  const [design, setDesign] = useState<DesignKey>('standard')
  const [compliance, setCompliance] = useState<ComplianceKey>('none')
  const [touched, setTouched] = useState(false)
  const [announce, setAnnounce] = useState('')
  const serviceChanged = useRef(false)

  const svc = SERVICES.find((s) => s.key === service)!
  const cur = memo[service] ?? initialMemo(service)
  const variant = cur.variant
  const features = cur.features
  const variantDef = svc.variants.find((v) => v.key === variant) ?? svc.variants[0]
  const available = featuresFor(service)

  // Región: la fija el servidor por IP (no editable: un visitante de EE. UU. no ve la tarifa LATAM).
  // Mientras llega la respuesta no se muestran cifras que dependan de ella (sin CLS: placeholder 12ch).
  const [geo, setGeo] = useState<{ status: 'loading' | 'ready'; country: string }>(
    initialCountry === undefined ? { status: 'loading', country: '' } : { status: 'ready', country: initialCountry },
  )
  useEffect(() => {
    if (initialCountry !== undefined) return
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => ctrl.abort(), REGION_TIMEOUT_MS)
    fetch('/api/region', { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<{ country?: unknown }>) : { country: '' }))
      .then((d) => setGeo({ status: 'ready', country: typeof d.country === 'string' ? d.country : '' }))
      .catch(() => setGeo({ status: 'ready', country: '' })) // timeout / sin red: por idioma, sin aviso
      .finally(() => window.clearTimeout(timer))
    return () => { ctrl.abort(); window.clearTimeout(timer) }
  }, [initialCountry])

  const region = regionFromCountry(geo.country, locale)

  const result = useMemo(
    () => estimate({ region, service, variant, tier, category, design, compliance, features }),
    [region, service, variant, tier, category, design, compliance, features],
  )
  const loading = geo.status === 'loading'
  const range = `${formatUsd(result.low)} – ${formatUsd(result.high)}`
  const phased = result.weeks > PHASED_WEEKS
  const recurring = [...new Set(recurringFor(service, variant, features))]

  // Anuncio para lectores de pantalla: solo el rango, con debounce (el resto no es live).
  useEffect(() => {
    if (!touched || loading) return
    const id = window.setTimeout(() => {
      const head = serviceChanged.current ? `${t(`service.${service}`)}. ` : ''
      serviceChanged.current = false
      setAnnounce(head + th('live', { range, weeks: result.weeks }) + (phased ? ` ${th('livePhased')}` : ''))
    }, 400)
    return () => window.clearTimeout(id)
  }, [touched, loading, range, result.weeks, phased, service, t, th])

  // `estimate-complete`: el usuario tocó algo y el precio se asentó (1,2 s). Nunca en el montaje.
  useEffect(() => {
    if (!touched || loading) return
    const id = window.setTimeout(() => {
      track('estimate-complete', {
        usd_low: result.low, usd_high: result.high, weeks: result.weeks, hours: result.hours, maintenance_monthly: result.maintenanceMonthly,
        region, service, variant, tier, features_count: features.length,
        ...(svc.categories && { category }), ...(svc.design && { design }), ...(svc.compliance && { compliance }),
      })
    }, 1200)
    return () => window.clearTimeout(id)
  }, [touched, loading, result, region, service, variant, tier, category, design, compliance, features, svc])

  const pick = <K extends string>(field: string, set: (k: K) => void, extra?: Record<string, string>) => (k: K) => {
    setTouched(true); set(k); track('estimate-change', { field, value: k, ...extra })
  }
  const setMemoFor = (patch: Partial<Memo>) => setMemo((m) => ({ ...m, [service]: { ...(m[service] ?? initialMemo(service)), ...patch } }))
  const pickService = (s: ServiceKey) => {
    serviceChanged.current = true
    pick<ServiceKey>('service', setService)(s)
    setMemo((m) => (m[s] ? m : { ...m, [s]: initialMemo(s) }))
  }
  const toggle = (k: FeatureKey) => {
    const on = !features.includes(k)
    setTouched(true)
    setMemoFor({ features: on ? [...features, k] : features.filter((x) => x !== k) })
    track('estimate-feature', { feature: k, on, service })
  }

  const moreGroups: Group<string>[] = [
    ...(svc.categories ? [{ name: 'category', label: t('categoryLabel'), hint: t('categoryHint'), keys: CATEGORIES, value: category, set: pick('category', setCategory as (k: string) => void) }] : []),
    ...(svc.design ? [{ name: 'design', label: t('designLabel'), hint: t(`designHint.${design}`), keys: DESIGNS.map((key) => ({ key })), value: design, set: pick('design', setDesign as (k: string) => void) }] : []),
    ...(svc.compliance ? [{ name: 'compliance', label: t('complianceLabel'), hint: t(`complianceHint.${compliance}`), keys: COMPLIANCES.map((key) => ({ key })), value: compliance, set: pick('compliance', setCompliance as (k: string) => void) }] : []),
  ]
  const moreSummary = moreGroups.filter((g) => g.name !== 'category').map((g) => `${g.label}: ${t(`${g.name}.${g.value}`)}`).join(' · ')

  const handoff = (e: React.MouseEvent) => {
    e.preventDefault()
    track('estimate-cta-click', { usd_low: String(result.low), usd_high: String(result.high), weeks: String(result.weeks), service, variant })
    const detail = moreGroups.map((g) => ` · ${g.label}: ${t(`${g.name}.${g.value}`)}`).join('')
    const message = th('summary.text', {
      service: t(`service.${service}`),
      variant: svc.variants.length > 1 ? ` (${t(`variant.${variant}`)})` : '',
      tier: t(`tier.${tier}`), details: detail,
      features: features.length ? features.map((k) => t(`features.${k}`)).join(', ') : th('summary.none'),
      range, weeks: result.weeks, maintenance: formatUsd(result.maintenanceMonthly),
    })
    emitEstimate({ projectType: projectTypeFor(service), budget: budgetFor(result.low, result.high), message, source: 'estimator' })
  }

  const placeholder = <span className="est-ph" aria-hidden="true" />

  return (
    <div className="est-grid">
      <form className="card-light est-form" aria-label={th('formAria')} onSubmit={(e) => e.preventDefault()}>
        <noscript><p>{th('noscript')}</p></noscript>
        <fieldset aria-describedby="hint-service">
          <legend>{t('serviceLabel')}</legend>
          <div className="est-opts est-svc">
            {SERVICES.map(({ key }) => {
              const Icon = ICONS[key]
              return (
                <label className="seg" key={key}>
                  <input type="radio" name="service" value={key} checked={service === key} onChange={() => pickService(key)} />
                  <span><Icon size={22} strokeWidth={1.8} aria-hidden="true" />{t(`service.${key}`)}</span>
                </label>
              )
            })}
          </div>
          <p className="est-hint" id="hint-service">{t(`serviceHint.${service}`)}</p>
        </fieldset>

        <div className="est-dyn" key={service}>
          {svc.variants.length > 1 && (
            <fieldset aria-describedby="hint-variant">
              <legend>{t(`variantLabel.${service}`)}</legend>
              <div className="est-opts">
                {svc.variants.map(({ key }) => (
                  <label className="seg" key={key}>
                    <input type="radio" name="variant" value={key} checked={variant === key} onChange={() => { setTouched(true); setMemoFor({ variant: key }); track('estimate-change', { field: 'variant', value: key, service }) }} />
                    <span>{t(`variant.${key}`)}</span>
                  </label>
                ))}
              </div>
              <p className="est-hint" id="hint-variant">{t(`variantHint.${variant}`)}</p>
            </fieldset>
          )}

          <fieldset>
            <legend>{t('tierLabel')}</legend>
            <div className="est-opts est-tier">
              {TIERS.map((key) => (
                <label className="seg" key={key}>
                  <input type="radio" name="tier" value={key} checked={tier === key} onChange={() => pick<TierKey>('tier', setTier, { service })(key)} />
                  <span><b>{t(`tier.${key}`)}</b><small>{t(`tierHint.${service}.${key}`)}</small></span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>{t('featuresLabel')}<span className="est-count">{t('countOf', { n: features.length, total: available.length })}</span></legend>
            <div className="est-chips">
              {available.map(({ key }) => (
                <label className="chip" key={key}>
                  <input type="checkbox" name="features" value={key} checked={features.includes(key)} onChange={() => toggle(key)} />
                  <span>{t(`features.${key}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {moreGroups.length > 0 && (
            <details className="est-more">
              <summary><span>{t('moreLabel')}</span><small>{moreSummary}</small></summary>
              <div className="est-more-b">
                {moreGroups.map((g) => (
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
                    <p className="est-hint" id={`hint-${g.name}`}>{g.hint}</p>
                  </fieldset>
                ))}
              </div>
            </details>
          )}
        </div>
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
        <dl className="est-dl">
          <div><dt>{t('timelineLabel')}</dt><dd>~{result.weeks} {t('weeks')}</dd></div>
          <div><dt>{t('effortLabel')}</dt><dd>~{result.hours.toLocaleString('en-US')} {t('hours')}</dd></div>
          <div><dt>{t('maintenanceLabel')}</dt><dd>{loading ? placeholder : `${formatUsd(result.maintenanceMonthly)} ${t('perMonth')}`}</dd></div>
        </dl>
        {phased && <p className="est-note">{t('phasedNote')}</p>}
        <div className="est-sub">
          <h4>{t('stackLabel')}</h4>
          <ul className="est-stack">{variantDef.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        {recurring.length > 0 && (
          <div className="est-sub">
            <h4>{t('recurringLabel')}</h4>
            <ul className="est-rec">{recurring.map((k) => <li key={k}>{t(`recurring.${k}`)}</li>)}</ul>
          </div>
        )}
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
