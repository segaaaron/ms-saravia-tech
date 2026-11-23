// `color` en los hex v3 "Plano vivo" (docs/diseno/direccion-visual-v3-2026-11-22.md § 1),
// mismo mapeo por caso que PROJECT_COLORS en Work.tsx: Yasmin Medrano → sky (web), Valhalla
// Resume → lime (IA), NOVA → coral (móvil). Antes tenían violet/cyan/magenta (tema oscuro v1).
export const projects = [
  {
    id: 'yasmin',
    title: 'Yasmin Medrano',
    category: 'Aesthetic Medical Clinic',
    desc: 'Complete digital presence for a premium aesthetic medicine practice.',
    url: 'https://yasminmedrano.com',
    status: 'live' as const,
    color: '#5BC0FF',
  },
  {
    id: 'readycv',
    title: 'Valhalla Resume',
    category: 'AI Resume Builder',
    desc: 'AI-powered resume builder helping professionals land their dream jobs.',
    url: 'https://www.valhallaresume.com',
    status: 'live' as const,
    color: '#C5F23A',
  },
  {
    id: 'nova',
    title: 'NOVA Nutrition',
    category: 'iOS & Android App',
    desc: 'Smart nutrition tracking powered by AI. Coming soon.',
    url: null,
    status: 'soon' as const,
    color: '#FF6A3D',
  },
] as const

export type Project = (typeof projects)[number]
