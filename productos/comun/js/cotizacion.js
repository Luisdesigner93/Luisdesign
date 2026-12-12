/* La cotización única: junta marcos, ventanas y shower doors para un mismo cliente.
   La usan la portada y cada cotizador. Crea su propia hoja, calcula los totales y envía por WhatsApp o PDF.
   Cada producto se registra en `Productos[clave]`; si define `valorar(pieza)`, él mismo arma su precio, textos y dibujo. */
const Cotizacion = (function () {
  'use strict';
  const { buscar, num, pesos, esc, desglosarIva, textoSobre } = Base;
  const $ = (id) => document.getElementById(id);
  const LUIS_DESIGN = '56958217041', CLAVE = 'cotizador:cotizacion', PORTADA = 'cotizador';
  const ORDEN = ['cotizador-marcos', 'cotizador-ventanas', 'cotizador-shower'];
  const actual = Productos[document.body.dataset.producto] || null; // en la portada no hay ninguno

  // Enlace personalizado para presentar: ?taller=Vidrios%20Norte&color=1f5c4d
  const q = new URLSearchParams(location.search), pedida = q.get('editar');
  q.delete('editar');
  const negocio = {};
  let iva = 19;
  function leerNegocio() {
    const c = Catalogo.cargar(), marca = '#' + (q.get('color') || '').replace('#', '');
    Object.assign(negocio, c.negocio); iva = c.reglas.iva;
    if (q.get('taller')) negocio.nombre = q.get('taller').slice(0, 60);
    if (/^#[0-9a-f]{6}$/i.test(marca)) negocio.acento = marca;
  }
  leerNegocio();

  /* ---------- Piezas guardadas en este navegador ---------- */
  let carro = leer(), quitada = null, editando = null, alEditar = null, alCambiar = null;
  function leer() {
    try { const c = JSON.parse(localStorage.getItem(CLAVE)); if (c && Array.isArray(c.piezas)) return c; } catch { /* sin almacenamiento */ }
    return { numero: '', fecha: '', piezas: [] };
  }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(carro)); } catch { /* sin espacio: sigue en pantalla */ } }

  function resumen(P, c) {
    const { cat } = P, t = buscar(cat.tipos, c.tipo);
    const extras = c.extras.map((id) => buscar(cat.extras, id)).filter((x) => x && (!x.tipos || x.tipos.includes(c.tipo))).map((x) => x.nombre);
    return { titulo: `${t.titulo}, ${t.medidas.map(([k]) => num(c[k])).join(' × ')} cm`, partes: [...P.partes(c), ...extras].filter(Boolean) };
  }
  // Los precios se recalculan siempre con el catálogo vigente; una pieza con materiales que ya no existen se omite
  function valorar(p) {
    const P = Productos[p.producto];
    try {
      const v = P.valorar ? P.valorar(p) : { r: P.calcular(p.cfg), dibujo: Dibujos[P.clave].miniatura(p.cfg), ...resumen(P, p.cfg) };
      return v && v.r.ok ? { id: p.id, P, ...v } : null;
    } catch { return null; }
  }
  // Agrupadas por producto, siempre en el mismo orden
  function calcular() {
    const ps = carro.piezas.map(valorar).filter(Boolean), total = ps.reduce((s, p) => s + p.r.total, 0);
    const grupos = ORDEN.map((clave) => { const suyas = ps.filter((p) => p.P.clave === clave); return { P: Productos[clave], suyas, subtotal: suyas.reduce((s, p) => s + p.r.total, 0) }; }).filter((g) => g.suyas.length);
    return { ps, grupos, total, desglose: desglosarIva(total, iva), varios: grupos.length > 1 };
  }
  const contar = (ps) => ps.reduce((s, p) => s + p.r.cantidad, 0);
  const condiciones = (grupos) => [...new Set([negocio.condiciones, ...grupos.map((g) => g.P.condicion)])].filter(Boolean).join(' ');

  /* ---------- Enlaces entre páginas, sin perder la personalización ---------- */
  function ruta(clave, editar) {
    const x = new URLSearchParams(q);
    if (editar) x.set('editar', editar);
    return `../${clave}/${x.size ? `?${x}` : ''}`;
  }

  /* ---------- La hoja ---------- */
  document.body.insertAdjacentHTML('beforeend', `<dialog class="hoja" id="hoja" aria-labelledby="titulo-hoja">
    <div class="hoja-cabeza"><h2 id="titulo-hoja">Mi cotización</h2><button class="boton boton-linea" type="button" id="cerrar-hoja">Cerrar</button></div>
    <p class="logro" id="logro" role="status" hidden></p>
    <ul class="piezas" id="piezas"></ul>
    <p class="vacia" id="vacia">Tu cotización está vacía. Elige qué quieres cotizar.</p>
    <section class="sumar" aria-labelledby="t-sumar"><h3 id="t-sumar">Agregar a la cotización</h3><div>${ORDEN.map((k) => `<a class="boton boton-linea" data-sumar="${k}" href="${esc(ruta(k))}">${esc(Productos[k].una)}</a>`).join('')}</div></section>
    <div id="hoja-cierre">
      <dl class="sumas" id="sumas"></dl>
      <div class="datos-cliente">
        <label>Tu nombre<span class="campo"><input id="cliente" type="text" autocomplete="name" maxlength="80"></span></label>
        <label>Comentario (opcional)<span class="campo"><textarea id="comentario" rows="2" maxlength="400"></textarea></span></label>
      </div>
      <div class="hoja-acciones"><button class="boton boton-lleno" type="button" id="whatsapp"></button><button class="boton boton-linea" type="button" id="pdf">Guardar como PDF</button></div>
      <p class="ayuda" id="condiciones"></p>
    </div>
  </dialog>
  <section class="impresion" id="impresion" aria-hidden="true"></section>`);

  const ficha = (p) => `<li>${p.dibujo}<div><b>${esc(p.titulo)}</b><p>${esc(p.partes.join(' · '))}</p><p>${p.r.cantidad} × ${pesos(p.r.unitario)}${p.r.descuento ? `, con ${num(p.r.descuentoPct)} % de descuento` : ''}</p><button class="enlace" type="button" data-editar="${esc(p.id)}">Editar<span class="oculto"> ${esc(p.titulo)}</span></button><button class="enlace" type="button" data-quitar="${esc(p.id)}">Quitar<span class="oculto"> ${esc(p.titulo)}</span></button></div><strong>${pesos(p.r.total)}</strong></li>`;
  function pintar() {
    const c = calcular();
    $('cuenta').textContent = contar(c.ps);
    $('vacia').hidden = c.ps.length > 0 || !!quitada; $('hoja-cierre').hidden = !c.ps.length;
    // Con un solo producto no hacen falta títulos ni subtotales
    $('piezas').innerHTML = c.grupos.map((g) => (c.varios ? `<li class="grupo"><h3>${esc(g.P.grupo)}</h3><span>${pesos(g.subtotal)}</span></li>` : '') + g.suyas.map(ficha).join('')).join('')
      + (quitada ? `<li class="quitada"><span>Quitaste “${esc(quitada.titulo)}”.</span><button class="enlace" type="button" data-deshacer="1">Deshacer</button></li>` : '');
    $('sumas').innerHTML = `<div><dt>Neto</dt><dd>${pesos(c.desglose.neto)}</dd></div><div><dt>IVA ${num(iva)} %</dt><dd>${pesos(c.desglose.iva)}</dd></div><div class="corte-total"><dt>Total</dt><dd>${pesos(c.total)}</dd></div>`;
    $('condiciones').textContent = condiciones(c.grupos);
    if (alCambiar) alCambiar(Object.fromEntries(c.grupos.map((g) => [g.P.clave, contar(g.suyas)])));
    return c;
  }
  function abrir(mensaje) {
    $('logro').textContent = mensaje || ''; $('logro').hidden = !mensaje;
    pintar(); $('hoja').showModal();
  }
  $('abrir-cotizacion').addEventListener('click', () => abrir());
  $('cerrar-hoja').addEventListener('click', () => $('hoja').close());
  $('hoja').addEventListener('click', (e) => {
    if (e.target === $('hoja')) return $('hoja').close();
    const a = e.target.closest('[data-sumar]');
    // El producto que ya está abierto sigue donde estaba
    if (a && actual && a.dataset.sumar === actual.clave && !e.metaKey && !e.ctrlKey) { e.preventDefault(); $('hoja').close(); }
  });
  $('piezas').addEventListener('click', (e) => {
    const { editar, quitar, deshacer } = e.target.dataset;
    if (deshacer && quitada) { carro.piezas.splice(quitada.lugar, 0, quitada.pieza); quitada = null; guardar(); pintar(); $('cerrar-hoja').focus(); return; }
    const p = carro.piezas.find((x) => x.id === (editar || quitar));
    if (!p) return;
    if (editar) {
      if (!actual || p.producto !== actual.clave) { location.href = ruta(p.producto, p.id); return; }
      $('hoja').close(); editando = p.id; alEditar(p);
      return;
    }
    quitada = { pieza: p, titulo: valorar(p).titulo, lugar: carro.piezas.indexOf(p) }; $('logro').hidden = true;
    carro.piezas = carro.piezas.filter((x) => x !== p);
    guardar(); pintar(); $('piezas').querySelector('[data-deshacer]').focus();
  });

  /* ---------- Lo que usa cada cotizador ---------- */
  function numeroNuevo() {
    const d = new Date(), dos = (n) => String(n).padStart(2, '0');
    return `${String(d.getFullYear()).slice(2)}${dos(d.getMonth() + 1)}${dos(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')}`;
  }
  // Agrega la pieza, o reemplaza la que se estaba editando. Devuelve el mensaje que se muestra al abrir la hoja.
  function agregar(datos) {
    if (!carro.piezas.length) { carro.numero = numeroNuevo(); carro.fecha = new Date().toISOString(); }
    const pieza = { id: editando || Date.now().toString(36) + Math.random().toString(36).slice(2, 5), producto: actual.clave, ...datos }, k = carro.piezas.findIndex((p) => p.id === editando);
    if (k >= 0) carro.piezas[k] = pieza; else carro.piezas.push(pieza);
    quitada = null; editando = null; guardar();
    return k >= 0 ? 'Cambios guardados.' : 'Listo, quedó en tu cotización.';
  }
  const enEdicion = () => carro.piezas.some((p) => p.id === editando);

  /* ---------- WhatsApp y PDF ---------- */
  // Sin el WhatsApp de un negocio esto es una demostración: quien escribe contacta a Luis Design
  const numero = () => negocio.whatsapp.replace(/\D/g, '');
  const enlace = (n, texto) => `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
  function visto(grupos) {
    const Ps = grupos.length ? grupos.map((g) => g.P) : actual ? [actual] : ORDEN.map((k) => Productos[k]);
    const n = Ps.map((P) => P.interes);
    return `el cotizador de ${n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n.at(-1)}` : n[0]}`;
  }
  function escribir(texto) {
    const nombre = $('cliente').value.trim(), nota = $('comentario').value.trim();
    if (!numero()) texto = `Hola Luis${nombre ? `, soy ${nombre}` : ''}. Vi ${visto(calcular().grupos)} y me gustaría saber más.${nota ? `\n\n${nota}` : ''}`;
    window.open(enlace(numero() || LUIS_DESIGN, texto), '_blank', 'noopener');
  }
  $('whatsapp').addEventListener('click', () => {
    const { grupos, total, varios } = pintar(), nombre = $('cliente').value.trim(), nota = $('comentario').value.trim();
    const t = [`Hola${nombre ? `, soy ${nombre}` : ''}. Quiero hacer este pedido.`, `*Cotización ${carro.numero}*`, ''];
    let i = 0;
    for (const { P, suyas, subtotal } of grupos) {
      if (varios) t.push(`*${P.grupo.toUpperCase()}*`);
      for (const p of suyas) t.push(`${++i}. *${p.titulo}*`, p.partes.join(' · '), ...(p.detalle ? [p.detalle] : []), `${p.r.cantidad} × ${pesos(p.r.unitario)} = ${pesos(p.r.total)}`, '');
      if (varios) t.push(`Subtotal ${P.grupo.toLowerCase()}: ${pesos(subtotal)}`, '');
    }
    t.push(`*Total: ${pesos(total)}* (IVA incluido)`);
    if (nota) t.push('', `Comentario: ${nota}`);
    escribir(t.join('\n'));
  });
  const fecha = (d) => d.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
  function prepararImpresion() {
    const { ps, grupos, total, desglose, varios } = pintar(), n = negocio, cliente = $('cliente').value.trim(), nota = $('comentario').value.trim();
    if (!ps.length) { $('impresion').innerHTML = ''; return; }
    const vence = new Date(carro.fecha); vence.setDate(vence.getDate() + n.vigencia);
    $('impresion').innerHTML = `<header><div><b>${esc(n.nombre)}</b><p>${[n.direccion, n.correo, n.whatsapp].filter(Boolean).map(esc).join(' · ') || esc(n.bajada)}</p></div><div><b>Cotización ${esc(carro.numero)}</b><p>${fecha(new Date(carro.fecha))}<br>Válida hasta el ${fecha(vence)}</p></div></header>
      ${cliente ? `<p>Cliente: ${esc(cliente)}</p>` : ''}
      <table><thead><tr><th colspan="2">Detalle</th><th>Cantidad</th><th>Unitario</th><th>Total</th></tr></thead><tbody>${grupos.map((g) => (varios ? `<tr class="grupo"><th colspan="4">${esc(g.P.grupo)}</th><th>${pesos(g.subtotal)}</th></tr>` : '') + g.suyas.map((p) => `<tr><td>${p.dibujo}</td><td><b>${esc(p.titulo)}</b><br>${esc(p.partes.join(' · '))}${p.detalle ? `<br>${esc(p.detalle)}` : ''}</td><td>${p.r.cantidad}</td><td>${pesos(p.r.unitario)}</td><td>${pesos(p.r.total)}${p.r.descuento ? `<br><small>−${num(p.r.descuentoPct)} % aplicado</small>` : ''}</td></tr>`).join('')).join('')}</tbody></table>
      <dl><div><dt>Neto</dt><dd>${pesos(desglose.neto)}</dd></div><div><dt>IVA ${num(iva)} %</dt><dd>${pesos(desglose.iva)}</dd></div><div><dt>Total</dt><dd>${pesos(total)}</dd></div></dl>
      ${nota ? `<p>Comentario: ${esc(nota)}</p>` : ''}<p>Plazo estimado: ${esc(grupos.map(({ P }) => (varios ? `${P.grupo.toLowerCase()}, ` : '') + P.plazo).join('; '))}.</p><p>${esc(condiciones(grupos))}</p>`;
  }
  window.addEventListener('beforeprint', prepararImpresion);
  $('pdf').addEventListener('click', () => {
    prepararImpresion();
    const titulo = document.title; document.title = `Cotización ${carro.numero} ${negocio.nombre}`;
    window.print(); document.title = titulo;
  });

  /* ---------- Marca ---------- */
  const titulo = document.title;
  function pintarNegocio() {
    document.querySelectorAll('[data-negocio]').forEach((n) => { n.textContent = negocio[n.dataset.negocio]; });
    document.querySelectorAll('[data-portada]').forEach((a) => { a.href = ruta(PORTADA); });
    document.title = `${negocio.nombre} · ${titulo}`;
    const raiz = document.documentElement.style;
    raiz.setProperty('--acento', negocio.acento); raiz.setProperty('--sobre-acento', textoSobre(negocio.acento));
    $('whatsapp').textContent = numero() ? 'Enviar por WhatsApp' : 'Quiero saber más por WhatsApp';
    if (!$('credito')) return;
    // La invitación es para negocios, no para los clientes de uno
    $('credito-demo').hidden = $('precios-demo').hidden = !!numero();
    $('credito-enlace').href = enlace(LUIS_DESIGN, `Hola Luis. Vi ${visto([])} y me gustaría cotizar este producto o algo similar.`);
  }

  /* ---------- Arranque ---------- */
  // editar(pieza): carga una pieza en el cotizador. cambio(cuentas): avisa cuántas hay por producto. catalogo(): cambiaron los precios.
  function iniciar({ editar, cambio, catalogo } = {}) {
    alEditar = editar; alCambiar = cambio;
    window.addEventListener('storage', (e) => {
      if (e.key === Catalogo.CLAVE || e.key === null) { leerNegocio(); for (const P of Object.values(Productos)) if (P.recargar) P.recargar(); pintarNegocio(); if (catalogo) catalogo(); pintar(); }
      if (e.key === CLAVE || e.key === null) { carro = leer(); pintar(); }
    });
    // Al volver con el botón Atrás, la página puede traer una cotización anterior en memoria
    window.addEventListener('pageshow', (e) => { if (e.persisted) { carro = leer(); pintar(); } });
    pintarNegocio(); pintar();
    // ?editar=id llega desde otra página: se abre esa pieza y el enlace queda limpio
    const p = actual && carro.piezas.find((x) => x.id === pedida && x.producto === actual.clave);
    history.replaceState(history.state, '', q.size ? `?${q}` : location.pathname);
    if (p) { editando = p.id; alEditar(p); }
  }
  return { iniciar, agregar, abrir, escribir, resumen, ruta, irAPortada: () => { location.href = ruta(PORTADA); }, enEdicion, soltar: () => { editando = null; }, ORDEN };
})();
