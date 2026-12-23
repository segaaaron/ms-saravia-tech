// Fuentes de Google guardadas en el repo. `npm run build` apunta aquí con NEXT_FONT_GOOGLE_MOCKED_RESPONSES y next/font
// las lee de disco: Google a veces responde URLs sin extensión (`/l/font?kit=…`) y Next 15.3.9 rompía el despliegue.
// Al añadir o cambiar una fuente: `node src/fonts/update.cjs`.
const path = require('node:path')
const css = require('./google.json')
module.exports = Object.fromEntries(Object.entries(css).map(([url, text]) => [url, text.replaceAll('url(files/', `url(${path.join(__dirname, 'files')}/`)]))
