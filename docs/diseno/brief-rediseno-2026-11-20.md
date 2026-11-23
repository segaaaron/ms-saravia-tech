# Brief de diseño · Rediseño completo del sitio de marketing

Autor: equipo:producto · Fecha: 2026-11-20 · Para: equipo:director-diseno + equipo:disenador
Estado: **borrador para aprobación del dueño** (las preguntas abiertas están en el § 9).

Encargo literal del dueño: «necesito que crees un documento para pasarle a diseño, cómo tiene que
hacer un diseño de este proyecto, ahí diseño se encargará de darle elegancia, color y todo eso».

Este documento dice **qué** se diseña y **por qué** (negocio, contenido, estados, límites). El
**cómo** visual (paleta, tipografía, maquetación, movimiento, imagen) es de diseño: § 8.

Convención: `archivo:línea` es la prueba. **[SUPUESTO]** = sin dato que lo respalde. **[DECISIÓN PO]**
= lo decido yo como producto, con su motivo; el dueño puede revertirlo.

---

## 0. Qué aprendimos del intento anterior (leer antes de empezar)

- Hubo un rediseño «Ink & Signal» el mismo 2026-11-20 (`.claude/diseno/direccion-visual.md`), entregado
  como mockups en Artifacts (`docs/registro-de-aprendizaje.md:5-7`). **El error fue el proceso, no el
  contenido**: se dibujó a mano sin pasar por Stitch ni por referencias reales.
- Lo que **sí sigue valiendo** de ese documento: el diagnóstico medido del sitio actual
  (`direccion-visual.md:36-51`: 29 hex sueltos, 101 rgba, 16 opacidades de texto, contrastes de
  3,74:1 y 3,08:1 que fallan, 40 usos de texto en degradado, `TiltCard` en 7 componentes, partículas
  en todas las páginas). Es la línea base contra la que se mide el rediseño.
- Lo que **no es vinculante**: la paleta, la tipografía y la dirección «Ink & Signal» o «Gallery
  Light» (`direccion-visual.md:105-129`). Son una propuesta; diseño puede tomarlas o descartarlas
  con referencias delante.
- Lección del registro que aplica tal cual (`registro-de-aprendizaje.md:22-28`): fijar **un único
  token de texto secundario** desde el primer componente y no usar nunca el token de borde para
  texto. Dos de tres defectos altos del lote anterior fueron eso.
- Cifras de documentos previos que **están mal** y no se deben heredar (ver § 4.8).

---

## 1. Resumen de diseño (plantilla de `equipo:brief-diseno`)

```
Resumen de diseño · Sitio de marketing completo (todas las plantillas, en + es)
Quién lo usa y en qué momento:  § 2. Comprador B2B (fundador/dueño de PyME o comprador técnico)
                                 de USA/CA/UK/Europa/LATAM que compara agencias. Sin datos de
                                 tiempo ni de dispositivo: SUPUESTO hasta ver Umami (§ 9).
Acción principal:               Enviar el formulario de contacto (lead calificado).
Acción secundaria:              Usar el estimador /estimate (lead magnet).
Plataformas y tamaños:          Web adaptable 320 → 1440+ px. Navegadores móviles y de escritorio.
Sistema de diseño / tokens:     ninguno (perfil-equipo.md:36). Se propone en este rediseño.
Contenido real y límites:       § 4 (medido sobre en.json/es.json y src/content).
Estados a diseñar:              § 5.
Restricciones:                  § 6 (no se negocian).
Suposiciones sin confirmar:     § 2.4 y § 9.
Reglas que aplican:             web · contraste texto / contraste no texto / reflow 320 /
                                target 24 px / foco visible / foco no oculto / etiquetas e
                                instrucciones / identificación de errores / LCP / INP / CLS /
                                prefers-reduced-motion / animar solo transform+opacity ·
                                nielsen · visibilidad del estado / prevención y recuperación de
                                errores / estética minimalista.
```

---

## 2. Quién lo usa, de dónde llega y qué trabajo contrata

### 2.1 Lo que el repo sí sabe

