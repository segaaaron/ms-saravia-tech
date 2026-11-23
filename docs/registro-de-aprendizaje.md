# Registro de aprendizaje — diseño

## Lote 1 · Rediseño "Ink & Signal" P0–P5 (2026-11-20)

**Qué se cerró:** sistema de diseño completo + 5 pantallas (Home/Hero, Contact+Estimate CTA,
Services+Work, Process+About+FAQ+Footer, página interior `/estimate`) como Design Components en
Claude Artifacts: https://claude.ai/artifact/Y1HkfKnvaa3m2bpZ2XgpDV

**Línea base (sitio actual, medida por `equipo:director-diseno`):** ≈0/8 criterios medibles
(29 hex sueltos, 101 rgba, 16 niveles de opacidad de texto, 2 combinaciones bajo 4.5:1, sin
`MotionConfig reducedMotion`). Ver `.claude/diseno/direccion-visual.md` §1.

**Puntaje de cierre (autocrítica, 2 pasadas de `equipo:revisor-ui`):**
- P1 (Main.dc.html): aprobado en 2ª pasada tras corregir 2 defectos altos (hex/rgba sueltos, dos
  CTA rellenos en una vista) + 4 medios/bajos.
- P2–P5 (Contact, ServicesWork, ProcessAboutFaqFooter, Estimate): 7/12 en la 1ª pasada →
  corregido: texto en `ink-500` bajo 4.5:1 (7 instancias, debía ser `ink-400`), acordeón FAQ sin
  foco de teclado (4 preguntas sin `tabindex`/`role`/`mss-focusable`), 18 chips del estimador sin
  foco visible, radio de chip fuera de escala (`r-sm`→`r-xs`), cifras de ejemplo inconsistentes
  entre la card de Contact y `/estimate`.

**Lección para el próximo lote:** fijar un único token de texto secundario por defecto
(`ink-400`) desde el primer componente base y nunca usar el token de "borde" (`ink-500`) para
texto, aunque el contraste "se vea bien" a ojo — dos de los tres defectos altos de este lote
fueron exactamente ese error, repetido en archivos distintos porque cada artboard se escribió
desde cero sin un componente de texto compartido. Para P6+ (si se construyen más páginas
interiores), extraer `mss-field-label`/texto-secundario como clase única reusada, no repetir el
`style="color:var(--ink-500)"` inline por archivo.

**Pendiente de validación (no bloquea, documentado en `direccion-visual.md` §11) [lote 1]:** prueba con
3-5 personas del perfil, axe/Lighthouse real, informe de quejas de la competencia
(`equipo:investigador-ux`), medición de First Load/LCP sobre el build real de Next.js (estos
Artifacts son mockups estáticos, no el código de producción).

## Lote 2 · Dirección visual v2 «Taller de color» (2026-11-20)

| Qué se intentó | Qué pasó | Lección concreta |
|---|---|---|
| La v1 «Ink & Signal» (fondo `#08090E`, índigo + menta, 90/8/2 de neutros) se eligió por continuidad con OG/anuncios/demos y porque 5 de 10 estudios de referencia usan oscuro | **El dueño la rechazó con furia**: «quiero colores reales vivos no negros», «básico, sin color, feo». El encargo original ya decía «paleta de colores llamativos» y la v1 lo leyó como «contención» | Cuando el dueño pide «llamativo», no se reinterpreta como «sobrio que hace destacar el acento». Se le enseñan 2 direcciones **en imagen** (Gemini/Stitch) antes de fijar tokens, y la tendencia del sector no manda sobre la preferencia de marca del dueño |
| v2: referencias reales capturadas y medidas por píxel (Stripe, ustwo, thoughtbot, Zapier, Wise, Ramp) en `.claude/diseno/referencias/`; paleta clara con 4 colores de servicio + índigo de acción; contraste calculado de 40+ pares | Propuesta escrita en `.claude/diseno/direccion-visual.md`; v1 archivada. Imágenes de Gemini pendientes: el agente no ve el MCP de nanobanana y el hilo principal tiene que lanzar los prompts del §12 | Un agente sin acceso a una herramienta MCP deja los prompts listos en el documento y lo dice en el reporte; no inventa que consultó Gemini. Queda pendiente puntuar con `equipo:autocritica-diseno` cuando haya pantallas |
| § 7 de la v2 prohibía todo 3D e inclinación, por la línea base (`TiltCard` en 7 componentes, partículas) | El dueño pidió dos veces «un objeto/efecto 3D» y «más vida». Se le avisó una vez con la prueba; insistió y decidió él. Se registró como excepción en `.claude/diseno/direccion-visual.md` § 14: un único elemento, la «Pila del agente» en el panel Agent Runtime, en CSS 3D, sin three.js y sin bucle | Una prohibición escrita como «nada de X» no deja salida cuando el dueño pide X. Hay que escribir **por qué** se prohíbe (X como decoración repetida, X que pesa) y qué versión de X sí se aceptaría (un único elemento, que explique algo, dentro de R3, R5 y R10). Así la excepción sale del criterio, no del gusto |

