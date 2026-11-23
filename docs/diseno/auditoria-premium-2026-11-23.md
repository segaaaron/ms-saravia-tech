# Auditoría de nivel premium · v3 «Plano vivo» construida · 2026-11-23

Autor: equipo:director-diseno. Estado: **veredicto + alcance para delegar**. Aproximación, no validado
con personas (§ 6). Capturas en `docs/diseno/v3/auditoria-premium-2026-11-23/` (Chrome sin interfaz,
Playwright 1.65, `pnpm dev`, 1440×900 y 390×844, 2026-11-23). Referencias medidas el mismo día con el
mismo navegador: stripe.com, linear.app, vercel.com, raycast.com, apple.com/macbook-pro, framer.com.

## 1. Veredicto

**No llega a premium.** El dueño tiene razón. La dirección v3 no es el problema (Stripe y Vercel prueban
que fondo claro + una tipografía con carácter funcionan); lo es la **ejecución**: lo construido incumple
la propia v3 en 6 puntos medibles. Se mantiene v3. No se abre v4 ni paleta ni fuente nuevas.

Dirección descartada: pasar a oscuro como Linear/Raycast/Framer. El dueño rechazó el oscuro en el lote 2
(`registro-de-aprendizaje.md:39`) y Stripe/Vercel demuestran que no hace falta.

## 2. Medido frente a referencias (nivel 2: ejecución)

| Eje | Referencias (medido) | Sitio (medido) | Juicio |
|---|---|---|---|
| h1 | Linear 64px w510 · Vercel 64 w400 · Framer 54 w500 · Stripe 48 w300 | 64px, Mona Sans wdth 120 wght 640, −0,035em | **A nivel.** No se toca el tamaño |
| h2 de sección | Vercel 56 w450 · Linear 48 w510 · Framer 44 w500 · un solo tratamiento | Home: 48px **w800 wdth 100** (`font-extrabold`, `Services.tsx:43`, `Work.tsx:116`, `DemosShowcase.tsx:54`, `Process.tsx:154`, `About.tsx:34`) ≠ h1 (`.font-display-xl`). Interiores: h2 de **24px** precedido de etiqueta de 14px con raya fina | **Sistema partido.** Dos tratamientos de display en la misma página; interiores sin jerarquía |
| Aire entre secciones | Linear 128 · Framer 120 · Apple 144 | Home 112 (bien). Interiores 56–64 (`mt-14`/`mt-16`) | Interiores apretados, leen como documentación |
| Capa de interacción | Stripe: 210/230 elementos con transición, `cubic-bezier(.25,1,.5,1)` 300ms | Home: 26/47; easing por defecto de Tailwind; **1 sola** clase `active:` en todo `src/`; `transition-all` en `CtaButton.tsx:29` | Falta la capa Arc/Raycast: presión, subrayado que se dibuja, tarjeta que se eleva |
| Producto en el primer pliegue | Linear/Framer: la interfaz real a tamaño real; Stripe/Vercel: + barra de logos | Panel de 3 líneas de registro con ~50 % de la tarjeta en blanco, inclinado, en un campo lima de 380×280 | Es una miniatura, no el producto |

## 3. Defectos y rasgos genéricos (con prueba)

**Bugs (nivel 1):**
- `/work` sin bandas de color: `work/page.tsx:84` usa `p.color`; `src/i18n/en.json` `work.projects[*].color` = `undefined` (las 3). Resultado: ~300px vacíos por caso (`work-vp.png`).
- Slugs crudos al usuario: `services/[service]/page.tsx:296` y `:317` pintan `{slug}` («valhalla-resume ↗»).

**Incumplen v3 § 3.1 / § 6 (criterios 20–22) en código construido:**
- «// BUILT WITH FRONTIER TECHNOLOGY» mono en MAYÚSCULAS (`src/i18n/en.json:942`).
- MAYÚSCULAS en `Footer.tsx:51,68,77,94`, `Contact.tsx:356–445` (6 etiquetas), `About.tsx` (TECH STACK, FOUNDER-LED), `SectionLabel.tsx:14`; nombres de Demos en mayúsculas.
- Cifras grandes con etiqueta pequeña en About (8+ / 2 / 100% / 24h).
- Kit de tarjetas idénticas en Work, Demos, Process y FAQ (v3 pedía bandas a sangre en Work).
- Flecha en botones (`CtaButton.tsx:27`) y «↗» en enlaces.
- Más de un campo de color por vista: Work muestra sky + lime + coral juntos (v3 § 1.3.2).
- Botones en píldora; v3 § 3 fija `r-md` 10. Hex sueltos `#4F46E5`, `#6366F1` en `CtaButton.tsx:29,33`.

**Producto ausente (taste regla 2 «nunca un fondo vacío»; fd «the hero is the work»):** panel del hero medio
vacío; marcos de Work con barras grises tipo esqueleto (se leen como «cargando»); tarjeta Valhalla de
Demos = lima vacío y duplica Work; caso Valhalla = el nombre dentro de un marco de navegador; cabecera
de `/services/ai-agents` = 4 baldosas pastel vacías.

**Composición:** el hero mide 611px y asoma «What We Build» (taste regla 3); Process deja ~230px muertos,
la primera tarjeta se sale por la izquierda (x=21) y su encabezado va centrado en otra columna (x=368)
frente a x=112 del resto; `/work` tiene 3 bordes izquierdos distintos (176 / 240 / 272).
**No verificado:** al volver a Process saltando hacia arriba, el progreso marcaba «5/5» con la tarjeta 3
visible; lo comprueba `equipo:revisor-ui`.