| Dato | Fuente |
|---|---|
| Es un sitio de marketing y captación de leads, no un producto transaccional | `docs/CONTEXT.md:9-11` |
| Mercado primario USA, secundario LATAM | `docs/marketing-seo-plan.md:3` |
| Mercados objetivo: USA, Canadá, UK, Europa, LATAM; idiomas solo en/es | `docs/CONTEXT.md:57-58` |
| Meta del sitio: leads B2B de fundadores y empresas que quieren construir producto | `docs/marketing-seo-plan.md:6` |
| Canales previstos: Google Search (USA), LinkedIn Ads a fundadores/CTOs USA, Meta para retargeting y fundadores LATAM | `docs/marketing-seo-plan.md:125-127` |
| Hay piezas de anuncio por vertical: clínica, restaurante, gimnasio, panel de pedidos | `public/ads/` (4 archivos) |
| Esas verticales coinciden con las 4 landings de `/solutions` | `src/content/seo.ts:106-109` |
| Rango de presupuesto que declara el lead: < $5k, $5–15k, $15–50k, $50k+, «no sé» | `en.json:229-235` |
| Tipo de proyecto: SaaS/web, app móvil, agente IA, equipo nearshore, otro | `en.json:238-244` |
| La página nearshore habla a compradores de USA y Canadá | `en.json:937`, `en.json:1008` |
| Las demos son `noindex`: poco tráfico, mucha intención (solo las ve quien recibe el enlace) | `.claude/napkin.md:346-349` |
| Hay analítica Umami con embudo instrumentado (`lead`, `estimate-complete`, `contact-error`…) | `src/lib/analytics.ts:27-40` |

### 2.2 Lo que el repo no sabe

**No hay entrevistas, ni pruebas con usuarias, ni personas, ni métricas exportadas en el repo.** No se
sabe cuánto tiempo tiene la visitante para decidir, qué parte llega por móvil, ni en qué página entra.
Umami tiene esos datos (§ 9, pregunta 1). Hasta tenerlos, todo lo de § 2.3 y 2.4 es aproximación.

### 2.3 Trabajos que el cliente contrata al sitio (Jobs To Be Done) · hipótesis

Salen de la estructura y del copy del sitio, **no de entrevistas**. Hay que validarlos (§ 9.2).

| # | Quién (por la puerta por la que entra) | Trabajo que contrata | Página de entrada probable |
|---|---|---|---|
| J1 | Dueño de PyME de una vertical (gimnasio, clínica, restaurante, tienda) | «Quiero un sistema con mi marca y saber si me alcanza, sin hablar con un vendedor todavía» | `/solutions/[industry]` (anuncios Meta) [SUPUESTO] |
| J2 | Fundador o startup con una idea de SaaS, app o agente IA | «Quiero saber cuánto me costaría y si esta gente puede construirlo, antes de pedir una llamada» | blog de coste, `/estimate`, home |
| J3 | Comprador de USA/CA que necesita capacidad senior | «Quiero ingenieros senior en mi huso horario, con contrato de EE. UU. y menos coste que una agencia local» | `/nearshore`, blog nearshore |
| J4 | Evaluador técnico (CTO, tech lead) | «Quiero señales de que el código y el proceso son de nivel senior» | `/services/[service]`, `/work/[slug]` |

Consecuencia para diseño: **cada puerta tiene que poder convertir sola**. Nadie lee el sitio de arriba
abajo empezando por la home.

### 2.4 Suposiciones marcadas

- [SUPUESTO] Compara 3 o 4 agencias en pestañas y decide en segundos si sigue leyendo.
- [SUPUESTO] El tráfico de anuncios Meta llega sobre todo por móvil; el de LinkedIn y Google B2B,
  más por escritorio.
- [SUPUESTO] El lead en español (LATAM) tiene presupuesto menor (el estimador cobra $30/h LATAM frente a
  $65/h US, `CONTEXT.md:48`) y prefiere WhatsApp (`BACKLOG.md:22`).

---

## 3. Conversión: acción principal y secundaria

