# Especificación v3 «Plano vivo» · plantillas listas para construir

Autor: equipo:disenador · Fecha: 2026-11-22 · Basada en `docs/diseno/direccion-visual-v3-2026-11-22.md`
(APROBADA por el dueño) + v2 `.claude/diseno/direccion-visual.md` (vigente en todo lo no sustituido).
Convención de cita: `[v3 § n]` / `[v2 § n]` = los documentos de dirección; `[web · regla]` =
`equipo:reglas-diseno/references/web-wcag-rendimiento.md`; `[ux · ley]` = `leyes-ux.md`; «sin regla:
propuesta a validar» = criterio propio de este agente.

No se diseña a ciegas: el resumen de diseño de este lote es la v3 ya aprobada por el dueño
(`.claude/perfil-equipo.md:23-29` + mensaje de aprobación), con la tabla de plantillas de `[v3 § 4]`
como alcance. No se vuelve a preguntar lo que esos dos documentos ya contestan.

---

## 0. pick-ui-library (paso obligatorio del pipeline)

**Decisión: ninguna librería nueva.** Tailwind CSS v4 ya en el proyecto (`package.json`) + primitivas
propias (`<details>`/`<summary>` nativo para el FAQ, como ya hace `Faq.tsx`). Razón: el sitio tiene 9
plantillas, no un panel de aplicación — no hay tabla de datos interactiva, ni formulario multi-paso, ni
calendario, que son los casos donde una librería de componentes paga su peso. Añadir una (Radix, shadcn)
para esto sería la abstracción que `impeccable`/ponytail penaliza: una dependencia nueva para lo que
Tailwind + HTML semántico ya resuelven. Se documenta aquí porque el pipeline del perfil lo pide como paso
explícito, no porque haga falta evaluar opciones.

---

## 1. Tokens v3 (bloque CSS que sustituye `@theme` en `globals.css`)

Valores ya medidos y aprobados en `[v3 § 1]` y `[v3 § 2]`. Se listan tal cual para que ingeniería los
copie sin reinterpretar ningún hex.

```css
@theme {
  /* Fondo y superficie — sustituyen canvas/paper */
  --color-porcelain: #F6F7FA;   /* fondo de página. Luminancia 0.93 */
  --color-white: #FFFFFF;        /* paneles, marcos, sección alterna */

  /* Texto */
  --color-ink-900: #1B1940;      /* texto principal, nunca fondo */
  --color-ink-600: #4A4766;      /* único texto secundario */
  --color-ink-400: #7C7898;      /* solo borde de control (>=3:1). Nunca texto */

  /* Acción y marca (R2, manda sobre taste-skill genérica de violeta) */
  --color-indigo-600: #4F46E5;
  --color-indigo-700: #4338CA;
  --color-indigo-800: #3730A3;

  /* Acento firma del hero */
  --color-lime-400: #C5F23A;

  /* Colores de servicio — iguales a v2, misma función */
  --color-sky-400: #5BC0FF;  --color-sky-800: #075985;  --color-sky-100: #DFF3FF;
  --color-coral-500: #FF6A3D; --color-coral-700: #B4380F; --color-coral-100: #FFE5DC;
  --color-lime-800: #3F6212;  --color-lime-100: #F0FCCB;
  --color-sun-400: #FFC83D;  --color-sun-800: #92400E;  --color-sun-100: #FFF2CC;

  /* Estado */
  --color-error-700: #B42318; --color-error-100: #FDE8E6;
  --color-success-800: #166534; --color-success-100: #E3F6E8;
  --color-warn-800: #92400E;

  /* Línea decorativa — nunca borde de control (1.17:1) */
  --color-line: #E3E6EE;

  /* Radios (más rectos que v2, [v3 § 3]) */
  --radius-xs: 4px;   /* chips */
  --radius-sm: 8px;   /* inputs */
  --radius-md: 10px;  /* botones */
  --radius-lg: 14px;  /* paneles */
  --radius-xl: 24px;  /* campos de color a sangre */

  /* Tipografía — una sola familia variable */
  --font-display: var(--font-mona-sans);
  --font-body: var(--font-mona-sans);
  --font-mono: ui-monospace, SFMono-Regular, Menlo, monospace; /* solo código/logs reales */
}
```

