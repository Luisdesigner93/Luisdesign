(function () {
  'use strict';
  const { calcular, pesos, num } = Calculo;
  const { esc, esquina } = Dibujo;
  const $ = (id) => document.getElementById(id);
  let cat = Catalogo.cargar();

  const opciones = { perfil: [['plano', 'Plano'], ['bocel', 'Redondeado'], ['inclinado', 'Inclinado'], ['escalon', 'Escalonado']], acabado: [['madera', 'Madera con veta'], ['pintado', 'Pintado liso'], ['metal', 'Metálico']], efecto: [['claro', 'Transparente'], ['espejo', 'Espejo']], efectoVidrio: [['claro', 'Con reflejo'], ['mate', 'Mate'], ['museo', 'Casi invisible'], ['ninguno', 'Sin vidrio']] };
  // [campo, título, tipo, opciones]
  const hoja = [['maxLargo', 'Largo máx. (cm)', 'numero'], ['maxAncho', 'Ancho máx. (cm)', 'numero']];
  const SECCIONES = {
    negocio: { titulo: 'Negocio', campos: [['nombre', 'Nombre del negocio', 'texto'], ['bajada', 'Qué ofreces', 'texto'], ['whatsapp', 'WhatsApp con código de país', 'texto', 'Ejemplo: 56 9 1234 5678. Si queda vacío, el botón escribe a Luis Design para saber más del cotizador.'], ['correo', 'Correo', 'texto'], ['direccion', 'Dirección', 'texto'], ['acento', 'Color de la marca', 'color'], ['plazo', 'Plazo de entrega de los marcos', 'texto'], ['vigencia', 'Días de validez de la cotización', 'numero'], ['condiciones', 'Condiciones', 'parrafo']] },
    reglas: { titulo: 'Reglas de cobro', campos: [['armadoBase', 'Armado, valor fijo por marco ($)', 'numero'], ['armadoMetro', 'Armado, por metro de perímetro ($)', 'numero'], ['trasera', 'Trasera MDF, por m² ($)', 'numero'], ['minimo', 'Cobro mínimo por marco ($)', 'numero'], ['merma', 'Pérdida de moldura por corte (%)', 'numero'], ['areaMinima', 'Superficie mínima de vidrio (m²)', 'numero'], ['perforacion', 'Perforación en vidrio ($ c/u)', 'numero'], ['iva', 'IVA incluido en los precios (%)', 'numero']] },
    molduras: { titulo: 'Molduras', uno: 'moldura', nota: 'El precio es por metro lineal.', cols: [['nombre', 'Nombre', 'texto'], ['precio', '$ por metro', 'numero'], ['ancho', 'Cara (cm)', 'numero'], ['maxLado', 'Largo máx. (cm)', 'numero'], ['color', 'Color', 'color'], ['perfil', 'Perfil', 'lista', opciones.perfil], ['acabado', 'Acabado', 'lista', opciones.acabado]] },
    vidrios: { titulo: 'Vidrios', uno: 'vidrio', nota: 'Para enmarcar. El precio es por m².', cols: [['nombre', 'Nombre', 'texto'], ['nota', 'Descripción', 'texto'], ['precio', '$ por m²', 'numero'], ['espesor', 'Espesor (mm)', 'numero'], ...hoja, ['efecto', 'Cómo se ve', 'lista', opciones.efectoVidrio]] },
    espejos: { titulo: 'Espejos', uno: 'espejo', nota: 'Para espejos con marco. El precio es por m².', cols: [['nombre', 'Nombre', 'texto'], ['nota', 'Descripción', 'texto'], ['precio', '$ por m²', 'numero'], ['espesor', 'Espesor (mm)', 'numero'], ...hoja] },
    paspartus: { titulo: 'Paspartú', uno: 'color', nota: 'El precio es por m².', cols: [['nombre', 'Nombre', 'texto'], ['color', 'Color', 'color'], ['precio', '$ por m²', 'numero']] },
    planchas: { titulo: 'Vidrio a medida', uno: 'vidrio', nota: 'Piezas sin marco. El precio es por m².', cols: [['nombre', 'Nombre', 'texto'], ['nota', 'Descripción', 'texto'], ['precio', '$ por m²', 'numero'], ['espesor', 'Espesor (mm)', 'numero'], ...hoja, ['efecto', 'Cómo se ve', 'lista', opciones.efecto]] },
    bordes: { titulo: 'Bordes', uno: 'borde', nota: 'El precio es por metro lineal de canto.', cols: [['nombre', 'Nombre', 'texto'], ['nota', 'Descripción', 'texto'], ['precio', '$ por metro', 'numero']] },
    extras: { titulo: 'Adicionales', uno: 'adicional', nota: 'Precio fijo por pieza.', cols: [['nombre', 'Nombre', 'texto'], ['nota', 'Descripción', 'texto'], ['precio', '$ por pieza', 'numero']] },
  };
  let actual = 'negocio';

  function control(tipo, valor, attrs, lista) {
    if (tipo === 'numero') return `<input type="number" min="0" step="any" inputmode="decimal" value="${esc(valor)}" ${attrs}>`;
    if (tipo === 'color') return `<input type="color" value="${esc(valor)}" ${attrs}>`;
    if (tipo === 'parrafo') return `<textarea rows="4" ${attrs}>${esc(valor)}</textarea>`;
    if (tipo === 'lista') return `<select ${attrs}>${lista.map(([v, n]) => `<option value="${v}"${v === valor ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
    return `<input type="text" value="${esc(valor)}" ${attrs}>`;
  }

  function pintar() {
    $('pestanas').innerHTML = Object.entries(SECCIONES).map(([k, s]) => `<button type="button" data-seccion="${k}"${k === actual ? ' aria-current="page"' : ''}>${s.titulo}</button>`).join('');
    const s = SECCIONES[actual];
    if (s.campos) {
      let html = `<h1>${s.titulo}</h1><div class="ficha">${s.campos.map(([k, n, t, ayuda]) => `<label class="${t}">${n}${control(t, cat[actual][k], `data-campo="${k}"`)}${ayuda ? `<small>${ayuda}</small>` : ''}</label>`).join('')}</div>`;
      if (actual === 'reglas') html += `<h2>Descuento por cantidad</h2><p class="ayuda">Se aplica a piezas iguales.</p><div class="tramos">${cat.reglas.descuentos.map((d, i) => `<div><label>Desde<input type="number" min="2" step="1" value="${d.desde}" data-tramo="${i}" data-campo="desde"></label><label>Descuento (%)<input type="number" min="0" max="100" step="any" value="${d.pct}" data-tramo="${i}" data-campo="pct"></label><button class="enlace" type="button" data-quitar-tramo="${i}">Quitar</button></div>`).join('')}</div><button class="boton boton-linea" type="button" id="nuevo-tramo">Agregar tramo</button>`;
      $('contenido').innerHTML = html;
      return;
    }
    $('contenido').innerHTML = `<h1>${s.titulo}</h1><p class="ayuda">${s.nota} Precios con IVA incluido.</p>
      <div class="tabla"><table><thead><tr>${actual === 'molduras' ? '<th>Muestra</th>' : ''}${s.cols.map((c) => `<th>${c[1]}</th>`).join('')}<th>Visible</th><th><span class="oculto">Acciones</span></th></tr></thead><tbody>${cat[actual].map((f, i) => `<tr data-fila="${i}">${actual === 'molduras' ? `<td class="mini">${esquina(f)}</td>` : ''}${s.cols.map(([k, n, t, l]) => `<td class="${t} c-${k}">${control(t, f[k], `data-campo="${k}" aria-label="${n}, ${esc(f.nombre)}"`, l)}</td>`).join('')}<td><input type="checkbox" data-campo="activo" aria-label="Visible, ${esc(f.nombre)}"${f.activo ? ' checked' : ''}></td><td><button class="enlace" type="button" data-borrar="${i}" aria-label="Eliminar ${esc(f.nombre)}">Eliminar</button></td></tr>`).join('')}</tbody></table></div>
      <button class="boton boton-linea" type="button" id="nueva-fila">Agregar ${s.uno}</button>`;
  }

  function prueba() {
    const p = (l) => cat[l].find((x) => x.activo).id;
    const r = calcular({ tipo: 'obra', w: 50, h: 70, moldura: p('molduras'), margen: 5, paspartu: p('paspartus'), vidrio: p('vidrios'), extras: [], cantidad: 1 }, cat);
    $('prueba-total').textContent = r.ok ? pesos(r.total) : 'A consultar';
    $('prueba-detalle').innerHTML = r.ok ? r.lineas.map((l) => `<div><dt>${esc(l.nombre)}</dt><dd>${pesos(l.monto)}</dd></div>`).join('') : '';
    document.documentElement.style.setProperty('--acento', cat.negocio.acento);
    document.documentElement.style.setProperty('--sobre-acento', Dibujo.textoSobre(cat.negocio.acento));
  }
  function decir(t) { $('estado').textContent = t; }
  function guardar(mensaje) {
    const ok = Catalogo.guardar(cat);
    decir(ok ? mensaje || `Guardado a las ${new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}` : 'No se pudo guardar en este navegador. Descarga una copia.');
    prueba();
  }

  $('contenido').addEventListener('input', (e) => {
    const n = e.target, k = n.dataset.campo;
    if (!k) return;
    let v = n.type === 'checkbox' ? n.checked : n.value;
    if (n.type === 'number') {
      v = Number(n.value);
      const malo = n.value === '' || !n.validity.valid;
      n.setAttribute('aria-invalid', String(malo));
      if (malo) return decir('Ese número no es válido; se mantiene el anterior.');
    }
    const fila = n.closest('[data-fila]');
    if (n.dataset.tramo) cat.reglas.descuentos[n.dataset.tramo][k] = v;
    else if (fila) {
      const f = cat[actual][fila.dataset.fila];
      if (k === 'activo' && !v && actual !== 'extras' && cat[actual].filter((x) => x.activo).length === 1) { n.checked = true; return decir('Debe quedar al menos una opción visible.'); }
      f[k] = v;
      // "Sin vidrio" no pesa ni lleva espesor; cualquier otro efecto necesita un material
      if (actual === 'vidrios' && k === 'efecto') f.material = v === 'ninguno' ? 'ninguno' : f.material === 'ninguno' ? 'vidrio' : f.material;
      if (actual === 'molduras') fila.querySelector('.mini').innerHTML = esquina(f);
    } else cat[actual][k] = v;
    guardar();
  });

  $('contenido').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'nuevo-tramo') { const u = cat.reglas.descuentos.at(-1); cat.reglas.descuentos.push(u ? { desde: u.desde + 5, pct: Math.min(100, u.pct + 5) } : { desde: 5, pct: 5 }); }
    else if (b.dataset.quitarTramo) cat.reglas.descuentos.splice(b.dataset.quitarTramo, 1);
    else if (b.id === 'nueva-fila') cat[actual].push({ ...Catalogo.copiar(Catalogo.BASE[actual][0]), id: `${actual}-${Date.now().toString(36)}`, nombre: 'Sin nombre', ...(('nota' in Catalogo.BASE[actual][0]) ? { nota: '' } : {}) });
    else if (b.dataset.borrar) {
      const quedan = cat[actual].filter((f, i) => i !== +b.dataset.borrar);
      if (actual !== 'extras' && !quedan.some((f) => f.activo)) return decir('Debe quedar al menos una opción visible.');
      cat[actual] = quedan;
    } else return;
    guardar(); pintar();
    if (b.id === 'nueva-fila') { const n = $('contenido').querySelector('tbody tr:last-child input[type="text"]'); n.focus(); n.select(); }
  });
  $('pestanas').addEventListener('click', (e) => {
    const k = e.target.dataset.seccion;
    if (!k) return;
    actual = k; pintar();
    $('pestanas').querySelector('[aria-current]').focus();
  });

  $('exportar').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(cat, null, 2)], { type: 'application/json' }));
    a.download = 'precios-cotizador.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('importar').addEventListener('change', async (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    try {
      const datos = JSON.parse(await archivo.text());
      if (!datos || !datos.negocio || !Array.isArray(datos.molduras)) throw new Error();
      cat = Catalogo.normalizar(datos); guardar('Copia cargada'); pintar();
    } catch { decir('Ese archivo no es una copia de precios del cotizador.'); }
    e.target.value = '';
  });
  $('restablecer').addEventListener('click', () => { $('confirmar').returnValue = 'no'; $('confirmar').showModal(); });
  $('confirmar').addEventListener('close', () => {
    if ($('confirmar').returnValue !== 'si') return;
    cat = Catalogo.restablecer(); pintar(); prueba(); decir('Volviste a los precios de ejemplo');
  });

  pintar(); prueba();
})();