## Lote 3 · Pipeline de diseño reemplazado + auditoría contra "tells" de IA (2026-11-20)

| Qué se intentó | Qué pasó | Lección concreta |
|---|---|---|
| El dueño rechazó el equipo armado unilateralmente («borra a ese equipo de mierda que creaste») y dio un pipeline exacto de skills/agentes (brief-diseno → frontend-design+taste-skill → disenador/prototype → pick-ui-library → impeccable/break-ui → autocritica-diseno → revisor-ui → ing-web) | Se reemplazó el pipeline anterior en `.claude/perfil-equipo.md`, verificando antes que cada skill/agente existiera en el entorno (no se registró nada sin comprobar) | Cuando el dueño da una lista concreta de herramientas, no se sustituye por el propio juicio de "cuáles encajan mejor" — se usa la suya, verificada, no la propia |
| Se corrió `frontend-design` sobre el Home ya "terminado" | El skill trae una lista explícita de tells de diseño generado por IA. El Home caía en casi todos a la vez: fondo crema + acento cálido, kit de tarjetas idénticas con la misma sombra en Services/Work/Demos, eyebrow en MAYÚSCULAS sobre las 8 secciones, flecha "→"/"↗" en 9 links, una sola palabra del h1 resaltada, scroll motion genérico (fade-up en cada tarjeta) | Pasar un detector mecánico (`impeccable`) no basta — ese detector no mide "se ve genérico", mide errores técnicos. Hace falta un skill de crítica estética con una lista concreta de qué evitar, corrido DESPUÉS de que el contenido y el color ya estén bien, porque el "look genérico de IA" vive en la estructura (eyebrows, flechas, cards idénticas, motion scattered), no en la paleta |
| Se corrigieron los 5 puntos: headline sin resaltado de palabra, eyebrows fuera, flechas fuera de los links, scroll motion genérico removido (se dejó solo el momento orquestado del hero + Agent Runtime), Services pasó de grid de 4 tarjetas idénticas a lista editorial con divisores | `impeccable detect` después de los cambios no marcó regresiones nuevas | Para el próximo lote: correr `frontend-design` (o el inventario de tells) ANTES de dar por cerrada cualquier pantalla, no solo al final cuando el dueño ya se quejó tres veces |

## Lote 4 · Verificación con navegador real de los 5 defectos altos + regresión de tells de IA (2026-11-20)

