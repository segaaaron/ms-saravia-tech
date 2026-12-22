'use client'
/* Lienzo 3D compartido por las demos (extraído de savera-gt/Wheel3D.tsx). Importarlo SIEMPRE con
   `dynamic(() => import('../_fx/GlbStage'), { ssr: false })` y montarlo solo cuando `useGlbMount(ref)` sea true; hasta entonces
   (y si `onLost` se dispara) el llamante pinta su póster.
   Uso:
     const GlbStage = dynamic(() => import('../_fx/GlbStage'), { ssr: false })
     <GlbStage env="/demos/x/estudio.hdr" camera={{ fov: 15, position: [0, .4, 11] }} dprMax={1.5} onLost={() => setLost(true)}>
       <Scene />            // dentro: const { scene } = useGlb('/demos/x/objeto.glb')
     </GlbStage>
   Reglas: un solo lienzo WebGL por página (el segundo se niega y llama a `onLost`: va en render o fotogramas);
   Draco local en /draco/ (nunca CDN); AgX; frameloop="demand" (la escena llama a invalidate()). */
import { Canvas } from '@react-three/fiber'
import { Environment, PerformanceMonitor, useGLTF } from '@react-three/drei'
import { Suspense, useEffect, useState, type ReactNode } from 'react'
import * as THREE from 'three'

const DRACO = '/draco/'
export const useGlb = (src: string) => useGLTF(src, DRACO)

let claimed = false // un solo <Canvas> vivo por página

type Props = {
  env: string
  envIntensity?: number
  envRotation?: [number, number, number]
  camera?: { fov: number; near?: number; far?: number; position: [number, number, number] }
  dprMax: number
  onLost: () => void
  children: ReactNode
}

export default function GlbStage({ env, envIntensity = 1, envRotation = [0, 0, 0], camera = { fov: 15, position: [0, 0.4, 11] }, dprMax, onLost, children }: Props) {
  const [cap, setCap] = useState(dprMax)
  const [ok, setOk] = useState(false)
  useEffect(() => {
    if (claimed) { onLost(); return }
    claimed = true; setOk(true)
    return () => { claimed = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- se reclama una sola vez al montar
  }, [])
  if (!ok) return null
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, cap]}
      camera={{ near: 0.1, far: 60, ...camera }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.AgXToneMapping; gl.domElement.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); onLost() }) }}
    >
      <PerformanceMonitor onChange={({ factor }) => setCap(Math.max(1, Math.min(dprMax, 1 + (dprMax - 1) * factor)))} />
      <Suspense fallback={null}>
        {children}
        <Environment files={env} environmentIntensity={envIntensity} environmentRotation={envRotation} />
      </Suspense>
    </Canvas>
  )
}
