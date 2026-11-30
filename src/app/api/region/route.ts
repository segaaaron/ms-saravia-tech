import { NextRequest, NextResponse } from 'next/server'
import { clientIpFromHeaders, countryFromHeaders, countryFromIp } from '@/lib/geo'

// País del visitante para el cotizador de la portada (la portada no resuelve geo en el server:
// así su TTFB no depende de country.is). Misma lógica que /estimate: cabeceras del proxy y, si
// no, lookup por IP. Responde {country} ('' si no se sabe → el cliente cae por idioma).
export async function GET(req: NextRequest) {
  const get = (k: string) => req.headers.get(k)
  const country = countryFromHeaders(get) || (await countryFromIp(clientIpFromHeaders(get)))
  return NextResponse.json({ country }, { headers: { 'Cache-Control': 'private, max-age=3600' } })
}
