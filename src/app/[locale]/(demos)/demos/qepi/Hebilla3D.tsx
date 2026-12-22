'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import GlbStage, { useGlb } from '../_fx/GlbStage'

/* Hebilla y cremallera de Blender (q-hebilla.json): clip `despiece` de 1 s, montado (t=0) a despiezado (t=1), ligado al scroll
   de Materiales con mixer.setTime. Cámara macro: elevación 28°, azimut -30°. */
export type HebState = { t: number; invalidate: () => void }
const GLB = '/demos/qepi/3d/q-hebilla.glb'
const HDR = '/demos/qepi/3d/q-hebilla-estudio.hdr'
const AZ = (-30 * Math.PI) / 180, EL = (28 * Math.PI) / 180

function Rig({ state, onReady }: { state: RefObject<HebState>; onReady: () => void }) {
  const { scene, animations } = useGlb(GLB)
  const { invalidate, camera, size } = useThree()
  const { root, mixer, ctr, rad } = useMemo(() => {
    const r = scene.clone(true)
    const m = new THREE.AnimationMixer(r)
    const clip = THREE.AnimationClip.findByName(animations, 'despiece')
    if (clip) { const a = m.clipAction(clip); a.play(); a.paused = true }
    m.setTime(1); r.updateMatrixWorld(true) // el encuadre se mide con la pose despiezada: cabe en las dos
    const bb = new THREE.Box3().setFromObject(r)
    const c = bb.getCenter(new THREE.Vector3()), rd = bb.getSize(new THREE.Vector3()).length() / 2
    m.setTime(0)
    return { root: r, mixer: m, ctr: c, rad: rd }
  }, [scene, animations])
  const s = useRef({ cur: 0, ready: 0 })
  useEffect(() => { state.current.invalidate = invalidate; invalidate() }, [state, invalidate])

  useFrame((_, dt) => {
    const m = s.current, want = state.current.t
    m.cur += (want - m.cur) * Math.min(1, dt * 7)
    mixer.setTime(Math.min(1, Math.max(0, m.cur)))
    const cam = camera as THREE.PerspectiveCamera
    const tn = Math.tan((cam.fov * Math.PI) / 360), a = size.width / size.height
    const d = (rad * 0.85) / Math.min(tn, tn * a)
    cam.position.set(ctr.x + d * Math.sin(AZ) * Math.cos(EL), ctr.y + d * Math.sin(EL), ctr.z + d * Math.cos(AZ) * Math.cos(EL))
    cam.lookAt(ctr)
    if (m.ready < 3) { if (++m.ready === 3) requestAnimationFrame(onReady); else invalidate() }
    if (Math.abs(want - m.cur) > 0.0005) invalidate()
  })
  return <primitive object={root} />
}

export default function Hebilla3D({ state, dprMax, onReady, onLost }: { state: RefObject<HebState>; dprMax: number; onReady: () => void; onLost: () => void }) {
  return (
    <GlbStage env={HDR} envIntensity={1.5} camera={{ fov: 20, position: [0, 0.1, 0.5], near: 0.01, far: 20 }} dprMax={dprMax} onLost={onLost}>
      <Rig state={state} onReady={onReady} />
    </GlbStage>
  )
}
