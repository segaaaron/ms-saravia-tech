/* Recursos que todavía no existen en disco. Se cablean con el nombre de la especificación y
   SOLO se piden los que figuran aquí: sin 404 y con estado propio mientras falten. Al entregarse un archivo, se añade su
   nombre a la lista y la interfaz lo usa sin tocar nada más. */
export const VS_AVAILABLE = {
  /** vs-cat-{calzado,abrigos,ropa,accesorios}.webp — 1800×2400 */
  cat: ['vs-cat-calzado', 'vs-cat-abrigos', 'vs-cat-ropa', 'vs-cat-accesorios'] as string[],
  /** pack-<prenda>-detalle.webp — macro del tejido, 1600×2000 */
  detalle: ['pack-abrigo-detalle', 'pack-chaqueta-detalle', 'pack-camisa-detalle', 'pack-punto-detalle', 'pack-pantalon-detalle', 'pack-sneaker-aero-detalle', 'pack-sneaker-runner-detalle', 'pack-bolso-detalle', 'pack-reloj-detalle'] as string[],
  /** vs-caja-00..23.webp — secuencia de la caja de regalo, Blender §7 (nº de fotogramas disponibles, 0 = ninguno) */
  caja: 24,
  /** 3d/vs-reloj.glb + 3d/vs-estudio.hdr — visor 360° del reloj, Blender §7 */
  reloj: false,
}
export const catPhoto = (val: string): string | null => {
  const n = 'vs-cat-' + (val === 'prendas' ? 'ropa' : val)
  return VS_AVAILABLE.cat.includes(n) ? `/demos/vesper-store/${n}.webp` : null
}
export const boxFrame = (i: number): string | null => (VS_AVAILABLE.caja > 0 ? `/demos/vesper-store/vs-caja-${String(Math.min(i, VS_AVAILABLE.caja - 1)).padStart(2, '0')}.webp` : null)
export const WATCH_GLB = '/demos/vesper-store/3d/vs-reloj.glb'
export const WATCH_ENV = '/demos/vesper-store/3d/vs-estudio.hdr'
let boxPre = false
/** Precarga los fotogramas de la caja (se llama al abrir el pago, para que el cierre no empiece en blanco). */
export const preloadBox = () => { if (boxPre || !VS_AVAILABLE.caja) return; boxPre = true; for (let i = 0; i < VS_AVAILABLE.caja; i++) { const im = new Image(); im.src = boxFrame(i)! } }
