'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import GlbStage, { useGlb } from '../_fx/GlbStage'

/* Estado compartido (mutable, fuera de React): la demo escribe objetivos, la escena los persigue con resortes. */
export type WheelState = { e: number; d: number; turn: number; padL: number; padT: number; px: number; py: number; scroll: number; active: boolean; invalidate: () => void }

type Props = {
  state: RefObject<WheelState>
  color: string
  finish: number
  overlay: RefObject<HTMLDivElement | null>
  dprMax: number
  onReady: () => void
  onLost: () => void
}

// Recursos de Blender (Draco + EXT_texture_webp; decodificador local en /draco/, nunca CDN). Nodos: tire, rim, disc, caliper, hub→nut.
const GLB = '/demos/savera-gt/rueda.glb'
const HDR = '/demos/savera-gt/sv-estudio.hdr'
const NAMES = ['tire', 'rim', 'disc', 'caliper', 'hub'] as const
const ENV_YAW = -0.49 // el visor de Blender orbita la cámara 28°; aquí gira el conjunto, así que el entorno lleva el mismo giro
const K = 1 / 0.36 // el GLB está en metros (Ø 0,72 m); se escala para que el radio valga ~1 y el encuadre siga igual
// despiece a lo largo del eje Z (metros). §F da llanta +0,18 · disco −0,12 · pinza −0,22 · tuerca +0,32; se multiplica por EXPL
// para que el disco y la pinza salgan del neumático (que no se mueve) y cada pieza se lea sola.
const EXPL = 2.2
const OFF = [0, 0.18, -0.12, -0.22, 0.32].map((v) => v * EXPL)
const OFF_D = [1.15, 1.0, 0, 0, 0] // extra al enfocar la pinza: neumático y llanta se apartan hacia fuera de cuadro
const ABOVE = [true, false, true, false, true] // fila del rótulo (pantalla ancha)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

// acabado de la llanta: [cara, barril]; el 0 (cromo) es el color original del GLB
const FIN = [null, ['#a3a9b3', '#6b7078'], ['#a8743f', '#6a4424']] as const

