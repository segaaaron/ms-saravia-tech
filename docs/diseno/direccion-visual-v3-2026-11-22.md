# Dirección visual v3 · «Plano vivo» · propuesta única para aprobar

Autor: equipo:director-diseno · Fecha: 2026-11-22 · Estado: **propuesta para aprobar por el dueño**.
Aproximación sin validar hasta cumplir § 9.

- Sustituye la **capa estética** de la v2 «Taller de color» (`.claude/diseno/direccion-visual.md`). Todo lo
  que no se nombra aquí sigue vigente en la v2: restricciones R1–R12 del brief, espaciado (§ 6), tokens de
  movimiento (§ 8), excepción 3D «Pila del agente» (§ 14), criterios de aceptación (§ 10).
- La v2 **no se edita** hasta que el dueño apruebe esta v3. Al aprobarse, la v2 se archiva como hizo la v1.
- Lámina para que el dueño la vea: `docs/diseno/v3/lamina-direccion-1440.png` (fuente:
  `lamina-direccion.html`). Es una lámina de dirección (paleta, tipo, composición del hero), **no** la
  pantalla final: las pantallas las dibuja `equipo:disenador`.
- Convención: `[fd · tell N]` = lista de rasgos de diseño generado de `frontend-design` (skill leída
  2026-11-22); `[taste · regla]` = `taste-skill` 2.5; `[web · regla]` = `equipo:reglas-diseno`
  `web-wcag-rendimiento.md`; «sin regla: propuesta a validar» = criterio propio.

---

## 0. Decisión

**La dirección actual no alcanza el estándar pedido («novedoso, elegante, tecnológico, buena paleta»).
Se reabre la capa estética. Se entrega UNA sola dirección** (instrucción del dueño, 2026-11-22: dos
opciones solo si son de verdad distintas; la única alternativa real era «v2 cumplida», que es una variante
del mismo sistema, así que se descartó).

### 0.1 Prueba (capturas reales, nivel 2)

Capturas con Chrome headless a 1440 px sobre `pnpm dev` el 2026-11-22 (no se guardan en el repo):