| Nivel | Acción | Dónde vive hoy | Fuente |
|---|---|---|---|
| **Principal** | Enviar el formulario de contacto | Solo en la home, `#contact`. Todas las páginas interiores mandan a `/#contact` | `CONTEXT.md:10`; evento `lead` = north-star (`Contact.tsx:227-235`); `services/[service]/page.tsx:285`, `solutions/[industry]/page.tsx:96,167`, `blog/[slug]/page.tsx:132`, `work/[slug]/page.tsx:228` |
| **Secundaria** | Usar el estimador y pasar al contacto | `/estimate`; su CTA lleva a `/?source=estimator#contact` | `CONTEXT.md:38-44`; `AppCostEstimator.tsx:114` |
| Terciaria | Abrir una demo en vivo | Home (sección de demos), services, solutions, blog | `page.tsx` home; `solutions/[industry]/page.tsx:113-120` |
| Apoyo | Escribir por email | Contact y footer (`mailto:`) | `Contact.tsx:287`, `Footer.tsx:133` |

Reglas de conversión para diseño:
1. **Un solo CTA relleno por vista.** El resto es enlace de texto. Hoy conviven «Let's Talk», «Start
   your project», «Get a free estimate», «Estimate my app» y «Get an exact estimate».
2. **El formulario sigue en la home** y las páginas interiores enlazan a él. [DECISIÓN PO] Diseño debe
   dibujar el bloque de contacto como **pieza autónoma** (que funcione fuera de la home), pero
   insertarlo en páginas interiores es otra historia: se decide con los datos de Umami sobre cuánta
   gente se pierde en el salto a la home.
3. Problema de copy que diseño no debe resolver solo: **«Get a free estimate» lleva a sitios
   distintos** — a `/estimate` en nearshore (`nearshore/page.tsx:110,248`) y al formulario en
   services, solutions y blog (`en.json:279`, `en.json:677`, `en.json:667`). Recomendación PO:
   contacto = «Start your project»; estimador = «Estimate my app». Pendiente del dueño (§ 9).

---

## 4. Inventario real: plantillas, contenido y límites

### 4.1 Plantillas (dentro de alcance)

Rutas en `src/app/[locale]/(site)/`. Cada una existe en `en` (sin prefijo) y `es` (`/es`).

| Plantilla | Instancias | Contenido (fuente) |
|---|---|---|
| Home `/` | 1 | 12 secciones, en este orden (`(site)/page.tsx:29-42`): Hero · Services · StackMarquee · AIShowcase · HoloDashboard · Work · DemosShowcase · EstimateCta · Process · About · Faq · Contact |
| `/estimate` | 1 | Botón «← Inicio» (no breadcrumb), h1 y estimador (`CONTEXT.md:39-44`) |
| `/nearshore` | 1 | Hero (eyebrow, h1, sub, 2 CTA) · 3 párrafos · tabla de comparación 3 modelos × 7 filas · 6 motivos · 4 detalles · 6 FAQ · CTA final (`en.json:935-1087`) |
| `/services/[service]` | 4: saas, mobile-apps, ai-agents, tech-consulting | Breadcrumb, h1, intro, 6 capacidades, 4 pasos, 6 entregables, stack, demos y trabajos relacionados (opcionales), 4 FAQ visibles, CTA (`en.json:280-587`; `services/[service]/page.tsx:99-286`) |
| `/solutions/[industry]` | 4: gym-software, clinic-website, restaurant-website, ecommerce-store | Breadcrumb, h1, intro, CTA, 5 viñetas, 1–3 demos, 4 FAQ visibles, CTA (`en.json:671-805`; `seo.ts:106-109`) |
| `/work` | 1 | h1, intro, 3 proyectos (`work/page.tsx:59-90`) |
| `/work/[slug]` | 3: yasmin-medrano, valhalla-resume, nova-nutrition | Breadcrumb, h1, categoría, alcance, año, 5 destacados, reto, solución, resultados, testimonio (si hay), CTA (`work/[slug]/page.tsx:63-229`) |
| `/blog` | 1 | h1, intro, 23 tarjetas (`blog/page.tsx`; `BlogCard.tsx`) |
| `/blog/[slug]` | 23 | Breadcrumb, h1, cuerpo con solo `p`, `h2` y `ul`, CTA, servicio relacionado, demos del pilar (`blog.ts:8-11`; `blog/[slug]/page.tsx:75-150`) |
| 404 | 1 | `src/app/not-found.tsx` (fuera del árbol `[locale]`: idioma por URL) |
| Error | 2 | `(site)/error.tsx` (título, texto, «Reintentar») y `global-error.tsx` |

