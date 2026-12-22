import { notFound } from 'next/navigation'

// Atrapa toda ruta sin página (p. ej. /xx-nope, /es/xx-nope) para que el 404 se pinte dentro del chrome del sitio
// (cabecera, pie, idioma) vía (site)/not-found.tsx. Sin esto cae al app/not-found.tsx raíz, que no tiene contexto next-intl.
// El <title> y el robots del 404 van en (site)/not-found.tsx: con notFound() la metadata de esta página no se usa.
export default function CatchAll() {
  notFound()
}
