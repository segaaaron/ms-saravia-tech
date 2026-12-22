import type { CSSProperties } from 'react'
/* Únicos estilos en línea del panel: valores que solo existen en ejecución (índice de entrada, anchos en %, posiciones). */
export const ix = (i: number): CSSProperties => ({ ['--i' as string]: i })
export const wd = (w: string): CSSProperties => ({ width: w })

/** Singular en los plurales con «s»: 1 plato, 2 platos. */
export const one = (n: number, plural: string) => (n === 1 ? plural.replace(/(sh)es$|s$/, '$1') : plural)
