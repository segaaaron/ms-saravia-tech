// Iconos PULSE, trazo 1,75 y extremos redondos.
// Rechazados y no incluidos: medal, footprints, settings, clock-x, qr-code-x. Los tres PULSE (landing, socio, dashboard) los usan.
import type { CSSProperties } from 'react'

export const PULSE_ICONS: Record<string, string> = {
  "activity": "<path d=\"M3 12h4l3-8 4 16 3-8h4\"/>",
  "alert-circle": "<path d=\"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 8v5 M12 17h.01\"/>",
  "alert-triangle": "<path d=\"M10 3 2 18a2 2 0 0 0 2 3h16a2 2 0 0 0 2-3L14 3a2 2 0 0 0-4 0z M12 9v4 M12 17h.01\"/>",
  "arrow-left": "<path d=\"M20 12H5 M11 6l-6 6 6 6\"/>",
  "log-out": "<path d=\"m16 17 5-5-5-5 M21 12H9 M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/>",
  "arrow-right": "<path d=\"M4 12h15 M13 6l6 6-6 6\"/>",
  "bar-chart": "<path d=\"M4 20V11h4v9 M10 20V4h4v16 M16 20v-8h4v8 M2 20h20\"/>",
  "bell": "<path d=\"M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4\"/>",
  "building": "<path d=\"M4 21V4h16v17 M8 8h2 M14 8h2 M8 12h2 M14 12h2 M8 16h2 M14 16h2 M10 21v-3h4v3\"/>",
  "calendar-check": "<path d=\"M4 6h16v15H4z M8 3v6 M16 3v6 M4 10h16 M8 15l2 2 5-5\"/>",
  "calendar-days": "<path d=\"M4 6h16v15H4z M8 3v6 M16 3v6 M4 10h16 M8 13h.01 M12 13h.01 M16 13h.01 M8 17h.01 M12 17h.01\"/>",
  "calendar": "<path d=\"M4 6h16v15H4z M8 3v6 M16 3v6 M4 10h16\"/>",
  "check-circle": "<path d=\"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8 12l3 3 5-6\"/>",
  "check": "<path d=\"M5 12l5 5L19 7\"/>",
  "chevron-right": "<path d=\"M9 5l7 7-7 7\"/>",
  "clock": "<path d=\"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l4 2\"/>",
  "credit-card": "<path d=\"M3 5h18v14H3z M3 10h18 M7 15h4\"/>",
  "dollar": "<path d=\"M12 2v20 M17 6H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6\"/>",
  "dumbbell": "<path d=\"M4 9v6 M8 7v10 M16 7v10 M20 9v6 M8 12h8\"/>",
  "eye-off": "<path d=\"M3 3l18 18 M10.6 6.2A10 10 0 0 1 12 6c6.5 0 10 6 10 6a15 15 0 0 1-3.1 3.6 M6.2 6.3C3.5 8 2 12 2 12s3.5 6 10 6a9 9 0 0 0 4-.9 M9.9 9.9a3 3 0 0 0 4.2 4.2\"/>",
  "eye": "<path d=\"M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z\"/>",
  "flame": "<path d=\"M12 22a7 7 0 0 0 7-7c0-4-3-7-5-12-1 4-3 5-4 7-1-2-2-3-2-3-1 4-3 5-3 8a7 7 0 0 0 7 7z M12 22a3 3 0 0 0 3-3c0-2-2-3-3-5-1 2-3 3-3 5a3 3 0 0 0 3 3z\"/>",
  "gauge": "<path d=\"M4 19a9 9 0 1 1 16 0z M12 13l4-4 M12 17h.01\"/>",
  "heart-pulse": "<path d=\"M20.8 8.8a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.2 8.8 11 8.8 11s8.8-5.8 8.8-11z M3 12h4l2-3 3 7 2-4h7\"/>",
  "home": "<path d=\"M3 11l9-8 9 8 M5 10v11h14V10 M9 21v-7h6v7\"/>",
  "layout-dashboard": "<path d=\"M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z\"/>",
  "lock": "<path d=\"M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3\"/>",
  "log-in": "<path d=\"M10 17l5-5-5-5 M15 12H3 M14 4h6v16h-6\"/>",
  "mail": "<path d=\"M3 5h18v14H3z M3 6l9 7 9-7\"/>",
  "menu": "<path d=\"M4 6h16 M4 12h16 M4 18h16\"/>",
  "more-horizontal": "<path d=\"M5 12h.01 M12 12h.01 M19 12h.01\"/>",
  "plus": "<path d=\"M12 5v14 M5 12h14\"/>",
  "qr-code": "<path d=\"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M19 14v7 M14 19h3\"/>",
  "receipt": "<path d=\"M5 3l2 2 2-2 3 2 3-2 2 2 2-2v18l-2-2-3 2-3-2-2 2-2-2-2 2z M9 9h6 M9 13h6 M9 17h4\"/>",
  "repeat": "<path d=\"M17 2l4 4-4 4 M3 11V9a3 3 0 0 1 3-3h15 M7 22l-4-4 4-4 M21 13v2a3 3 0 0 1-3 3H3\"/>",
  "search": "<path d=\"M20 20l-5-5 M17 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0z\"/>",
  "shield": "<path d=\"M12 3 20 6v5c0 5-3 8-8 10-5-2-8-5-8-10V6z M9 12l2 2 4-4\"/>",
  "target": "<path d=\"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 12h.01\"/>",
  "trending-up": "<path d=\"M3 17l6-6 4 4 8-9 M15 6h6v6\"/>",
  "user-check": "<path d=\"M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M16 10l2 2 4-5\"/>",
  "user-plus": "<path d=\"M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M19 8v6 M16 11h6\"/>",
  "user-x": "<path d=\"M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M17 8l5 5 M22 8l-5 5\"/>",
  "user": "<path d=\"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0\"/>",
  "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M20 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8\"/>",
  "x": "<path d=\"M6 6l12 12 M18 6 6 18\"/>",
  "zap": "<path d=\"M13 2 4 13h7l-1 9 10-12h-7z\"/>",
  "door-open": "<path d=\"M4 21h16 M7 21V4l10-2v19 M13 12h.01\"/>",
  "download": "<path d=\"M12 3v12 M7 10l5 5 5-5 M4 20h16\"/>",
  "droplet": "<path d=\"M12 3C9 7 6 10 6 14a6 6 0 0 0 12 0c0-4-3-7-6-11z\"/>",
  "filter": "<path d=\"M3 5h18l-7 8v6l-4 2v-8z\"/>",
  "help-circle": "<path d=\"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9a2.6 2.6 0 1 1 4.7 1.5c-.8 1-2.2 1.2-2.2 3 M12 17h.01\"/>",
  "map-pin": "<path d=\"M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M12 10h.01\"/>",
  "moon": "<path d=\"M20 15.5A8.5 8.5 0 0 1 8.5 4 8.7 8.7 0 1 0 20 15.5z\"/>",
  "pencil": "<path d=\"M4 17.5V20h2.5L19 7.5 16.5 5z M14.5 7l2.5 2.5\"/>",
  "scale": "<path d=\"M12 3v18 M5 6h14 M8 6l-4 7h8z M16 6l-4 7h8z M7 21h10\"/>",
  "share": "<path d=\"M7 12l10-6 M7 12l10 6 M5 12a2 2 0 1 0 0 .01 M19 5a2 2 0 1 0 0 .01 M19 19a2 2 0 1 0 0 .01\"/>",
  "sun": "<path d=\"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4\"/>",
  "ticket": "<path d=\"M3 7a2 2 0 0 0 0 4v6h18v-6a2 2 0 0 1 0-4V5H3z M12 5v12\"/>",
  "trash": "<path d=\"M4 7h16 M9 7V4h6v3 M7 7l1 14h8l1-14 M10 11v6 M14 11v6\"/>",
  "trophy": "<path d=\"M8 4h8v5a4 4 0 0 1-8 0z M8 6H4v2a4 4 0 0 0 4 4 M16 6h4v2a4 4 0 0 1-4 4 M12 13v5 M8 21h8 M9 18h6\"/>",
  "upload": "<path d=\"M12 15V3 M7 8l5-5 5 5 M4 20h16\"/>",
  "wifi": "<path d=\"M3 9a14 14 0 0 1 18 0 M6.5 12.5a9 9 0 0 1 11 0 M10 16a4 4 0 0 1 4 0 M12 20h.01\"/>"
}

/** Alias de los nombres lucide que ya usaban las pantallas → icono equivalente. */
export const ALIAS: Record<string, string> = {
  'dollar-sign': 'dollar', 'check-circle-2': 'check-circle', 'alert-triangle': 'alert-triangle', classes: 'calendar', card: 'credit-card', 'more-horizontal': 'more-horizontal',
}

export function PIcon({ name, size = 20, style, className, strokeWidth = 1.75 }: { name: string; size?: number; style?: CSSProperties; className?: string; strokeWidth?: number }) {
  const html = PULSE_ICONS[ALIAS[name] ?? name]
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={style} className={className} dangerouslySetInnerHTML={{ __html: html ?? '' }} />
}
export const hasPIcon = (name: string) => (ALIAS[name] ?? name) in PULSE_ICONS

type W = { size?: number; strokeWidth?: number; className?: string; 'aria-hidden'?: boolean }
const w = (name: string) => function Ic(p: W) { return <PIcon name={name} size={p.size} strokeWidth={p.strokeWidth} className={p.className} /> }
export const ArrowRight = w('arrow-right'), Check = w('check'), Activity = w('activity'), Menu = w('menu'), X = w('x'), TriangleAlert = w('alert-triangle'), CircleCheck = w('check-circle')
