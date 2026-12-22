/* Recursos del panel «El pase». GLB de Blender y piezas bp-*: hasta que existan en public/ la
   interfaz pinta su estado elegante y NO pide el archivo (cero 404). Al llegar: poner el flag en true. */
export const BP = {
  salaGlb: '/demos/brasa-panel/bp-sala.glb',
  salaEnv: '/demos/brasa/estudio.hdr',
  acceso: '/demos/brasa-panel/bp-acceso.webp',
  fondoSalon: '/demos/brasa-panel/bp-fondo-cristal-salon.webp',
  fondoCocina: '/demos/brasa-panel/bp-fondo-cristal-cocina.webp',
  fondoCaja: '/demos/brasa-panel/bp-fondo-cristal-caja.webp',
  fondoM: '/demos/brasa-panel/bp-fondo-cristal-m.webp',
  texPapel: '/demos/brasa-panel/bp-tex-papel-comanda.webp',
  pinza: '/demos/brasa-panel/br-pinza-comanda.webp',
  pinza2x: '/demos/brasa-panel/br-pinza-comanda@2x.webp',
  rielD: '/demos/brasa/3d/br-riel-d.webp',
  rielM: '/demos/brasa/3d/br-riel-m.webp',
} as const

/* Apagados a propósito (2026-12-21): `pinza` dejaba ver solo dos comandas por pantalla y `fondos` ensuciaba la lectura. */
export const BP_READY = { salaGlb: true, acceso: true, fondos: false, riel: false, pinza: false }