**Confianza (decisión del dueño, no de diseño):** correo `@gmail.com` en contacto y pie de una «US-registered
LLC». Ninguna referencia B2B lo hace; resta más que cualquier ajuste visual. Navegación de 8 enlaces + ES +
CTA (Stripe 5, Vercel 4); «Explore the Product» lleva a demos de una agencia sin producto propio (Nielsen H2).

**Texto de plantilla:** «Built for the Future», «Elite software solutions for ambitious businesses»,
«Silicon Valley-level», «future-proof», «Building the future, one product at a time», encabezados en Title Case.

## 4. Autocrítica (lista de 14, sobre lo construido)

Cumple: 3 (lucide, un trazo), 9, 13 (H4 coherencia y H8 diseño minimalista revisadas: ambas fallan), 14.
No cumple: 1 (hex sueltos), 4 (dos tratamientos de display), 6 (píldora vs `r-md`), 12 (hovers sin tokens).
Fuera de cuenta (no medido en esta pasada): 2, 5, 7, 8, 10, 11. **4/8.**

## 5. Alcance de la siguiente ronda («v3 pulido premium»), por prioridad

Nivel de cambio: pulido profundo dentro de v3. Sin paleta, fuente ni dirección nuevas. Orden del perfil:
`equipo:disenador` → `impeccable` → `autocritica-diseno` → `equipo:revisor-ui` → `equipo:ing-web`.

**P0 · defectos y rasgos prohibidos (compartido, bloquea lo demás)**
1. `/work`: color de cada caso desde el mismo mapa que usa `Work.tsx`, no desde i18n. Criterio: 3 bandas visibles a 1440 y 390.
2. Slugs → título del caso/demo. Criterio: 0 slugs visibles en las 4 páginas de servicio.
3. Fuera MAYÚSCULAS, `//`, mono como etiqueta, flecha en `CtaButton`, cifras de About. Criterio: `grep uppercase` = 0 fuera de `(demos)` y bloques de código.
4. Pide decisión al dueño (no la toma diseño): correo con dominio propio; permiso para capturar yasminmedrano.com y valhallaresume.com.

**P1 · un solo sistema tipográfico (todas las plantillas)**
5. Todos los h2 con `.font-display-l` (wdth 118–120); bajar peso de display a 560–600 (las referencias van de 300 a 510; 800 es lo que hoy delata la plantilla). Sin regla: propuesta a validar sobre captura.
6. h2 de interiores a 40–44px a 1440; quitar la etiqueta de 14px con raya encima (fd: «unnecessary labels above content»).
7. Encabezados en mayúscula inicial (sentence case) y reescritura de los 6 textos de plantilla del § 3 (propuesta de diseño; aprueba el dueño).

**P2 · el producto real en cada visual (momentos de más peso: hero, caso, servicio)**
8. Hero: panel con una traza completa y real (recuperación, llamada a herramienta con argumentos, puntuación de eval, coste, latencia: 8–12 líneas), sin mitad en blanco; campo lima más grande, a sangre hacia la derecha. Se conserva el 3D (decisión del dueño, lote 2 y 11).
9. Work (home): captura real si el dueño autoriza; si no, banda tipográfica del caso (nombre en display + alcance + año, v3 § 7). **Nunca barras de esqueleto.**
10. Demos: sacar Valhalla (ya está en Work) o mostrar su captura. Cabecera de `/services/ai-agents`: diagrama fijo con las etiquetas reales del flujo o el panel de registro lleno, no baldosas vacías. Caso Valhalla: sin marco de navegador vacío.

**P3 · composición y ritmo**
11. Hero `min-height: calc(100svh - nav)`; ninguna sección asoma en el primer pliegue a 1440×900.
12. Un solo borde izquierdo (`.wrap`) en home, `/work` y Process; tarjetas de Process sin salirse; quitar el hueco muerto tras el pin (se conserva la animación: la pidió el dueño).
13. Interiores: separación entre secciones 112–128px; columna de lectura 65ch, visuales hasta el ancho del `.wrap`; la pared de chips de stack en 2 columnas de texto agrupado.

**P4 · capa de microinteracción (Stripe/Linear/Raycast)**
14. Tokens: `--ease-out: cubic-bezier(.25,1,.5,1)` (medido en Stripe), duraciones 160/240/320ms; transiciones por propiedad, nunca `transition-all`.
15. Todo botón con estado de presión (scale .97, 100ms); enlaces con subrayado que se dibuja; tarjeta enlazada sube 2px + `shadow-2`; FAQ abre con altura animada. Todo con variante de movimiento reducido.
16. Nav a 5–6 entradas; «Explore the Product» → «Demos». Botones a `r-md` o se cambia la regla por escrito.

Páginas en alcance: Home completa, `/work`, `/work/[slug]` ×3, `/services/[service]` ×4, `/nearshore` (solo P1 y P3),
Navbar, Footer, Contact, `CtaButton`. Blog, estimate y solutions heredan P1/P4 por clases compartidas y se
comprueban después, sin rediseño.

## 6. Validación pendiente

`equipo:revisor-ui`: capturas a 1440 y 390 en/es junto a `referencias-1440-*.png`, y la duda de Process.
Prueba de 5 segundos del hero y tarea «pide un presupuesto» con 3 a 5 personas del perfil. Hasta entonces:
aproximación, no validado.
