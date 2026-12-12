/* Interfaz común de los cotizadores de ventanas y shower doors.
   Cada producto entrega `Productos[clave]` (catálogo, reglas, pasos) y `Dibujos[clave]` (pieza y entorno a escala).
   La página dice cuál se arma; la cotización, que comparten todos, está en cotizacion.js. */
(function () {
  'use strict';
  const { buscar, num, pesos, esc, entre, montoExtra, f, luz } = Base;
  const Producto = Productos[document.body.dataset.producto], Dibujo = Dibujos[Producto.clave];
  const { cat, opciones, calcular } = Producto;
  const $ = (id) => document.getElementById(id);
  const copiar = (x) => JSON.parse(JSON.stringify(x));
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;

  const cfg = copiar(Producto.inicial);
  const elegido = { ...cfg }; // lo que la persona pidió, aunque la medida obligue a otra cosa
  let actual = null, ultimo = null;
  let paso = 'tipo', lejos = 0;   // lejos: paso más avanzado que ya se visitó
  let zoom = 2, vistaElegida = false, fondo = Dibujo.FONDOS[0];
  let reciente = ''; // última parte elegida: si choca con otra, se ajusta la otra
  let asomo = null, entra = false;

  const PASOS = Producto.pasos;
  const indice = () => PASOS.findIndex((p) => p.id === paso);
  const tipo = () => buscar(cat.tipos, cfg.tipo);
  const bloques = (p, c = cfg) => (p.bloques || []).filter((b) => !b.ver || b.ver(c));
  const claves = (c = cfg) => PASOS.flatMap((p) => bloques(p, c).map((b) => b.k));
  const visto = (k) => PASOS.findIndex((p) => (p.bloques || []).some((b) => b.k === k)) <= lejos;
  const medidaOk = () => tipo().medidas.every(([k, , min, max]) => cfg[k] >= min && cfg[k] <= max);
  const textoMedidas = (c) => buscar(cat.tipos, c.tipo).medidas.map(([k]) => num(c[k])).join(' × ') + ' cm';

  /* ---------- Elección posible ---------- */
  // Recorre las combinaciones que se pueden fabricar. Respeta lo que la persona ya eligió, cambia lo menos
  // posible y completa lo que falta con lo más económico: de ahí sale el "Precio desde".
  function resolver(fijo = {}) {
    const ks = claves(), listas = ks.map((k) => (k in fijo ? [fijo[k]] : opciones(k, cfg).map((x) => x.id)));
    let mejor = null;
    const c = { ...cfg, ...fijo };
    (function probar(i) {
      if (i === ks.length) {
        const r = calcular(c);
        if (!r.ok) return;
        const cambios = ks.reduce((s, k) => s + (visto(k) && !(k in fijo) && c[k] !== elegido[k] ? (k === reciente ? 10 : 1) : 0), 0);
        if (!mejor || cambios < mejor.cambios || (cambios === mejor.cambios && r.unitario < mejor.r.unitario)) mejor = { c: { ...c }, r, cambios };
        return;
      }
      for (const id of listas[i]) { c[ks[i]] = id; probar(i + 1); }
    })(0);
    return mejor;
  }

  function acomodar() {
    const m = medidaOk() && resolver(), avisos = [];
    for (const k of claves()) {
      const hay = opciones(k, cfg).map((x) => x.id);
      const pedido = hay.includes(elegido[k]) ? elegido[k] : recomendado(k);
      cfg[k] = visto(k) && m ? m.c[k] : pedido;
      if (visto(k) && m && cfg[k] !== pedido) avisos.push(Producto.nombre(k, cfg[k]).toLowerCase());
    }
    actual = m ? { ...m.c } : { ...cfg };
    return avisos;
  }
  function recomendado(k) {
    const l = opciones(k, cfg);
    return (l.find((x) => x.sugerido && x.sugerido.includes(cfg.tipo)) || l[0]).id;
  }
  // Por qué una opción no se puede elegir ahora; '' si se puede
  function motivo(k, id) {
    if (!ultimo || !ultimo.ok) return '';
    const r = calcular({ ...actual, [k]: id });
    return r.ok || resolver({ [k]: id }) ? '' : r.detalle;
  }
  function diferencia(k, id) {
    if (!ultimo || !ultimo.ok || actual[k] === id) return '';
    let r = calcular({ ...actual, [k]: id, cantidad: 1 });
    if (!r.ok) { const m = resolver({ [k]: id }); if (!m) return ''; r = m.r; }
    const d = r.unitario - ultimo.unitario;
    return d ? `${d > 0 ? '+' : '−'}${pesos(Math.abs(d))}` : 'Mismo precio';
  }

  /* ---------- Pasos ---------- */
  const PALOMITA = '<svg class="palomita" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
  const radio = (k, id, marcado, contenido, clase = '', no = '') => `<label class="op ${clase}${no ? ' no-cabe' : ''}"><input type="radio" name="${k}" value="${esc(id)}"${marcado ? ' checked' : ''}${no ? ' disabled' : ''}>${contenido}${no ? `<em>${esc(no)}</em>` : ''}</label>`;
  const renglon = (x, precio, sugerido) => `<span class="texto"><b>${esc(x.nombre)}${sugerido ? ' <i class="sugerido">Recomendado</i>' : ''}</b><small>${esc(x.nota)}</small></span><span class="monto">${precio}</span>`;

  // Los pasos del producto se crean una vez, entre las medidas y el resumen
  $('pasos-producto').outerHTML = PASOS.filter((p) => p.bloques).map((p) => `<section class="paso" data-paso="${p.id}" hidden><h2 tabindex="-1" id="t-${p.id}">${p.pregunta}</h2>${p.ayuda ? `<p class="ayuda">${p.ayuda}</p>` : ''}${p.bloques.map((b) => `<div data-bloque="${b.k}">${b.titulo ? `<h3 id="t-${b.k}">${b.titulo}</h3>` : ''}<fieldset id="op-${b.k}" class="${{ lista: 'lista', colores: 'colores', dibujos: 'muestras' }[b.forma]}" aria-labelledby="t-${b.titulo ? b.k : p.id}"></fieldset></div>`).join('')}</section>`).join('');
  $('frase').textContent = Producto.frase;
  $('t-tipo').textContent = Producto.pregunta;
  $('ayuda-medidas').textContent = PASOS[1].ayuda;

  function silueta(w, h, todos) {
    const k = 26 / Math.max(...todos.flatMap((x) => [x[0], x[1]]));
    return `<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="${f((28 - w * k) / 2)}" y="${f(27 - h * k)}" width="${f(w * k)}" height="${f(h * k)}" rx="1"/></svg>`;
  }

  function pintarOpciones() {
    const a = document.activeElement, foco = a && a.name ? [a.name, a.value] : null;
    $('tipos').innerHTML = cat.tipos.map((t) => radio('tipo', t.id, cfg.tipo === t.id, `<span class="cuadro">${Dibujo.miniatura(Dibujo.muestra('tipo', t, cfg))}</span><span class="texto"><b>${t.nombre}</b><small>${t.nota}</small></span>${PALOMITA}`, 'marcable')).join('');
    const fr = tipo().frecuentes, ms = tipo().medidas.map(([k]) => k);
    $('formatos').innerHTML = fr.map((x) => { const v = { w: x[0], h: x[1], f: x[2] }; return `<button type="button" data-medida="${x.join(',')}" aria-pressed="${ms.every((k) => cfg[k] === v[k])}">${silueta(x[0], x[1], fr)}${ms.map((k) => num(v[k])).join(' × ')}</button>`; }).join('');

    for (const p of PASOS) for (const b of p.bloques || []) {
      const caja = document.querySelector(`[data-bloque="${b.k}"]`), ver = !b.ver || b.ver(cfg);
      caja.hidden = !ver;
      if (!ver) continue;
      $(`op-${b.k}`).innerHTML = opciones(b.k, cfg).map((x) => {
        const si = cfg[b.k] === x.id, no = si ? '' : motivo(b.k, x.id), dif = diferencia(b.k, x.id);
        if (b.forma === 'lista') return radio(b.k, x.id, si, renglon(x, dif, x.sugerido && x.sugerido.includes(cfg.tipo)), '', no);
        if (b.forma === 'colores') return radio(b.k, x.id, si, `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19.5" fill="${x.color}" stroke="#17211d" stroke-opacity=".25"/></svg><span>${esc(x.nombre)}<small>${dif === 'Mismo precio' ? '' : dif}</small></span>`, 'color', no);
        return radio(b.k, x.id, si, `<span class="cuadro">${medidaOk() ? Dibujo.miniatura(Dibujo.muestra(b.k, x, actual)) : ''}</span><span class="texto"><b>${esc(x.nombre)}</b></span><span class="monto">${dif}</span>${PALOMITA}`, 'muestra marcable', no);
      }).join('');
    }
    const area = ultimo.ok ? ultimo.area : 0, extras = cat.extras.filter((e) => !e.tipos || e.tipos.includes(cfg.tipo));
    $('extras').innerHTML = extras.map((e) => `<label class="op"><input type="checkbox" name="extra" value="${e.id}"${cfg.extras.includes(e.id) ? ' checked' : ''}>${renglon(e, ultimo.ok ? '+' + pesos(montoExtra(e, area)) : '')}</label>`).join('');
    $('cantidad').textContent = cfg.cantidad;
    $('menos').disabled = cfg.cantidad <= 1; $('mas').disabled = cfg.cantidad >= 200;
    pintarMeta();
    if (foco) { const n = [...document.getElementsByName(foco[0])].find((x) => x.value === foco[1]); if (n) n.focus({ preventScroll: true }); }
  }

  // Cuánto falta para el próximo descuento por cantidad
  function pintarMeta() {
    const tramos = cat.reglas.descuentos, n = cfg.cantidad, ganado = tramos.filter((d) => n >= d.desde).at(-1), sigue = tramos.find((d) => n < d.desde);
    $('meta').hidden = !tramos.length;
    $('meta').innerHTML = `<svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="6" fill="var(--linea)"/><rect width="${sigue ? f((n / sigue.desde) * 100) : 100}" height="6" fill="var(--acento)"/></svg><p>${ganado ? `<b>Tienes ${num(ganado.pct)} % de descuento.</b> ` : ''}${sigue ? `Con ${sigue.desde - n} más ${ganado ? 'sube a' : 'obtienes'} ${num(sigue.pct)} %${ganado ? '' : ' de descuento'}.` : ''}</p>`;
  }

  function pintarMedidas() {
    $('medidas').innerHTML = tipo().medidas.map(([k, n]) => `<label>${n}<span class="campo"><input id="m-${k}" data-medir="${k}" type="text" inputmode="decimal" autocomplete="off" aria-describedby="error-medidas" value="${Number.isFinite(cfg[k]) ? num(cfg[k]) : ''}"><i>cm</i></span></label>`).join('');
    $('medidas').dataset.campos = tipo().medidas.length;
  }
  const leerMedida = (t) => (/^\s*\d+([.,]\d+)?\s*$/.test(t) ? Math.round(parseFloat(t.replace(',', '.')) * 10) / 10 : NaN);

  function pintarPasos() {
    const i = indice(), ok = medidaOk(), foco = document.activeElement && document.activeElement.dataset.ir, fin = paso === 'resumen';
    document.querySelectorAll('.paso').forEach((n) => { n.hidden = n.dataset.paso !== paso; });
    $('avance').innerHTML = PASOS.map((p, k) => {
      const hecho = k < i || (k <= lejos && k !== i);
      return `<li class="${k === i ? 'actual' : hecho ? 'hecho' : ''}"><button type="button" data-ir="${p.id}" title="${p.nombre}" aria-label="${p.nombre}${hecho ? ', listo' : ''}"${k === i ? ' aria-current="step"' : ''}${!ok && k > 1 ? ' disabled' : ''}></button></li>`;
    }).join('');
    $('avance-texto').innerHTML = `<b>${PASOS[i].nombre}</b><span>${i + 1} de ${PASOS.length}</span>`;
    if (foco) { const n = $('avance').querySelector(`[data-ir="${foco}"]`); if (n) n.focus({ preventScroll: true }); }
    $('atras').setAttribute('aria-label', i ? 'Volver al paso anterior' : 'Volver a elegir qué cotizar');
    $('seguir').disabled = !ok && i > 0;
    $('credito').hidden = !fin;
    $('seguir').innerHTML = fin ? (!ultimo.ok ? 'Consultar esta medida' : Cotizacion.enEdicion() ? 'Guardar cambios' : 'Agregar a mi cotización') : `<span>Siguiente<span class="proximo">: ${PASOS[i + 1].nombre.toLowerCase()}</span></span>`;
    if (!fin) return;
    const valor = (p) => (p.id === 'tipo' ? tipo().nombre : p.id === 'medidas' ? textoMedidas(cfg) : bloques(p).map((b, j) => { const n = Producto.nombre(b.k, cfg[b.k]); return j ? n.toLowerCase() : n; }).join(', '));
    $('elecciones').innerHTML = PASOS.slice(0, -1).map((p) => `<div><dt>${p.nombre}</dt><dd>${esc(valor(p))}</dd><dd><button class="enlace" type="button" data-ir="${p.id}">Cambiar<span class="oculto"> ${p.nombre.toLowerCase()}</span></button></dd></div>`).join('');
  }

  // Cada paso queda en el historial: el botón Atrás del teléfono vuelve al paso anterior
  function irA(id, { historial = true, enfocar = true } = {}) {
    if (!PASOS.some((p) => p.id === id)) id = 'tipo';
    if (!medidaOk() && PASOS.findIndex((p) => p.id === id) > 1) id = 'medidas';
    const cambia = id !== paso, antes = lejos;
    paso = id; lejos = Math.max(lejos, indice());
    entra = lejos > antes; asomo = null;
    if (!vistaElegida && cambia) fijarZoom(paso === 'resumen' ? 0 : 2);
    if (historial && cambia) history.pushState({ paso }, '');
    actualizar();
    window.scrollTo(0, 0);
    if (enfocar) document.querySelector(`.paso[data-paso="${paso}"] h2`).focus({ preventScroll: true });
  }
  window.addEventListener('popstate', (e) => {
    if ($('hoja').open) $('hoja').close();
    irA((e.state && e.state.paso) || 'tipo', { historial: false });
  });

  function actualizar() {
    const avisos = acomodar();
    ultimo = calcular(actual);
    const lista = avisos.length > 1 ? `${avisos.slice(0, -1).join(', ')} y ${avisos.at(-1)}` : avisos[0];
    $('aviso').textContent = lista ? `Para que se pueda fabricar, cambiamos a ${lista}.${reciente ? '' : ' Con otra medida recuperas lo que elegiste.'}` : '';
    pintarOpciones(); pintarEscena(); pintarPrecio(); pintarPasos(); pintarCartela();
  }
  function pintarCartela() {
    const partes = [lejos === 0 ? 'Así puede quedar' : `${tipo().nombre}${medidaOk() ? `, ${textoMedidas(cfg)}` : ''}`];
    if (lejos) for (const k of claves()) if (visto(k)) partes.push(Producto.nombre(k, cfg[k]));
    $('cartela').innerHTML = partes.map((p, i) => `<span>${i ? '+ ' : ''}${esc(p)}</span>`).join(' ');
  }

  /* ---------- Precio ---------- */
  let montoVisto = null, cuadro = 0;
  function mostrarTotal(valor) {
    const n = $('total'), desde = montoVisto, esNumero = typeof valor === 'number';
    cancelAnimationFrame(cuadro);
    montoVisto = esNumero ? valor : null;
    $('total-voz').textContent = esNumero ? pesos(valor) : valor;
    if (!esNumero || desde === null || desde === valor || quieto()) { n.textContent = esNumero ? pesos(valor) : valor; return; }
    const t0 = performance.now();
    (function avanzar(t) {
      const k = entre((t - t0) / 380, 0, 1), e = 1 - (1 - k) ** 3;
      n.textContent = pesos(k === 1 ? valor : Math.round((desde + (valor - desde) * e) / 100) * 100);
      if (k < 1) cuadro = requestAnimationFrame(avanzar);
    })(t0);
  }
  function pintarPrecio() {
    const r = ultimo;
    $('error-medidas').textContent = !r.ok && r.motivo === 'medida' ? r.mensaje : '';
    $('detalle').innerHTML = ''; $('datos').textContent = '';
    if (!r.ok) { mostrarTotal(r.motivo === 'limite' ? 'A consultar' : '—'); $('total-nota').textContent = r.motivo === 'limite' ? r.mensaje : 'Revisa las medidas'; return; }
    const filas = r.lineas.map((l) => `<div><dt>${esc(l.nombre)}<small>${esc(l.detalle)}</small></dt><dd>${pesos(l.monto)}</dd></div>`);
    if (r.cantidad > 1) filas.push(`<div><dt>${r.cantidad} ${Producto.varias}<small>${pesos(r.unitario)} cada una</small></dt><dd>${pesos(r.unitario * r.cantidad)}</dd></div>`);
    if (r.descuento) filas.push(`<div><dt>Descuento por cantidad<small>${num(r.descuentoPct)} %</small></dt><dd>−${pesos(r.descuento)}</dd></div>`);
    $('detalle').innerHTML = filas.join('') + `<div class="corte-total"><dt>Total, IVA incluido</dt><dd>${pesos(r.total)}</dd></div>`;
    $('datos').textContent = `${r.datos} Plazo: ${Producto.plazo}.`;
    mostrarTotal(r.total);
    $('total-nota').textContent = lejos < PASOS.length - 1 ? 'Precio desde' : r.cantidad > 1 ? `${r.cantidad} ${Producto.varias}, IVA incluido` : 'Total, IVA incluido';
  }

  /* ---------- Escena: el mundo se dibuja completo y una cámara se acerca o se aleja ---------- */
  let camara = null, mundo = null, apertura = 0, abierta = false, viaje = 0, giro = 0;
  const muestra = () => ({ ...(lejos === 0 ? cfg : actual), ...asomo });

  function destino(m, caja, px, anchoArriba) {
    const cx = m.x + caja.x + caja.w / 2, cy = m.y + caja.y + caja.h / 2;
    const chico = px.w < 560, lado = chico ? 58 : 84, cubrir = Math.max(px.w / m.ancho, px.h / m.alto);
    const arriba = (chico ? 14 : 66) + (anchoArriba ? 34 : 0), cabe = (abajo) => Math.min((px.w - 2 * lado) / caja.w, (px.h - arriba - abajo) / caja.h, 5.5);
    // Bajo la pieza van sus medidas; si es tan ancha que llega a los botones, se deja espacio también para ellos
    const choca = caja.w * cabe(48) > px.w - 2 * (chico ? 116 : 196), abajo = anchoArriba ? (chico ? 14 : 70) : choca ? (chico ? 104 : 112) : 48, cerca = cabe(abajo);
    const lejosK = Math.min(cubrir, (px.w - 20) / caja.w, (px.h - 20) / caja.h);
    const k = zoom === 2 ? (m.foto ? Math.max(cerca, cubrir) : cerca) : zoom === 0 ? lejosK : Math.sqrt(lejosK * Math.max(cerca, lejosK));
    const vw = px.w / k, vh = px.h / k;
    let x = cx + (chico && anchoArriba && zoom === 2 ? 30 / k : 0), y = cy + (zoom === 2 ? (abajo - arriba) / 2 / k : 0);
    if (m.foto) { x = entre(x, vw / 2, m.ancho - vw / 2); y = entre(y, vh / 2, m.alto - vh / 2); }
    else if (zoom < 2) y = Math.min(y, m.alto + 12 - vh / 2);
    return { x, y, k };
  }
  function encuadrar(svg, c, px) { svg.setAttribute('viewBox', [c.x - px.w / c.k / 2, c.y - px.h / c.k / 2, px.w / c.k, px.h / c.k].map((n) => n.toFixed(2)).join(' ')); }

  function trazarCotas(c, m, k) {
    const u = 1 / k, t = 5 * u, g = 18 * u;
    const linea = [], texto = [];
    const letra = (x, y, s, giroTexto) => texto.push(`<text transform="translate(${f(x)} ${f(y)})${giroTexto ? ' rotate(-90)' : ''}">${s}</text>`);
    for (const { a, b, n, lado } of Dibujo.cotas(c)) {
      const [x1, y1, x2, y2] = [m.x + a[0], m.y + a[1], m.x + b[0], m.y + b[1]], s = `${num(n)} cm`;
      if (lado === 'abajo') { linea.push(`M${f(x1)} ${f(y1 + g)}H${f(x2)}M${f(x1)} ${f(y1 + g - t)}v${f(2 * t)}M${f(x2)} ${f(y1 + g - t)}v${f(2 * t)}`); letra((x1 + x2) / 2, y1 + g + 18 * u, s); }
      else if (lado === 'arriba') { linea.push(`M${f(x1)} ${f(y1 - g * 0.7)}H${f(x2)}M${f(x1)} ${f(y1 - g * 0.7 - t)}v${f(2 * t)}M${f(x2)} ${f(y1 - g * 0.7 - t)}v${f(2 * t)}`); letra((x1 + x2) / 2, y1 - g * 0.7 - 8 * u, s); }
      else if (lado === 'derecha') { linea.push(`M${f(x1 + g)} ${f(y1)}V${f(y2)}M${f(x1 + g - t)} ${f(y1)}h${f(2 * t)}M${f(x1 + g - t)} ${f(y2)}h${f(2 * t)}`); letra(x1 + g + 18 * u, (y1 + y2) / 2, s, true); }
      else { linea.push(`M${f(x1 + g * 0.5)} ${f(y1 + g)}L${f(x2 + g * 0.5)} ${f(y2 + g)}`); letra((x1 + x2) / 2 + g * 1.4, (y1 + y2) / 2 + g + 18 * u, s); }
    }
    const d = linea.join('');
    return `<g class="cotas" fill="none" stroke-linecap="round"><path d="${d}" stroke="#fff" stroke-opacity=".8" stroke-width="${f(3.4 * u)}"/><path d="${d}" stroke="#17211d" stroke-width="${f(1.2 * u)}"/></g><g class="cotas" fill="#17211d" stroke="#fff" stroke-width="${f(4 * u)}" stroke-linejoin="round" paint-order="stroke" font-family="Plus Jakarta Sans, sans-serif" font-weight="650" font-size="${f(13 * u)}" text-anchor="middle">${texto.join('')}</g>`;
  }

  function pintarEscena() {
    if (!medidaOk()) return;
    const l = $('lienzo'), px = { w: l.clientWidth, h: l.clientHeight };
    if (!px.w || !px.h) return;
    const c = muestra(), caja = Dibujo.caja(c);
    let m = Dibujo.mundo(c, { pared: fondo[1], foto: !!fondo[2] });
    // La foto debe cubrir todo el muro con la pieza entera a la vista; si no alcanza, se usa la pared dibujada
    if (m.foto) { const k = Math.max(px.w / m.ancho, px.h / m.alto); if (caja.w * k > px.w - 20 || caja.h * k > px.h - 20) m = Dibujo.mundo(c, { pared: fondo[1], foto: false }); }
    const mismo = mundo && mundo.foto === m.foto && l.firstElementChild, meta = destino(m, caja, px, Dibujo.cotas(c)[0].lado === 'arriba'), zona = m.foto ? Dibujo.zonaLuz(c, m.x, m.y) : '';
    mundo = m;
    const abre = Dibujo.seAbre(c);
    $('abrir').hidden = !abre;
    if (!abre) { abierta = false; apertura = 0; rotularAbrir(); }
    const rotulo = `${buscar(cat.tipos, c.tipo).titulo}, ${textoMedidas(c)}`;
    l.innerHTML = `<svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(rotulo)}">${m.fondo}<g id="pieza"${entra ? ' class="crece"' : ''}>${Dibujo.pieza(c, m.x, m.y, apertura)}</g>${zona ? `<clipPath id="zona-luz"><path clip-rule="evenodd" d="${zona}"/></clipPath><image class="luz-pieza" href="${fondo[2]}" width="${m.ancho}" height="${m.alto}" preserveAspectRatio="none" clip-path="url(#zona-luz)"/>` : ''}${zoom === 2 && lejos ? trazarCotas(c, m, meta.k) : ''}</svg>`;
    entra = false; luzVisible();
    const svg = l.firstElementChild, desde = mismo && camara;
    cancelAnimationFrame(viaje);
    if (!desde || quieto() || (Math.abs(desde.k - meta.k) < 0.005 && Math.abs(desde.x - meta.x) + Math.abs(desde.y - meta.y) < 0.5)) { camara = meta; encuadrar(svg, meta, px); return; }
    encuadrar(svg, desde, px);
    const t0 = performance.now();
    viaje = requestAnimationFrame(function ir(t) {
      const p = entre((t - t0) / 650, 0, 1), e = 1 - (1 - p) ** 3;
      camara = { x: desde.x + (meta.x - desde.x) * e, y: desde.y + (meta.y - desde.y) * e, k: desde.k * (meta.k / desde.k) ** e };
      encuadrar(svg, camara, px);
      if (p < 1) viaje = requestAnimationFrame(ir);
    });
  }
  // Las hojas se mueven: mientras no están en su lugar, la luz recortada del aluminio no calza
  function luzVisible() { const n = document.querySelector('.luz-pieza'); if (n) n.classList.toggle('apagada', apertura > 0); }

  function rotularAbrir() { $('abrir').textContent = abierta ? 'Cerrar' : 'Abrir'; }
  function mover(si) {
    abierta = si; rotularAbrir();
    const desde = apertura, hasta = si ? 1 : 0, t0 = performance.now();
    cancelAnimationFrame(giro);
    const poner = (v) => { apertura = v; const n = $('pieza'); if (n) { n.removeAttribute('class'); n.innerHTML = Dibujo.pieza(muestra(), mundo.x, mundo.y, v); } luzVisible(); };
    if (quieto()) return poner(hasta);
    giro = requestAnimationFrame(function ir(t) {
      const p = entre((t - t0) / 800, 0, 1), e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      poner(desde + (hasta - desde) * e);
      if (p < 1) giro = requestAnimationFrame(ir);
    });
  }
  function fijarZoom(n) {
    zoom = entre(n, 0, 2);
    $('acercar').setAttribute('aria-disabled', String(zoom === 2));
    $('alejar').setAttribute('aria-disabled', String(zoom === 0));
  }

  /* ---------- Color del muro ---------- */
  const muestraFondo = ([, c, foto]) => (foto ? `<img src="${foto}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="${c}"/></svg>`);
  $('paredes').innerHTML = Dibujo.FONDOS.map((x, i) => `<button type="button" data-fondo="${i}">${muestraFondo(x)}${x[0]}</button>`).join('');
  function pintarFondo() {
    document.documentElement.style.setProperty('--pared', Dibujo.muro ? luz(fondo[1], 0.45) : fondo[1]);
    document.querySelectorAll('[data-fondo]').forEach((b) => b.setAttribute('aria-pressed', String(Dibujo.FONDOS[b.dataset.fondo] === fondo)));
    $('abrir-paredes').firstElementChild.innerHTML = muestraFondo(fondo);
    $('abrir-paredes').setAttribute('aria-label', `Color del muro: ${fondo[0]}`);
  }
  function abrirParedes(si, foco) {
    $('paredes').hidden = !si;
    $('abrir-paredes').setAttribute('aria-expanded', String(si));
    if (si) $('paredes').querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    else if (foco) $('abrir-paredes').focus({ preventScroll: true });
  }
  const selector = document.querySelector('.selector-pared');
  document.addEventListener('pointerdown', (e) => { if (!$('paredes').hidden && !e.target.closest('.selector-pared')) abrirParedes(false); });
  selector.addEventListener('keydown', (e) => {
    if ($('paredes').hidden) return;
    const ops = [...$('paredes').children], i = ops.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.key === 'Escape') abrirParedes(false, true);
    else if (d) { e.preventDefault(); ops[(i + d + ops.length) % ops.length].focus(); }
  });
  selector.addEventListener('focusout', (e) => { if (e.relatedTarget && !selector.contains(e.relatedTarget)) abrirParedes(false); });
  $('muro').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'abrir-paredes') return abrirParedes($('paredes').hidden, true);
    if (b.id === 'abrir') return mover(!abierta);
    if (b.dataset.fondo) { fondo = Dibujo.FONDOS[b.dataset.fondo]; pintarFondo(); abrirParedes(false, true); }
    if (b.dataset.zoom) { vistaElegida = true; fijarZoom(zoom + Number(b.dataset.zoom)); }
    pintarEscena();
  });
  new ResizeObserver(pintarEscena).observe($('lienzo'));

  /* ---------- Eventos del configurador ---------- */
  const formulario = $('configurar');
  formulario.addEventListener('submit', (e) => e.preventDefault());
  formulario.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.medir) { e.preventDefault(); if (medidaOk()) $('seguir').click(); } });
  formulario.addEventListener('input', (e) => {
    const k = e.target.dataset.medir;
    if (!k) return;
    cfg[k] = leerMedida(e.target.value); reciente = '';
    const [, , min, max] = tipo().medidas.find((m) => m[0] === k);
    e.target.setAttribute('aria-invalid', String(!(cfg[k] >= min && cfg[k] <= max)));
    actualizar();
  });
  formulario.addEventListener('change', (e) => {
    const { name, value, checked } = e.target;
    asomo = null;
    if (name === 'extra') cfg.extras = checked ? [...cfg.extras, value] : cfg.extras.filter((x) => x !== value);
    else if (name === 'tipo') {
      // Cada tipo parte de una medida propia: un ventanal no mide lo mismo que una ventana de baño
      const t = buscar(cat.tipos, value), [w, h, fondoCm] = t.frecuentes[1];
      Object.assign(cfg, { tipo: value, w, h, ...(fondoCm ? { f: fondoCm } : {}) });
      lejos = 0; reciente = ''; pintarMedidas();
      for (const k of claves()) cfg[k] = elegido[k] = claveSugerida(k);
    } else if (claves().includes(name)) {
      const antes = { ...cfg };
      elegido[name] = value; reciente = name; actualizar();
      // Lo que se ajustó por esta elección queda aceptado; lo que dependía de la medida se sigue recordando
      for (const k of claves()) if (k !== name && cfg[k] !== antes[k]) elegido[k] = cfg[k];
      return;
    } else return;
    actualizar();
  });
  // El color y los herrajes elegidos se conservan al cambiar de tipo; lo técnico vuelve a lo recomendado
  function claveSugerida(k) { return ['color', 'acabado', 'herraje', 'tirador'].includes(k) && opciones(k, cfg).some((x) => x.id === elegido[k]) ? elegido[k] : recomendado(k); }

  formulario.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.ir) return irA(b.dataset.ir);
    if (b.id === 'reiniciar') return reiniciar();
    if (b.id === 'menos' || b.id === 'mas') { cfg.cantidad = entre(cfg.cantidad + (b.id === 'mas' ? 1 : -1), 1, 200); return actualizar(); }
    if (!b.dataset.medida) return;
    const [w, h, fondoCm] = b.dataset.medida.split(',').map(Number);
    Object.assign(cfg, { w, h, ...(fondoCm ? { f: fondoCm } : {}) });
    reciente = ''; pintarMedidas(); actualizar();
    const n = document.querySelector(`[data-medida="${b.dataset.medida}"]`); if (n) n.focus({ preventScroll: true });
  });
  // Con mouse, pasar sobre una opción la muestra puesta antes de elegirla
  formulario.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const op = e.target.closest('.op'), i = op && op.querySelector('input[type="radio"]:not(:disabled)');
    const nuevo = i && claves().includes(i.name) && !i.checked ? { [i.name]: i.value } : null;
    if (JSON.stringify(nuevo) === JSON.stringify(asomo)) return;
    asomo = nuevo; pintarEscena();
  });
  formulario.addEventListener('pointerleave', () => { if (asomo) { asomo = null; pintarEscena(); } });

  /* ---------- Cotización ---------- */
  function reiniciar() {
    Cotizacion.soltar(); lejos = 0; vistaElegida = false;
    if (abierta) mover(false);
    Object.assign(cfg, { cantidad: 1, extras: [] });
    irA('tipo');
  }
  $('atras').addEventListener('click', () => (indice() ? irA(PASOS[indice() - 1].id) : Cotizacion.irAPortada()));
  $('seguir').addEventListener('click', () => {
    const i = indice();
    if (i < PASOS.length - 1) return irA(PASOS[i + 1].id);
    if (!ultimo.ok) { const s = Cotizacion.resumen(Producto, cfg); return Cotizacion.escribir(`Hola, quiero consultar por una medida especial.\n${s.titulo}\n${s.partes.join(' · ')}\nCantidad: ${cfg.cantidad}`); }
    const mensaje = Cotizacion.agregar({ cfg: copiar(cfg) });
    reiniciar(); Cotizacion.abrir(mensaje);
  });
  function cargarPieza(p) {
    Object.assign(cfg, copiar(p.cfg)); Object.assign(elegido, copiar(p.cfg));
    reciente = ''; lejos = PASOS.length - 1;
    pintarMedidas(); irA('resumen');
  }

  history.replaceState({ paso }, '');
  pintarFondo(); fijarZoom(zoom); rotularAbrir(); pintarMedidas(); actualizar();
  Cotizacion.iniciar({ editar: cargarPieza, cambio: () => pintarPasos() });
})();
