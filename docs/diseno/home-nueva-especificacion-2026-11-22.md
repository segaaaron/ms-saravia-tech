# Entrega del director de diseño: home nueva desde cero para el artifact de Claude Design (v3 «Plano vivo»)

Todo esto es una aproximación sin validar: no hay prueba con personas, ni axe o Lighthouse, ni captura real todavía.

**Lo que no pude hacer:** no dirigí a `equipo:disenador`. No tengo herramienta para invocar agentes, como ya pasó en el lote 6 (`docs/registro-de-aprendizaje.md:71`). Escribí yo la especificación completa para no bloquearte. Cuando la publiques, la captura tiene que revisarla `equipo:revisor-ui`, no quien la diseñó.

**Archivos que toqué** (solo docs, ningún código):
- `docs/diseno/direccion-visual-v3-2026-11-22.md`: añadí la sección 10, que registra la decisión de usar nanobanana y la regla de imagen.
- `docs/registro-de-aprendizaje.md`: añadí la fila del lote 7.

### 0. Dirección y discrepancias (cada una se dice una vez)

**Dirección recomendada: «El agente a la vista».** La página demuestra la ingeniería haciéndola funcionar. El hero ejecuta de verdad un agente sobre una foto de estudio de su propia arquitectura. Lo atrevido va en un solo sitio [fd · «Spend your boldness in one place»]; el resto queda tranquilo: porcelana, Mona Sans expandida y capturas reales.

**Descarté «Estudio de producto»** (heros con dispositivos al estilo Apple). El primer plano sería un aparato y no el trabajo [taste · «the hero is the work, not a mood»], y cualquier agencia puede hacerlo.

**Choques con reglas:**
1. **Imágenes generadas.** La v3 (sección 3) decía que no hacían falta y fijaba Gemini por Chrome. Ahora el dueño decide nanobanana: lo acato y lo registré. El riesgo es caer en imagen de ambiente o de stock [taste · sección 6 «Never»]. Lo mitigo con una regla: **cada imagen generada sostiene o enmarca una cosa real**.
   - Las pantallas salen apagadas, en negro plano, y encima va la captura real.
   - No se generan trabajos de clientes, personas, robots, cerebros ni redes de nodos.
2. **Bucles y animación infinita.** `taste-skill` pide bucles de tarjeta que se repiten cada 2,5 a 4 s. La regla R5 del proyecto prohíbe la animación infinita. Manda R5: 2 iteraciones, reposo, y vuelve a empezar al pasar el ratón o al enfocar.
3. **Violeta.** `taste-skill` prohíbe el violeta; el índigo `#4F46E5` de R2 es de esa familia. Manda R2, decisión del dueño (`docs/CONTEXT.md:132`). No hay ninguna superficie lavanda.
4. **Contactos `.example`** [taste · regla 9]. Se usa el email público real que ya está en el sitio (`src/content/socials.ts:11`), porque manda el contenido del proyecto.
5. **Trabajo de clientes.** Va sin imagen: no hay permiso para capturar Yasmin Medrano ni Valhalla Resume (v3, sección 7). Usarlo sería inventar el trabajo de un cliente (R9, taste sección 6).

### 1. Sistema (puerta previa a dibujar: cumplida)

**Colores:**

| Uso | Token y hex |
|---|---|
| Fondo de página | `porcelain #F6F7FA` |
| Superficie | `white #FFFFFF` |
| Texto principal | `ink-900 #1B1940` |
| Único texto secundario | `ink-600 #4A4766` |
| Solo bordes de control, nunca texto | `ink-400 #7C7898` |
| Línea decorativa | `line #E3E6EE` |
| CTA y pie | `indigo-600 #4F46E5` |
| Hover y foco | `indigo-700 #4338CA` |

- **Colores de servicio, de campo:** sky `#5BC0FF`, coral `#FF6A3D`, lime `#C5F23A`, sun `#FFC83D`.
- **Colores de servicio, de texto:** sky-800 `#075985`, coral-700 `#B4380F`, lime-800 `#3F6212`, sun-800 `#92400E`.
- **Estados:** error-700 `#B42318`, success-800 `#166534`.
- **Contrastes ya medidos** (v3 sección 1.2): ink-900 sobre lime 12,81, sobre sun 10,78 y sobre coral 5,86; blanco sobre indigo 6,29.
- **Prohibido:** texto blanco sobre coral, índigo sobre sky o sobre coral, cualquier degradado, cristal, desenfoque, crema o fondo casi negro [fd · rasgos 1, 2 y 4].

**Tipo.** Mona Sans variable de Google Fonts, con ejes `wdth` 75–125 y `wght` 200–900. La anchura hace el contraste [fd · «one family or two»].

