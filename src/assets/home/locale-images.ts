import heroPlatform from './hero-platform.webp'
import heroStory1 from './hero-story-1-idea.webp'
import heroStory2 from './hero-story-2-design.webp'
import heroStory3 from './hero-story-3-build.webp'
import heroStory4 from './hero-story-4-launch.webp'
import heroStory5 from './hero-story-5-scale.webp'
import serviceSaas from './service-saas.webp'
import serviceApps from './service-apps.webp'
import serviceAiAgents from './service-ai-agents.webp'
import serviceConsulting from './service-consulting.webp'
import nearshoreCall from './nearshore-call.webp'
import observabilityMonitor from './observability-monitor.webp'
import aboutFounderDesk from './about-founder-desk.webp'

// Único punto donde una imagen cambia por idioma: las que llevan texto grabado en el dibujo.
// Las demás (capturas de proyectos y demos, ornamentos) se importan directo en su componente.
// Cuando lleguen las versiones `-en` corregidas (solicitud 029): añadir los archivos a esta
// carpeta, importarlos arriba y sustituirlos en `en`. Nada más cambia.
const es = {
  hero: heroPlatform,
  story: [heroStory1, heroStory2, heroStory3, heroStory4, heroStory5],
  services: [serviceSaas, serviceApps, serviceAiAgents, serviceConsulting],
  nearshore: nearshoreCall,
  observability: observabilityMonitor,
  about: aboutFounderDesk,
}

// TODO(029): las `-en` fueron rechazadas por el director; mientras tanto /en usa las españolas.
const en: typeof es = { ...es }

export const homeImages = (locale: string) => (locale === 'es' ? es : en)
