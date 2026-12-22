/* QR versión 1 (21×21), corrección L, modo byte, máscara 0: hasta 17 caracteres ASCII.
   ponytail: una sola versión y una sola máscara (válidas para cualquier lector); si hiciera falta más texto, subir de versión. */
const N = 21
const exp: number[] = [], log: number[] = []
for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x & 256) x ^= 0x11d }
const mul = (a: number, b: number) => (a && b ? exp[(log[a] + log[b]) % 255] : 0)

function ecc(data: number[]): number[] {
  let g = [1]
  for (let i = 0; i < 7; i++) { const n = new Array(g.length + 1).fill(0); g.forEach((c, j) => { n[j] ^= c; n[j + 1] ^= mul(c, exp[i]) }); g = n }
  const r = new Array(7).fill(0)
  for (const d of data) { const f = d ^ r.shift()!; r.push(0); g.slice(1).forEach((c, j) => { r[j] ^= mul(c, f) }) }
  return r
}

export function qrMatrix(text: string): boolean[][] {
  const bytes = Array.from(text.slice(0, 17), (c) => c.charCodeAt(0) & 255)
  let bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map((b) => b.toString(2).padStart(8, '0')).join('')
  bits += '0'.repeat(Math.min(4, 152 - bits.length)); bits += '0'.repeat((8 - (bits.length % 8)) % 8)
  const cw = bits.match(/.{8}/g)!.map((b) => parseInt(b, 2))
  for (let p = 0xec; cw.length < 19; p ^= 0xec ^ 0x11) cw.push(p)
  const all = [...cw, ...ecc(cw)]
  const m: boolean[][] = Array.from({ length: N }, () => new Array(N).fill(false))
  const fn: boolean[][] = Array.from({ length: N }, () => new Array(N).fill(false))
  const set = (x: number, y: number, v: boolean) => { m[y][x] = v; fn[y][x] = true }
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0) }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]])
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy))
      if (x >= 0 && x < N && y >= 0 && y < N) set(x, y, d !== 2 && d !== 4)
    }
  const data = (L << 3) | 0 // nivel L = 01, máscara 0
  let rem = data
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
  const f = ((data << 10) | rem) ^ 0x5412
  const b = (i: number) => ((f >>> i) & 1) === 1
  for (let i = 0; i <= 5; i++) set(8, i, b(i))
  set(8, 7, b(6)); set(8, 8, b(7)); set(7, 8, b(8))
  for (let i = 9; i < 15; i++) set(14 - i, 8, b(i))
  for (let i = 0; i < 8; i++) set(N - 1 - i, 8, b(i))
  for (let i = 8; i < 15; i++) set(8, N - 15 + i, b(i))
  set(8, N - 8, true)
  let k = 0
  for (let right = N - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let v = 0; v < N; v++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = ((right + 1) & 2) === 0 ? N - 1 - v : v
      if (!fn[y][x] && k < all.length * 8) { m[y][x] = ((all[k >> 3] >> (7 - (k & 7))) & 1) === 1; k++ }
      if (!fn[y][x]) m[y][x] = m[y][x] !== ((x + y) % 2 === 0)
    }
  }
  return m
}
const L = 1