| Token | Tamaño | Anchura / peso | Tracking / interlínea |
|---|---|---|---|
| display-xl | 64 | wdth 120 / 640 | −0,035em / 1,0 |
| display-l | 48 | wdth 120 / 620 | −0,03em |
| display-m | 36 | wdth 118 / 600 | — |
| title | 20 | 600 | — |
| lead | 20 (17 a 390) | — | 1,55 |
| body | 16 | — | 1,6 |
| small | 14 | 500 | — |
| code | 13 | `ui-monospace`, solo dentro de registros reales | — |

- **Móvil (menos de 600 px):** h1 a 36 px con wdth 110. Sin regla: propuesta a validar con el h1 en español a 320 px.
- **Sin eyebrows y sin MAYÚSCULAS en etiquetas** [fd · rasgo 5]. Sin flechas `→`. Ninguna palabra resaltada en el h1 [fd].

**Medidas y forma:**
- Espaciado (múltiplos de 4): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Contenedor de 1216 px (112 px de margen a 1440, 20 px a 390), 12 columnas con 24 px de separación.
- Padding de sección: 128 px en escritorio, 72 px en móvil.
- Radios: xs 4 (chips), sm 8 (inputs), md 10 (botones), lg 14 (paneles), xl 24 (campos de color).
- Sombras:
  - `shadow-1`: `0 1px 2px rgb(27 25 64/.06)`
  - `shadow-2`: `0 12px 32px -12px rgb(27 25 64/.18)`
  - `shadow-cta`: `0 8px 20px -8px rgb(79 70 229/.45)`
- Iconos: Lucide con trazo 1,75 (Check, ChevronDown, Globe, Menu, X, Loader2, AlertCircle).

**Movimiento:**
- Duraciones: dur-1 120, dur-2 200, dur-3 320, dur-4 560, dur-5 900 ms.
- Curvas:
  - `ease-out`: `cubic-bezier(.16,1,.3,1)`
  - `ease-standard`: `cubic-bezier(.2,0,0,1)`
  - `ease-drawer`: `cubic-bezier(.22,1,.36,1)`
- Solo se anima `transform` y `opacity` (R5).
- **Movimiento reducido:** todo queda en su pose final desde el primer pintado. Las cifras cambian al instante, sin pin y sin escalas [web · prefers-reduced-motion].
- **Sin JS:** la pose final está en el HTML.
- **No hay apariciones al hacer scroll** en ninguna sección [taste · sección 6 «no reveal, fade-in or parallax»; fd · «fade-and-slide-up… reads as AI-generated»].

**Interacción base:**
- Botón: hover a indigo-700 en dur-1; al pulsar, escala 0,98 en dur-1; foco con anillo de 2 px indigo-700 y 2 px de separación.
- Enlaces: el subrayado se dibuja con scaleX 0→1 desde la izquierda, en dur-2 con ease-standard [taste · regla 5].
- **Un solo CTA índigo relleno por vista**; el botón del nav es de contorno (v2, sección 4.5.2).

### 2. Estructura de secciones (home: artboards de 1440 y 390, una sección por pantalla [taste · regla 3])

| # | Sección | Pantallas | Campo de color | Visual | Movimiento |
|---|---|---|---|---|---|
| 0 | Nav fija (porcelana sólida; gana `shadow-1` al hacer scroll) | — | — | — | — |
| 1 | Hero | 1 | lime | IMG-01 más el panel de registro en vivo | **Momento 1** (carga orquestada) |
| 2 | Servicios | 1 | color del servicio activo | IMG-02, IMG-03, diagrama vivo, IMG-04 | intercambio al pasar el ratón o enfocar |
| 3 | Trabajo | 1 | sky, lime, coral (bandas) | tipográfico, sin imagen | subrayado al pasar el ratón |
| 4 | Demos | 1–2 | ninguno | 5 capturas reales en marcos | zoom 1,03 al pasar el ratón |
| 5 | Proceso | 2 (pin en escritorio) | ninguno | tablero del proyecto en HTML | **Momento 2** |
| 6 | Quién lo construye | 1 | coral | monograma MS | ninguno |
| 7 | Estimador | 1 | sun | tarjeta blanca interactiva | cifra que rueda (momento de firma) |
| 8 | FAQ (6 preguntas, visibles, R7) | 1 | ninguno | — | apertura de `<details>` |
| 9 | Contacto | 1 | ninguno | formulario y estados | envío, check y confirmación |
| 10 | Pie | — | indigo | — | ninguno |

Pulido extra, por orden: hero, resultado del estimador, éxito del formulario.

### 3. Copy final (en / es)

**Nav**
- en: «MS Tech Stack» · Services · Work · Demos · Process · Nearshore · Estimate · ES · [Start your project]
- es: Servicios · Trabajo · Demos · Proceso · Nearshore · Cotizar · EN · [Inicia tu proyecto]

