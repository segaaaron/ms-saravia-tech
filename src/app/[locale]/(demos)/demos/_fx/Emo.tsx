import { Check, Ellipsis, WifiOff, Armchair, Ban, Lock, Package, Search, Settings, ShoppingCart, Truck, Undo2, Banknote, Bell, Bike, BookOpen, CalendarDays, ChartColumn, ChefHat, CircleCheck, CookingPot, CreditCard, Crown, Flame, Heart, Hourglass, LogOut, Martini, Pencil, Radar, Receipt, Ruler, ScrollText, ShoppingBag, Smartphone, Timer, TrendingUp, TriangleAlert, User, Users, UtensilsCrossed, Wallet, type LucideIcon } from 'lucide-react'

// Emoji de interfaz → icono lucide (trazo 1,75). Mide 1em y hereda el color del texto, así que toma el
// tamaño y el tono del contenedor. Lo que no está en el mapa se pinta tal cual (texto del usuario, no interfaz).
const MAP: Record<string, LucideIcon> = {
  '🍸': Martini, '👨‍🍳': ChefHat, '💵': Banknote, '💳': CreditCard, '📲': Smartphone, '📱': Smartphone, '👑': Crown,
  '🍽️': UtensilsCrossed, '📊': ChartColumn, '🛰️': Radar, '💹': TrendingUp, '📈': TrendingUp, '📅': CalendarDays,
  '📖': BookOpen, '👥': Users, '📜': ScrollText, '🧾': Receipt, '💰': Wallet, '🔥': Flame, '🪑': Armchair,
  '⏱': Timer, '🔔': Bell, '🛵': Bike, '🛍️': ShoppingBag, '🚫': Ban, '🙌': Heart, '⎋': LogOut, '👤': User,
  '⚠️': TriangleAlert, '⚠': TriangleAlert, '✅': CircleCheck, '✎': Pencil, '⏳': Hourglass, '🍳': CookingPot, '📏': Ruler, '🚚': Truck, '↩': Undo2, '🔒': Lock, '🛒': ShoppingCart, '🔍': Search, '📦': Package, '⚙': Settings, '✓': Check, '⋯': Ellipsis, '📡': WifiOff, '⌕': Search, '📐': Ruler,
}

export function Emo({ e }: { e: string }) {
  const I = MAP[e]
  if (!I) return <>{e}</>
  return <I aria-hidden size="1em" strokeWidth={1.75} style={{ verticalAlign: '-0.14em', flexShrink: 0 }} />
}
