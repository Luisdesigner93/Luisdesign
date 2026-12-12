# Cotizador de marcos y vidrios

Producto de marca blanca de Luis Design para talleres de enmarcación y vidrierías. El cliente del taller arma su pieza, la ve a escala, conoce el precio al instante y envía la cotización por WhatsApp o la guarda como PDF.

HTML, CSS y JS sin dependencias. No usa nada del sitio luisdesign.cl: la carpeta se puede copiar completa a otro servidor.

## Abrirlo

```bash
node tools/serve.mjs
```

- Cotizador: http://localhost:4173/productos/cotizador-marcos/
- Panel del taller: http://localhost:4173/productos/cotizador-marcos/taller

## Recorrido

El cliente avanza por pasos numerados, con la vista previa y el precio siempre visibles. Cada trabajo tiene los suyos:

| Trabajo | Pasos |
|---|---|
| Enmarcar una obra | Trabajo, medidas, moldura, paspartú, vidrio, resumen |
| Entre dos vidrios | Trabajo, medidas, moldura, aire, vidrio, resumen |
| Espejo con marco | Trabajo, medidas, moldura, espejo, resumen |
| Solo el vidrio | Trabajo, medidas, vidrio, borde, resumen |

El orden se cambia en `PASOS`, en `js/app.js`.

La pieza se arma en vivo: cada parte aparece al llegar a su paso y, al final, se cuelga en la pared. Mientras faltan decisiones se muestra "Precio desde", calculado con lo elegido más la alternativa más económica de lo pendiente; en el resumen pasa a ser el total. La primera opción visible de "Vidrios" lleva la etiqueta "Recomendado".

## Preparar una demostración

- **Rápido, por enlace:** agrega `?taller=Nombre%20del%20Taller&color=8a1f2b` para mostrar el nombre y el color del cliente.
- **Completo, desde el panel:** nombre, WhatsApp, color, condiciones, molduras y precios. Si el cotizador está abierto en otra pestaña, cambia al momento. "Descargar copia" guarda los precios de ese cliente en un archivo.

**Botón de WhatsApp:** sin un número configurado, escribe a Luis Design (`LUIS_DESIGN` en `../comun/js/cotizacion.js`) con un mensaje que pide saber más del cotizador. Con el número del taller, envía el pedido completo al taller y el pie deja solo el crédito de Luis Design, sin la invitación a cotizar.

**Todos los precios incluidos son de ejemplo.** Cámbialos por los del taller antes de usarlo con público. Los del arranque están en `js/catalogo.js`; los datos del negocio, en `../comun/js/negocio.js`. La portada y la cotización son comunes con ventanas y shower doors: ver [productos/README.md](../README.md).

## La foto de la sala

`img/sala-luz.webp` es la pared por defecto. Los botones + y − recorren tres niveles: la sala completa con la pieza a escala real, uno intermedio y la pieza de cerca con sus medidas. Para usar otra foto, reemplaza el archivo por uno con **otro nombre** (el servidor guarda las imágenes un año), actualiza sus referencias en `index.html` y `js/app.js`, y vuelve a medir `SALA` en `js/dibujo.js`: ancho y alto en cm, altura del piso bordes de la planta y del mueble, y `luz`, el punto donde conviene colgar la pieza.

La luz de la foto también cae sobre la pieza: `.luz-sombra` (multiplicar) y `.luz-sol` (luz suave) repiten la foto recortada a su silueta. Con una foto de otro brillo hay que ajustar sus filtros en `css/cotizador.css`. El vidrio transparente y el espejo no reciben el efecto.

## Cómo se calcula

Precios en pesos con IVA incluido. Cada línea se redondea a $100, así el detalle siempre suma el total.

| Línea | Fórmula |
|---|---|
| Moldura | perímetro exterior + pérdida por corte (10 %) × $ por metro |
| Vidrio o espejo | (obra + paspartú por ambos lados) × $ por m², con superficie mínima. Doble vidrio cobra dos hojas |
| Paspartú y trasera | misma superficie × $ por m² |
| Corte y armado | valor fijo + $ por metro de perímetro |
| Vidrio a medida | superficie × $ por m² + perímetro × $ del borde + perforaciones |

La medida exterior descuenta 0,6 cm por lado, que es el vidrio escondido bajo la moldura (`REBAJE` en `js/calculo.js`). Si un material no alcanza para la medida, se usa el más económico que sí alcance y se avisa; si ninguno sirve, ofrece consultar por WhatsApp.

```bash
node --test productos/cotizador-marcos/tests/calculo.test.js
```

## Publicarlo

`.cpanel.yml` copia solo el cotizador a `https://luisdesign.cl/productos/cotizador-marcos/`. El panel, las pruebas y este archivo no se copian, y `.htaccess` los bloquea. La página lleva `noindex`: se llega solo con el enlace.

Después de cambiar algo en `css/` o `js/`, actualiza las versiones para que nadie vea archivos antiguos:

```bash
node tools/versionar-cotizador.mjs
```

## Límites de la demostración

- Los precios del panel se guardan **solo en el navegador** donde se editan: otro visitante ve los de `js/catalogo.js`.
- El panel no tiene clave. No lo publiques tal cual para un cliente real.
- Las cotizaciones no quedan registradas: llegan por WhatsApp o quedan en el PDF.

Para un taller en producción falta un servidor con base de datos, acceso con clave y registro de cotizaciones.