**Total: 39 URL por idioma, 78 en total** (coincide con `BACKLOG.md:51`).

Elementos compartidos que también se diseñan: **Navbar** (8 enlaces + CTA «Let's Talk» + selector de
idioma, `Navbar.tsx:31-38`, `en.json:2-15`) con su **drawer móvil**; **Footer** (`Footer.tsx`);
**Breadcrumbs**; **selector de idioma** (botón único que muestra el idioma destino, `CONTEXT.md:76`).

### 4.2 Fuera de alcance

- **Las demos** (`src/app/[locale]/(demos)/`): tienen marca, fuentes y layout raíz propios
  (`napkin.md:293-297`). Sí entran **las tarjetas que enlazan a ellas** desde páginas del sitio.
- La galería `/demos` vive en el grupo `(demos)`: fuera hasta que el dueño diga lo contrario (§ 9).
- Reescribir copy. Diseño trabaja con el texto real; si una frase no cabe o no se entiende, se reporta
  a producto, no se cambia en el diseño.
- Funciones nuevas: WhatsApp, Calendly/Cal.com, bio de autor en el blog, `/about`. Están en
  `BACKLOG.md:19-35` esperando datos del dueño. El diseño no las inventa; solo no debe impedir
  añadirlas (un segundo canal en el bloque de contacto, una línea de autor en el post).
- El email de notificación que recibe el dueño (`api/contact/route.ts`).

### 4.3 Servicios y soluciones

- **4 servicios**, siempre 4 (`en.json:61-102`). Descripción en la home: 65–81 caracteres (en),
  70–105 (es).
- Página de servicio: intro 176–217 (en) / 206–238 (es) caracteres; título de capacidad hasta 32;
  **descripción de capacidad 180–306 (en) / 205–347 (es)**: son párrafos técnicos densos, no frases
  de tarjeta; entregable hasta 86 / 107; respuesta de FAQ hasta 267 / 305.
- **4 soluciones**, h1 de 36–45 caracteres, viñetas de 19–60, **1 a 3 demos** cada una
  (`seo.ts:106-109`; el código admite 0, `solutions/[industry]/page.tsx:113`).

### 4.4 Trabajo y casos de estudio (la prueba social)

| Proyecto | Estado | Año · alcance | URL en vivo | Métricas | Testimonio | Capturas en el repo |
|---|---|---|---|---|---|---|
| Yasmin Medrano | Live | 2025 · Diseño + Build · Web | sí | **no** | **vacío** (`en.json:611`) | **no** |
| Valhalla Resume | Live | 2025 · Producto · Web + IA | sí | **no** | **vacío** (`en.json:627`) | **no** |
| NOVA Nutrition | Coming soon | 2026 · Producto · Móvil | **no** (`en.json:139`) | **no** | **vacío** (`en.json:643`) | **no** |

Fuentes: `en.json:120-142`, `seo.ts:135-150`, `find public` (solo hay miniaturas de demos y fotos de
blog; ninguna captura de los 3 proyectos).

- Reto, solución y resultados existen como **prosa cualitativa** de 238–307 caracteres, sin cifras
  (`en.json:610`, `626`, `642`). 5 destacados por caso, 24–39 caracteres.
- **Lo que esto significa para el diseño:** hoy no hay ni una cifra de resultado ni una cita de cliente.
  Diseñar con huecos «métrica aquí» o con números de ejemplo es mentir en la maqueta. Se diseña el
  estado real (sin métricas, sin testimonio) como **estado principal** y el estado «con métricas y
  testimonio» como variante futura (`BACKLOG.md:9-17`: 3 métricas + 1 cita con nombre, cargo y empresa).
