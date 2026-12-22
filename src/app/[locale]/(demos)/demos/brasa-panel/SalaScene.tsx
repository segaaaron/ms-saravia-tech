'use client'
/* Escena de la sala isométrica (GLB de Blender, nodos mesa_<ID> (mesa_M1..M8, mesa_T1..T6, mesa_B1..B6, mesa_P1..P2)). Solo se monta con BP_READY.salaGlb.
   Cada mesa tiene material propio: se recolorea por estado y la seleccionada sube 6 mm. Una animación por carga. */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGlb } from '../_fx/GlbStage'
import { BP } from './bpAssets'

let PLAYED = false /* las mesas «se encienden» una sola vez por carga; al volver al Resumen ya están */

export type TableKind = 'free' | 'busy' | 'bill' | 'held'
/* Los colores de las mesas salen de los 7 tokens de `.bp` (nunca un hex aquí). */
const TOKEN: Record<TableKind, string> = { free: '--bp-muted', busy: '--bp-ink', bill: '--bp-ember', held: '--bp-brass' }
const token = (n: string) => getComputedStyle(document.querySelector('.bp') ?? document.documentElement).getPropertyValue(n).trim() || 'gray'

export default function SalaScene({ ids, kinds, selected, onReady, onPick }: { ids: string[]; kinds: TableKind[]; selected: number; onReady: () => void; onPick: (i: number) => void }) {
  const { scene } = useGlb(BP.salaGlb)
  const invalidate = useThree(s => s.invalidate)
  const gl = useThree(s => s.gl)
  useEffect(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; onReady(); invalidate() }, [gl, invalidate, onReady])
  const t0 = useRef(performance.now())
  const play = useRef(!PLAYED)
  useEffect(() => { PLAYED = true }, [])
  const nodes = useMemo(() => ids.map(id => scene.getObjectByName('mesa_' + id)), [scene, ids])
  useEffect(() => {
    nodes.forEach((n, i) => {
      if (!n) return
      n.traverse(o => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && 'color' in m) { m.color.set(token(TOKEN[kinds[i]])); m.emissive?.set(kinds[i] === 'bill' ? token('--bp-ember') : 'black'); m.emissiveIntensity = kinds[i] === 'bill' ? .35 : 0 } })
    })
    invalidate()
  }, [nodes, kinds, invalidate])
  useFrame(() => {
    const el = performance.now() - t0.current
    const more = play.current && el < 30 * nodes.length + 600
    nodes.forEach((n, i) => {
      if (!n) return
      const k = play.current ? Math.min(1, Math.max(0, (el - i * 30) / 300)) : 1
      const lift = i === selected ? 0.006 : 0
      n.scale.setScalar(.001 + .999 * k); n.position.y += (lift - (n.userData.lift ?? 0)); n.userData.lift = lift
    })
    if (more) invalidate()
  })
  const pick = (e: { object: THREE.Object3D; stopPropagation: () => void }) => {
    let o: THREE.Object3D | null = e.object
    while (o && !/^mesa_/.test(o.name)) o = o.parent
    const i = o ? ids.indexOf(o.name.slice(5)) : -1
    if (i >= 0) { e.stopPropagation(); onPick(i) }
  }
  return <primitive object={scene} onClick={pick} />
}
