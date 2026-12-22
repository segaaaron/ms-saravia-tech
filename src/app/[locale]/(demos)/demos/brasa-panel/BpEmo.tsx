import { Emo } from '../_fx/Emo'
import MaskIcon from '../_fx/MaskIcon'

// Iconos del panel (public/demos/brasa-panel/iconos/bp-ic-*.svg, trazo 1,75) en lugar de los lucide de <Emo>.
// Acepta el emoji de interfaz de siempre o directamente «bp-ic-xxx» (cuando un mismo emoji pide dos iconos, p. ej. caja/efectivo).
// Lo que no esté en el mapa cae a <Emo> (y este, a texto): texto del usuario, no interfaz.
const MAP: Record<string, string> = {
  '📊': 'resumen', '🛰️': 'operaciones', '💵': 'efectivo', '💳': 'tarjeta', '📲': 'qr', '📱': 'qr', '💰': 'finanzas', '📈': 'rendimiento', '💹': 'rendimiento',
  '📅': 'reservas', '📖': 'carta', '👥': 'equipo', '📜': 'historial', '🧾': 'pedidos', '🍸': 'barra', '👨‍🍳': 'cocina', '🍳': 'cocina', '🍽️': 'mesa',
  '🪑': 'mesas', '🛵': 'moto', '🛍️': 'llevar', '🚫': 'anular', '⚠️': 'alerta', '⚠': 'alerta', '✅': 'ok', '✓': 'ok', '✎': 'nota', '⏱': 'reloj',
  '⏳': 'reloj', '⎋': 'salir', '⋯': 'mas', '📡': 'sin-red', '↩': 'devolver', '↻': 'actualizar',
}

export function BpEmo({ e }: { e: string }) {
  const n = e.startsWith('bp-ic-') ? e.slice(6) : MAP[e]
  if (!n) return <Emo e={e} />
  return <MaskIcon src={`/demos/brasa-panel/iconos/bp-ic-${n}.svg`} size="1em" style={{ verticalAlign: '-0.14em' }} />
}