| Hallazgo | Prueba | Por qué no cumple |
|---|---|---|
| Fondo crema `#FFFCF7` / `#F5F1E8` con acento cálido | `src/app/[locale]/globals.css` (`--color-canvas`, `--color-paper`) | Es literalmente el rasgo n.º 1 de diseño generado: «warm cream background (near #F4F1EA)… terracotta accent» `[fd · tell 1]`. No se lee «tecnológico» |
| Por encima del pliegue casi no hay color: un botón índigo y un tinte lima pálido | captura home 1440 | La v2 prometía hasta un 35 % de color por vista (v2 § 4.5.1); lo construido no lo da. Es el mismo error que hizo rechazar la v1 (`registro-de-aprendizaje.md:39`) |
| Cifras grandes con etiqueta pequeña («2 / Products launched», «8+ / Years») | captura home | «a big number with a small label… is the default treatment» `[fd · principios]` |
| Etiquetas mono en MAYÚSCULAS: «// BUILT WITH FRONTIER TECHNOLOGY», «AESTHETIC MEDICAL CLINIC», «HYPERCAR» | captura home | `[fd · tell 5]`. El lote 3 las quitó de los eyebrows pero siguen en marquee, tarjetas de trabajo y demos |
| Trabajo y demos como kit de tarjetas idénticas con el mismo radio | captura home | `[fd · tell 4]` |
| Banda del estimador en lavanda `#E8E6FF` | captura home | `[taste · § 6]` prohíbe violeta/lavanda en el diseño propio; además se lee plantilla SaaS |
| Bricolage Grotesque | `src/app/[locale]/layout.tsx:2` | Cálida y algo excéntrica, buena para «taller», no para «elegante y tecnológico» (juicio visual) |
| El panel Agent Runtime del hero se vio **vacío** a 1440 en la captura (a 390 sí tenía registro) | captura home 1440 | Puede ser un artefacto del headless. **No verificado.** Si no lo es, incumple v2 § 14.3 criterio 16 (pose final sin JS). Lo comprueba `equipo:revisor-ui` |
| 8 rutas siguen en el tema oscuro (cian/violeta/magenta, degradados): nearshore, services/[service], solutions/[industry], work, work/[slug], blog, blog/[slug], estimate (`AppCostEstimator`) | `grep` de `gradient|cyan|violet|magenta|text-white` en `src/app/[locale]/(site)` | Costura visible. Son **8 rutas + el estimador**, no 5 |

Lo que **sí** funciona y se conserva: el contenido técnico de las páginas interiores (RAG, evals,
recall@k, idempotencia) es el mejor activo de marca del sitio, y la v3 lo pone en primer plano; el sistema
de color por servicio (significa algo); el CTA índigo (R2); el 3D CSS explicativo (§ 14 v2 —
autorizado un segundo uso en Work el 2026-11-23, ver nota más abajo); el
trabajo de accesibilidad ya medido.

### 0.2 Qué es «Plano vivo» en una frase

Un estudio de ingeniería a la luz del día: fondo porcelana frío, tinta índigo, titulares en una grotesca
**expandida** de precisión, y el color de cada servicio usado **a sangre y a plena saturación** detrás
de cosas reales (el agente funcionando, capturas, diagramas), nunca en tintes pastel decorativos.

---

## 1. Paleta

Contraste calculado con la fórmula de luminancia de WCAG 2.2; el script se comprobó con blanco/negro =
21,00 e índigo/blanco = 6,29.

### 1.1 Rampa de 6 tonos

| # | Rol | Token | Hex | Cambio frente a v2 |
|---|---|---|---|---|
| 1 | Fondo de página | `porcelain` | `#F6F7FA` | **Nuevo**, sustituye a `canvas` crema y a `paper`. Luminancia 0,93 (cumple v2 § 10.2) |
| 2 | Superficie: paneles, marcos, sección alterna | `white` | `#FFFFFF` | Nuevo. La profundidad sale de blanco sobre porcelana + `shadow-2` |
| 3 | Texto principal (nunca fondo) | `ink-900` | `#1B1940` | Igual |
| 4 | Acción y marca (R2) | `indigo-600` | `#4F46E5` | Igual |
| 5 | Acento firma: el campo del hero (agentes IA) | `lime-400` | `#C5F23A` | Igual de hex; ahora es campo a sangre, no tinte |
| 6 | Cierre: pie | `indigo-600` | — | Igual (único fondo «oscuro»; luminancia 0,117) |

Colores de servicio: **mismos hex que v2** (sky `#5BC0FF`, coral `#FF6A3D`, lime `#C5F23A`, sun
`#FFC83D`, y sus `-800/-700` para texto). Ya están medidos, en código y con significado. Lo que cambia es
**cómo** se usan (§ 1.3).

**Se retiran:** `canvas` `#FFFCF7`, `paper` `#F5F1E8`, `lilac-100` `#E8E6FF` y los tintes `-100` como
superficie general (se quedan solo en las bandas del § 1.3.3).

### 1.2 Pares nuevos medidos (sobre porcelana y blanco)

| Primer plano | / `porcelain` | / `white` | Uso |
|---|---|---|---|
| `ink-900` | 15,56 | 16,67 | texto |
| `ink-600` | 8,22 | 8,81 | único texto secundario (lección lote 1) |
| `ink-400` | 3,92 | 4,20 | **solo** bordes de control (≥ 3:1); nunca texto |
| `indigo-600` | 5,87 | 6,29 | CTA, enlaces |
| `indigo-700` | 7,38 | 7,90 | hover, foco |
| `error-700` · `success-800` | 6,14 · 6,66 | 6,57 · 7,13 | estados |
| `sky-800` · `coral-700` · `lime-800` · `sun-800` | 7,06 · 5,58 · 6,61 · 6,62 | 7,56 · 5,98 · 7,08 · 7,09 | texto de servicio |
| `line` `#E3E6EE` | 1,17 | 1,25 | solo decorativa |

Sobre campos de color (sin cambios frente a v2 § 4.4): `ink-900` sobre sky 8,28 · coral 5,86 · lime
12,81 · sun 10,78. Siguen prohibidos: texto blanco sobre coral (2,85) y CTA índigo sobre sky (3,12) o
coral (2,21).

### 1.3 Reglas de aplicación

1. **60 / 35 / 5 se mantiene** (lección del lote 2: «llamativo» no se reinterpreta como sobrio). El 35 %
   viene de **campos a sangre** con algo real dentro, no de tintes.
2. **Un campo de color protagonista por vista.** Home: el lima del hero. Página de servicio: el color del
   servicio. Caso: el color del caso. `[ux · Von Restorff]`
3. Tintes `-100`: solo como banda de cabecera de su página de servicio o caso, una por página.
4. El índigo sigue reservado para acción y pie. Un CTA relleno por vista (v2 § 4.5.2).
5. Cero degradados, cero cristal, cero desenfoque (sin cambios).

**Choque de reglas, dicho una vez:** `taste-skill` prohíbe el violeta en el diseño propio; el índigo
`#4F46E5` está en esa familia. Manda R2 (decisión del dueño, `docs/CONTEXT.md:132-133`). Se cumple el
espíritu de la regla quitando la lavanda como superficie.

---

## 2. Tipografía

| Rol | Familia | Por qué |
|---|---|---|
| Titulares (h1–h3, cifra del estimador) | **Mona Sans** variable, `wdth` 118–122, `wght` 600–660, tracking −0,03 a −0,035em | Grotesca de precisión con eje de anchura. La versión expandida da el carácter «instrumento de ingeniería» y la elegancia por proporción, sin serif de moda ni la grotesca neutra de plantilla. Disponible en `next/font/google` (comprobado en el `font-data.json` de Next 15.3.2 del repo: ejes `wdth`, `wght`). Licencia OFL |
| Texto e interfaz | **Mona Sans** `wdth` 100, `wght` 400/500/600 | Una sola familia, el contraste lo hace la anchura `[fd · «one family or two»]`. Un solo archivo variable sustituye a Bricolage + Inter |
| Código y registros | `ui-monospace, SFMono-Regular, Menlo, monospace` | **Solo** dentro de código o logs reales (panel del agente). Nunca como etiqueta `[fd · tell 5]` |

Escala: se conserva la de v2 § 5 (tamaños, interlíneas, medidas 65ch/52ch), cambiando la familia. El
token `eyebrow` (mono MAYÚSCULAS) **se elimina**. h1 de la home: 64 px a 1440 (lámina), 40 px a 390.

**Riesgo no verificado:** el peso del archivo variable de Mona Sans con dos ejes. `equipo:qa` lo mide
contra R3 (First Load ≤ 199–210 kB). **Plan B ya decidido:** si no cabe, Mona Sans solo para titulares
(subconjunto latin) e Inter para el texto, como hoy.

---

## 3. Forma, iconos, imagen y movimiento

- **Radios** (más precisos que v2): `r-xs` 4 · `r-sm` 8 (inputs, chips) · `r-md` 10 (botones) · `r-lg`
  14 (paneles) · `r-xl` 24 (campos de color) · `r-full`. Sin regla: propuesta a validar (`taste-skill`
  pide radios más rectos para herramientas técnicas).
- **Sombras:** las 3 de v2 (`shadow-1`, `shadow-2`, `shadow-cta`). Ninguna más.
- **Iconos:** `lucide-react`, trazo 1.75, sin cambios. Las tecnologías del stack van **como texto**, no
  con logos de terceros (`equipo:autocritica-diseno` punto 10 manda sobre `taste-skill` regla 7).
- **Imagen (un solo estilo):** cosa real sobre campo de color a sangre — captura de producto, panel HTML
  vivo o diagrama fijo en SVG. Capturas disponibles: `public/showcase/thumbs/` (aura, pulse-landing,
  vesper-dashboard, vesper-store). Prohibido: stock, cerebros, robots, grafos de nodos decorativos.
- **Imágenes generadas:** esta dirección **no necesita** imágenes ni renders generados para el sitio: el
  objeto 3D es CSS (v2 § 14; segundo uso autorizado en Work, ver nota al final de § 1) y el resto son
  capturas reales. Si `equipo:disenador` justifica un render,
  el canal fijado por el dueño (2026-11-22) es **Gemini en gemini.google.com vía claude-in-chrome**, no
  nanobanana, y nunca como relleno ni sustituto de una captura de cliente.
- **Movimiento:** tokens y movimiento reducido de v2 § 8, sin cambios. Un solo momento orquestado por
  página (hero en la home; ninguno en interiores salvo el FAQ que abre y el formulario que confirma).

### 3.1 Lista de «cosas que se van» (se comprueba con `grep` en la revisión)

Etiquetas mono en MAYÚSCULAS · prefijos `//` · cifras grandes con etiqueta pequeña en el hero · kit de
tarjetas idénticas en Trabajo y Demos · flechas `→` en botones · lavanda · crema · texto en degradado ·
`TiltCard` · partículas · numeración `01/02` donde no hay secuencia (en Process y en los «4 pasos» de
servicio sí la hay y se queda).

---

## 4. Plan de las plantillas (home + 8 rutas restantes)

Cada puerta convierte sola (brief § 2.3). Todas: 390 y 1440 px, en y es; las de texto largo también a
320 px en español (brief § 7.3). Estados del brief § 5 incluidos.

| Plantilla | Campo de color | Jerarquía y forma | Estados que hay que dibujar |
|---|---|---|---|
| **Home** (re-piel) | lima en el hero | Hero como la lámina; datos duros dentro del lead (sin tira de cifras). Servicios: lista editorial (ya está) con barra de 6 px del color. Trabajo: 3 bandas a sangre alternas, una por caso, en su color. Demos: tira de capturas sin etiquetas mono. Estimador: tarjeta blanca sobre campo **sun** (sin lavanda). Pie índigo | Pila del agente sin JS y con movimiento reducido; caso sin permiso de captura |
| **/services/[service]** ×4 | el del servicio | Cabecera: h1 + intro a la izquierda, a la derecha el campo con la cosa real (saas: captura vesper-dashboard; ai-agents: panel de registro **plano** — el 3D no se reusa aquí por comodidad, v2 § 14.3.12; mobile-apps: captura en marco de teléfono; tech-consulting: diagrama fijo SVG de arquitectura). 6 capacidades como lista de 2 columnas con regla de 4 px del color, no tarjetas. 4 pasos numerados (secuencia real). Stack agrupado en texto con encabezados de grupo en tipo normal. Entregables con check. 4 FAQ visibles (R7). CTA | Sin demos ni trabajos relacionados (bloques opcionales: la página no deja hueco); texto español más largo a 320 px |
| **/solutions/[industry]** ×4 | ninguno propio; las demos van sobre el color del servicio que las construye | Público PyME desde anuncios Meta (supuesto: móvil). CTA arriba, 5 viñetas en lenguaje llano, 1–3 demos grandes, 4 FAQ visibles, CTA | 1 sola demo; demo caída (enlace a la galería) |
| **/nearshore** | ninguno; tabla en blanco sobre porcelana | Tabla 3 modelos × 7 filas: en escritorio tabla real con nuestra columna marcada por borde índigo 2 px; **a menos de 768 px, 7 bloques (uno por criterio) con los 3 modelos dentro**, sin pestañas ni scroll lateral (no se oculta información). 6 motivos en lista, no tarjetas. 6 FAQ. CTA | Texto español largo a 320 px; «Get a free estimate» con dos destinos (brief § 3.3, pendiente del dueño) |
| **/work** | color de cada caso | 3 bandas a sangre: color del caso + captura (o, sin permiso, nombre del caso en display grande + alcance y año). Sector en tipo normal, no mono | Caso «Coming soon» (NOVA) sin enlace muerto |
| **/work/[slug]** ×3 | banda de cabecera del color del caso | Hechos (categoría, alcance, año) como lista de definición; reto / solución / resultados a 65ch; testimonio solo si existe (R9); CTA | Sin testimonio; sin captura |
| **/blog** | ninguno; barra de 6 px del color del clúster en cada entrada | Índice tipográfico agrupado por servicio, sin portadas (5 posts no tienen; así ninguno queda «vacío»). Título + 1 línea + fecha | Clúster con 1 post |
| **/blog/[slug]** ×23 | barra fina del clúster | Columna de lectura 65ch, h2 y listas con ritmo, servicio relacionado como bloque con su color, CTA | Post sin servicio relacionado |
| **/estimate** | sun en el resultado | Momento de firma (v2 § 9.2): cifra en display expandido sobre tarjeta blanca en campo sun | Estados del brief § 5.2 |
| 404 / error | ninguno | Salidas a los 4 servicios con su barra de color, home, estimador y contacto | — |

Momentos con pulido extra (por orden): hero de la home, resultado del estimador, éxito del formulario,
cabecera de servicio.

---

## 5. Orden de trabajo y quién lo hace (pipeline de `.claude/perfil-equipo.md`)

1. **Dueño aprueba esta v3** con la lámina delante. Sin eso no se dibuja.
2. `equipo:disenador` (+ `prototype`): tokens v3 como primitivas → nav/pie → hero de la home → una página de
   servicio (`ai-agents`, la de contenido más técnico) como plantilla madre → solutions → nearshore → work →
   blog → estimate. Lote 1 = home + servicio; se revisa antes de seguir.
3. `pick-ui-library`: se espera «ninguna nueva» (Tailwind v4 + primitivas propias; FAQ con `<details>`
   nativo). Se documenta la decisión.
4. `impeccable` / `break-ui` → `equipo:autocritica-diseno` (puntuar contra el lote 4).
5. `equipo:revisor-ui` con captura real (incluido el panel vacío del § 0.1).
6. Solo entonces `equipo:ing-web`, al levantar el bloqueo.

---

## 6. Criterios de aceptación que se añaden a v2 § 10

19. 0 apariciones de `#FFFCF7`, `#F5F1E8`, `#E8E6FF` y de los tokens `canvas`, `paper`, `lilac-100`.
20. 0 textos en `font-family` mono fuera de bloques de código o registro.
21. 0 `text-transform: uppercase` en etiquetas.
22. Un único campo de color protagonista por vista (juicio visual sobre la captura a 390 y 1440).
23. Un solo archivo de fuente variable cargado (o dos, si se activa el plan B del § 2), medido en la red.

---

## 7. Pendientes que arrastra (no bloquean la aprobación de la dirección)

| Pendiente | Mientras tanto |
|---|---|
| **Foto del fundador** (About y éxito del formulario) | Monograma «MS» en `ink-900` sobre campo coral. No se genera ningún retrato |
| **Permiso para capturas** de Yasmin Medrano y Valhalla Resume (brief § 9) | Banda tipográfica del caso (nombre grande + alcance + año), sin captura |
| **Opción A de nanobanana (v2 § 12)** | **Se cierra: queda obsoleta.** El dueño pidió una sola dirección y fijó Gemini vía Chrome como canal; los prompts A/B de la v2 ya no aplican |
| Informe de quejas de la competencia | Sigue sin existir. Se pide a `equipo:investigador-ux` antes de Work y Process |
| Etiquetas de CTA con dos destinos (brief § 3.3) | Contacto = «Start your project»; estimador = «Estimate my app» |
| Flujo en mermaid de las 4 puertas → contacto (`equipo:flujos`) | Pendiente; no bloquea la dirección, sí el cierre del lote |

---

## 8. Autocrítica de la propuesta

1. ¿Historia coherente? Sí: «ingeniería real, a la vista» en todas las puertas.
2. ¿Qué ve primero el ojo? El h1 (LCP, R4) y, después, el agente funcionando en el campo lima.
3. ¿Genérico? Revisado contra los 5 rasgos de `frontend-design`: sin crema, sin fondo casi negro, sin
   retícula de periódico, sin kit de tarjetas, sin etiquetas mono en mayúsculas. Lo propio: la grotesca
   expandida + el color de servicio a sangre detrás de cosas reales.
4. ¿Algo repetido por comodidad? El riesgo es repetir el «campo + objeto» en las 9 plantillas. Por eso
   solo lo llevan home, servicio, caso y estimador; nearshore, solutions y blog son tipográficas.
5. ¿Algo pedido que perjudica? Ninguno nuevo.

**Nota 2026-11-23:** el dueño pidió explícitamente más imágenes/animación/3D "si gusta" tras ver el
Home en vivo. Se autorizó un **segundo** uso del 3D CSS (perspective+transform, sin three.js, sin
bucle infinito) en `Work.tsx` para enmarcar el trabajo real — acotado a eso, no decorativo. La regla
de "3D único" de v2 § 14 queda reinterpretada como "3D acotado a enmarcar entregables reales, nunca
decorativo ni en bucle", no como "un solo lugar en todo el sitio". El panel de `/services/ai-agents`
sigue plano por decisión aparte (no reusar el 3D del hero por comodidad).

## 9. Validación pendiente («aproximación, no validado»)

Aprobación del dueño con la lámina; prueba de 5 s del hero y tarea «pide un presupuesto» con 3 a 5
personas del perfil (al menos una en español); axe o Lighthouse en home, `/services/ai-agents`,
`/nearshore` y `/estimate`; medición de R3 con la fuente nueva.

---

## 10. Adenda 2026-11-22 · estilo de imagen con nanobanana (cambia § 3 y § 7)

Decisión del dueño, transmitida por el orquestador el 2026-11-22: diseño nuevo de la home como artifact
de Claude Design, con animación real e imágenes premium **generadas con nanobanana** (no Gemini por
Chrome). Sustituye la línea «esta dirección no necesita imágenes generadas» del § 3 y la fila «Opción A
de nanobanana… se cierra» del § 7. Nada de lo anterior se borra.

Regla que lo acota (para que no caiga en imagen de ambiente ni en stock, `[taste · § 6]`, `[fd · «the
hero is the work, not a mood»]`): **cada imagen generada sostiene o enmarca una cosa real.**
1. Estilo único: fotografía de estudio de producto, fondo de papel continuo plano en el hex exacto del
   color del servicio, luz de softbox arriba a la izquierda, sombras de contacto nítidas. Sin personas,
   texto, logos, pantallas encendidas, brillos, neón ni degradados.
2. Pantallas de dispositivo **apagadas y en negro plano**: el artifact pone encima la captura real
   (`public/showcase/thumbs/vesper-dashboard.webp`; capturas a 390 de `/demos/pulse-socio` y
   `/demos/pulse-login`). Nunca una interfaz inventada por el generador.
3. Prohibido generar: trabajo de clientes (Yasmin Medrano, Valhalla Resume, NOVA), retratos, cerebros,
   robots, redes de nodos.
4. Imágenes: IMG-01 pila del agente (lima), IMG-02 pantalla SaaS (sky), IMG-03 dos teléfonos (coral),
   IMG-04 revisión de arquitectura impresa (sun). Prompts exactos entregados al orquestador en el informe
   del lote 7 (`registro-de-aprendizaje.md`).
5. Pendiente: leer y anotar los términos de uso comercial de las imágenes de Gemini antes de publicar en
   producción (no verificado).