**1 · Hero**
- **h1**
  - en: «SaaS, mobile apps and AI agents, built by senior engineers.»
  - es: «SaaS, apps móviles y agentes de IA, hechos por ingenieros senior.»
- **Lead**
  - en: «For startups and growing companies in the US, Canada and Latin America. A US-registered LLC, founder-led, with 8+ years taking software to production. You get a reply within 24 hours.»
  - es: «Para startups y empresas en crecimiento de EE. UU., Canadá y Latinoamérica. Una LLC registrada en EE. UU., dirigida por su fundador, con más de 8 años llevando software a producción. Te respondemos en 24 horas.»
- **Botones:** [Start your project] relleno más el enlace subrayado «Estimate my app» / [Inicia tu proyecto] más «Cotiza tu app».
- **Panel (cabecera):** «Example run: booking assistant» / «Ejecución de ejemplo: asistente de reservas».
- **Estado del panel:** «Running 1.4 s» → «Done in 3.8 s», con la cifra real del tiempo transcurrido (es: «Ejecutando 1,4 s» → «Listo en 3,8 s»). Botón «Run again» / «Repetir».
- **Registro del panel** (mono 13 px, ink-900 con la hora en ink-600; en español, solo cambian las cadenas entre comillas):
  ```
  09:41:07  trigger   whatsapp.message  "Can I move Thursday to Friday?"
  09:41:07  retrieve  policies/rescheduling.md  3 chunks
  09:41:08  model     intent=reschedule  confidence=high
  09:41:08  tool      calendar.find_slots(day="fri")  3 open
  09:41:09  tool      booking.update(key="idem_7f3a")  ok
  09:41:09  reply     "Done. You're booked Friday 10:30. Reply 'change' to pick another time."
  ```
  En español, el mensaje es «¿Puedo mover mi cita del jueves al viernes?» y la respuesta «Listo. Quedaste el viernes a las 10:30. Responde 'cambiar' para elegir otra hora.».
- **Chips sobre las capas del render:**
  - en: Trigger · Knowledge and model · Tools · Reply
  - es: Disparador · Conocimiento y modelo · Herramientas · Respuesta
- `aria-label` del panel: «Example agent run: trigger, retrieval, model, tools, reply».

**2 · Servicios**
- **h2:** «What we build, from first commit to production» / «Lo que construimos, del primer commit a producción».
- **Fila 1 · SaaS development** / Desarrollo SaaS (sky)
  - en: «Multi-tenant platforms with subscription billing, from MVP to enterprise.» Stack: Next.js, Node.js, PostgreSQL, Stripe. Enlace: «See SaaS development».
  - es: «Plataformas multi-tenant con cobro por suscripción, del MVP a nivel empresa.» Enlace: «Ver desarrollo SaaS».
- **Fila 2 · Mobile apps** / Apps móviles (coral)
  - en: «Native and cross-platform apps for iOS and Android, shipped to both stores.» Stack: Swift, Kotlin, React Native, Expo. Enlace: «See mobile apps».
  - es: «Apps nativas y multiplataforma para iOS y Android, publicadas en ambas tiendas.» Enlace: «Ver apps móviles».
- **Fila 3 · AI agents and automation** / Agentes de IA y automatización (lime)
  - en: «Assistants grounded in your data that take real actions in your tools, with evals on every change.» Stack: Claude, OpenAI, LangChain, Python. Enlace: «See AI agents».
  - es: «Asistentes basados en tus datos que actúan en tus herramientas, con evaluaciones en cada cambio.» Enlace: «Ver agentes de IA».
  - Diagrama: Question → Search your docs → Model → Calendar / CRM / Email. En español: Pregunta → Busca en tus documentos → Modelo → Calendario / CRM / Correo.
- **Fila 4 · Tech consulting** / Consultoría técnica (sun)
  - en: «Architecture reviews, fractional CTO and team mentoring for the codebase you already have.» Stack: Architecture, Code review, DevOps, Team training. Enlace: «See tech consulting».
  - es: «Revisión de arquitectura, CTO fraccional y mentoría de equipo sobre el código que ya tienes.» Enlace: «Ver consultoría».
- El stack se escribe como texto separado por comas: nada de logos [autocrítica · punto 10] ni puntos medios [fd · rasgo 5].

**3 · Trabajo**
- **h2:** «Client work, live and in progress» / «Proyectos de clientes, en línea y en curso».
- **Yasmin Medrano** (sky)
  - en: «Aesthetic medicine clinic» · «Website, treatments catalog and consultation booking». Estado «Live». Enlaces «Read the case» y «Visit the site».
  - es: «Clínica de medicina estética» · «Sitio, catálogo de tratamientos y reserva de consultas». Estado «En línea». Enlaces «Leer el caso» y «Ver el sitio».
