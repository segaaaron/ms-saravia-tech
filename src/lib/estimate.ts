// Calculadora de costo aproximado de apps. Lógica pura (sin UI, sin i18n).
// Tarifas competitivas frente a estudios pequeños y freelancers senior (investigación 2026-12-07,
// comunicacion-ia: Lemon.io Q3 2026, Clutch 2026, KOM Perú y Fencode México con precios públicos).
// Es un lead magnet, no una cotización vinculante. Estimación orientativa en USD.

// Catálogo de 7 servicios: comunicacion-ia/entregas/2026-12-07-038-precios/catalogo-po.md (§2-§9).

// local = mercados andinos y centroamericanos de menor costo; latam = resto de LATAM; europe = UE/EEE, Suiza y
// Balcanes; us = EE. UU./Canadá/UK. Decisión del dueño de producto 2026-12-07 (comunicacion-ia/entregas/2026-12-07-038-precios).
export type Region = 'local' | 'latam' | 'europe' | 'us'

const REGION_RATE: Record<Region, number> = { local: 14, latam: 18, europe: 30, us: 35 }
const EFFICIENCY = 0.7 // horas del modelo clásico × 0,7 (estudio con IA). Supuesto sin medir.
const HOURS_PER_WEEK = 30 // un fundador: ~30 h por semana para el proyecto activo
export const TIERS = ['basic', 'standard', 'advanced'] as const
export type TierKey = (typeof TIERS)[number]
type ByTier = readonly [basic: number, standard: number, advanced: number]

export const SERVICES = [
  { key: 'landing', categories: false, design: [0.8, 1, 1.4], compliance: null, care: { pct: 0.015, min: 1 }, minWeeks: 1,
    variants: [{ key: 'landing', hours: [36, 70, 120], featMult: 1, stack: ['Astro 7.4', 'Tailwind CSS 4.3', 'React 19.3'] }] },
  { key: 'website', categories: false, design: [0.8, 1, 1.4], compliance: null, care: { pct: 0.015, min: 2 }, minWeeks: 2,
    variants: [{ key: 'website', hours: [90, 180, 320], featMult: 1, stack: ['Astro 7.4', 'Next.js 16.5', 'React 19.3', 'Tailwind CSS 4.3'] }] },
  { key: 'ecommerce', categories: false, design: [0.85, 1, 1.3], compliance: null, care: { pct: 0.015, min: 3 }, minWeeks: 2,
    variants: [
      { key: 'shopify', hours: [80, 180, 380], featMult: 1, stack: ['Shopify'] },
      { key: 'custom', hours: [160, 340, 700], featMult: 1, stack: ['Next.js 16.5', 'React 19.3', 'Stripe SDK 23.2', 'PostgreSQL 19', 'Supabase JS 2.120'] },
    ] },
  { key: 'webapp', categories: true, design: [0.9, 1, 1.2], compliance: [0, 60, 260], care: { pct: 0.015, min: 4 }, minWeeks: 4,
    variants: [{ key: 'webapp', hours: [260, 560, 1100], featMult: 1, stack: ['Next.js 16.5', 'React 19.3', 'PostgreSQL 19', 'Supabase JS 2.120', 'Stripe SDK 23.2'] }] },
  { key: 'mobile', categories: true, design: [0.9, 1, 1.2], compliance: [0, 70, 320], care: { pct: 0.015, min: 4 }, minWeeks: 6,
    variants: [
      { key: 'hybrid', hours: [300, 600, 1150], featMult: 1, stack: ['Flutter 3.50 · Dart 3.14', 'React Native 0.88', 'Expo SDK 58', 'PostgreSQL 19'] },
      { key: 'ios', hours: [330, 660, 1265], featMult: 1.1, stack: ['Swift 6.4', 'PostgreSQL 19'] },
      { key: 'android', hours: [330, 660, 1265], featMult: 1.1, stack: ['Kotlin 2.5', 'Jetpack Compose 1.13', 'PostgreSQL 19'] },
      { key: 'native', hours: [450, 900, 1725], featMult: 1.5, stack: ['Swift 6.4', 'Kotlin 2.5', 'Jetpack Compose 1.13', 'PostgreSQL 19'] },
    ] },
  { key: 'agent', categories: false, design: null, compliance: [0, 20, 120], care: { pct: 0.03, min: 3 }, minWeeks: 2,
    variants: [
      { key: 'faq', hours: [50, 110, 200], featMult: 1, stack: ['Claude Haiku 5.5 / Sonnet 5.5', 'Vercel AI SDK 7.1', 'Next.js 16.5'] },
      { key: 'rag', hours: [120, 280, 560], featMult: 1, stack: ['Claude Sonnet 5.5', 'LangGraph 1.7', 'Vercel AI SDK 7.1', 'PostgreSQL 19'] },
      { key: 'actions', hours: [160, 360, 720], featMult: 1, stack: ['Claude Agent SDK', 'LangGraph 1.7', 'MCP 2026-07-28', 'Claude Sonnet 5.5 / Opus 5.5'] },
    ] },
  { key: 'automation', categories: false, design: null, compliance: [0, 10, 60], care: { pct: 0.02, min: 2 }, minWeeks: 1,
    variants: [
      { key: 'rules', hours: [30, 90, 200], featMult: 1, stack: ['n8n 3.4', 'PostgreSQL 19'] },
      { key: 'withAi', hours: [42, 126, 280], featMult: 1, stack: ['n8n 3.4', 'Claude Haiku 5.5 / Sonnet 5.5', 'PostgreSQL 19'] },
    ] },
] as const satisfies readonly {
  key: string; categories: boolean; design: ByTier | null; compliance: ByTier | null
  care: { pct: number; min: number }; minWeeks: number
  variants: readonly { key: string; hours: ByTier; featMult: number; stack: readonly string[] }[]
}[]
export type ServiceKey = (typeof SERVICES)[number]['key']
export type VariantKey = (typeof SERVICES)[number]['variants'][number]['key']

