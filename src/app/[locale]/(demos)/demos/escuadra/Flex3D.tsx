'use client'

import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import type * as THREE from 'three'
import GlbStage, { useGlb } from '../_fx/GlbStage'
import { ASSETS } from './data'

// Flexómetro de 5 m (Blender, §7 P4). El lienzo es el único de la página (GlbStage), frameloop="demand": se pinta solo cuando cambia
// la longitud. Contrato del GLB (e-flexometro.json): cinta_seg_00..49 de 100 mm ya colocados con la cinta del todo fuera; visibles los
// k < L/0,1, el último con scale.x = fracción; gancho.position.x = BOCA + L. La cinta se comprime en pantalla (VIS) para que el
// cuerpo y el gancho quepan juntos: 5 m reales se leen como 17 cm de escena (poster y escena comparten encuadre: escenario fijo 2,4:1).
const GLB = ASSETS + '3d/e-flexometro.glb'
const HDR = ASSETS + '3d/e-estudio.hdr'
const BOCA = 0.039
const SEG = 0.1
// Escritorio: escenario 2,4:1, cuerpo ~26 % del ancho. Compacto (móvil): escenario 1,6:1, cuerpo ~45 %, cinta más comprimida.
const MODE = { d: { vis: 0.034, gx: -0.093, cam: [0, 0.1, 0.46] as [number, number, number] }, m: { vis: 0.015, gx: -0.039, cam: [0, 0.09, 0.396] as [number, number, number] } }

function Rig({ len, onReady, compact }: { len: number; onReady: () => void; compact: boolean }) {
  const VIS = (compact ? MODE.m : MODE.d).vis, gx = (compact ? MODE.m : MODE.d).gx
  const { scene } = useGlb(GLB)
  const { invalidate } = useThree()
  const n = useMemo(() => {
    const segs: THREE.Object3D[] = []
    for (let k = 0; k < 50; k++) { const o = scene.getObjectByName(`cinta_seg_${String(k).padStart(2, '0')}`); if (o) segs.push(o) }
    return { segs, hook: scene.getObjectByName('gancho'), tape: scene.getObjectByName('cinta') }
  }, [scene])
  useEffect(() => { onReady() }, [onReady])
  useEffect(() => {
    const { segs, hook, tape } = n
    if (tape) { tape.scale.x = VIS; tape.position.x = BOCA * (1 - VIS) }
    segs.forEach((s, k) => {
      const f = len / SEG - k
      s.visible = f > 0.001
      s.scale.x = f >= 1 ? 1 : Math.max(0.001, f)
    })
    if (hook) hook.position.x = BOCA + len * VIS
    invalidate()
  }, [len, n, invalidate, VIS])
  return <group position={[gx, -0.035, 0]} rotation={[0, -0.12, 0]}><primitive object={scene} /></group>
}

export default function Flex3D({ len, onReady, onLost, compact }: { len: number; onReady: () => void; onLost: () => void; compact: boolean }) {
  return (
    <GlbStage env={HDR} envIntensity={0.55} camera={{ fov: 15, position: (compact ? MODE.m : MODE.d).cam }} dprMax={1.5} onLost={onLost}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[1.2, 1.6, 1.4]} intensity={2.4} color="#fff1e0" />
      <Rig len={len} onReady={onReady} compact={compact} />
    </GlbStage>
  )
}