- La imagen de cada caso depende de una respuesta del dueño (permiso para usar capturas, § 9).

### 4.5 Home: contenido que entra y que sale

[DECISIÓN PO] **No se diseña ninguna cifra sin fuente.** Motivo: el sitio vende confianza y el
evaluador técnico (J4) pregunta «¿uptime de qué?». Por eso:
- Sale el «99.9 % Avg. uptime» del hero (`Hero.tsx:74`, `en.json:53`).
- Sale **HoloDashboard** completo: sus 4 métricas están escritas a mano en el código
  (`HoloDashboard.tsx:7-12`) y el copy promete un «panel holográfico» que no existe (`en.json:921-931`).
- **AIShowcase** no necesita sección propia: son 4 etiquetas genéricas (`en.json:105-115`) y la IA ya
  es uno de los 4 servicios con página propia (`/services/ai-agents`). Su contenido se integra en el
  bloque de servicios. Coste: una sección menos con texto «de IA» en la home; se compensa porque el
  servicio de IA ya tiene su página con 6 capacidades y 4 FAQ.
- Resultado: **10 secciones** en la home. Diseño puede reordenarlas y cambiarles la forma; no puede
  quitar contenido de las otras 10 ni añadir secciones nuevas sin pasar por producto.

Cifras que **sí** se pueden mostrar, con su salvedad:
- 8+ años de ingeniería iOS (`en.json:186-188`), respuesta en 24 h (`en.json:201-203`), desarrollo
  100 % senior (`en.json:196-198`).
- «3 productos en producción» (`en.json:190-192`) **contradice** el portafolio: hay 2 en vivo y 1 «Coming
  soon». Pendiente del dueño (§ 9). Hasta entonces, diseñar con «2».
- «Productos usados por millones» (`en.json:207`): no verificado. Pendiente del dueño.

Otras cantidades fijas: Process = 5 pasos (`en.json:152-178`, descripción 84–112 caracteres);
About = 4 cifras + cuerpo + destacado «Founder-led» (`en.json:180-208`); FAQ de la home = **6 preguntas**
(`src/content/faq.ts:11-31`); DemosShowcase = 4 demos con miniatura real (`en.json:23-40`,
`public/showcase/thumbs/`).

### 4.6 Blog

- **23 artículos** en en y es (`blog.ts`). Título: 35–72 caracteres; extracto: hasta 163.
- Cuerpo solo con párrafos, subtítulos h2 y listas (`blog.ts:8-11`). No hay imágenes, tablas, citas ni
  código dentro del post: no se diseñan.
- **18 tienen portada; 5 no** (`hiring-dev-team-canada`, `software-agency-latam-buyer-guide`,
  `nearshore-vs-offshore-vs-inhouse`, `how-to-vet-software-agency`, `what-is-a-software-factory`).
  Hoy la tarjeta pide la imagen igual (`BlogCard.tsx:44-45`) y recibe un 404. La tarjeta **sin portada**
  es un estado de diseño real, no un caso raro.
- Sin autor persona: hoy el autor es la organización (`BACKLOG.md:28-35`).
- Cada post pertenece a uno de los 4 servicios (`cluster`, `blog.ts:25-26`); algunos llevan un enlace
  extra a nearshore (`blog.ts:27-29`).

### 4.7 Estimador (`/estimate`)

- Entradas: región (**solo lectura**, por geolocalización), 11 categorías, 7 plataformas (con su
  explicación de 34–90 caracteres), 3 alcances, 3 niveles de diseño, 3 de cumplimiento, 12 funciones
  (`en.json:806-910`). En total 39 controles `aria-pressed` (`CONTEXT.md:43-44`).
- Salidas: rango en USD, plazo en semanas, esfuerzo en horas, mantenimiento por año, nota de qué
  incluye, aviso de que es orientativo y CTA al contacto (`en.json:861-869`, `894`).
- Arranca con una configuración elegida (`AppCostEstimator.tsx:69-74`): **siempre hay un precio en
  pantalla**; no existe estado vacío.
