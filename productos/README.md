# Cotizador de marcos, ventanas y shower doors

Producto de Luis Design para una vidriería. El cliente elige qué cotizar en la portada, arma su pieza por pasos, la ve a escala, conoce el precio al instante y junta todo en una sola cotización, que envía por WhatsApp o guarda como PDF.

Se parte por `productos/cotizador/`. En local: http://localhost:4173/productos/cotizador/

| Carpeta | Qué contiene |
| --- | --- |
| `cotizador/` | La portada donde se elige el producto |
| `cotizador-marcos/` | Marcos, espejos y vidrios ([notas propias](cotizador-marcos/README.md)). También guarda la hoja de estilos base, la fuente, el logo y la foto |
| `cotizador-ventanas/` | Corredera, proyectante, fija y ventanal |
| `cotizador-shower/` | Corredera, abatible, en esquina y panel fijo |
| `comun/` | Datos del negocio (`js/negocio.js`), la cotización (`js/cotizacion.js`) y la interfaz de ventanas y shower doors (`js/app.js`) |

Ventanas y shower doors tienen cada uno `js/producto.js` (precios, límites, reglas y pasos) y `js/dibujo.js` (la pieza y su entorno). Las cinco carpetas se publican juntas.

## Una sola cotización

Lo que se agrega en un cotizador aparece en los demás y en la portada, agrupado y con subtotales. Editar una pieza de otro producto abre su cotizador con ella cargada. Se guarda en el navegador del cliente, así que todo debe estar en el mismo dominio.

Para sumar otro producto: registrarlo en `Productos` y `Dibujos`, agregarlo a `ORDEN` en `comun/js/cotizacion.js`, cargar sus archivos en las páginas y darle una tarjeta en la portada.

## Antes de usarlo con público

**Todos los precios, medidas máximas y combinaciones son de ejemplo.** Los de ventanas y shower doors se cambian en su `js/producto.js`; los de marcos, en su panel o en `cotizador-marcos/js/catalogo.js`.

- **Datos del negocio:** nombre, WhatsApp, color, vigencia y condiciones valen para los tres y están en `comun/js/negocio.js`. Lo que se guarda en el panel de marcos los reemplaza, solo en ese navegador.
- **WhatsApp:** con `whatsapp` vacío, el botón escribe a Luis Design. Con un número, envía el pedido a ese negocio y oculta la invitación a cotizar el producto.
- **Demostración personalizada:** `?taller=Nombre%20del%20negocio&color=1f5c4d`. Se mantiene al pasar de una página a otra.

## Reglas que conviene confirmar con cada cliente

- El ventanal solo ofrece vidrio de seguridad. La línea básica acepta vidrio de hasta 6 mm, no termopanel.
- Si dos elecciones no se pueden fabricar juntas, manda la última y se ajusta la otra, con un aviso. Si la causa es la medida, al corregirla vuelve lo elegido.
- "Precio desde" completa lo pendiente con la combinación más económica que se puede fabricar.
- Shower door abatible: hasta 90 cm es una sola puerta; más ancho, puerta de 70 cm y el resto fijo (`PUERTA` y `MAX_PUERTA`).

## Después de cambiar CSS o JS

```bash
node tools/versionar-cotizador.mjs
```

```bash
node --test productos/cotizador-marcos/tests/calculo.test.js productos/cotizador-ventanas/tests/producto.test.js productos/cotizador-shower/tests/producto.test.js
```
