'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import type { Group, PointLight } from 'three'
import GlbStage, { useGlb } from '../_fx/GlbStage'
import { useGlbMount } from '../_fx/useGlbMount'
import { WATCH_ENV, WATCH_GLB } from './assets'

/* Visor del reloj (pose 3/4, ±40° y ±15° con muelle) de la tienda (Blender §7, GLB ≤ 1,2 MB). Se carga solo si VS_AVAILABLE.reloj es true y la ficha es
   la del reloj. Arrastre para girar con inercia (teclado: flechas). Hasta que la escena esté lista, o si no hay WebGL / se
   pierde el contexto / hay movimiento reducido, se queda el póster (la foto de la ficha). */
type Rot = { y: number; x: number; drag: boolean; inv: () => void }
const POSE = 0.35 // ~20°: 3/4 frontal, como la foto
const LIM_Y = 0.35 // pose 20° + 20° = 40° máx. absoluto: la correa nunca se ve de canto
const LIM_X = 0.26 // ±15° en vertical
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

function Watch({ rot, onReady }: { rot: { current: Rot }; onReady: () => void }) {
  const { scene } = useGlb(WATCH_GLB)
  const { invalidate } = useThree()
  const g = useRef<Group>(null)
  const light = useRef<PointLight>(null)
  useEffect(() => { rot.current.inv = invalidate; invalidate(); onReady() }, [invalidate, rot, onReady])
  useFrame(() => {
    const r = rot.current
    if (g.current) { g.current.rotation.y = r.y; g.current.rotation.x = r.x }
    // cursor de luz: al arrastrar, un punto de luz recorre el bisel (órbita opuesta al giro)
    if (light.current) {
      const a = (r.y - POSE) * 2.4
      light.current.position.set(Math.sin(a) * 2.2 + 0.6, 1.1 + r.x * 3, 2.4 + Math.cos(a))
      light.current.intensity = r.drag ? 10 : 1.2
    }
  })
  // el GLB viene en metros: se centra y se escala para que ocupe ~1,6 unidades de alto en el encuadre
  // acabado: caja/bisel cepillados (rugosidad ~.35), esfera hueso sin emisión quemada, hebilla suelta oculta
  useMemo(() => {
    scene.traverse((o) => {
      if (o.name === 'hebilla' || o.name === 'cristal') o.visible = false // el cristal de transmisión daba un reflejo duro sobre la esfera
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
      if (!m) return
      if (m.name === 'acero_pulido') { m.roughness = 0.36; m.metalness = 0.9 }
      else if (m.name === 'acero_cepillado') { m.roughness = 0.4; m.metalness = 0.9 }
      else if (m.name === 'esfera_blanca') { m.color.set('#EDEBE6'); m.emissive.set('#EDEBE6'); m.emissiveIntensity = 0.1; m.roughness = 0.7 }
    })
  }, [scene])
  const fit = useMemo(() => {
    const bb = new THREE.Box3().setFromObject(scene), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3())
    return { k: 1.6 / Math.max(sz.x, sz.y, sz.z, 1e-6), c }
  }, [scene])
  return (
    <group>
      <pointLight position={[-2.4, 0.6, 3]} intensity={1.4} color="#f3efe8" distance={10} decay={2} />
      <pointLight position={[2.2, -1, 2.6]} intensity={1.4} color="#e8edf5" distance={10} decay={2} />
      <pointLight ref={light} color="#fff4e0" distance={9} decay={2} />
      <group ref={g}><group scale={fit.k}><group position={[-fit.c.x, -fit.c.y, -fit.c.z]}><primitive object={scene} /></group></group></group>
    </group>
  )
}

export default function WatchViewer({ poster, label }: { poster: string; label: string }) {
  const box = useRef<HTMLDivElement>(null)
  const mount = useGlbMount(box)
  const [lost, setLost] = useState(false)
  const [ready, setReady] = useState(false)
  const rot = useRef<Rot>({ y: POSE, x: 0, drag: false, inv: () => {} })
  const drag = useRef<{ x: number; y: number } | null>(null)
  const raf = useRef(0)
  // muelle: al soltar vuelve a la pose; nunca se llega a ver la correa de canto
  const spring = () => {
    const r = rot.current
    r.y += (POSE - r.y) * 0.1; r.x += (0 - r.x) * 0.1; r.inv()
    raf.current = Math.abs(POSE - r.y) + Math.abs(r.x) > 0.002 ? requestAnimationFrame(spring) : 0
  }
  const release = () => { drag.current = null; rot.current.drag = false; cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(spring) }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  return (
    <div ref={box} className="vs-qv-stage" role="img" aria-label={label} tabIndex={0} style={{ cursor: 'grab', touchAction: 'pan-y' }}
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; rot.current.drag = true; cancelAnimationFrame(raf.current); raf.current = 0; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* noop */ } }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; const r = rot.current; r.y = clamp(r.y + (e.clientX - d.x) * 0.008, POSE - LIM_Y, POSE + LIM_Y); r.x = clamp(r.x + (e.clientY - d.y) * 0.006, -LIM_X, LIM_X); d.x = e.clientX; d.y = e.clientY; r.inv() }}
      onPointerUp={release} onPointerCancel={release}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const r = rot.current; r.y = clamp(r.y + (e.key === 'ArrowLeft' ? -0.3 : 0.3), POSE - LIM_Y, POSE + LIM_Y); r.inv(); cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(spring) } }}>
      <div className="vs-qv-img" data-k="look" style={{ backgroundImage: `url(${poster})`, opacity: ready && !lost ? 0 : 1, animation: 'none', transition: 'opacity .5s' }} />
      {mount && !lost && (
        <GlbStage env={WATCH_ENV} envIntensity={1.05} dprMax={1.5} camera={{ fov: 18, position: [0, 0.2, 9] }} onLost={() => setLost(true)}>
          <Watch rot={rot} onReady={() => setReady(true)} />
        </GlbStage>
      )}
    </div>
  )
}