- Copy contradictorio a corregir: `regionHint` dice «switch if needed» (`en.json:811`) pero la región
  es fija por decisión (`CONTEXT.md:53`). Hoy el componente usa `regionAuto` (`AppCostEstimator.tsx:171`),
  que es el correcto. Diseño usa `regionAuto`.
- Las fórmulas, tarifas y rangos son de producto y no se tocan (`CONTEXT.md:45-52`).

### 4.8 Idiomas: cuánto crece el español (medido, no supuesto)

Medido sumando todos los textos de `es.json` frente a `en.json`, hoy:
- **+12 % en total.** Por sección: contact +20 %, about/work/footer/ai/nearshore +17 %, services +15 %,
  hero +9 %, estimator +7 %.
- **Las etiquetas cortas crecen mucho más**: «Security & IP» → «Seguridad y propiedad intelectual»
  (×2,5), «Build» → «Construcción» (×2,4), «All work» → «Todos los proyectos» (×2,4), «Founder-led» →
  «Liderado por el fundador» (×2,2), «Work» → «Trabajos» (×2). Botones, pestañas, chips y menús se
  diseñan con el texto español.
- h1 del hero: «SaaS, mobile apps & AI agents engineered to scale.» (50) /
  «SaaS, apps móviles y agentes IA listos para escalar.» (52). h1 de nearshore: 58 / 66.
- Títulos de blog más largos (72): «Contratar un Equipo de Software en Canadá: ¿Local, Nearshore u
  Offshore?».

Correcciones a documentos anteriores (no heredar):

| Dato viejo | Real | Fuente del dato viejo |
|---|---|---|
| «el es crece 20–35 %» | +12 % de media; hasta ×2,5 en etiquetas cortas | `direccion-visual.md:86` (estaba marcado como supuesto) |
| «18 posts» | 23 | `direccion-visual.md:87` |
| «52 URL» | 78 (39 por idioma) | `CONTEXT.md:131`, `CONTEXT.md:143` |
| «`results` vacíos» | Hay prosa de resultados; faltan **métricas** y **testimonio** | `CONTEXT.md:147`, `BACKLOG.md:10` |

---

## 5. Estados que hay que diseñar

No hay `loading.tsx`: las páginas se renderizan en el servidor y no tienen estado de carga propio.
Los estados reales son estos.

### 5.1 Formulario de contacto (el más importante)

Campos y reglas reales (`api/contact/route.ts:10-23`): nombre (2–100), email (formato válido),
empresa (opcional, ≤100), presupuesto (obligatorio, 5 opciones), tipo de proyecto (obligatorio,
5 opciones), mensaje (10–2000). `source` va oculto.

| Estado | Hoy | Qué debe resolver el diseño |
|---|---|---|
| Vacío | Campos con placeholder | Etiqueta visible siempre (no solo placeholder) |
| Foco | — | Foco visible en cada campo y en los dos `select` |
| Error por campo | Solo la validación nativa del navegador (`required`) | Mensaje junto al campo, con texto e ícono, para: nombre corto, email inválido, sin presupuesto, sin tipo, mensaje < 10 caracteres. Contador o aviso cerca de 2000 |
| Enviando | Botón desactivado con «Sending...» (`Contact.tsx:200`, `493`; `en.json:219`) | Mismo ancho de botón, sin salto de maquetación |
| Éxito | Toast que desaparece + el formulario se vacía (`Contact.tsx:236-237`) | Confirmación que **se queda** en pantalla, dice qué pasa ahora (respuesta en 24 h, `en.json:220`) y ofrece un siguiente paso |
| Error del servidor o de Resend | Toast genérico «please email us directly» (`Contact.tsx:240`, `en.json:221`). Los datos **no** se borran | Error en línea, que no se va solo, con el email visible para copiar o abrir. **No borrar lo escrito** |
| Demasiados envíos (429) | La API devuelve 429 (`route.ts:80-81`) pero se muestra el mismo error genérico | Mensaje propio: «espera un minuto» |
| Sin conexión | Cae en el error genérico | Mismo tratamiento que el error del servidor |
| Llegada con `source` (desde el estimador o una landing) | Invisible para el usuario | Ninguno obligatorio. Prellenar el mensaje con la estimación queda fuera de alcance (requiere código nuevo) |

