import type { StaticImageData } from 'next/image'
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
import contactPlatform from './contact-platform.webp'
import contactCubeDesign from './contact-module-design.webp'
import contactCubeEngineering from './contact-module-engineering.webp'
import contactCubeLaunch from './contact-module-launch.webp'

// Una sola imagen para los dos idiomas (solicitud 030): sin texto grabado; los rótulos van en HTML
// sobre la imagen (`LabeledImage`), con la geometría de `labels.ts` y el texto de `home.labels.*`.
//
// `labels` = clave en `labels.ts` / `home.labels`. Sin `labels`, la imagen aún lleva el texto grabado
// (en español) y se pinta tal cual.
// TODO(v2): rehechas pendientes de Codex: service-saas, service-apps, service-consulting, nearshore,
// observability, about y hero-story-5. Cuando lleguen, el cambio es solo de datos: reemplazar el
// archivo (mismo nombre) y añadir aquí `labels: '<clave>'` + su geometría en `labels.ts` y los
// textos en `home.labels.<clave>`.
export type Pic = { src: StaticImageData; labels?: string }
const pic = (src: StaticImageData, labels?: string): Pic => ({ src, labels })

export const homeImages = {
  hero: pic(heroPlatform, 'hero'),
  story: [pic(heroStory1, 'story1'), pic(heroStory2, 'story2'), pic(heroStory3, 'story3'), pic(heroStory4, 'story4'), pic(heroStory5)],
  services: [pic(serviceSaas), pic(serviceApps), pic(serviceAiAgents, 'agents'), pic(serviceConsulting)],
  nearshore: pic(nearshoreCall),
  observability: pic(observabilityMonitor),
  about: pic(aboutFounderDesk),
  contact: {
    platform: pic(contactPlatform),
    cubes: [pic(contactCubeDesign, 'cubeDesign'), pic(contactCubeEngineering, 'cubeEngineering'), pic(contactCubeLaunch, 'cubeLaunch')],
  },
}
