'use client'
/* Tarjeta de socio 3D (GLB de Blender: acero PVD, canto pulido y canto voltio). Escena dentro de `_fx/GlbStage`.
   `ctl` (ref mutable) trae el estado del gesto sin re-renderizar: flip, cursor normalizado (-1..1), arrastre y si hay puntero fino.
   Nombre grabado (frente) y QR de check-in (dorso) son datos/UI pintados en una textura 2D pegada al plano de cada cara:
   <Html transform> de drei pintaba el HTML desplazado ~50 px respecto de su caja en Chromium (comprobado), la textura no. */
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Group } from 'three'
import { useGlb } from '../_fx/GlbStage'
import { qrMatrix } from './qr'

export type CardCtl = { flip: boolean; mx: number; my: number; yaw: number; fine: boolean; wake?: () => void }
export type CardText = { name: string; sub: string; checkin: string; code: string; offline: string; qr: string }
const SCALE = 28 // el GLB mide 85,6 mm: ×28 ≈ 2,4 unidades de ancho
const W = 2.4, H = (2.4 * 54) / 85.6
const REST_X = 0.1, REST_Y = 0.3 // reposo: de frente a ~17°, donde el acero PVD refleja la parte oscura del estudio
const HALF_T = 0.0004 * SCALE + 0.002
const CW = 1368, CH = 864 // 342×216 px × 4

type Cfg = { mono: string; ui: string }
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r) }

function drawFront(cv: HTMLCanvasElement, tx: CardText, f: Cfg) {
  const c = cv.getContext('2d')!
  c.clearRect(0, 0, CW, CH)
  c.textBaseline = 'alphabetic'
  const line = (s: string, y: number, size: number, col: string, sp: number) => {
    c.font = `500 ${size}px ${f.mono}`; c.letterSpacing = `${sp}px`
    c.fillStyle = 'rgba(0,0,0,.75)'; c.fillText(s, 96, y - 4) // grabado: sombra arriba, brillo abajo
    c.fillStyle = 'rgba(255,255,255,.16)'; c.fillText(s, 96, y + 4)
    c.fillStyle = col; c.fillText(s, 96, y)
  }
  line(tx.name, CH - 208, 64, '#9AA3B2', 9)
  line(tx.sub, CH - 112, 44, '#7d8696', 7)
}

function drawBack(cv: HTMLCanvasElement, tx: CardText, f: Cfg, ci: string, t: number) {
  const c = cv.getContext('2d')!
  c.clearRect(0, 0, CW, CH)
  // panel del dorso
  rr(c, 44, 44, CW - 88, CH - 88, 56); c.fillStyle = '#1C1D20'; c.fill()
  c.lineWidth = 4; c.strokeStyle = 'rgba(242,239,233,.14)'; c.stroke()
  // QR (versión 1) sobre baldosa clara
  const qx = 124, qy = 152, qs = CH - 304, q = qrMatrix(tx.qr), m = qs / 29
  const pulse = ci === 'scan' ? 0.5 + 0.5 * Math.sin(t * 11) : ci === 'ok' ? 0.35 : 0
  rr(c, qx, qy, qs, qs, 24); c.fillStyle = '#F2EFE9'; c.fill()
  if (pulse) { rr(c, qx, qy, qs, qs, 24); c.lineWidth = 8 + 8 * pulse; c.strokeStyle = '#C8FF2E'; c.stroke() }
  c.fillStyle = '#0D0E10'
  q.forEach((row, y) => row.forEach((v, x) => { if (v) c.fillRect(qx + (x + 4) * m - 0.4, qy + (y + 4) * m - 0.4, m + 0.8, m + 0.8) }))
  // texto
  const tx0 = qx + qs + 84
  c.textBaseline = 'alphabetic'
  c.font = `600 46px ${f.ui}`; c.letterSpacing = '7px'; c.fillStyle = '#ADA89F'; c.fillText(tx.checkin.toUpperCase(), tx0, qy + 96)
  c.font = `500 66px ${f.mono}`; c.letterSpacing = '3px'; c.fillStyle = '#F2EFE9'; c.fillText(tx.code, tx0, qy + 196)
  c.font = `400 46px ${f.ui}`; c.letterSpacing = '0px'; c.fillStyle = '#ADA89F'
  const words = tx.offline.split(' '); let ln = '', y = qy + 300
  for (const w of words) { if (c.measureText(ln + w).width > CW - 44 - 60 - tx0) { c.fillText(ln.trim(), tx0, y); ln = ''; y += 58 } ln += w + ' ' }
  c.fillText(ln.trim(), tx0, y)
}