### 5.2 Estimador

- Estado inicial con precio (no hay vacío).
- Cambio de opción: el resultado se actualiza y se anuncia a lectores de pantalla (`aria-live`,
  `AppCostEstimator.tsx:280`).
- Región: con país detectado (nombre del país) o sin país (nombre de la región por idioma,
  `AppCostEstimator.tsx:169`; fallback `estimate/page.tsx:41`).
- Cumplimiento «regulado»: su explicación avisa de que añade mucho alcance (`en.json:892`); es un
  aviso, no un error.
- Función activa e inactiva para 12 chips; varias activas a la vez.
- En móvil: el panel de resultado debe seguir visible o alcanzable mientras se eligen opciones
  (hoy es `sticky` en escritorio; cuidado con `overflow`, `napkin.md:236-240`).

### 5.3 Contenido variable

| Pieza | Estados |
|---|---|
| Tarjeta de proyecto | Live con URL · Coming soon sin URL |
| Caso de estudio | Sin métricas ni testimonio (**hoy, los 3**) · con métricas y testimonio (futuro) |
| Tarjeta de blog | Con portada (18) · sin portada (5) |
| Página de solución | 1, 2 o 3 demos |
| Página de servicio | Con o sin demos relacionadas; con o sin trabajos relacionados |
| Imagen o captura | Cargando (reserva la proporción real: CLS 0) · cargada · fallida |

### 5.4 Navegación y sistema

- Navbar: arriba del todo, con scroll, enlace activo; drawer móvil abierto y cerrado (el drawer ya
  tiene un comportamiento medido y validado: `napkin.md:114-128`).
- Selector de idioma en ambos sentidos.
- 404, error con «Reintentar» y error global: siempre con salida a home, estimador y contacto.
- Movimiento reducido activado: todo visible desde el primer pintado.
- Foco de teclado en todos los controles, sin que el nav fijo lo tape.

---

## 6. Restricciones que no se negocian

| # | Restricción | Fuente |
|---|---|---|
| R1 | **WCAG 2.2 AA** en todo el sitio | `perfil-equipo.md:38` |
| R2 | **CTA principal: índigo sólido `#4F46E5` con texto blanco.** Sin degradado. Implementado con estilo en línea | `CONTEXT.md:132-133` (decisión del dueño) |
| R3 | **Rendimiento:** First Load de la home no supera la línea base actual (210 kB en `CONTEXT.md:116-118`; 199 kB tras la última optimización, `BACKLOG.md:59`). LCP/INP en móvil es el riesgo #1 | `CONTEXT.md:115-119` |
| R4 | El h1 es el elemento LCP y **no se anima su opacidad** (animar opacidad retrasó el LCP ~960 ms) | `napkin.md:203-207` |
| R5 | **Nada de animación infinita** sobre el contenido ni por rAF; solo `transform` y `opacity` | `CONTEXT.md:123-129` |
| R6 | **`prefers-reduced-motion` se respeta**, también en las animaciones JS | `direccion-visual.md:49`, `372-380` |
| R7 | **SEO:** un único h1 por página; la FAQ de la home **visible** (es la única con FAQPage JSON-LD); breadcrumbs en páginas interiores; las 4 FAQ de cada servicio y solución, visibles | `CONTEXT.md:65-68`, `130-131` |
| R8 | Solo **en** y **es**; todo componente se prueba con el texto español más largo y a 320 px sin scroll horizontal (titulares sin `nowrap`) | `CONTEXT.md:57-58`; `direccion-visual.md:253-254` |
| R9 | **Ninguna cifra, logo de cliente ni testimonio inventado** en la maqueta | § 4.4 y § 4.5 |
| R10 | Sin librerías pesadas nuevas en el sitio (three.js se queda en las demos) | `direccion-visual.md:366`; `napkin.md:197-202` |
| R11 | Los enlaces del sitio a las demos son navegación completa (cruzan layout raíz). No afecta lo visual, pero no se diseñan transiciones compartidas entre sitio y demos | `napkin.md:293-304` |
| R12 | El formulario sigue sin base de datos: no se diseñan cuentas, paneles ni historial | `CONTEXT.md:82-86` |