- **Valhalla Resume** (lime)
  - en: «AI resume builder» · «An AI-powered resume builder, designed and engineered end to end.» Mismos enlaces.
  - es: «Creador de CV con IA» · «Un creador de currículums con IA, diseñado y construido de punta a punta.»
- **NOVA Nutrition** (coral)
  - en: «iOS and Android app» · «AI nutrition tracking with personalized meal plans.» Estado «In development», sin enlace (nada de enlaces muertos).
  - es: «App para iOS y Android» · «Seguimiento nutricional con IA y planes de comida personalizados.» Estado «En desarrollo».
- Sin año: no está verificado en `projects.ts`.

**4 · Demos**
- **h2:** «Open a live demo» / «Abre una demo en vivo».
- **Texto:**
  - en: «Working products we built to show the craft. Each one runs in your browser.»
  - es: «Productos funcionando que construimos para mostrar el oficio. Cada uno corre en tu navegador.»
- **Marcos:** cada uno lleva en la barra la URL `ms-tech-stack.cloud/demos/<slug>` y un `aria-label` del tipo «Open the VESPER dashboard demo» / «Abrir la demo del panel de VESPER». No hay pie de foto [taste · regla 1].
- **Demos:** VESPER dashboard, AURA (skin clinic), PULSE (gym SaaS), VESPER store, SAVERA GT (hypercar).
- **Botón:** [See all demos] / [Ver todas las demos], de contorno.

**5 · Proceso** (los números se justifican: es una secuencia real [fd · «numbered markers only if sequence»])
- **h2:** «How a project runs, week by week» / «Cómo avanza un proyecto, semana a semana».
- **Pasos (en):**
  1. Discovery: «We go deep on your goals and requirements, then fix scope and success criteria.»
  2. Design: «UI, system architecture and a technical spec. You see it before we build it.»
  3. Build: «Weekly releases you can click, with daily updates.»
  4. Launch: «QA, performance work and deployment.»
  5. Scale: «Monitoring, support and a feature roadmap as you grow.»
- **Pasos (es):**
  1. Descubrimiento: «Entendemos objetivos y requisitos, y fijamos alcance y criterios de éxito.»
  2. Diseño: «Interfaz, arquitectura y especificación técnica. Lo ves antes de construirlo.»
  3. Construcción: «Entregas semanales que puedes probar, con avances diarios.»
  4. Lanzamiento: «QA, rendimiento y despliegue.»
  5. Escala: «Monitoreo, soporte y hoja de ruta mientras creces.»
- **Tarjeta del tablero:** «Your project» / «Tu proyecto». Su checklist añade una línea por paso:
  - en: Scope and success criteria · UI and architecture approved · Weekly release you can click · QA and performance pass · Monitoring and roadmap
  - es: Alcance y criterios de éxito · Interfaz y arquitectura aprobadas · Entrega semanal para probar · QA y rendimiento revisados · Monitoreo y hoja de ruta

**6 · Quién lo construye**
- **h2:** «You work with the engineer who builds it» / «Trabajas con el ingeniero que lo construye».
- **Cuerpo:**
  - en: «MS Tech Stack is a founder-led studio. A senior engineer and systems architect runs every project: no sales layer, no hand-off to an outsourced team. Same-timezone collaboration, under US contracts.»
  - es: «MS Tech Stack es un estudio dirigido por su fundador. Un ingeniero senior y arquitecto de sistemas lleva cada proyecto: sin capa comercial ni traspaso a un equipo externo. Colaboración en tu zona horaria, con contratos de EE. UU.»
- **Lista de definición `<dl>`** (no cifra grande con etiqueta pequeña [fd · principios]):

  | en | es |
  |---|---|
  | Company: US-registered LLC | Empresa: LLC registrada en EE. UU. |
  | Experience: 8+ years of iOS and web engineering | Experiencia: más de 8 años en iOS y web |
  | In production: 2 products live | En producción: 2 productos en línea |
  | Reply time: within 24 hours | Respuesta: en 24 horas |
  | Contracts: standard terms, NDA on request | Contratos: estándar, NDA si lo pides |

- **Visual:** monograma «MS» en ink-900 sobre campo coral, mientras falta la foto del fundador (v3, sección 7). No se genera ningún retrato.

