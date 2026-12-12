// Pone ?v=<huella> al CSS y JS del cotizador de marcos (el servidor los guarda un año en caché).
// Uso, después de cambiar css/ o js/: node tools/versionar-cotizador.mjs
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const base = new URL('../productos/cotizador-marcos/', import.meta.url);
for (const pagina of ['index.html', 'taller.html']) {
  const url = new URL(pagina, base);
  const antes = readFileSync(url, 'utf8');
  const despues = antes.replace(/(href|src)="((?:css|js)\/[\w-]+\.(?:css|js))(?:\?v=\w+)?"/g, (_, attr, ruta) =>
    `${attr}="${ruta}?v=${createHash('sha1').update(readFileSync(new URL(ruta, base))).digest('hex').slice(0, 10)}"`);
  if (despues !== antes) writeFileSync(url, despues);
  console.log(`${pagina}: ${despues === antes ? 'sin cambios' : 'actualizada'}`);
}