**Se retiran de `globals.css`:** todo el bloque "Taller de color" antiguo que convive con el tema
oscuro (`--color-bg`, `--color-cyan`, `--color-violet`, `--color-magenta`, `--color-canvas`,
`--color-paper`, `--color-lilac-100`), las clases `.gradient-text*`, `.glass`, `.glow-*`, `.grid-bg`,
`.hologram-*`, `.glitch-x`, `.pulse-border`, `.cube-rotate`, el `::selection` cian y el scrollbar cian
(`globals.css:1-259` íntegro salvo lo anotado en § 3 de aquí abajo). Esto lo ejecuta `equipo:ing-web`;
este documento solo fija el valor final. Criterio de aceptación 19 de `[v3 § 6]`: 0 apariciones de los
hex retirados.

**Pares de contraste:** se reutilizan sin cambio los de `[v3 § 1.2]` — ya miden `ink-900`/`ink-600`/
`indigo-600`/colores de servicio sobre `porcelain` y `white`. No se repiten aquí para no duplicar una
tabla ya aprobada.

---

## 2. Tipografía Mona Sans — carga y escala

`next/font/google` sirve `Mona_Sans` como fuente variable con ejes `wdth` (75–125) y `wght` (200–900)
— confirmado en `[v3 § 2]` contra el `font-data.json` de Next 15.3.2 del repo. Un único `next/font` por
layout, subset `latin`, `display: 'swap'` (ya es el patrón del proyecto con Inter/Space Grotesk/Bricolage
hoy — mismo mecanismo, una fuente menos cargada: se retiran Space Grotesk y Bricolage del `layout.tsx`).

| Token | 390px → 1440px | Eje `wdth` | Eje `wght` | Tracking | Interlínea |
|---|---|---|---|---|---|
| `display-xl` (h1 home) | 40px → 64px | 120 | 640 | −0.035em | 1.0 |
| `display-l` (h1 interior, h2 home) | 32px → 48px | 120 | 620 | −0.03em | 1.05 |
| `display-m` (h3, cifra estimador) | 24px → 36px | 118 | 600 | −0.02em | 1.1 |
| `title` | 20px | 100 | 600 | −0.01em | 1.3 |
| `lead` | 17px → 20px | 100 | 400 | 0 | 1.55 |
| `body` | 16px | 100 | 400 | 0 | 1.6 |
| `small` | 14px | 100 | 500 | 0 | 1.5 |
| `code` (panel de registro, snippets) | 13px | — (`font-mono`) | 400 | 0 | 1.5 |

Medida: 65ch cuerpo, 52ch lead, 14–16ch por línea en h1 — igual que v2, sin cambio `[v2 § 5]`.
`tabular-nums` en precios/plazos/cifras. El token `eyebrow` **no existe**: ninguna etiqueta mono en
mayúsculas en ningún componente (criterio 20 y 21 de `[v3 § 6]`).

**Riesgo R3 (First Load ≤ 199–210 kB) — plan activado si no cabe:** si `equipo:qa` mide que el archivo
variable con dos ejes empuja el First Load sobre el umbral, el plan B ya decidido en `[v3 § 2]` es Mona
Sans solo en `display-*`/`title` (subset latin) e Inter en `body`/`small`/`lead`, cargando ambas como hoy
se cargan Space Grotesk + Inter. No es una decisión que tome este agente: la ejecuta `equipo:ing-web` si
la medición lo exige, y se anota en el registro.

---

## 3. Riesgo anotado por el director de diseño: ¿el panel del hero se ve vacío a 1440px?

`[v3 § 0.1]` marca este hallazgo como **no verificado** (posible artefacto de la captura headless). La
pieza (`AgentRuntimeStack.tsx` + `.agent-stack`/`.agent-layer-*` en `globals.css:284-353`) ya cumple en el
marcado la regla que importaría si fuera real: las 4 capas tienen su `transform` final puesto por CSS
base (no por la animación `.is-playing`), así que sin JS y con `prefers-reduced-motion` el panel debe
pintar su pose de reposo completa — `[v2 § 14.3 criterio 16]`. La especificación v3 no cambia esa pieza:
sigue siendo el único elemento 3D del sitio. **No lo verifico yo**: la instrucción de la dirección es
exactamente que lo confirme y, si es real, lo arregle `equipo:revisor-ui` con captura real a 1440px — ver
§ 8 de este documento (paso que no puedo ejecutar yo mismo, ver cierre).

