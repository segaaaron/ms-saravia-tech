import { getTranslations } from 'next-intl/server'
import { Section, SectionHead } from './primitives'
import EstimatorPanel from './EstimatorPanel'

// Cotizador de la portada. Servidor: solo el marco; la región (geo por IP) se resuelve en cliente
// contra /api/region para que el render de la portada no dependa de headers() ni de fetch.
// `standalone` (/estimate): sin cabecera de sección, el h1 lo pone la página; `initialCountry` viene del servidor.
// id="estimate": ancla de producción (menú, FAQ, interiores).
export default async function EstimatorSection({ standalone = false, initialCountry }: { standalone?: boolean; initialCountry?: string }) {
  const [t, tEst] = await Promise.all([getTranslations('home.estimator'), getTranslations('estimator')])
  return (
    <Section id="estimate" labelledBy={standalone ? 'estimate-title' : 'est-title'} className="estimator">
      <div className="wrap">
        {!standalone && (
          <SectionHead id="est-title" eyebrow={t('eyebrow')} title={tEst('title')}>
            <p>{tEst('subtitle')}</p>
          </SectionHead>
        )}
        <EstimatorPanel initialCountry={initialCountry} />
      </div>
    </Section>
  )
}