**7 · Estimador**
- **h2:** «What would your app cost?» / «¿Cuánto costaría tu app?».
- **Texto:** «A ballpark in USD, in seconds. No signup.» / «Un rango en USD, en segundos. Sin registro.».
- **Chips** (radiogroup; las cifras son los rangos de EE. UU. fijados por el dueño, `docs/CONTEXT.md`):

  | Chip (en / es) | Rango (en) | Rango (es) |
  |---|---|---|
  | Landing page / Landing page | $1,500 – $2,500 | US$1.500 – US$2.500 |
  | SaaS, standard (activo por defecto) / SaaS estándar | $15,000 – $21,000 | US$15.000 – US$21.000 |
  | Basic AI agent / Agente de IA básico | $3,500 – $10,000 | US$3.500 – US$10.000 |

- **Etiqueta:** «Typical range in the United States. The full estimator adjusts to your region.» / «Rango típico en EE. UU. El estimador completo se ajusta a tu región.»
- **Nota:** «Ballpark only. The final price depends on scope, design and integrations.» / «Solo orientativo. El precio final depende del alcance, el diseño y las integraciones.»
- **Botón:** [Estimate my app] / [Cotiza tu app], relleno. Es el único CTA relleno de esta vista.

**8 · FAQ**
- **h2:** «Questions before you write to us» / «Preguntas antes de escribirnos».
- Las 6 preguntas y respuestas van literales de `src/content/faq.ts`, en y es, por SEO y FAQPage (R7).

**9 · Contacto**
- **h2:** «Tell us what you're building» / «Cuéntanos qué estás construyendo».
- **Texto:**
  - en: «We reply within 24 hours. The first consultation is free, with no long-term contracts.»
  - es: «Respondemos en 24 horas. La primera consulta es gratis y sin contratos de largo plazo.»
- **Confianza** (con icono Check):
  - en: US-registered LLC · Standard contracts, NDA on request · Senior-led: you talk to the engineer · Same-timezone collaboration
  - es: LLC registrada en EE. UU. · Contratos estándar, NDA si lo pides · Liderado por senior: hablas con el ingeniero · Colaboración en tu zona horaria
- **Campos:**
  - Full name / Nombre completo
  - Email / Correo
  - Company (optional) / Empresa (opcional)
  - Project type / Tipo de proyecto: SaaS or web app · Mobile app · AI agent or automation · Nearshore team · Other
  - Budget / Presupuesto: < $5k · $5k–$15k · $15k–$50k · $50k+ · Not sure yet
  - Message / Mensaje, con placeholder «What are you building, and by when?» / «¿Qué construyes y para cuándo?»
- **Validación** (sale del esquema zod de `src/app/api/contact/route.ts:10-22`):

  | Caso | en | es |
  |---|---|---|
  | Nombre, mínimo 2 | «Add your name so we know who to reply to.» | «Escribe tu nombre para saber a quién responder.» |
  | Email | «Enter an email like name@company.com.» | «Escribe un correo como nombre@empresa.com.» |
  | Tipo de proyecto, obligatorio | «Pick the closest project type.» | «Elige el tipo más parecido.» |
  | Presupuesto, obligatorio | «Pick a range, or "Not sure yet".» | «Elige un rango, o "Aún no lo sé".» |
  | Mensaje, mínimo 10 | «Tell us a bit more, at least 10 characters.» | «Cuéntanos un poco más, mínimo 10 caracteres.» |

- **Estados:**

  | Estado | en | es |
  |---|---|---|
  | Enviando | «Sending…» | «Enviando…» |
  | Éxito (título) | «Message sent» | «Mensaje enviado» |
  | Éxito (texto) | «We'll reply within 24 hours at {email}. Next, we read your brief and come back with questions or a time to talk.» | (traducción análoga) |
  | Éxito (enlace) | «Estimate my app while you wait» | «Cotiza tu app mientras esperas» |
  | Error | «We couldn't send your message. Your text is still here. Try again, or email techstackmssaravia@gmail.com.» | (traducción análoga) |
  | 429 | «Too many messages in a minute. Wait a moment and send again.» | (traducción análoga) |
  | Sin conexión | «You're offline. Your message stays in this form; send it when you're back.» | (traducción análoga) |

  Los mensajes siguen la estructura «qué pasó y qué puedes hacer» [Nielsen · 9; reglas-diseno].

**10 · Pie** (indigo-600, texto blanco con 6,29 de contraste)
- en: «MS Tech Stack» · «Software studio for SaaS, mobile apps and AI agents.» · Services, Work, Demos, Process, Nearshore, Estimate, Contact · techstackmssaravia@gmail.com · «© 2026 MS Tech Stack LLC. United States.»
- es: «Estudio de software para SaaS, apps móviles y agentes de IA.» · «© 2026 MS Tech Stack LLC. Estados Unidos.»

### 4. Animación por sección

**Hero (momento 1).** t=0 es el primer pintado. La secuencia corre solo si el hero está visible (IntersectionObserver) y la pestaña está activa.

