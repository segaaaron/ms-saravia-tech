// Descarga de nuevo todas las fuentes que el código pide a next/font/google → google.json + files/.
const fs = require('node:fs')
const path = require('node:path')
const G = path.join(__dirname, '../../node_modules/next/dist/compiled/@next/font/dist/google/')
const { validateGoogleFontFunctionCall } = require(G + 'validate-google-font-function-call')
const { getFontAxes } = require(G + 'get-font-axes')
const { getGoogleFontsUrl } = require(G + 'get-google-fonts-url')
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36'
const FILES = path.join(__dirname, 'files')

const urls = new Set()
for (const rel of fs.readdirSync(path.join(__dirname, '..'), { recursive: true })) {
  if (!/\.tsx?$/.test(rel)) continue
  const src = fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')
  const names = src.match(/import \{([^}]+)\} from 'next\/font\/google'/)?.[1].split(',').map((s) => s.trim()).filter(Boolean) ?? []
  for (const name of names) {
    const call = src.match(new RegExp(`= ${name}\\((\\{[\\s\\S]*?\\})\\)`))
    if (!call) throw new Error(`No encuentro la llamada a ${name} en ${rel}`)
    const f = validateGoogleFontFunctionCall(name, new Function(`return ${call[1]}`)())
    urls.add(getGoogleFontsUrl(f.fontFamily, getFontAxes(f.fontFamily, f.weights, f.styles, f.selectedVariableAxes), f.display))
  }
}

const get = async (url) => { const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (!r.ok) throw new Error(`${r.status} ${url}`); return r }
async function css(url) {
  for (let i = 0; i < 20; i++) {
    const text = await (await get(url)).text()
    const files = [...text.matchAll(/url\((.+?)\)/g)].map((m) => m[1])
    if (files.length && files.every((f) => f.endsWith('.woff2'))) return text
    await new Promise((r) => setTimeout(r, 1000)) // respuesta sin extensión: se vuelve a pedir
  }
  throw new Error(`Google no dio URLs .woff2 para ${url}`)
}

;(async () => {
  const out = {}
  const files = new Map()
  for (const url of [...urls].sort()) {
    out[url] = (await css(url)).replace(/url\((.+?)\)/g, (_, u) => { const n = u.split('/s/')[1].replaceAll('/', '_'); files.set(n, u); return `url(files/${n})` })
  }
  fs.rmSync(FILES, { recursive: true, force: true })
  fs.mkdirSync(FILES)
  await Promise.all([...files].map(async ([n, u]) => fs.writeFileSync(path.join(FILES, n), Buffer.from(await (await get(u)).arrayBuffer()))))
  fs.writeFileSync(path.join(__dirname, 'google.json'), JSON.stringify(out, null, 1) + '\n')
  console.log(`${urls.size} hojas, ${files.size} archivos`)
})()
