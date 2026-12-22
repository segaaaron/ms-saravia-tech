import type { CSSProperties } from 'react'
/* Únicos estilos en línea del panel: valores que solo existen en ejecución (índice de entrada, anchos en %, posiciones). */
export const ix = (i: number): CSSProperties => ({ ['--i' as string]: i })
export const wd = (w: string): CSSProperties => ({ width: w })
