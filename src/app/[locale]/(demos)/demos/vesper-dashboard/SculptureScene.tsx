'use client'
/* Escena de la escultura (solo se importa con VD_READY.barrasGlb): nodos bar_m01..bar_m12_d1..d6, pivote en la base.
   La altura sale del dato (scale.y, en metros: la malla mide 1 m). Entrada: las barras crecen de 0 una sola vez, de 20 en 20 ms.
   Cada fila (departamento) lleva su tono metálico; un departamento enfocado deja al resto al 35 %; el mes elegido lleva un
   filete de luz en la base y los demás meses bajan al 65 %. El raycast de R3F da el tooltip (mes, departamento y cifra). */
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useGlb } from '../_fx/GlbStage'
import { VD, TONES } from './vdAssets'

const HMAX = 0.2 // el ejemplo de vd-barras.json llega a 0,24 m
const nm = (m: number, d: number) => `bar_m${String(m + 1).padStart(2, '0')}_d${d + 1}`
type Mat = THREE.MeshStandardMaterial & { base?: THREE.Color; r0?: number; m0?: number }
const STONE = new THREE.Color('#8f8b85')
const LIFT = 0.004
export type GlbHover = { m: number; d: number; x: number; y: number } | null

export default function BarsScene({ data, max, focus, dept, onHover }: {
  data: number[][]; max: number; focus: { m: number; d: number }; dept: number; onHover: (h: GlbHover) => void
}) {
  const { scene } = useGlb(VD.barrasGlb)
  const invalidate = useThree((s) => s.invalidate)
  const t0 = useRef(performance.now())
  const bars = useRef<{ node: THREE.Object3D; mats: Mat[]; m: number; d: number; y0: number; lift: number; vel: number; to: number }[]>([])
  const strip = useRef<THREE.Mesh>(null)
  const geo = useRef({ boxes: [] as THREE.Box3[] })

  useEffect(() => {
    const out: typeof bars.current = []
    const boxes: THREE.Box3[] = []
    scene.updateWorldMatrix(true, true)
    for (let m = 0; m < 12; m++) {
      const box = new THREE.Box3()
      for (let d = 0; d < 6; d++) {
        const node = scene.getObjectByName(nm(m, d))
        if (!node) continue
        const mats: Mat[] = []
        node.traverse((o) => {
          const me = o as THREE.Mesh
          if (!me.isMesh) return
          const mat = (me.material as Mat).clone()
          mat.color.set(TONES[d]); mat.base = mat.color.clone(); mat.r0 = mat.roughness; mat.m0 = mat.metalness
          mat.transparent = false; mat.opacity = 1; mat.depthWrite = true
          const ph = mat as unknown as THREE.MeshPhysicalMaterial
          if ('transmission' in ph) { ph.transmission = 0; ph.thickness = 0 }
          me.material = mat; mats.push(mat)
        })
        out.push({ node, mats, m, d, y0: node.position.y, lift: 0, vel: 0, to: 0 })
        box.union(new THREE.Box3().setFromObject(node))
      }
      boxes[m] = box
    }
    bars.current = out
    geo.current.boxes = boxes
    invalidate()
  }, [scene, invalidate])

  const place = useMemo(() => (m: number) => {
    const bx = geo.current.boxes[m], s = strip.current
    if (!s || !bx) return
    const c = bx.getCenter(new THREE.Vector3()), z = bx.getSize(new THREE.Vector3())
    // filete fino de luz al pie de la columna, en el borde frontal del mármol
    s.position.set(c.x, bx.min.y + 0.0015, bx.max.z + 0.014)
    s.scale.set(z.x * 1.8, 0.005, 1)
    s.visible = true
  }, [])

  // color (piedra mate para lo no elegido, nunca transparente) y objetivo de elevación; solo cuando cambia el foco
  useEffect(() => {
    bars.current.forEach((b) => {
      const mix = Math.max(dept >= 0 && b.d !== dept ? 0.7 : 0, b.m !== focus.m ? 0.22 : 0)
      b.mats.forEach((x) => {
        x.color.copy(x.base!).lerp(STONE, mix)
        x.roughness = (x.r0 ?? 0.4) + (0.92 - (x.r0 ?? 0.4)) * mix
        x.metalness = (x.m0 ?? 1) * (1 - mix) + 0.1 * mix
      })
      b.to = dept >= 0 ? (b.d === dept ? LIFT : 0) : (b.m === focus.m ? LIFT : 0)
    })
    place(focus.m)
    invalidate()
  }, [focus.m, dept, place, invalidate])

  useFrame((_, dtf) => {
    const el = performance.now() - t0.current
    let busy = false
    const dt = Math.min(dtf, 0.05)
    bars.current.forEach((b, i) => {
      const { node, m, d } = b
      // resorte amortiguado hacia la elevación objetivo
      b.vel += ((b.to - b.lift) * 380 - b.vel * 26) * dt
      b.lift += b.vel * dt
      if (Math.abs(b.to - b.lift) > 0.00005 || Math.abs(b.vel) > 0.0005) busy = true; else { b.lift = b.to; b.vel = 0 }
      node.position.y = b.y0 + b.lift
      const k = Math.min(1, Math.max(0, (el - i * 20) / 500))
      if (k < 1) busy = true
      const hit = m === focus.m && (focus.d < 0 || d === focus.d)
      node.scale.y = Math.max(0.001, (data[m][d] / max) * HMAX * (1 - Math.pow(1 - k, 3))) * (hit ? 1.04 : 1)
    })
    if (busy) invalidate()
  })

  const ev = (e: ThreeEvent<PointerEvent>) => {
    let o: THREE.Object3D | null = e.object
    while (o && !/^bar_m\d\d_d\d$/.test(o.name)) o = o.parent
    if (!o) return
    e.stopPropagation()
    const r = (e.nativeEvent.target as HTMLElement).getBoundingClientRect()
    onHover({ m: +o.name.slice(5, 7) - 1, d: +o.name.slice(9) - 1, x: e.nativeEvent.clientX - r.left, y: e.nativeEvent.clientY - r.top })
  }
  return (
    <>
      <primitive object={scene} onPointerMove={ev} onPointerOut={() => onHover(null)} />
      <mesh ref={strip} visible={false} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#ffe9a8" toneMapped={false} />
      </mesh>
    </>
  )
}