// Solo webapp y mobile. 'saas' sale (ahora es un servicio) y con él el multiplicador 0,4.
export const CATEGORIES = [
  { key: 'other', mult: 1.0 }, { key: 'booking', mult: 1.05 }, { key: 'fitness', mult: 1.1 },
  { key: 'education', mult: 1.1 }, { key: 'ecommerce', mult: 1.2 }, { key: 'social', mult: 1.25 },
  { key: 'healthcare', mult: 1.3 }, { key: 'fintech', mult: 1.35 }, { key: 'marketplace', mult: 1.4 },
  { key: 'ondemand', mult: 1.45 },
] as const
export type CategoryKey = (typeof CATEGORIES)[number]['key']

export const DESIGNS = ['template', 'standard', 'premium'] as const // índice 0/1/2 de service.design
export type DesignKey = (typeof DESIGNS)[number]
export const COMPLIANCES = ['none', 'standard', 'regulated'] as const // índice 0/1/2 de service.compliance
export type ComplianceKey = (typeof COMPLIANCES)[number]

// Horas por servicio. Un servicio sin entrada no muestra la función.
export const FEATURES = [
  { key: 'payments', hours: { webapp: 60, mobile: 80 } },
  { key: 'socialLogin', hours: { webapp: 25, mobile: 30 } },
  { key: 'teams', hours: { webapp: 60, mobile: 40 } },
  { key: 'realtime', hours: { webapp: 70, mobile: 90 } },
  { key: 'maps', hours: { webapp: 45, mobile: 60 } },
  { key: 'push', hours: { mobile: 30 } },
  { key: 'media', hours: { webapp: 35, mobile: 50 } },
  { key: 'admin', hours: { webapp: 50, mobile: 90 } },
  { key: 'analytics', hours: { webapp: 40, mobile: 30, agent: 20 } },
  { key: 'ai', hours: { ecommerce: 40, webapp: 90, mobile: 100 } },
  { key: 'iot', hours: { mobile: 110 } },
  { key: 'offline', hours: { mobile: 70 } },
  { key: 'integration', hours: { website: 20, ecommerce: 40, webapp: 40, mobile: 40, agent: 30, automation: 15 } },
  { key: 'i18n', hours: { landing: 8, website: 20, ecommerce: 25, webapp: 30, mobile: 30, agent: 15 } },
  { key: 'cms', hours: { landing: 16 } },
  { key: 'blog', hours: { website: 20 } },
  { key: 'booking', hours: { landing: 12, website: 20 } },
  { key: 'members', hours: { website: 40 } },
  { key: 'migration', hours: { website: 20, ecommerce: 30 } },
  { key: 'whatsapp', hours: { agent: 30 } },
  { key: 'voice', hours: { agent: 60 } },
  { key: 'handoff', hours: { agent: 16 } },
  { key: 'selfHost', hours: { automation: 8 } },
  { key: 'monitoring', hours: { automation: 12 } },
] as const satisfies readonly { key: string; hours: Partial<Record<ServiceKey, number>> }[]
export type FeatureKey = (typeof FEATURES)[number]['key']

// Funciones marcadas al elegir el servicio (el usuario puede quitarlas).
export const DEFAULT_FEATURES: Record<ServiceKey, readonly FeatureKey[]> = {
  landing: [], website: [], ecommerce: [], webapp: ['payments'], mobile: ['push'], agent: [], automation: [],
}
// Más de este número de semanas: mostrar estimator.phasedNote.
export const PHASED_WEEKS = 24

