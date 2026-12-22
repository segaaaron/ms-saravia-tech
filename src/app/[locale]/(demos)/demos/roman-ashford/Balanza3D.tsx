'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import GlbStage, { useGlb } from '../_fx/GlbStage'

/* Balanza de Blender (ra-balanza.json): clip `inclinar` de 1 s, 0 -> 6° (el platillo de resultados baja). Se liga al scroll de la sección
   con mixer.setTime(progreso). Cámara 3/4: elevación 14°, azimut -35°, objetivo a 0,165 m. */
const GLB = '/demos/roman-ashford/3d/ra-balanza.glb'
const HDR = '/demos/roman-ashford/3d/ra-estudio.hdr'
const AZ = (-35 * Math.PI) / 180, EL = (14 * Math.PI) / 180
const TARGET = new THREE.Vector3(0, 0.165, 0)

function Rig({ track, onReady }: { track: HTMLElement; onReady: () => void }) {
  const { scene, animations } = useGlb(GLB)
  const { invalidate, camera, size } = useThree()
  const { root, mixer, h } = useMemo(() => {
    const r = scene.clone(true)
    const bb = new THREE.Box3().setFromObject(r)
    const m = new THREE.AnimationMixer(r)
    const clip = THREE.AnimationClip.findByName(animations, 'inclinar')
    if (clip) { const a = m.clipAction(clip); a.play(); a.paused = true }
    m.setTime(0)
    return { root: r, mixer: m, h: bb.max.y - bb.min.y }
  }, [scene, animations])
  const s = useRef({ want: 0, cur: 0, ready: 0 })

  useEffect(() => {
    const on = () => {
      const r = track.getBoundingClientRect(), vh = window.innerHeight
      s.current.want = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (r.height * 0.55 + vh * 0.3)))
      invalidate()
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [track, invalidate])

  useFrame((_, dt) => {
    const m = s.current
    m.cur += (m.want - m.cur) * Math.min(1, dt * 6)
    mixer.setTime(m.cur)
    const cam = camera as THREE.PerspectiveCamera
    const tn = Math.tan((cam.fov * Math.PI) / 360)
    const d = Math.max(h * 0.95 / tn, (h * 0.8) / (tn * (size.width / size.height)))
    cam.position.set(TARGET.x + d * Math.sin(AZ) * Math.cos(EL), TARGET.y + d * Math.sin(EL), d * Math.cos(AZ) * Math.cos(EL))
    cam.lookAt(TARGET)
    if (m.ready < 3) { if (++m.ready === 3) requestAnimationFrame(onReady); else invalidate() }
    if (Math.abs(m.want - m.cur) > 0.0005) invalidate()
  })
  return <primitive object={root} />
}

export default function Balanza3D({ track, dprMax, onReady, onLost }: { track: HTMLElement; dprMax: number; onReady: () => void; onLost: () => void }) {
  return (
    <GlbStage env={HDR} envIntensity={1.6} camera={{ fov: 22, position: [0, 0.4, 3] }} dprMax={dprMax} onLost={onLost}>
      <Rig track={track} onReady={onReady} />
    </GlbStage>
  )
}
