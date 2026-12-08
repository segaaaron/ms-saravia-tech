import type { ServiceKey } from '@/lib/estimate'

// Puente cotizador → formulario de contacto. Los dos son islas cliente sin padre común, así que
// hablan por un CustomEvent de window (sin contexto global ni gestor de estado).
export type EstimateDetail = { projectType: string; budget: string; message: string; source: 'estimator' }

const EVENT = 'mss:estimate'

// Servicio → tipo de proyecto del formulario (valores de BUDGET/PROJECT_TYPE en /api/contact).
export const projectTypeFor = (s: ServiceKey) =>
  s === 'webapp' ? 'saas' : s === 'mobile' ? 'mobile' : s === 'agent' || s === 'automation' ? 'ai_agent' : 'other'

// Punto medio del rango → clave de presupuesto. Límites: <5.000, <15.000, <50.000 (el valor
// exacto cae en el tramo superior).
export const budgetFor = (low: number, high: number) => {
  const mid = (low + high) / 2
  return mid < 5000 ? 'lt5k' : mid < 15000 ? '5k_15k' : mid < 50000 ? '15k_50k' : '50k_plus'
}

export const emitEstimate = (d: EstimateDetail) => window.dispatchEvent(new CustomEvent<EstimateDetail>(EVENT, { detail: d }))

export function onEstimate(fn: (d: EstimateDetail) => void) {
  const h = (e: Event) => fn((e as CustomEvent<EstimateDetail>).detail)
  window.addEventListener(EVENT, h)
  return () => window.removeEventListener(EVENT, h)
}

