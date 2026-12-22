'use client'
import { useEffect } from 'react'

// ponytail: Next 15 reescribe en el cliente el <title> del 404 con el del layout; lo fijamos tras hidratar.
export default function NfTitle({ title }: { title: string }) {
  useEffect(() => { document.title = title }, [title])
  return null
}