const tex = (cv: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }

export default function CardScene({ ctl, text, ci, onReady }: { ctl: MutableRefObject<CardCtl>; text: CardText; ci: string; onReady: () => void }) {
  const { scene } = useGlb('/demos/pulse/3d/pl-tarjeta.glb')
  const invalidate = useThree((s) => s.invalidate)
  const g = useRef<Group>(null)
  const st = useRef({ y: 0, vy: 0, x: 0, vx: 0 })
  const faces = useMemo(() => {
    const fc = document.createElement('canvas'), bc = document.createElement('canvas')
    fc.width = bc.width = CW; fc.height = bc.height = CH
    return { fc, bc, ft: tex(fc), bt: tex(bc) }
  }, [])
  const fonts = useRef<Cfg>({ mono: 'monospace', ui: 'sans-serif' })
  const draw = () => {
    drawFront(faces.fc, text, fonts.current); drawBack(faces.bc, text, fonts.current, ci, performance.now() / 1000)
    faces.ft.needsUpdate = true; faces.bt.needsUpdate = true; invalidate()
  }
  const drawRef = useRef(draw); drawRef.current = draw
  useEffect(() => {
    let off = false
    const el = document.querySelector('.ps-mono'), ui = document.querySelector('.ps')
    if (el) fonts.current = { mono: getComputedStyle(el).fontFamily, ui: ui ? getComputedStyle(ui).fontFamily : 'sans-serif' }
    document.fonts.ready.then(() => { if (!off) drawRef.current() })
    const c = ctl.current; c.wake = invalidate; invalidate()
    const id = setTimeout(onReady, 120)
    return () => { off = true; c.wake = undefined; clearTimeout(id) }
  }, [ctl, invalidate, onReady])
  useEffect(() => { drawRef.current() }, [text, ci])
  useFrame(({ clock }, dtRaw) => {
    const c = ctl.current, s = st.current, dt = Math.min(dtRaw, 0.05)
    const sway = c.fine ? 0 : Math.sin(clock.elapsedTime * 0.6) * 0.07 // móvil: vaivén ±4°
    const ty = (c.flip ? Math.PI - REST_Y : REST_Y) + c.yaw + (c.fine ? c.mx * 0.245 : sway) // cursor ±14°
    const tx = (c.fine ? -c.my * 0.245 : 0) + REST_X
    // resorte 400/32 (nota §1.2): masa 1
    s.vy += ((ty - s.y) * 140 - s.vy * 13) * dt; s.y += s.vy * dt
    s.vx += ((tx - s.x) * 140 - s.vx * 13) * dt; s.x += s.vx * dt
    if (g.current) { g.current.rotation.y = s.y; g.current.rotation.x = s.x }
    if (ci === 'scan') drawRef.current() // el QR late en lima
    if (!c.fine || ci === 'scan' || Math.abs(ty - s.y) + Math.abs(tx - s.x) + Math.abs(s.vy) + Math.abs(s.vx) > 0.002) invalidate()
  })
  return (
    <group ref={g} rotation={[REST_X, REST_Y, 0]}>
      <primitive object={scene} scale={SCALE} />
      <mesh position={[0, 0, HALF_T]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={faces.ft} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, -HALF_T]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={faces.bt} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  )
}