| Qué se intentó | Qué pasó | Lección concreta |
|---|---|---|
| `equipo:ing-web` corrigió overflow 320px, contraste 2.85:1, ink-400 como texto, animación infinita del Agent Runtime y doble CTA índigo, más la regresión de eyebrows/flechas/palabra resaltada — pero sin Playwright en su sesión, solo con build/lint/curl/cálculo manual de contraste | `equipo:revisor-ui` instaló Playwright en un directorio aparte (`npm install playwright` fuera del repo, el proyecto lo tiene desinstalado a propósito), levantó `pnpm build && pnpm start` y midió los 7 puntos con DOM real: `scrollWidth-clientWidth` en html = 0 a 320px (en/es); contraste medido 5.86:1 en "MS" y "NOVA Nutrition" (ink-900 #1b1940 sobre coral-500 #ff6a3d); `--color-ink-400` ya no existe como variable computada, los labels usan `--color-ink-600` (#4a4766); `getAnimations()` del punto del Agent Runtime confirma `iterations:2, duration:1600ms` y el array queda vacío (terminada) a los ~13.5s sin volver a listarse; un solo CTA índigo relleno (`rgb(79,70,229)`) dentro del viewport 1440×900, el del nav es outline; captura del h1 sin eyebrow/mayúsculas/flechas/palabra resaltada; `/nearshore`, `/work`, `/estimate`, `/blog` responden 200 con contenido completo | Todos los defectos quedaron corregidos de verdad, no solo "debería andar" — la verificación con navegador real encontró una discrepancia menor (no un defecto): `body.scrollWidth-clientWidth` da 34px a 320px por el drawer móvil fijo fuera de pantalla, mientras que `html` (la medida que importa porque `overflow-x:clip` vive ahí) da 0. Para la próxima vez: medir siempre en `document.documentElement`, no en `document.body`, cuando el layout tiene elementos `position:fixed` — el body incluye su caja en `scrollWidth` aunque esté clippeado y fuera de vista |

## Lote 5 · Reapertura de la capa estética: v3 «Plano vivo» (2026-11-22)

| Qué se intentó | Qué pasó | Lección concreta |
|---|---|---|
| Juzgar si «Taller de color» v2 alcanzaba «novedoso, elegante, tecnológico, buena paleta» antes de migrar las plantillas interiores | Con capturas reales de la home construida: fondo crema (rasgo n.º 1 de diseño generado según `frontend-design`), casi sin color sobre el pliegue (la v2 prometía 35 %), cifras grandes con etiqueta pequeña, etiquetas mono en mayúsculas en marquee/trabajo/demos, banda lavanda. Se reabrió solo la capa estética (fondo, tipografía, forma, aplicación del color) y se conservó lo medido (R1–R12, colores de servicio, CTA, 3D único). Lámina en `docs/diseno/v3/` | Una dirección se juzga sobre la **captura de lo construido**, no sobre el documento: la v2 escrita cumplía su 60/35/5, la página construida no. Antes de migrar más plantillas a un sistema, capturar la home y pasarle la lista de rasgos de `frontend-design` |
| Presentar dos direcciones como en lotes anteriores | El dueño pidió una sola salvo que sean de verdad distintas. La única alternativa era «v2 cumplida», variante del mismo sistema: se descartó | No se fabrica una segunda opción para cumplir el formato. Si la alternativa comparte paleta y tipografía, no es una dirección: es un ajuste |
| Inventario de lo que falta migrar | El encargo decía 5 plantillas; el `grep` del tema oscuro da 8 rutas + el estimador | El alcance de una migración se mide con `grep` sobre el código, no se copia del resumen anterior |


## Lote 6 · Especificación de plantillas v3 "Plano vivo" (2026-11-22)

| Qué se intentó | Qué pasó | Lección concreta |
|---|---|---|
| Traducir la v3 aprobada (tokens, paleta, Mona Sans) a especificaciones de plantilla construibles para home + `/services/ai-agents` (madre) y las 8 rutas + estimador que seguían en tema oscuro | Se escribió `docs/diseno/especificacion-v3-plantillas-2026-11-22.md` con tokens CSS exactos, los 4 estados por plantilla y el detalle que la tabla de dirección no cubría (breakpoints, qué elemento de la tabla semántica, radios). Se detectó y corrigió en la propia autocrítica un error de borrador: reutilizar el panel 3D único del hero en `/services/ai-agents` por comodidad, cuando la regla (`v2 § 14.3.12`) es explícita en que ese 3D es único en el sitio | Reusar un componente ya hecho "porque ya existe" puede violar una regla de unicidad ya decidida (el 3D como excepción rara, no como patrón) — conviene releer la regla de la pieza que se va a reutilizar, no solo copiar el JSX |
| Delegar a `equipo:revisor-ui` (verificar el panel del hero a 1440px) y a `equipo:ing-web` (construir) como pide el pipeline | El agente `equipo:disenador` solo tiene la herramienta `Skill` (lanza skills) en este entorno, no una herramienta para invocar otros agentes de equipo | Un agente de diseño que recibe el encargo de "avanzar todo el pipeline hasta construir" no puede completarlo solo si su caja de herramientas no incluye invocar agentes — hay que decirlo en el reporte en vez de simular que se delegó, para que quien orquesta dé el siguiente paso real |

## Lote 7 · Home nueva desde cero como artifact de Claude Design, con nanobanana (2026-11-22)

| Qué se intentó | Qué pasó | Lección concreta |
|---|---|---|
| El dueño rechazó parchear el HTML del artifact viejo y construir solo en el repo; pidió una home nueva desde cero, como artifact Design, con animación real e imágenes premium de nanobanana. El director debía dirigir a `equipo:disenador` | El director no tiene herramienta para invocar agentes (igual que el lote 6). Escribió él la especificación completa (secciones, copy en/es, animación por sección con tokens, 4 prompts de nanobanana) y la entregó al orquestador, que publica el artifact. La v3 decía «sin imágenes generadas»: se añadió la adenda § 10 con la regla «cada imagen generada sostiene o enmarca una cosa real» | Cuando el dueño pide imágenes generadas en una dirección que las excluía, no se discute el canal: se fija **qué puede salir en la imagen** (pantallas en negro para poner encima la captura real, sin trabajo de clientes ni personas). Así la imagen suma brillo sin inventar producto. Pendiente medir: captura real del artifact por `equipo:revisor-ui` y prueba con 3 a 5 personas |

## Lote 8 · Maqueta construida de la home v3 a partir de la especificación del lote 7 (2026-11-22)

| Qué se intentó | Qué pasó | Lección concreta |
|---|---|---|
| Construir la home como HTML interactivo autocontenido, al pie de la letra de `home-nueva-especificacion-2026-11-22.md`, con las 4 imágenes de nanobanana y capturas reales de las demos | nanobanana respondió 429 con `limit: 0` en los tres modelos (3.1 flash, pro, 2.5 flash) del plan gratuito: no salió ninguna imagen. Se usó el respaldo de la especificación § 5 (campo plano y captura real en marco). Las 7 capturas se tomaron de producción con Chrome sin interfaz. La fila Consultoría queda con el campo sun vacío porque IMG-04 no tiene captura de respaldo. Maqueta en `docs/diseno/home-nueva-maqueta-2026-11-22.html` | Antes de prometer imágenes generadas en un lote, se comprueba la cuota con una llamada de prueba. Toda imagen generada necesita un respaldo que no deje el campo vacío: IMG-04 no lo tenía, y la especificación no lo podía cumplir |
| Revisar la maqueta con el navegador real (Playwright fuera del repo): 24 comprobaciones de movimiento, estados y foco, más capturas a 1440, 390 y 320 en español | Aparecieron 6 defectos que en el documento no se veían. (1) `svg{display:block}` anulaba `hidden`: spinner visible en reposo y dos iconos en el menú. (2) Centinelas de 1 px en Proceso: un salto de scroll no los dispara y el paso se quedaba en 5. (3) Los pasos se medían contra el centro de la pantalla y se adelantaban medio viewport. (4) El 78 % del panel se calculaba sobre la caja de contenido, no sobre el campo, y partía la llamada `find_slots(...)`. (5) Panel de Servicios fuera de vista en las filas 3 y 4. (6) Logotipo de la nav de 32 px de alto. Todos están corregidos y verificados | Las reglas de movimiento ligadas al scroll se prueban saltando a varias posiciones, no solo desplazándose despacio. Un centinela de IntersectionObserver cubre su tramo entero. Toda maqueta lleva `[hidden]{display:none !important}` desde el primer archivo |

## Lote 9 · Verificación de la migración v3 de las 5 plantillas interiores + foto de stock en Demos (2026-11-23)

| Qué se intentó | Qué pasó | Lección concreta |
|---|---|---|
| El encargo pedía migrar 5 plantillas (nearshore, work, work/[slug], services/[service], solutions/[industry], blog, blog/[slug] — 7 rutas reales) de la v1 oscura a la v2 "Taller de color", más migrar `body` de `globals.css` y quitar una foto de stock sin licencia ("Savera GT") de `DemosShowcase` | `grep` sobre el código confirmó que las 7 rutas y el `body` de `globals.css` **ya estaban migrados** a v3 "Plano vivo" (más reciente y ya aprobada que v2, según `docs/diseno/direccion-visual-v3-2026-11-22.md` + `especificacion-v3-plantillas-2026-11-22.md`, con comentarios `v3 § n` en el propio código) — trabajo de una sesión anterior no registrado en este archivo. Solo quedaba sin resolver el punto de `DemosShowcase.tsx`: la tarjeta "Savera GT" seguía con una foto de Unsplash sin licencia anotada, de un hypercar que no es cliente ni demo propia | El encargo citó la v2 como fuente de verdad vigente, pero el repo ya tenía una v3 aprobada y aplicada más reciente — `.claude/perfil-equipo.md` no se había actualizado para apuntar a ella. Antes de migrar algo "porque el encargo lo pide", se hace `grep` del propio código: puede que el trabajo ya esté hecho por una sesión no registrada, y el documento de dirección citado puede estar obsoleto frente a uno más nuevo en `docs/diseno/` |
| Sustituir la tarjeta "Savera GT" por un proyecto real del catálogo (`projects.ts`) | Se eligió Valhalla Resume (color lime del servicio IA, sin pisar las 3 categorías ya cubiertas por Pulse/Vesper/Aura) con el patrón "campo de color + nombre" que `Work.tsx` ya usa para casos reales sin permiso de captura (brief § 9), enlazando a `/work/valhalla-resume` con una etiqueta de CTA distinta ("View case" / "Ver caso") en vez de "Open demo" | Meter un caso de cliente real dentro de una sección titulada "interactive demos you can open right now" estira la promesa del subtítulo (la página de caso no es una demo que se "abre"); se mitigó con el CTA diferenciado y el enlace real, pero queda como aviso para el dueño, no como bloqueo — revisar en un lote futuro si el subtítulo de la sección debe aclarar que incluye casos reales, no solo demos propias |

## Lote 10 · Corrección de los 2 defectos de `DemosShowcase` (tarjeta Valhalla Resume) + 2 fixes chicos del handoff (2026-11-23)

| Qué se intentó | Qué pasó | Lección concreta |
|---|---|---|
| D1 (media): `equipo:revisor-ui` encontró "VALHALLA RESUME" duplicado — una vez grande dentro del campo lime (`DemosShowcase.tsx:107-109`) y otra vez en el `<h3>` del cuerpo (línea 151), rompiendo el patrón de las otras 3 tarjetas y de `Work.tsx:71-84` | Se quitó el `<span>` del nombre dentro del campo lime; el campo ahora solo muestra el tag ("AI Resume Builder"), el nombre vive solo en el `<h3>`, igual que Pulse/Vesper/Aura | — |
| D2 (alta, WCAG 2.2 SC 2.4.7): el `<Link>` de cada una de las 4 tarjetas ocupa toda la tarjeta, cuyo contenedor tiene `overflow-hidden` (`DemosShowcase.tsx:78`) — el outline de foco por defecto quedaba recortado e invisible al navegar con Tab | Se añadió `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--color-indigo-700)]` al `<Link>` de las 4 tarjetas (offset negativo para que el anillo quede dentro del límite recortado por `overflow-hidden`, en vez de fuera como el patrón positivo de `Work.tsx:116`) | Verificado con Playwright real (Tab x4 sobre las 4 tarjetas a 1440px): captura muestra el anillo índigo sólido completo alrededor de cada tarjeta, sin recorte. `getComputedStyle` ya daba `outline-width:2px` antes de la captura — la captura fue la que confirmó que no estaba cortado por el `overflow-hidden` del padre. Lección de `revisor-ui`: **probar el foco de teclado con captura real, no solo `getComputedStyle`, porque `overflow-hidden` en el contenedor puede anular un outline que en el DOM se ve correcto** |
| Dos fixes chicos del handoff: deprecation warning de TypeScript en `Contact.tsx` sobre `FormEvent` | `@types/react` marca `React.FormEvent` como `@deprecated` ("FormEvent doesn't actually exist"), sugiere `SubmitEvent` para el evento nativo de envío de formulario. Se cambió `handleSubmit`'s a `React.SubmitEvent<HTMLFormElement>`, sin tocar lógica | `tsc --noEmit` y `eslint` ya no muestran el warning; comportamiento sin cambios (mismo `e.preventDefault()`) |
| Verificación final | `pnpm build` compila 11/11 páginas sin error, `npx tsc --noEmit` sin salida, `npx eslint src` sin salida | — |