| Elemento | Qué anima | Duración | Curva | Retardo |
|---|---|---|---|---|
| h1 | translateY 12→0, **sin opacidad** (R4, es el LCP) | dur-4 | ease-out | 0 |
| Lead | opacidad 0→1, translateY 8→0 | dur-4 | ease-out | 80 |
| CTAs | ídem | dur-4 | ease-out | 160 |
| Campo lima | escala .96→1 y opacidad, origen abajo al centro | dur-5 | ease-out | 120 |
| IMG-01 dentro del campo (`overflow:hidden`) | escala 1.06→1 («asentarse») | dur-5 | ease-out | 120 |
| Panel de registro | translateY 24→0 y opacidad | dur-4 | ease-drawer | 480 |
| Líneas 1 a 5 | opacidad 0→1, translateX −6→0 | dur-2 | ease-standard | 800 / 1450 / 2100 / 2750 / 3400 |
| Línea 6 («reply») | aparece la línea y el texto entre comillas llega token a token, unos 20 ms por carácter | — | — | 3400–4300 |

- **Punto de estado de cada línea:** mientras corre, un aro de 1,5 px en ink-600; al terminar, punto lleno lime-800 (7,08 sobre blanco), con escala .6→1 en dur-1.
- **Anillo sobre la capa del render que toca:** 2 px ink-900, r-lg, opacidad con escala .98→1 en dur-2 ease-out. El anterior se apaga en dur-2. Al final solo queda encendido el chip «Reply».
- **Contador:** cambia el texto cada 100 ms con `tabular-nums` (es cambio de texto, no animación). Al terminar, unos 4600 ms después del primer pintado, muestra «Done in 3.8 s», el tiempo real desde el arranque, y «Run again» aparece con opacidad en dur-2.
- **«Run again»:** borra las líneas (opacidad a 0 en dur-1) y vuelve a correr desde la línea 1, sin repetir la entrada del campo.
- **Duración total menor de 5 s**, así que no hace falta control de pausa [WCAG 2.2 SC 2.2.2; taste · loop-pause]. No hay bucle (R5).
- **Movimiento reducido o sin JS:** pose final completa y estado «Done»; sin contador.

**Servicios.** Escritorio: las filas ocupan las columnas 1–5 y el panel fijo las columnas 6–12 (560 px de alto, r-xl).
- **Activar** una fila con el puntero o con `focus-within`. Por defecto está activa la fila 1. Nunca rota sola [taste · sin pestañas temporizadas].
- **Barra de color de la fila activa:** scaleX de 1 a 1,67 desde la izquierda (de 6 a 10 px), en dur-2 ease-standard.
- **Panel:** 4 capas de color superpuestas que se cruzan solo con opacidad (R5): la saliente baja a 0 en dur-2 ease-standard; la entrante sube de 0 a 1 con escala 1.02→1 en dur-3 ease-out.
- **Diagrama de la fila 3:** un punto ink-900 de 8 px recorre segmentos rectos solo con translateX/Y.
  - Ciclo de 3 s: 0–0,9 s Question→Search, 0,9–1,8 s Search→Model, 1,8–3 s tres puntos en abanico hacia Calendar, CRM y Email.
  - Curva ease-standard, 2 iteraciones y reposo con los carriles encendidos (trazo de ink-400 a ink-900, cruzando opacidad).
  - Vuelve a empezar cada vez que la fila 3 se activa.
- **Móvil, táctil o movimiento reducido:** las filas se apilan con su visual 4:3 encima y el diagrama queda en pose final.

**Trabajo.** Al pasar el ratón o enfocar una banda con enlace, el subrayado del nombre se dibuja en dur-3 ease-out. La banda no se mueve (v2, sección 8.3).

**Demos.** Al pasar el ratón, la captura sube a escala 1.03 dentro de su marco en dur-3 ease-out [taste · regla 5]; el marco no se mueve.
- Mosaico de 12 columnas: VESPER dashboard ocupa 7 columnas y 2 filas; AURA 5; PULSE 5; VESPER store 6; SAVERA 6.
- Marco blanco, r-lg, 1 px `line`, `shadow-2`, barra de 36 px con la URL. Nada de los tres puntos de semáforo.

**Proceso (momento 2, solo a partir de 1024 px y sin movimiento reducido).**
- La sección mide 250vh y el contenido interior es sticky de 100vh.
- Hay 5 centinelas invisibles con IntersectionObserver: no hay rAF ni bucle.
- Al cruzar el centinela N:
  - El riel índigo bajo la lista pasa a scaleX (N−1)/4 en dur-4 ease-drawer.
  - El número del paso pasa de ink-600 a indigo-600 (dos spans que cruzan opacidad en dur-2).
  - La tarjeta «Your project» salta a la columna N con translateX en dur-4 ease-drawer.
  - Su línea de checklist aparece: opacidad más translateY 4→0, dur-2.
