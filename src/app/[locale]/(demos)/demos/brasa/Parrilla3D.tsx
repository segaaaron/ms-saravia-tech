'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { isStill } from '@/components/home/fx/caps'
import * as THREE from 'three'
import GlbStage, { useGlb } from '../_fx/GlbStage'

// Parrilla viva (Blender): reja, brasero y 3 zonas de brasas. Lienzo único de la página (GlbStage), un solo montaje por vista.
// Clips del GLB (AnimationMixer de three): `pieza-entra`, `voltear`, `brasa-pulso-morph` (bucle) y `zona-N-morph` (al elegir zona).
// Los clips `brasa-pulso` y `zona-N` van por KHR_animation_pointer, que three r176 no reproduce: aquí no se usan.
const GLB = '/demos/brasa/3d/br-parrilla-viva.glb'
const HDR = '/demos/brasa/3d/br-parrilla-estudio.hdr'
const ZW = 0.26 // ancho de una zona en metros (br-parrilla-viva.json)
// emisión de cada zona (br-parrilla-viva.json) y fuerza relativa; AgX lava lo muy brillante hacia salmón, por eso la fuerza es baja
const EMIT = ['#ff3c06', '#ff3c06', '#e03005']
const STR = [0.4, 0.32, 0.22]

function Rig({ mode, zone, bump, flip, whole, onReady }: { mode: 'hero' | 'carta'; zone: number; whole: boolean; bump: number; flip: number; onReady: () => void }) {
  const { scene, animations } = useGlb(GLB)
  const { invalidate, viewport, gl } = useThree()
  const grp = useRef<THREE.Group>(null)
  const zact = useRef<THREE.AnimationAction | null>(null)
  const px = useRef({ cur: 0, init: false })
  const still = useMemo(() => isStill(), [])
  const vis = useRef(true)
  const last = useRef(0)

  const { root, piece, mixer, fit } = useMemo(() => {
    const r = scene.clone(true)
    const m: THREE.MeshStandardMaterial[] = []
    ;[0, 1, 2].forEach((k) => r.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && !Array.isArray(me.material) && me.material.name === `brasa_zona_${k}` && !m[k]) { m[k] = me.material as THREE.MeshStandardMaterial; m[k].color.setRGB(0.3, 0.08, 0.03); m[k].envMapIntensity = 0.15; m[k].emissive.set(EMIT[k]); m[k].emissiveIntensity = STR[k] } }))
    // los núcleos (morph «brillo») llevan su propio material: mismo color y fuerza que su zona, o AgX los blanquea
    ;[0, 1, 2].forEach((k) => { const n = r.getObjectByName(`nucleo_zona_${k}`) as THREE.Mesh | undefined; const nm = n?.material; if (nm && !Array.isArray(nm)) { const mm = nm as THREE.MeshStandardMaterial; mm.emissive?.set(EMIT[k]); mm.emissiveIntensity = STR[k] } })
    const p = r.getObjectByName('pieza') ?? null
    if (p) p.visible = false // la pieza (el corte) no cuenta para centrar la parrilla
    const bb = new THREE.Box3().setFromObject(r), size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3())
    r.position.set(0, -c.y, -c.z) // x = 0 es el centro de la zona media del GLB (medido: -0,004 m)
    const w = new THREE.Group(); w.add(r)
    return { root: w, piece: p, mixer: new THREE.AnimationMixer(r), fit: size }
  }, [scene])

  useEffect(() => { if (mode === 'hero' && piece) piece.visible = false; else if (piece) piece.visible = true }, [mode, piece])
  // brasa-pulso-morph en bucle; al elegir zona suena zona-N-morph (la anterior se apaga con un fundido)
  useEffect(() => {
    if (still) return
    const pulso = animations.find((c) => c.name === 'brasa-pulso-morph')
    if (pulso) mixer.clipAction(pulso).play()
    invalidate()
  }, [animations, mixer, still, invalidate])
  useEffect(() => {
    const clip = animations.find((c) => c.name === `zona-${zone}-morph`)
    if (!clip || still) return
    zact.current?.fadeOut(0.3)
    const act = mixer.clipAction(clip); act.reset(); act.setLoop(THREE.LoopOnce, 1); act.clampWhenFinished = true; act.fadeIn(0.15).play()
    zact.current = act; invalidate()
  }, [zone, animations, mixer, still, invalidate])
  useEffect(() => { onReady(); invalidate() }, [onReady, invalidate])

  // visible en pantalla: fuera de ella no se pinta
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { vis.current = e.isIntersecting; if (e.isIntersecting) invalidate() }, { rootMargin: '10% 0px' })
    io.observe(gl.domElement)
    return () => io.disconnect()
  }, [gl, invalidate])

  const play = (name: string) => {
    const clip = animations.find((c) => c.name === name)
    if (!clip || still) return
    const act = mixer.clipAction(clip); act.reset(); act.setLoop(THREE.LoopOnce, 1); act.clampWhenFinished = true; act.play(); invalidate()
  }
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } play('pieza-entra') }, [bump]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (flip > 0) play('voltear') }, [flip]) // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, dt) => {
    const g = grp.current
    if (!g || !vis.current) return
    mixer.update(dt)
    // escala: héroe en pantalla ancha, una zona a ~40 % del ancho; en móvil, primer plano de la zona (la reja sale del cuadro); carta: toda la parrilla en el cuadro
    const tilt = mode === 'hero' ? 1.5 : 0.95 // héroe: casi cenital (casa con el filete 2D); carta: 3/4
    const proj = fit.z * Math.sin(tilt) + fit.y * Math.cos(tilt)
    // whole: ancho ≥ 700 px → parrilla entera centrada y fija; la zona solo la marca el corte (--zp = separación de zonas en px)
    const k = mode === 'hero' && whole ? Math.min(viewport.width * 0.9 / fit.x, viewport.height * 0.92 / proj) : mode === 'hero' ? (viewport.width < viewport.height * 1.5 ? (viewport.width * 0.92) / ZW : Math.min((viewport.width * 0.4) / ZW, (viewport.height * 0.92) / proj)) : Math.min(viewport.width * 0.96 / fit.x, viewport.height * 0.96 / proj)
    g.scale.setScalar(k)
    const tx = mode === 'hero' && !whole ? -(zone - 1) * ZW * k : 0
    if (!px.current.init) { px.current.cur = tx; px.current.init = true }
    px.current.cur += (tx - px.current.cur) * (still ? 1 : 1 - Math.exp(-dt * 9))
    g.position.x = px.current.cur
    const host = gl.domElement.closest('.bpm-scene') as HTMLElement | null
    const zp = whole ? (ZW * k * gl.domElement.clientWidth) / viewport.width : 0
    if (host && host.dataset.zp !== zp.toFixed(1)) { host.dataset.zp = zp.toFixed(1); host.style.setProperty('--zp', zp.toFixed(1) + 'px'); host.style.setProperty('--gw', ((fit.x * k * gl.domElement.clientWidth) / viewport.width).toFixed(1) + 'px') }
    g.rotation.x = tilt
    const moving = Math.abs(tx - px.current.cur) > 0.001
    // bucle de brasa-pulso a ~30 fps (frameloop="demand"); sin pulso si hay movimiento reducido
    const now = performance.now()
    if ((!still && now - last.current > 33) || moving) { last.current = now; invalidate() }
    else if (!still) setTimeout(invalidate, 33)
  })
  return <group ref={grp}><primitive object={root} /></group>
}

type P = { mode: 'hero' | 'carta'; zone: number; whole?: boolean; bump?: number; flip?: number; onReady: () => void; onLost: () => void }
export default function Parrilla3D({ mode, zone, whole = false, bump = 0, flip = 0, onReady, onLost }: P) {
  return (
    <GlbStage env={HDR} camera={{ fov: 15, position: [0, 0, 11] }} dprMax={1.5} onLost={onLost}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[2, 5, 3]} intensity={1.2} color="#ffd9b0" />
      <Rig mode={mode} zone={zone} whole={whole} bump={bump} flip={flip} onReady={onReady} />
    </GlbStage>
  )
}
