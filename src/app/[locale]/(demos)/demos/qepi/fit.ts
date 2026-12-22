const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export const clamp01 = (v: number) => clamp(v, 0, 1)
export const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2)