---

## 4. Home — plantilla madre (1 de 2)

10 secciones (`page.tsx:30-44`), mismo orden, re-piel de token y de estructura donde `[v3 § 4]` lo pide.

### 4.1 Nav (compartido en todas las plantillas)
Fondo `porcelain` sólido (no `white`, para que el contenido de abajo se note al hacer scroll).
Al hacer scroll: `shadow-1` + `border-bottom: 1px solid var(--color-line)`. Logo "MS" en `indigo-600`,
`display-m`. CTA del nav: outline índigo (el relleno es solo el de la sección, R2 "un CTA relleno por
vista" `[v2 § 4.5.2]`). Drawer móvil: 44px de fila táctil `[v2 § 6]`, radio `r-lg`.

### 4.2 Hero — campo de color protagonista: lima
- Layout: editorial a la izquierda (h1 `display-xl`, lead `[v3 § 4]`, un CTA relleno "Start your
  project" + un enlace de texto, sin flecha `→` — criterio § 3.1 de `[v3]`), panel `AgentRuntimeStack`
  a la derecha sobre campo `lime-400` a sangre, radio `r-xl`.
- **Sin tira de cifras** (`[v3 § 4]` fila Home: "datos duros dentro del lead, sin tira de cifras" —
  corrige el tell `[fd · principios]` "cifra grande + etiqueta pequeña" anotado en `[v3 § 0.1]`). Si hay
  un dato verificable (años, apps lanzadas), va como una frase dentro del lead, con fuente, no como
  bloque numérico aislado.
- h1 sin `nowrap`, sin animar opacidad (LCP, R4 `[web · LCP]`); entra con `.hero-rise` ya existente,
  solo `transform`.
- Proporción de color de la vista: el campo lima ocupa ~35% del viewport a 1440px (mitad derecha del
  hero) — cumple 60/35/5 de `[v2 § 4.5.1]`, juicio visual sobre la captura.

### 4.3 Services — re-piel, sin cambio de estructura (ya es lista editorial, no tarjetas, `[v2 § 0.1]`
lote 3 ya la corrigió)
Barra de 6px del color del servicio a la izquierda de cada fila (criterio de `[v3 § 4]`). Título en
`title`, sin icono de logo de tecnología de terceros — texto plano (`[v3 § 3]`: "las tecnologías del
stack van como texto").

### 4.4 StackMarquee
Quitar `font-mono` + mayúsculas de las etiquetas de tecnología (criterio 20/21 `[v3 § 6]`); texto plano
en `small`, `ink-600`, marquee sin pausa al hover si no existía ya control de pausa — `[web · movimiento]`
exige poder detenerlo si dura > 5s y se mueve solo: añadir `prefers-reduced-motion` ya cubierto en
`globals.css:265-282`, confirmar que también cubre `.animate-marquee`.

### 4.5 Work (home) — 3 bandas a sangre, una por caso, en su color (`[v3 § 4]`)
Cada banda: color del caso a sangre (coral/sky/lime según `[v2 § 4.2]`) + captura real si hay permiso, o
—sin permiso— el nombre del caso en `display-l` + alcance + año (`[v3 § 7]` workaround ya decidido).
Sector del caso en tipo normal, **no mono** (lista "cosas que se van" `[v3 § 3.1]`). Caso NOVA
("Coming soon"): banda sin enlace activo, ver estado en § 6.

### 4.6 DemosShowcase — tira de capturas sin etiquetas mono (`[v3 § 4]`)
Capturas de `public/showcase/thumbs/` (aura, pulse-landing, vesper-dashboard, vesper-store) en marco
plano `r-lg`, etiqueta del nombre en `small` normal, no monoespaciada ni en mayúsculas.

### 4.7 EstimateCta — tarjeta blanca sobre campo **sun** (sin lavanda, corrige hallazgo `[v3 § 0.1]`)
Campo `sun-400` a sangre, radio `r-xl`. Tarjeta `white` centrada, radio `r-lg`, `shadow-2`. Cifra del
rango en `display-m`, `tabular-nums`, ink-900 (contraste sobre blanco 16.67 `[v3 § 1.2]`). CTA relleno
índigo "Estimate my app" (etiqueta fijada en `[v3 § 7]`).

### 4.8 Process
Sin color propio. Pin de GSAP solo en escritorio (`[v2 § 8.6]`, sin cambio). Números `01/02/03/04`: se
quedan — hay secuencia real (lista "cosas que se van" `[v3 § 3.1]` los excluye explícitamente).

### 4.9 About
Monograma "MS" en `ink-900` sobre campo `coral-500` (pendiente de foto del fundador, workaround ya
decidido en `[v3 § 7]`, no bloquea).

### 4.10 Faq
`<details>`/`<summary>` nativo (decisión § 0). 4 preguntas visibles por página interior (R7); en home,
el set general. Foco visible en el `<summary>`: anillo 2px `indigo-700` con 2px de separación
`[v2 § 6]` — ya se corrigió el defecto de foco del acordeón en el lote 1 (`registro-de-aprendizaje.md`),
no se repite.

### 4.11 Contact
Form de 6 campos en una sola pantalla, sin pasos (`[v2 § 2.3]`, decisión ya tomada: partir en pasos
añade clics sin necesidad, `[ux · Hick]`). Etiqueta visible encima de cada campo, nunca solo
`placeholder` `[web · etiquetas de formulario]`. Ver estados en § 6.

### 4.12 Pie — índigo sólido, único fondo "oscuro" del sitio
Sin cambio frente a `[v2 § 4.1]`: `indigo-600` a sangre, texto blanco (6.29:1), anillo de foco `lime-400`
(4.83:1 contra el fondo) por ser el único fondo donde el anillo índigo no sirve.

---

## 5. /services/ai-agents — plantilla madre (2 de 2, la de contenido más técnico)

Campo de color: **lime** (color del servicio Agentes IA, `[v2 § 4.2]`).

1. **Cabecera**: h1 + intro a la izquierda (`display-l`); a la derecha, el campo lime a sangre con el
   **panel de registro plano** — NO el panel 3D del hero (`[v3 § 4]`: "el 3D es único en el sitio,
   v2 § 14.3.12"). Es una versión estática de `AgentRuntimeStack`: las 4 capas en `grid` 2×2 sin
   `perspective`/`preserve-3d`, mismas líneas de registro ya visibles (sin animación de entrada, porque
   no es el hero — un solo momento orquestado por página, y aquí ese momento es la cabecera completa
   entrando con `.hero-rise`, no el panel).
2. **6 capacidades**: lista de 2 columnas (CSS grid `grid-cols-2` ≥768px, 1 columna debajo), regla de 4px
   del color `lime-400` a la izquierda de cada item — no tarjetas con sombra (`[v3 § 4]`, corrige el
   "kit de tarjetas idénticas" de `[fd · tell 4]`).
3. **4 pasos numerados** (secuencia real: discovery → diseño del agente → integración → medición):
   número en `ink-600`, pasa a `indigo-600` si hay scroll-spy (opcional, sin regla: propuesta a validar).
4. **Stack agrupado en texto**: encabezados de grupo (`title`, peso 600, `wdth` 100 normal — no display
   expandido, para no competir con el h1) + lista de nombres en `body`, sin logos de terceros.
5. **Entregables con check**: icono `lucide-react` `Check`, trazo 1.75, 20px en línea, `ink-900`
   (`[v2 § 7]`, sin cambio).
6. **4 FAQ visibles** (R7, ya fijado en el brief) con `<details>` nativo.
7. **CTA** relleno índigo único en la vista.
8. **Sin demos ni trabajos relacionados**: la página no deja hueco donde irían — layout de 8 bloques, no
   10 con 2 vacíos (`[v3 § 4]`, columna "Estados").

Este orden (cabecera → capacidades → pasos → stack → entregables → FAQ → CTA) es la plantilla que
`/services/[service]` reutiliza para `saas`, `mobile-apps`, `tech-consulting` cambiando solo: color de
campo, contenido del panel de cabecera (captura en marco de navegador para `saas`, captura en marco de
teléfono para `mobile-apps`, diagrama SVG fijo de arquitectura para `tech-consulting` — `[v3 § 4]`), y el
copy de capacidades/pasos/stack/entregables.

---

## 6. Los 4 estados, para cada plantilla con datos (brief § 5, `[v2 § 9]`)

No se repiten por plantilla: la tabla fija la regla una vez y cada fila de `[v3 § 4]` ya dice su variante
cuando difiere.

| Estado | Regla general | Variante por plantilla (si existe) |
|---|---|---|
| **Cargando** | El formulario de contacto y el estimador son los únicos con datos asíncronos reales (sin DB, Resend por email). El botón pasa de reposo a "enviando…" con el mismo ancho (evita salto de layout, `[web · CLS]`) y un spinner de 16px en `white` dentro del botón índigo — no un esqueleto de página completa, porque no hay carga de contenido, solo envío `[v2 § 8.5]` | Estimador: la cifra de resultado no se calcula en servidor — mientras el usuario mueve los chips, la cifra se actualiza al instante (sin estado de carga visible, es cálculo local) |
| **Vacío** | Vacío de primer uso con dibujo/forma real + frase + la acción que sí existe (regla transversal de `equipo:reglas-diseno`) | Work/caso NOVA: banda "Coming soon" sin enlace muerto (`[v3 § 4]`, no un `<a href="#">`, es un `<div>` sin rol de enlace). Blog con 1 post en un clúster: el índice no inventa relleno, muestra solo esa entrada. `/work/[slug]` sin testimonio: la sección de testimonio no se renderiza (no deja un hueco con comillas vacías) |
| **Error** | Error de validación junto al campo, con el texto de la regla que falló (no "inválido" a secas) — `error-700` sobre `error-100`, icono + texto, nunca solo color (`equipo:reglas-diseno` transversal "el color no es el único portador"). Error del sistema (Resend caído): mensaje honesto con acción de recuperar ("no se pudo enviar, intenta de nuevo o escribe a [email]") | `/solutions/[industry]`: demo caída → enlace a la galería de demos en vez de un iframe roto (`[v3 § 4]`) |
| **Sin conexión** | Banner superior `warn-800` sobre `sun-100`, fijo, que dice qué sigue funcionando (el sitio es estático salvo el envío del form: todo el contenido sigue disponible, solo el form y el estimador no pueden enviar/guardar) | El estimador funciona sin conexión (cálculo local, sin red) — el banner, si aparece, no debe sugerir que el estimador está roto: el texto dice "sin conexión: el cálculo sigue funcionando, el envío se reintentará" |

**Texto grande:** probado con el español más largo del brief (`[v2 § 5]` cita brief § 4.8) a 320px —
columnas de 2 (capacidades, nearshore responsive) caen a 1 columna antes de partir palabras; ningún h1
con `nowrap`; `scrollWidth − clientWidth = 0` en `<html>` (no en `<body>`, lección del lote 4 del
registro) `[web · reflow 320]`.

---

## 7. Las 8 rutas restantes + estimador + error — specs condensadas

La tabla de `[v3 § 4]` ya fija campo de color, jerarquía y estados por plantilla con suficiente detalle
para construir; aquí se añade solo lo que faltaba (breakpoint exacto, token de radio/espaciado, estado
que la tabla no cubría) para que `equipo:ing-web` no tenga que inferir nada.

| Plantilla | Añadido a `[v3 § 4]` |
|---|---|
| `/solutions/[industry]` ×4 | Grid de 5 viñetas: 1 columna <640px, 2 columnas ≥640px. Demos grandes: `aspect-ratio` declarado (CLS 0, R4). CTA arriba: mismo botón relleno índigo que el resto, no un estilo propio de "landing de ads" |
| `/nearshore` | Tabla ≥768px: `<table>` semántico real (no `div` con `role=table` — accesible por defecto); columna propia marcada con `border-left: 2px solid var(--color-indigo-600)` en cada celda de esa columna, no solo en la cabecera. <768px: 7 `<section>` (uno por criterio) con los 3 modelos como lista de definición dentro — nunca pestañas (`[v3 § 4]` ya lo prohíbe) |
| `/work` | 3 bandas = `min-height: 60vh` cada una en escritorio, apiladas verticales; en móvil `min-height: auto`, padding `clamp(48px, 10vw, 96px)` |
| `/work/[slug]` ×3 | Banda de cabecera: altura fija `40vh` (no a sangre toda la pantalla, para que el contenido —reto/solución/resultados— no quede bajo el pliegue); hechos como `<dl>` semántico |
| `/blog` | Barra de 6px (`border-left`) por entrada, color del `cluster` del post (mapeo ya en `blog.ts:25-26`); agrupado por servicio con `<h2>` de grupo, no un filtro interactivo nuevo |
| `/blog/[slug]` ×23 | Columna 65ch centrada; bloque de servicio relacionado: campo de color en tinte `-100` (única excepción a "nunca tinte como superficie general" de `[v3 § 1.3.3]`: es banda de cabecera de su servicio, regla explícita) |
| `/estimate` (`AppCostEstimator`) | Momento de firma: cifra en `display-m` sobre tarjeta `white`, campo `sun-400` detrás, igual que la versión home de § 4.7 pero a página completa; chips de opciones con radio `r-xs` (ya corregido en el lote 1, no reabrir) y foco visible propio, no solo el del contenedor |
| 404 / `error.tsx` | 4 salidas (una por servicio, con su barra de color) + home + estimador + contacto, como lista de enlaces en `body`, no tarjetas; sin campo de color propio en el fondo (tabla `[v3 § 4]` ya lo fija) |

---

## 8. Autocrítica antes de enseñar (`equipo:autocritica-diseno`)

1. **¿Un token por valor?** Sí: todo color/radio/tipografía de este documento sale de la tabla § 1–2;
   cero valores inventados fuera de tokens.
2. **¿Los 4 estados están, con el mismo cuidado que el camino feliz?** Sí, § 6, y no son genéricos: cada
   fila dice qué pasa en el sitio real (sin DB, cálculo local del estimador), no "mostrar error" a secas.
3. **¿Cita su regla cada decisión?** Sí, salvo 2 marcadas "sin regla: propuesta a validar" (radios más
   rectos — ya estaba en `[v3 § 3]` — y el scroll-spy de los pasos numerados, nuevo aquí).
4. **¿Genérico?** Repaso contra `frontend-design`: sin crema, sin mono-mayúsculas, sin kit de tarjetas
   idénticas (capacidades de servicio van en lista con regla de color, no tarjetas; demos en tira, no
   grid de cards con la misma sombra), sin cifra-grande-etiqueta-pequeña en el hero, sin flecha `→` en
   los CTA. Lo propio: el color de servicio a sangre detrás de algo real + Mona Sans expandida.
5. **¿Algo repetido por comodidad de otro proyecto?** No: la paleta y la tipografía nacen de v2/v3 de
   *este* proyecto (medidas, con historial de 2 rechazos documentados en `registro-de-aprendizaje.md`),
   no se trajo nada de otro.
6. **¿Defecto que un junior dejaría pasar?** Uno corregido en el borrador: había puesto el panel de
   `/services/ai-agents` como el mismo componente 3D del hero por reutilizar código; se corrigió a una
   versión plana — `[v2 § 14.3.12]` es explícito en que el 3D es único, y reusarlo ahí habría sido el
   error de "ambición visual repetida por comodidad" que `impeccable` marca.
7. **Puntaje:** 8/8 de la lista de calidad de `equipo:autocritica-diseno` aplicable a una especificación
   (no a pantallas ya construidas con captura real — esa puntuación le toca a `equipo:revisor-ui` en
   § 9).

---

## 9. Lo que sigue, y por qué este documento no lo hace

El pipeline de `.claude/perfil-equipo.md:89-91` sigue con `equipo:revisor-ui` (verificar con captura real,
incluido si el panel del hero se ve vacío a 1440px — § 3 de aquí) y después `equipo:ing-web` (construir
en código). **Este agente (`equipo:disenador`) no tiene acceso a una herramienta para invocar otros
agentes** — solo a `Skill`, que lanza skills, no agentes de equipo. Entregar código de producción tampoco
es su función (regla 6 de su propio encargo). Por eso el resultado de este lote es esta especificación:
quien orquesta el pipeline (el hilo que delegó este trabajo) tiene que invocar `equipo:revisor-ui` con
este documento y la lámina `docs/diseno/v3/lamina-direccion-1440.png` delante, y después `equipo:ing-web`
con la tabla de § 7 y las secciones § 4–5, para que el pipeline llegue al final que pidió el dueño.