---

## 7. Proceso y entregable que se espera de diseño

1. **equipo:director-diseno** fija la dirección con **referencias reales de al menos dos categorías**
   (un flujo completo, un componente suelto y uno de layout web), con fuente, y sin copiar marcas.
   Luego, el sistema: paleta con su rol, tipografía, iconos y estilo de imagen.
2. **equipo:disenador** produce las pantallas en **Stitch** (no código a mano: ese fue el fallo del
   lote anterior).
3. Por cada plantilla del § 4.1: **390 px y 1440 px**, en inglés y en español; las de texto largo
   (nearshore, servicio, blog), además a **320 px** en español.
4. Todos los estados del § 5, no solo el feliz.
5. Contraste medido (número, no a ojo) de cada pareja texto/fondo y control/fondo.
6. **El dueño aprueba** antes de que equipo:ing-web toque código.
7. Después de construir: **equipo:qa** + **equipo:revisor-ui** con capturas reales. Sin eso no está
   terminado.

Prioridad sugerida (la decide diseño con el gerente de proyecto): sistema → hero + nav → contacto +
estimador → servicios y trabajo → resto de la home → plantillas interiores. Motivo: los extremos del
recorrido (primera impresión y conversión) pesan más.

---

## 8. Lo que queda abierto a propósito: lo decide diseño

El dueño pidió que diseño se encargue de «darle elegancia, color y todo eso». Producto no fija nada
de esto; diseño decide con referencias, contraste medido y las restricciones del § 6.

| Tema | Margen de diseño | Lo único fijo |
|---|---|---|
| Paleta | Toda: fondos, neutros, acentos, oscuro, claro o mixto | El CTA índigo `#4F46E5` + blanco (R2); contraste AA (R1) |
| Tipografía | Familias, escala y pesos | Legible a 16 px; carga que no rompa R3 |
| Maquetación | Retícula, ritmo, forma de cada sección, orden de las 10 secciones de la home | Un h1 por página; FAQ visible; contenido del § 4 completo |
| Movimiento | Vocabulario, duraciones, curvas y el momento de firma (si lo hay) | R4, R5, R6 |
| Imagen | Estilo, marcos, ilustración o no, tratamiento de portadas | Sin stock genérico de «IA»; solo capturas con permiso (§ 9) |
| Iconos | Juego y trazo | Un solo juego en todo el sitio |
| Densidad de las páginas técnicas | Cómo hacer legibles párrafos de 300 caracteres | No recortar el texto |
| Tabla nearshore en móvil | Tabla con scroll, tarjetas o lo que funcione | Las 7 filas × 3 modelos |
| Navegación | Cómo agrupar los 8 enlaces | Que estén todos alcanzables |

Material de partida (no vinculante): `.claude/diseno/direccion-visual.md` y los mockups del
registro.

---

## 9. Pendientes del dueño (y qué usa diseño mientras tanto)

| Tema | Mientras no haya respuesta |
|---|---|
| Datos de Umami: páginas de entrada, móvil/escritorio, embudo hasta `lead` | Se diseña móvil primero y cada puerta convierte sola (§ 2.3) |
| Permiso para mostrar capturas de Yasmin Medrano y Valhalla Resume | Casos sin captura de cliente; solo demos propias |
| «3 productos en producción» frente a 2 en vivo + 1 próximo; «usados por millones» | Se diseña con «2» y sin la frase de millones |
| Etiquetas de CTA («Get a free estimate» con dos destinos) | Contacto = «Start your project»; estimador = «Estimate my app» |
| Retirar HoloDashboard y fundir AIShowcase (decisión PO, § 4.5) | Home de 10 secciones |
| Galería `/demos` dentro o fuera del rediseño | Fuera |
| Herramienta de diseño: el perfil dice «directo en código» (`perfil-equipo.md:37`) y este brief pide Stitch | Stitch, por indicación del coordinador; el perfil se actualiza cuando el dueño lo confirme |
