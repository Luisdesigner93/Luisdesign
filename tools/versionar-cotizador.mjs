// Pone ?v=<huella> al CSS y JS de los cotizadores (el servidor los guarda un año en caché).
// Uso, después de cambiar css/ o js/ en productos/: node tools/versionar-cotizador.mjs
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const productos = new URL('../productos/', import.meta.url);
for (const pagina of ['cotizador/index.html', 'cotizador-marcos/index.html', 'cotizador-marcos/taller.html', 'cotizador-ventanas/index.html', 'cotizador-shower/index.html']) {
  const url = new URL(pagina, productos);
  const antes = readFileSync(url, 'utf8');
  const despues = antes.replace(/(href|src)="((?:\.\.\/[\w-]+\/)?(?:css|js)\/[\w-]+\.(?:css|js))(?:\?v=\w+)?"/g, (_, attr, ruta) =>
    `${attr}="${ruta}?v=${createHash('sha1').update(readFileSync(new URL(ruta, url))).digest('hex').slice(0, 10)}"`);
  if (despues !== antes) writeFileSync(url, despues);
  console.log(`${pagina}: ${despues === antes ? 'sin cambios' : 'actualizada'}`);
}
