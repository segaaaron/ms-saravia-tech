/* Recursos del VESPER dashboard. Nada se pide a la red hasta que su bandera pase a true (sin 404 en consola).
   Cuando lleguen:
     - Blender (§7 P3): /demos/vesper-dashboard/3d/vd-barras.glb (nodos bar_m01..bar_m12 × _d1.._d6, pivote en la base) y vd-estudio.hdr
     - /demos/vesper-dashboard/vd-fondo-boutique.webp (foto de la boutique, ya desenfocada en el archivo)
   Mientras tanto: la escultura es el gráfico de datos en SVG y el fondo es la foto de la tienda desenfocada por CSS. */
export const VD = {
  barrasGlb: '/demos/vesper-dashboard/3d/vd-barras.glb',
  estudioHdr: '/demos/vesper-dashboard/3d/vd-estudio.hdr',
  fondo: '/demos/vesper-dashboard/vd-fondo-boutique.webp',
  fondoM: '/demos/vesper-dashboard/vd-fondo-boutique-m.webp', // vertical, ≤767 px (C-046)
  fondoProvisional: '/demos/vesper-store/hero-abrigos.webp',
}
export const VD_READY = { barrasGlb: true, fondo: true }

/* Un tono metálico por departamento (leyenda, SVG y GLB): bronce, cobre, latón, champán, marfil y grafito. */
export const TONES = ['#8c5a2b', '#d9783f', '#c9a24a', '#e6d3a3', '#f3ecdc', '#4a4744']