function Rig({ state, color, finish, overlay, onReady }: Omit<Props, 'dprMax' | 'onLost'>) {
  const { invalidate, camera, size, gl } = useThree()
  const { scene } = useGlb(GLB)
  // cada nodo del GLB va dentro de su propio grupo (lo que se despieza) con un ancla fija para el rótulo; el nodo solo gira
  const rig = useMemo(() => {
    const root = scene.clone(true)
    const mats: THREE.MeshPhysicalMaterial[] = []
    const rimMats: THREE.MeshStandardMaterial[] = []
    root.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined
      if (m?.name === 'caliper') mats.push(m as THREE.MeshPhysicalMaterial)
      if ((m?.name === 'rim_face' || m?.name === 'rim_barrel') && !rimMats.includes(m as THREE.MeshStandardMaterial)) rimMats.push(m as THREE.MeshStandardMaterial)
    })
    const rimBase = rimMats.map((m) => m.color.clone())
    const R = 0.28
    const parts = NAMES.map((n, i) => {
      const node = root.getObjectByName(n)!
      const w = new THREE.Group(); node.removeFromParent(); w.add(node)
      const bb = new THREE.Box3().setFromObject(node), c = bb.getCenter(new THREE.Vector3())
      const anchor = new THREE.Object3D()
      anchor.position.fromArray(([
        [0, bb.max.y * 0.98, c.z],                 // neumático: banda de rodadura, arriba
        [R * 0.7, -R * 0.7, bb.max.z],             // llanta: labio abajo a la derecha
        [bb.max.x * 0.95, -bb.max.y * 0.25, c.z],  // disco: borde derecho, la parte que asoma fuera del neumático (la guía no cruza la goma)
        [c.x, c.y, bb.max.z],                      // pinza
        [0, 0, bb.max.z],                          // buje / tuerca
      ] as number[][])[i])
      w.add(anchor)
      return { w, node, anchor }
    })
    return { root, parts, mats, rimMats, rimBase }
  }, [scene])

  const A = useRef<THREE.Group>(null), G = useRef<THREE.Group>(null), H = useRef<THREE.Group>(null)
  const calCur = useRef<THREE.Color>(new THREE.Color(color))
  const target = useMemo(() => new THREE.Color(color), [color])
  const sim = useRef({ e: 0, ve: 0, d: 0, vd: 0, tn: 0, px: 0, py: 0, spin: 0, sp: 0, ready: false, fr: 0, lw: [] as number[], lh: 0, w: 0 })
  const v3 = useMemo(() => new THREE.Vector3(), [])
  const flash = useRef(0), tmp = useMemo(() => new THREE.Color(), [])
  const finRef = useRef(finish)
  useEffect(() => { if (finRef.current !== finish) { finRef.current = finish; flash.current = 1 }; invalidate() }, [finish, invalidate])

  useEffect(() => { state.current.invalidate = invalidate; invalidate() }, [state, invalidate])
  useEffect(() => { invalidate() }, [target, invalidate, size])
  // medidas de los rótulos (una vez por cambio de tamaño; nunca dentro del bucle)
  useEffect(() => {
    const ov = overlay.current
    if (!ov) return
    const L = ov.querySelectorAll<HTMLElement>('[data-lbl]')
    sim.current.lw = Array.from(L, (el) => el.offsetWidth)
    sim.current.lh = L[0]?.offsetHeight ?? 44
  }, [overlay, size])

  useFrame((_, dt0) => {
    const s = state.current, m = sim.current
    const dt = Math.min(dt0, 1 / 30)
    // resortes: despiece rigidez 300 / amortiguación 30; enfoque de pinza algo más suave
    for (let i = 0; i < 2; i++) {
      const h = dt / 2
      m.ve += (300 * (s.e - m.e) - 30 * m.ve) * h; m.e += m.ve * h
      m.vd += (200 * (s.d - m.d) - 26 * m.vd) * h; m.d += m.vd * h
    }
    const k = Math.min(1, dt * 6)
    m.tn += (s.turn - m.tn) * Math.min(1, dt * 4)
    m.px += (s.px - m.px) * k; m.py += (s.py - m.py) * k
    const idle = s.active && s.e < 0.02 && s.d < 0.02
    if (idle) m.spin += dt * 0.4
    m.sp += (s.scroll - m.sp) * Math.min(1, dt * 5)
    const e = clamp(m.e, -0.02, 1.02), d = clamp(m.d, 0, 1.02)

    const padL = Math.min(s.padL, size.width * 0.45)
    const portrait = size.width / size.height < 0.9
    const aspect = (size.width - padL) / size.height // el hueco libre a la derecha del texto
    // encuadre: el eje se tumba (roll) en vertical y la cámara se aleja lo justo para que quepa
    const cam = camera as THREE.PerspectiveCamera
    const fx = ss(0, 0.55, e) // el neumático (la pieza que más sale) manda el encuadre, también al reensamblar
    const long = 1.12 + (portrait ? 1.45 : 1.45) * fx, short = 1.12 + 0.15 * fx
    const [hw, hh] = portrait ? [short, long] : [long * 1.04, short]
    const tn = Math.tan((cam.fov * Math.PI) / 360)
    cam.position.set(0, 0.35, Math.max(hh / tn, hw / (tn * aspect)) * (1.1 + (portrait ? 0.1 : 0.26) * (1 - fx) + 0.06 * fx) + 1)
    cam.lookAt(0, 0, 0)
    cam.updateMatrixWorld()
    if (padL > 0) cam.setViewOffset(size.width, size.height, -padL / 2, 0, size.width, size.height); else cam.clearViewOffset()
    cam.updateProjectionMatrix()

    const yaw = -(0.49 + 0.5 * m.tn + 0.1 * ss(0, 1, e) + 0.07 * d) + m.px * 0.17 // 28° de giro inicial (cara hacia la izquierda), hasta ~57°
    const A_ = A.current!, G_ = G.current!, H_ = H.current!
    // centro del conjunto a lo largo del eje con el despiece real (cada pieza sale escalonada)
    const zs = OFF.map((o, i) => o * ss(i * 0.09, 0.55 + i * 0.09, e) * (i < 2 ? 1 + 0.8 * d : 1))
    const zc = (Math.max(...zs) + Math.min(...zs)) / 2
    G_.position.set(portrait ? -0.42 * e : -zc * Math.sin(yaw) - 0.2 * fx, portrait ? -0.45 * e : 0, 0)
    G_.rotation.z = portrait ? 1.2 * ss(0, 0.6, e) : 0
    H_.rotation.set(0.16 - m.py * 0.1, yaw, 0)
    A_.position.set(0, 0, 0); A_.scale.setScalar(1)

    // partes: escalonado (cada una sale un poco después de la anterior) y giro propio (la pinza no gira)
    for (let i = 0; i < 5; i++) {
      const f = ss(i * 0.09, 0.55 + i * 0.09, e)
      const P = rig.parts[i]
      P.w.position.z = OFF[i] * f + OFF_D[i] * d
      if (i === 3) P.w.position.y = 0.05 * EXPL * f
      else P.node.rotation.z = m.spin + m.sp * Math.PI * 2 // la pinza no gira
    }
    // enfoque en la pinza (paso 3): el grupo se escala y se desplaza para centrarla
    if (d > 0.001) {
      A_.updateWorldMatrix(true, true)
      rig.parts[3].anchor.getWorldPosition(v3)
      const sc = 1 + 1.2 * d
      A_.scale.setScalar(sc)
      A_.position.set(-v3.x * sc * d, -v3.y * sc * d, -v3.z * sc * d)
    }
    // acabado de la llanta: la pieza pasa de un color al otro y un barrido de luz (emisivo) cruza la cara 600 ms
    flash.current = Math.max(0, flash.current - dt / 0.6)
    let rimDiff = 0
    rig.rimMats.forEach((mt, i) => {
      const f = FIN[finRef.current]
      tmp.set(f ? f[i === 0 ? 0 : 1] : '#ffffff'); if (!f) tmp.copy(rig.rimBase[i])
      rimDiff += Math.abs(mt.color.r - tmp.r) + Math.abs(mt.color.g - tmp.g) + Math.abs(mt.color.b - tmp.b)
      mt.color.lerp(tmp, Math.min(1, dt * 7))
      const sweep = Math.sin(Math.PI * (1 - flash.current)) * (flash.current > 0 ? 1 : 0)
      mt.emissive.setRGB(sweep * 0.5, sweep * 0.5, sweep * 0.5)
    })
    calCur.current.lerp(target, Math.min(1, dt * 8))
    rig.mats.forEach((mt) => mt.color.copy(calCur.current))

    // rótulos HTML: posición proyectada de cada pieza (sin estado de React)
    const ov = overlay.current
    if (ov) {
      A_.updateWorldMatrix(true, true)
      const W = size.width, Hh = size.height, lw = [0, 1, 2, 3, 4].map((i) => m.lw[i] || 170), lh = m.lh || 46
      const L = ov.querySelectorAll<HTMLElement>('[data-lbl]')
      const P = ov.querySelectorAll<SVGPathElement>('[data-line]')
      const D = ov.querySelectorAll<SVGCircleElement>('[data-dot]')
      const pos: { x: number; y: number }[] = []
      for (let i = 0; i < 5; i++) {
        rig.parts[i].anchor.getWorldPosition(v3)
        v3.project(cam)
        pos.push({ x: (v3.x * 0.5 + 0.5) * W, y: (-v3.y * 0.5 + 0.5) * Hh })
      }
      // colocación: filas arriba/abajo (ancho) o columnas izq./der. (vertical); sin solaparse
      const lx = new Array<number>(5), ly = new Array<number>(5)
      const place = (idx: number[], axis: 'x' | 'y') => {
        idx.sort((a, b) => pos[a][axis] - pos[b][axis])
        let prev = -1e9
        idx.forEach((i) => {
          const size_ = axis === 'x' ? lw[i] : lh
          let v = pos[i][axis] - size_ / 2
          if (axis === 'x') v = Math.max(v, padL + 8)
          v = Math.max(v, prev + 8)
          prev = v + size_
          if (axis === 'x') lx[i] = v; else ly[i] = v
        })
        // si se pasa del borde, se empuja hacia dentro desde el final
        const lim = (axis === 'x' ? W : Hh) - 8
        let end = lim
        for (let j = idx.length - 1; j >= 0; j--) {
          const i = idx[j], sz = axis === 'x' ? lw[i] : lh
          const v = Math.min((axis === 'x' ? lx[i] : ly[i]), end - sz)
          if (axis === 'x') lx[i] = Math.max(padL + 8, v); else ly[i] = Math.max(8, v)
          end = (axis === 'x' ? lx[i] : ly[i]) - 8
        }
      }
      if (portrait) {
        const R = [0, 2, 4], Lf = [1, 3]
        place(R, 'y'); place(Lf, 'y')
        R.forEach((i) => { lx[i] = W - lw[i] - 8 }); Lf.forEach((i) => { lx[i] = 8 })
      } else {
        const up = [0, 1, 2, 3, 4].filter((i) => ABOVE[i]), dn = [0, 1, 2, 3, 4].filter((i) => !ABOVE[i])
        place(up, 'x'); place(dn, 'x')
        up.forEach((i) => { ly[i] = s.padT }); dn.forEach((i) => { ly[i] = Hh - lh - 24 })
      }
      const vis = ss(0.55, 0.9, e)
      for (let i = 0; i < 5; i++) {
        const o = vis * (i === 3 ? 1 : 1 - d)
        const el = L[i]
        if (!el) continue
        el.style.transform = `translate3d(${lx[i].toFixed(1)}px,${ly[i].toFixed(1)}px,0)`
        el.style.opacity = o.toFixed(3)
        // línea guía: del borde del rótulo al punto de la pieza
        const x0 = portrait ? (i % 2 === 0 ? lx[i] : lx[i] + lw[i]) : lx[i] + lw[i] / 2
        const y0 = portrait ? ly[i] + lh / 2 : ABOVE[i] ? ly[i] + lh : ly[i]
        P[i]?.setAttribute('d', `M${x0.toFixed(1)} ${y0.toFixed(1)}L${pos[i].x.toFixed(1)} ${pos[i].y.toFixed(1)}`)
        P[i]?.setAttribute('opacity', o.toFixed(3)) // el trazo aparece con su rótulo: nunca un trazo suelto sin texto
        P[i]?.setAttribute('stroke-dashoffset', (1 - o).toFixed(3))
        D[i]?.setAttribute('cx', pos[i].x.toFixed(1)); D[i]?.setAttribute('cy', pos[i].y.toFixed(1))
        D[i]?.setAttribute('opacity', o.toFixed(3))
      }
    }

    // los primeros fotogramas salen con el tamaño por defecto del canvas: se muestra la escena al tercero, ya medido
    if (!m.ready) { if (++m.fr >= 3) { m.ready = true; requestAnimationFrame(onReady) } else invalidate() }
    const moving = Math.abs(s.e - m.e) > 0.0008 || Math.abs(m.ve) > 0.003 || Math.abs(s.d - m.d) > 0.0008 || Math.abs(m.vd) > 0.003 ||
      Math.abs(s.turn - m.tn) > 0.002 || Math.abs(s.px - m.px) > 0.002 || Math.abs(s.py - m.py) > 0.002 || Math.abs(s.scroll - m.sp) > 0.0005 ||
      Math.abs(calCur.current.r - target.r) + Math.abs(calCur.current.g - target.g) + Math.abs(calCur.current.b - target.b) > 0.002
    if (moving || idle || flash.current > 0 || rimDiff > 0.002) invalidate()
    if (process.env.NODE_ENV !== 'production') gl.domElement.dataset.tris = String(gl.info.render.triangles)
  })

  return (
    <group ref={A}>
      <group ref={G}>
        <group ref={H}>
          <group scale={K}>
            {rig.parts.map((P, i) => <primitive key={NAMES[i]} object={P.w} />)}
          </group>
        </group>
      </group>
    </group>
  )
}

export default function Wheel3D({ state, color, finish, overlay, dprMax, onReady, onLost }: Props) {
  return (
    <GlbStage env={HDR} envIntensity={2.2} envRotation={[0, ENV_YAW, 0]} camera={{ fov: 15, position: [0, 0.4, 11] }} dprMax={dprMax} onLost={onLost}>
      <Rig state={state} color={color} finish={finish} overlay={overlay} onReady={onReady} />
    </GlbStage>
  )
}
