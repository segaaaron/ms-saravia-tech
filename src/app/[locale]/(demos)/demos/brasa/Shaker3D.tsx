'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { isFine } from '@/components/home/fx/caps'
import * as THREE from 'three'
import GlbStage, { useGlb } from '../_fx/GlbStage'

// Coctelera de acero + jigger + cuchara (Blender, §7 P2). El lienzo es el único de la página (GlbStage). frameloop="demand":
// solo se pinta durante la entrada y el sacudido (oscilación ±12° × 3 ciclos en 600 ms al cambiar de pestaña).
const GLB = '/demos/brasa/3d/br-coctelera.glb'
const HDR = '/demos/brasa/3d/br-bar-estudio.hdr'
const DUR = 0.6

function Rig({ shake, onReady }: { shake: number; onReady: () => void }) {
  const { scene } = useGlb(GLB)
  const { invalidate } = useThree()
  const grp = useRef<THREE.Group>(null)
  const st = useRef({ t0: -1, entered: false, enter0: performance.now(), tx: 0, ty: 0, cx: 0, cy: 0 })
  const root = useMemo(() => {
    const r = scene.clone(true)
    const bb = new THREE.Box3().setFromObject(r), size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3())
    const k = 2.5 / Math.max(size.x, size.y, size.z)
    r.position.sub(c); const w = new THREE.Group(); w.add(r); w.scale.setScalar(k)
    return w
  }, [scene])
  useEffect(() => { onReady(); invalidate() }, [onReady, invalidate])
  // cursor ±6° (solo puntero fino): se ata a la ventana porque el lienzo va detrás del texto; invalida mientras alcanza el objetivo
  useEffect(() => {
    if (!isFine()) return
    const mv = (e: PointerEvent) => { st.current.tx = (e.clientX / innerWidth - 0.5) * 2; st.current.ty = (e.clientY / innerHeight - 0.5) * 2; invalidate() }
    addEventListener('pointermove', mv)
    return () => removeEventListener('pointermove', mv)
  }, [invalidate])
  useEffect(() => { if (shake > 0) { st.current.t0 = performance.now(); invalidate() } }, [shake, invalidate])
  useFrame(() => {
    const g = grp.current, s = st.current
    if (!g) return
    const now = performance.now()
    // entrada: giro suave de 900 ms hasta el 3/4
    const e = Math.min(1, (now - s.enter0) / 900), ee = 1 - Math.pow(1 - e, 3)
    let rz = 0
    if (s.t0 >= 0) {
      const u = (now - s.t0) / 1000 / DUR
      if (u < 1) rz = Math.sin(u * Math.PI * 6) * THREE.MathUtils.degToRad(12) * (1 - u * 0.4)
      else s.t0 = -1
    }
    s.cx += (s.tx - s.cx) * 0.12; s.cy += (s.ty - s.cy) * 0.12
    const k6 = THREE.MathUtils.degToRad(6)
    g.rotation.set(s.cy * k6, -0.55 + (1 - ee) * 1.4 + s.cx * k6, rz)
    if (e < 1 || s.t0 >= 0 || Math.abs(s.tx - s.cx) + Math.abs(s.ty - s.cy) > 0.002) invalidate()
  })
  return <group ref={grp}><primitive object={root} /></group>
}

export default function Shaker3D({ shake, onReady, onLost }: { shake: number; onReady: () => void; onLost: () => void }) {
  return (
    <GlbStage env={HDR} camera={{ fov: 15, position: [0, 0.6, 11] }} dprMax={1.5} onLost={onLost}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#ffd9b0" />
      <Rig shake={shake} onReady={onReady} />
    </GlbStage>
  )
}