- Este es el único movimiento ligado al scroll, y queda dentro de su propia sección [taste · moments en tech].
- **Menos de 1024 px o movimiento reducido:** lista estática sin pin y tablero en pose final (columna Scale con las 5 líneas). En móvil el tablero se oculta.

**Quién lo construye.** Sin movimiento.

**Estimador (firma).**
- Al cambiar de chip, el chip activo pasa a fondo ink-900 con texto blanco en dur-1.
- Las cifras mínima y máxima ruedan desde el valor anterior en dur-3 ease-out (interpolación con rAF que termina sola).
- `aria-live="polite"` anuncia solo el valor final.
- Movimiento reducido: cambio instantáneo.

**FAQ.** `<details>` nativo. El ChevronDown gira 180° en dur-2 ease-standard. La respuesta entra con opacidad y translateY −4→0 en dur-2.

**Contacto.**
- Error de un campo: el borde pasa a error-700 y el mensaje entra con opacidad en dur-2. Nada de sacudidas.
- «Send message» pasa a «Sending…» con el mismo ancho. Loader2 gira solo mientras dura la petición.
- Éxito: el contenido del panel cruza a la confirmación en dur-3 ease-out (opacidad saliente y entrante) y el check se dibuja en dur-4, igual que en v2 sección 8.5.
- El foco se mueve al título «Message sent» [Nielsen · 1, visibilidad del estado].

**Pie.** Sin movimiento.

### 5. Imágenes nanobanana (estilo único: fotografía de estudio de producto, papel continuo en el hex del servicio)

Comprobaciones antes de usar cada imagen:
- **Color de fondo:** tomar una muestra; tiene que quedar a ±6 por canal RGB del hex. Si no, editar con nanobanana: «make the backdrop a perfectly flat, even #XXXXXX, change nothing else».
- **Ampliar al 200 %** para buscar texto o logos espurios.
- **Pantallas:** tienen que ser un rectángulo negro real. Mide sus coordenadas en % para colocar la captura con `position:absolute` y `object-fit:cover` alineado arriba.
- **Respaldo si la imagen falla:** el campo plano del color con su captura en un marco normal. El campo nunca queda vacío [taste · regla 2].
- Usar WebP, `loading="lazy"` en todas menos IMG-01, y `alt` descriptivo.

**IMG-01 · hero-agent-stack**
- Destino: hero, llena el campo lima (`object-fit:cover`; a 390, `object-position: 50% 30%`).
- Formato: 1600×2000 (4:5).
- Prompt:

> Studio product photograph shot on a medium-format camera with a 100mm lens at f/8, three-quarter view from about 25 degrees above. Four thin rectangular slabs, each about 3 cm thick and 30 by 20 cm, float invisibly suspended in a vertical stack with an even 4 cm gap between them, perfectly parallel, the stack rotated 30 degrees to the left. From bottom to top: brushed aluminium with chamfered edges; matte white ceramic; frosted clear glass with polished edges catching the light; satin white anodised aluminium with one thin machined groove along its top edge. The stack is centered horizontally and occupies the top 58 percent of the frame; the lower 40 percent is empty backdrop. Background: a seamless paper sweep in one flat, saturated lime yellow-green, hex #C5F23A, evenly lit, no vignette, no gradient. One large softbox key light from the upper left, a white bounce card on the right, crisp soft contact shadows of each slab on the one below, a soft long shadow on the backdrop to the lower right. Precise, premium industrial design photography, like an engineering instrument catalog. Photorealistic, sharp across the object. No text, no logos, no icons, no screens, no glow, no neon, no people, no hands, no plants, no props. Vertical 4:5.

- Chips y anillos encima (posición aproximada; ajustar con la imagen generada): capa inferior (Trigger) 50 %/52 %; Conocimiento y modelo 50 %/40 %; Tools 50 %/28 %; Reply 50 %/16 %.
- El panel de registro va anclado abajo a la izquierda, con 24 px de margen y el 78 % del ancho del campo.
- Si los anillos no casan con las capas, se quitan y queda solo el panel.
- `alt`: «Four stacked layers representing an AI agent: trigger, retrieval and model, tools, reply».

**IMG-02 · saas-display**
- Destino: Servicios, fila SaaS (campo sky). Encima va `public/showcase/thumbs/vesper-dashboard.webp`; mejor una recaptura a 1440×900 @2x de `/demos/vesper-dashboard`.
- Formato: 2000×1500.
- Prompt:

