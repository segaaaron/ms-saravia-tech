// Regla de email compartida por el formulario (cliente) y /api/contact (servidor): una sola fuente, sin
// importar zod en el bundle cliente. Es la `emailRegex` de zod 3.25.x (node_modules/zod/v3/types.js:384),
// que es lo que aplica `z.string().email()`; si se sube zod, comprobar la paridad (ver la entrega F5).
export const EMAIL_RE = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i