const featureHours = (f: (typeof FEATURES)[number], s: ServiceKey): number | undefined =>
  (f.hours as Partial<Record<ServiceKey, number>>)[s]
export const featuresFor = (s: ServiceKey) => FEATURES.filter((f) => featureHours(f, s) !== undefined)

// Costes mensuales que paga el cliente (informativo, fuera del precio). Textos en estimator.recurring.*
export type RecurringKey = 'hosting' | 'domain' | 'shopify' | 'stripe' | 'stores' | 'aiApi' | 'whatsapp' | 'voice' | 'n8n'
export function recurringFor(s: ServiceKey, v: VariantKey, features: readonly FeatureKey[]): RecurringKey[] {
  const out: RecurringKey[] = []
  if (s === 'landing' || s === 'website') out.push('hosting', 'domain')
  if (v === 'shopify') out.push('shopify')
  if (v === 'custom' || s === 'webapp') out.push('hosting', 'stripe')
  if (s === 'mobile') out.push('stores', 'hosting')
  if (s === 'automation') out.push('n8n')
  if (s === 'agent' || v === 'withAi' || features.includes('ai')) out.push('aiApi')
  if (features.includes('whatsapp')) out.push('whatsapp')
  if (features.includes('voice')) out.push('voice')
  return out
}

export type EstimateInput = {
  region: Region; service: ServiceKey; variant: VariantKey; tier: TierKey
  category: CategoryKey; design: DesignKey; compliance: ComplianceKey; features: readonly FeatureKey[]
}
export type EstimateResult = { low: number; high: number; hours: number; weeks: number; maintenanceMonthly: number }

const round = (n: number, step: number) => Math.round(n / step) * step

export function estimate(i: EstimateInput): EstimateResult {
  const svc = SERVICES.find((s) => s.key === i.service) ?? SERVICES[0]
  const variant = svc.variants.find((v) => v.key === i.variant) ?? svc.variants[0]
  const t = TIERS.indexOf(i.tier)
  const cat = svc.categories ? (CATEGORIES.find((c) => c.key === i.category)?.mult ?? 1) : 1
  const design = svc.design ? svc.design[DESIGNS.indexOf(i.design)] : 1
  const comp = svc.compliance ? svc.compliance[COMPLIANCES.indexOf(i.compliance)] : 0
  const feat = i.features.reduce((sum, k) => {
    const f = FEATURES.find((x) => x.key === k)
    return sum + ((f && featureHours(f, svc.key)) ?? 0)
  }, 0)
  const hours = Math.round(((variant.hours[t] * cat + feat * variant.featMult) * design + comp) * EFFICIENCY)
  const rate = REGION_RATE[i.region]
  const mid = hours * rate
  const step = mid < 3000 ? 100 : mid < 15000 ? 500 : 1000
  const low = round(mid * 0.78, step)
  let high = round(mid * 1.12, step)
  if (high <= low) high = low + step
  return {
    low, high, hours,
    weeks: Math.max(svc.minWeeks, Math.ceil(hours / HOURS_PER_WEEK)),
    maintenanceMonthly: round(Math.max(svc.care.min, hours * svc.care.pct) * rate, 5),
  }
}

// Región de precios determinada por PAÍS (geo por IP en el server). USA/Canadá/UK (y territorios
// USD) → 'us'; países de LATAM → 'latam'; fuera de esas regiones o desconocido → fallback por
// locale. Así un usuario de USA/Canadá/UK NO puede ver los precios de LATAM (mercados target de
// alto valor comparten la tarifa US).
const US_COUNTRIES = new Set(['US', 'CA', 'GB', 'PR', 'GU', 'VI', 'AS', 'MP'])
const EUROPE_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT',
  'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'CH', 'AD', 'MC', 'SM', 'VA', 'AL', 'BA', 'ME',
  'MK', 'RS', 'XK', 'UA', 'MD',
])
const LOCAL_COUNTRIES = new Set(['BO', 'PE', 'PY', 'EC', 'VE', 'GT', 'HN', 'SV', 'NI', 'CU'])
const LATAM_COUNTRIES = new Set(['MX', 'CO', 'CL', 'AR', 'UY', 'CR', 'PA', 'DO', 'BR'])

export function regionFromCountry(country?: string | null, locale?: string): Region {
  const c = (country || '').toUpperCase()
  if (US_COUNTRIES.has(c)) return 'us'
  if (EUROPE_COUNTRIES.has(c)) return 'europe'
  if (LOCAL_COUNTRIES.has(c)) return 'local'
  if (LATAM_COUNTRIES.has(c)) return 'latam'
  return locale === 'es' ? 'latam' : 'us'
}

/** Formatea USD sin decimales: 45000 → "$45,000". */
export function formatUsd(n: number): string {
  return '$' + n.toLocaleString('en-US')
}
