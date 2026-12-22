// Iconos propios: rejilla 24, trazo 1,5, extremos redondos. Los trazados son los de
// public/demos/vesper-dashboard/iconos/ic-*.svg, sin retoques.
const P = {
  calendar: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M12 6v6l4 2',
  copy: 'M8 8h12v13H8z M4 16V3h12',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 20h16',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  gift: 'M20 12v9H4v-9 M2 7h20v5H2z M12 7v14 M12 7H8a2 2 0 1 1 2-2c0 2 2 2 2 2 M12 7h4a2 2 0 1 0-2-2c0 2-2 2-2 2',
  hanger: 'M3 20h18l-9-9-9 9z M12 11V7a2 2 0 1 1 2 2',
  image: 'M4 4h16v16H4z M4 16l5-5 4 4 3-3 4 4 M15 9a1 1 0 1 0 0 .1',
  link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z M12 10a2 2 0 1 0 0 .1',
  scissors: 'M6 6l12 12 M6 18L18 6 M6 6a2 2 0 1 0 0 .1 M6 18a2 2 0 1 0 0 .1',
  share: 'M12 16V3 M7 8l5-5 5 5 M5 12v8h14v-8',
  store: 'M3 10h18l-2-7H5z M5 10v11h14V10 M9 21v-7h6v7',
  upload: 'M12 15V3 M7 8l5-5 5 5 M4 20h16',
} as const
export type VIconName = keyof typeof P
export const isVIcon = (n: string): n is VIconName => n in P
export default function VIcon({ n, size = 16, className = 'vd-ico' }: { n: VIconName; size?: number; className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>
}