> Straight-on, eye-level studio product photograph of a slim, borderless desktop display with no logo and no brand marks, standing on a thin brushed aluminium foot. The camera is perfectly frontal and centered, orthographic look, no perspective tilt, no rotation, so the screen is an exact rectangle. The screen is turned off: pure flat black edge to edge, no reflections, no content, no interface. Screen aspect ratio about 1.7 to 1, occupying 72 percent of the image width, centered, its top edge at 14 percent of the image height. Background: seamless paper sweep in one flat saturated sky blue, hex #5BC0FF, evenly lit, no gradient, no vignette. Soft contact shadow under the foot and a faint soft shadow on the backdrop behind the display. Large softbox from the upper left. Premium industrial product photography, photorealistic, crisp edges. No text, no logos, no keyboard, no desk, no plants, no people. Horizontal 4:3.

**IMG-03 · mobile-phones**
- Destino: Servicios, fila Mobile (campo coral). Encima van dos capturas reales a 390×844 @2x de `/demos/pulse-socio` y `/demos/pulse-login`, en producción. Tienes que tomarlas tú con Chrome: no existen en el repo.
- Formato: 2000×1500.
- Prompt:

> Straight-on, eye-level studio product photograph of two identical modern smartphones with no logo and no brand marks, standing upright side by side on their bottom edges, perfectly frontal with no rotation and no perspective tilt, about one phone-width apart; the right phone stands 6 percent higher than the left, as if on a thin invisible step. Both screens are turned off: pure flat black edge to edge, no reflections, no interface, no notch artwork, screen aspect ratio about 9 to 19.5. The phones fill the central 60 percent of the image height. Thin satin aluminium frames in neutral silver. Background: seamless paper sweep in one flat saturated coral orange, hex #FF6A3D, evenly lit, no gradient, no vignette. Crisp soft contact shadows on the floor and a soft shadow on the backdrop. One large softbox from the upper left, white bounce from the right. Premium product photography, photorealistic, sharp. No text, no logos, no hands, no props. Horizontal 4:3.

**IMG-04 · consulting-review**
- Destino: Servicios, fila Consulting (campo sun).
- Formato: 2000×1500.
- Prompt:

> Top-down flat-lay studio photograph on a seamless matte surface in one flat saturated sunflower yellow, hex #FFC83D. A single sheet of thick white A3 paper lies rotated 6 degrees clockwise, printed with a precise technical system-architecture schematic in dark navy ink, hex #1B1940: rounded rectangles joined by orthogonal lines and arrows. Inside the boxes there are only short abstract bars instead of words, with no legible text anywhere. A few boxes carry hand-drawn pencil circles and small check marks, as if reviewed by an engineer. Beside the sheet, parallel to its edge: a graphite mechanical pencil and a short steel ruler. Even soft daylight from the top left, soft natural shadows, no vignette, no gradient. Premium editorial still-life photography, photorealistic, sharp across the frame. No logos, no brand names, no hands, no laptop, no coffee cup, no plants. Horizontal 4:3, the sheet filling about 60 percent of the frame, centered.

**Capturas reales para Demos** (no se generan): aura, pulse-landing, vesper-dashboard, vesper-store y savera-gt, tomadas en producción a 1440×900 @2x. Las miniaturas actuales son de 800 px y se ven blandas a 1440.

### 6. Autocrítica (de la especificación, no de una captura)

Cumple 11 de 13 puntos; el modo oscuro no aplica porque el sitio es solo claro. El primer pase del lote 1 sacó 7/12, pero no son comparables: aquel se midió sobre artboards. Fallan dos:
- **Punto 7:** falta el flujo en mermaid de las 4 puertas hacia contacto (v3, sección 7).
- **Punto 10:** no están leídos los términos de uso comercial de las imágenes de Gemini/nanobanana.

Respuestas de la sección 1 de la autocrítica:
- **Lo primero que ve el ojo:** el h1 y después el agente corriendo.
- **Por qué no es genérico:** la grotesca expandida, el registro real, y que el color de servicio aparece a sangre solo detrás de cosas reales.
- **Lo que se copió por comodidad:** nada. No hay kit de tarjetas, ni cifras con etiqueta, ni apariciones al hacer scroll.
- **Riesgo de peso:** 4 imágenes más el pin. Lo mide `equipo:qa` contra R3 cuando pase a código.

### 7. Lo que falta para dar el lote por terminado
1. Publicas el artifact y `equipo:revisor-ui` lo revisa con captura real a 1440, 1024, 390 y 320 en español. Tiene que mirar sobre todo dos cosas: que el h1 en español quepa sin cortes, y la alineación de los anillos sobre IMG-01.
2. axe o Lighthouse sobre el artifact.
3. Prueba de 5 s del hero y la tarea «pide un presupuesto», con 3 a 5 personas del perfil (al menos una en español).
4. Leer y anotar los términos de nanobanana y Gemini antes de producción.

Hasta que se hagan, el lote queda como «aproximación, no validado».
