(function () {
  'use strict';
  const { calcular, limiteHoja, limiteMoldura, medidas, desglosarIva, pesos, num, buscar, MIN, MAX } = Calculo;
  const { esc } = Dibujo;
  const $ = (id) => document.getElementById(id);

  const CLAVE_CARRO = 'cotizador-marcos:cotizacion';
  const SALA_LUZ = '#d8d0cb'; // tono medio de la foto de la sala: esta opción muestra la foto
  const PAREDES = [['Sala con luz natural', SALA_LUZ], ['Verde petróleo', '#34524a'], ['Gris', '#a9b1af'], ['Azul', '#4a6079'], ['Terracota', '#b5694c'], ['Grafito', '#35383c']];
  const TIPOS = [
    ['obra', 'Enmarcar una obra', 'Láminas, fotos, diplomas'],
    ['doble', 'Entre dos vidrios', 'La pared se ve alrededor'],
    ['espejo', 'Espejo con marco', 'A la medida que quieras'],
    ['vidrio', 'Solo el vidrio', 'Cubiertas, repisas, espejos'],
  ];
  const FORMATOS = {
    obra: [[21, 29.7, 'A4'], [30, 40], [40, 50], [50, 70], [70, 100]],
    espejo: [[40, 60], [50, 120], [60, 80], [70, 170]],
    vidrio: [[60, 40], [80, 80], [100, 60], [120, 70]],
  };
  // Materiales que usa cada tipo: [lista del catálogo, campo de la configuración]
  const MATERIALES = {
    obra: [['molduras', 'moldura'], ['vidrios', 'vidrio'], ['paspartus', 'paspartu']],
    doble: [['molduras', 'moldura'], ['vidrios', 'vidrio']],
    espejo: [['molduras', 'moldura'], ['espejos', 'espejo']],
    vidrio: [['planchas', 'plancha'], ['bordes', 'borde']],
  };
  // Recorrido de cada trabajo: [paso, nombre corto]
  const FINAL = ['resumen', 'Resumen'], INICIO = [['trabajo', 'Trabajo'], ['medidas', 'Medidas']];
  const PASOS = {
    obra: [...INICIO, ['moldura', 'Moldura'], ['margen', 'Paspartú'], ['vidrio', 'Vidrio'], FINAL],
    doble: [...INICIO, ['moldura', 'Moldura'], ['margen', 'Aire'], ['vidrio', 'Vidrio'], FINAL],
    espejo: [...INICIO, ['moldura', 'Moldura'], ['espejo', 'Espejo'], FINAL],
    vidrio: [...INICIO, ['plancha', 'Vidrio'], ['borde', 'Borde'], FINAL],
  };
  const AYUDA = {
    obra: 'Mide la obra, sin contar el marco.',
    doble: 'Mide la obra, sin contar el marco.',
    espejo: 'Mide el espejo. El marco se suma por fuera.',
    vidrio: 'Mide la pieza terminada, de borde a borde.',
  };

  let cat = conEnlace(Catalogo.cargar());
  let foto = null; // { src, mini, w, h }
  let zoom = 2, pared = PAREDES[0][1]; // zoom: 0 la sala completa, 1 intermedio, 2 la pieza de cerca
  let ultimo = null, actual = null; // actual: configuración provisional que se muestra y se cotiza
  let paso = 'trabajo', lejos = 0; // lejos: paso más avanzado que ya se visitó
  let entra = '';                  // parte que se acaba de agregar, para animarla una sola vez
  let vistaElegida = false;        // si la persona ya eligió una vista, no se la cambiamos
  let quitada = null;              // última pieza quitada, para poder deshacer
  let editando = null;             // id de la pieza de la cotización que se está cambiando
  const primero = (lista) => cat[lista].find((x) => x.activo).id;
  const cfg = {
    tipo: 'obra', w: 50, h: 70, moldura: primero('molduras'), margen: 5, paspartu: primero('paspartus'), vidrio: primero('vidrios'),
    espejo: primero('espejos'), plancha: primero('planchas'), borde: primero('bordes'), perforaciones: 0, extras: [], cantidad: 1,
  };
  const elegido = { ...cfg }; // lo que la persona pidió, aunque la medida obligue a otra cosa

  // Enlace personalizado para presentar: ?taller=Marcos%20Norte&color=1f5c4d
  function conEnlace(c) {
    const q = new URLSearchParams(location.search), n = q.get('taller'), a = '#' + (q.get('color') || '').replace('#', '');
    if (n) c.negocio.nombre = n.slice(0, 60);
    if (Catalogo.esHex(a)) c.negocio.acento = a;
    return c;
  }

  /* ---------- Cotización guardada en este navegador ---------- */
  let carro = leerCarro();
  function leerCarro() {
    const nuevo = { numero: '', fecha: '', piezas: [] };
    try {
      const c = JSON.parse(localStorage.getItem(CLAVE_CARRO));
      return c && Array.isArray(c.piezas) ? c : nuevo;
    } catch { return nuevo; }
  }
  function guardarCarro() {
    try { localStorage.setItem(CLAVE_CARRO, JSON.stringify(carro)); } catch { /* sin espacio: la cotización sigue en pantalla */ }
  }
  // Una pieza guardada puede apuntar a un material que el taller ya quitó
  function vigente(p) {
    const usa = MATERIALES[p.cfg.tipo];
    return !!usa && usa.every(([lista, k]) => (buscar(cat[lista], p.cfg[k]) || {}).activo);
  }

  /* ---------- Controles ---------- */
  const PALOMITA = '<svg class="palomita" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
  const radio = (grupo, valor, marcado, contenido, clase = '', motivo = '') =>
    `<label class="op ${clase}${motivo ? ' no-cabe' : ''}"><input type="radio" name="${grupo}" value="${esc(valor)}"${marcado ? ' checked' : ''}${motivo ? ' disabled' : ''}>${contenido}${motivo ? `<em>${esc(motivo)}</em>` : ''}</label>`;
  const renglon = (x, precio, sugerido) => `<span class="texto"><b>${esc(x.nombre)}${sugerido ? ' <i class="sugerido">Recomendado</i>' : ''}</b><small>${esc(x.nota)}</small></span><span class="monto">${precio}</span>`;

  const medidaOk = () => [cfg.w, cfg.h].every((n) => n >= MIN && n <= MAX);
  function motivoDe(lista, x) {
    if (!medidaOk() || lista === 'paspartus' || lista === 'bordes') return '';
    if (lista === 'molduras') return limiteMoldura(x, cfg);
    const { vidrio } = medidas(cfg, cat);
    return limiteHoja(x, vidrio.w, vidrio.h);
  }

  const MARGENES = [0, 3, 5, 7, 10];
  const usaMargen = () => cfg.tipo === 'obra' || cfg.tipo === 'doble';
  // Un margen cabe si existe al menos una moldura y un vidrio para el tamaño que resulta
  function margenCabe(n) {
    const c = { ...cfg, margen: n }, { vidrio } = medidas(c, cat);
    return cat.molduras.some((m) => m.activo && !limiteMoldura(m, c))
      && cat.vidrios.some((v) => v.activo && !limiteHoja(v, vidrio.w, vidrio.h) && !(cfg.tipo === 'doble' && v.material === 'ninguno'));
  }

  // ¿La persona ya pasó por el paso donde se elige esto?
  const visto = (k) => { const i = PASOS[cfg.tipo].findIndex(([id]) => id === (k === 'paspartu' ? 'margen' : k)); return i >= 0 && i <= lejos; };

  // Lo elegido hasta ahora; lo que falta se completa con lo más económico. De aquí salen el precio
  // "desde" y la vista previa, así el cliente nunca ve un valor que después baje sin motivo.
  function provisional() {
    const c = { ...cfg };
    if (lejos >= PASOS[cfg.tipo].length - 1 || !medidaOk()) return c;
    if (usaMargen() && !visto('margen')) c.margen = 0;
    const probar = (lista, k, filtro = () => true) => {
      if (visto(k)) return;
      let mejor = null;
      for (const x of cat[lista]) {
        if (!x.activo || !filtro(x)) continue;
        const r = calcular({ ...c, [k]: x.id }, cat);
        if (r.ok && (!mejor || r.unitario < mejor.r.unitario)) mejor = { x, r };
      }
      if (mejor) c[k] = mejor.x.id;
    };
    if (cfg.tipo === 'espejo') probar('espejos', 'espejo');
    if (usaMargen()) probar('vidrios', 'vidrio', (x) => !(cfg.tipo === 'doble' && x.material === 'ninguno'));
    if (cfg.tipo === 'vidrio') { probar('planchas', 'plancha'); probar('bordes', 'borde'); } else probar('molduras', 'moldura');
    return c;
  }

  // Si lo que eligió la persona no cabe, se usa la alternativa más económica que sí cabe y se explica.
  // La elección original se recuerda: al volver a una medida menor, regresa sola.
  function acomodar() {
    const avisos = [];
    if (usaMargen()) {
      cfg.margen = elegido.margen;
      if (!margenCabe(cfg.margen)) {
        const menor = [...MARGENES].reverse().find((n) => n < cfg.margen && margenCabe(n));
        if (menor !== undefined) {
          const que = cfg.tipo === 'doble' ? 'aire' : 'paspartú';
          if (visto('margen')) avisos.push(menor ? `${que} de ${menor} cm` : `sin ${que}`);
          cfg.margen = menor;
        }
      }
    }
    for (const [lista, k] of MATERIALES[cfg.tipo]) {
      const sirve = (x) => x && x.activo && !motivoDe(lista, x) && !(cfg.tipo === 'doble' && x.material === 'ninguno');
      const deseado = buscar(cat[lista], elegido[k]);
      if (sirve(deseado)) { cfg[k] = deseado.id; continue; }
      const otra = cat[lista].filter((x) => sirve(x) && x.material !== 'ninguno').sort((a, b) => a.precio - b.precio)[0];
      if (!otra) { cfg[k] = deseado && deseado.activo ? deseado.id : primero(lista); continue; }
      cfg[k] = otra.id;
      if (deseado && visto(k)) avisos.push(`${k === 'moldura' ? 'moldura ' : ''}${otra.nombre.toLowerCase()}`);
    }
    return avisos;
  }

  // Cuánto cambia el precio de una pieza al elegir otra opción
  function diferencia(k, id) {
    if (!ultimo || !ultimo.ok) return '';
    const r = calcular({ ...actual, [k]: id, cantidad: 1 }, cat);
    if (!r.ok || actual[k] === id) return '';
    const d = r.unitario - ultimo.unitario;
    return d === 0 ? 'Mismo precio' : `${d > 0 ? '+' : '−'}${pesos(Math.abs(d))}`;
  }

  // Rectángulo a escala, para comparar tamaños de un vistazo
  function silueta(w, h, todos) {
    const k = 26 / Math.max(...todos.flatMap((x) => [x[0], x[1]]));
    return `<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="${(28 - w * k) / 2}" y="${27 - h * k}" width="${w * k}" height="${h * k}" rx="1"/></svg>`;
  }

  function pintarOpciones() {
    const foco = document.activeElement && document.activeElement.name ? [document.activeElement.name, document.activeElement.value] : null;
    $('tipos').innerHTML = TIPOS.map(([id, n, d]) => radio('tipo', id, cfg.tipo === id, `<span class="cuadro">${Dibujo.miniatura({ ...cfg, tipo: id, w: 46, h: id === 'vidrio' ? 34 : 60, margen: 6, perforaciones: 0 }, cat, foto && foto.mini)}</span><span class="texto"><b>${n}</b><small>${d}</small></span>${PALOMITA}`, 'marcable')).join('');
    $('ayuda-medidas').textContent = AYUDA[cfg.tipo];
    const formatos = FORMATOS[cfg.tipo === 'doble' ? 'obra' : cfg.tipo];
    $('formatos').innerHTML = formatos.map(([w, h, n]) => `<button type="button" data-w="${w}" data-h="${h}" aria-pressed="${cfg.w === w && cfg.h === h}">${silueta(w, h, formatos)}${n || `${num(w)} × ${num(h)}`}</button>`).join('');
    $('bloque-foto').hidden = cfg.tipo === 'espejo' || cfg.tipo === 'vidrio';

    const activos = (lista) => cat[lista].filter((x) => x.activo);
    $('molduras').innerHTML = activos('molduras').map((m) => radio('moldura', m.id, cfg.moldura === m.id, `${Dibujo.esquina(m)}<span class="texto"><b>${esc(m.nombre)}</b><small>${num(m.ancho)} cm de ancho</small></span><span class="monto">${diferencia('moldura', m.id)}</span>${PALOMITA}`, 'muestra marcable', motivoDe('molduras', m))).join('');

    const doble = cfg.tipo === 'doble';
    $('t-margen').textContent = doble ? '¿Cuánto aire le damos alrededor?' : '¿Le ponemos paspartú?';
    $('ayuda-margen').textContent = doble ? 'Espacio transparente entre la obra y el marco.' : 'Es el cartón que rodea la obra: la separa del vidrio y la hace lucir más.';
    $('margenes').innerHTML = MARGENES.map((n) => radio('margen', n, cfg.margen === n, `<span>${n ? `${n} cm` : doble ? 'Sin aire' : 'Sin paspartú'}</span>`, 'chip', !medidaOk() || margenCabe(n) ? '' : 'No cabe')).join('');
    $('bloque-paspartu').hidden = doble || cfg.margen === 0;
    $('paspartus').innerHTML = activos('paspartus').map((p) => radio('paspartu', p.id, cfg.paspartu === p.id, `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19.5" fill="${p.color}" stroke="#17211d" stroke-opacity=".25"/></svg><span>${esc(p.nombre)}</span>`, 'color')).join('');

    for (const [lista, k] of [['vidrios', 'vidrio'], ['espejos', 'espejo'], ['planchas', 'plancha'], ['bordes', 'borde']]) {
      $(lista).innerHTML = activos(lista).filter((x) => !(doble && x.material === 'ninguno')).map((x) => radio(k, x.id, cfg[k] === x.id, renglon(x, diferencia(k, x.id), lista === 'vidrios' && x.id === primero('vidrios')), '', motivoDe(lista, x))).join('');
    }
    const extras = activos('extras').filter((x) => x.tipos.includes(cfg.tipo));
    $('bloque-extras').hidden = !extras.length;
    $('extras').innerHTML = extras.map((x) => `<label class="op"><input type="checkbox" name="extra" value="${esc(x.id)}"${cfg.extras.includes(x.id) ? ' checked' : ''}>${renglon(x, '+' + pesos(x.precio))}</label>`).join('');

    document.querySelectorAll('[data-contador]').forEach((n) => {
      const k = n.dataset.contador;
      if (!n.firstChild) n.innerHTML = `<button type="button" data-paso="-1" aria-label="Quitar uno">−</button><output aria-live="polite"></output><button type="button" data-paso="1" aria-label="Agregar uno">+</button>`;
      n.querySelector('output').textContent = cfg[k];
      n.firstChild.disabled = cfg[k] <= +n.dataset.min;
      n.lastChild.disabled = cfg[k] >= +n.dataset.max;
    });
    pintarMeta();
    // Al redibujar se conserva el foco del teclado
    if (foco) { const n = [...document.getElementsByName(foco[0])].find((x) => x.value === foco[1]); if (n) n.focus({ preventScroll: true }); }
  }

  // Cuánto falta para el próximo descuento por cantidad
  function pintarMeta() {
    const tramos = cat.reglas.descuentos, n = cfg.cantidad;
    const ganado = tramos.filter((d) => n >= d.desde).at(-1), sigue = tramos.find((d) => n < d.desde);
    $('meta').hidden = !tramos.length;
    if (!tramos.length) return;
    const falta = sigue && sigue.desde - n;
    $('meta').innerHTML = `<svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="6" fill="var(--linea)"/><rect width="${sigue ? (n / sigue.desde) * 100 : 100}" height="6" fill="var(--acento)"/></svg>
      <p>${ganado ? `<b>Tienes ${num(ganado.pct)} % de descuento.</b> ` : ''}${sigue ? `Con ${falta} más ${ganado ? 'sube a' : 'obtienes'} ${num(sigue.pct)} %${ganado ? '' : ' de descuento'}.` : ''}</p>`;
  }

  let asomo = null; // opción bajo el cursor: se muestra en la pieza sin elegirla
  function pintarEscena() {
    if (!medidaOk()) return;
    const l = $('lienzo');
    let vista = cfg.tipo === 'vidrio' || zoom === 2 ? 'cerca' : 'pared';
    $('zoom').hidden = cfg.tipo === 'vidrio';
    $('muro').dataset.vista = vista;
    $('muro').classList.toggle('apaisada', actual.w > actual.h); // en celular deja libres los controles
    const px = { w: l.clientWidth, h: l.clientHeight };
    if (!px.w || !px.h) return;
    const conSala = pared === SALA_LUZ;
    $('fondo').hidden = !conSala;
    const luces = document.querySelectorAll('.luz');
    // El primer paso muestra un ejemplo terminado; desde las medidas, la pieza se arma de a poco
    const ejemplo = paso === 'trabajo' && lejos === 0, marco = cfg.tipo !== 'vidrio';
    const etapa = { entra, sinCotas: ejemplo, sinMoldura: marco && !ejemplo && !visto('moldura'), sinVidrio: !ejemplo && !visto('vidrio') };
    const muestra = { ...(ejemplo ? cfg : actual), ...asomo };
    let sala;
    if (conSala) {
      const muro = { w: $('muro').clientWidth, h: $('muro').clientHeight }, lienzo = { ...px, top: l.offsetTop };
      let e = Dibujo.encuadre(muestra, cat, vista, muro, lienzo, zoom === 1);
      if (!e) { // la pieza no cabe en la sala completa: se muestra de cerca
        $('muro').dataset.vista = 'cerca';
        px.w = lienzo.w = l.clientWidth; px.h = lienzo.h = l.clientHeight; lienzo.top = l.offsetTop;
        vista = 'cerca'; e = Dibujo.encuadre(muestra, cat, vista, muro, lienzo);
      }
      sala = e.sala;
      // La misma foto, en el mismo lugar, se proyecta recortada sobre la pieza: las sombras siguen de largo
      const lugar = `translate(${e.x}px, ${e.y}px) scale(${(e.k * Dibujo.SALA.ancho) / 1536})`;
      const zona = Dibujo.zonaLuz(muestra, cat, e.pieza, etapa.sinMoldura);
      $('fondo').style.transform = lugar;
      luces.forEach((n) => {
        n.hidden = !zona;
        n.firstElementChild.style.transform = lugar;
        n.style.clipPath = zona ? `path(evenodd, "${zona}")` : 'none';
        if (entra) { n.classList.remove('amanece'); void n.offsetWidth; n.classList.add('amanece'); }
      });
      etapa.sol = true;
    } else luces.forEach((n) => { n.hidden = true; });
    l.innerHTML = Dibujo.escena(muestra, cat, { foto: foto && foto.src, modo: vista, medio: zoom === 1, pared, px, sala, etapa });
    entra = '';
  }

  // El precio corre hasta su nuevo valor; los lectores de pantalla oyen solo el resultado
  let montoVisto = null, cuadro = 0;
  function mostrarTotal(valor) {
    const n = $('total'), desde = montoVisto, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;
    cancelAnimationFrame(cuadro);
    montoVisto = typeof valor === 'number' ? valor : null;
    $('total-voz').textContent = typeof valor === 'number' ? pesos(valor) : valor;
    if (typeof valor !== 'number') { n.textContent = valor; return; }
    if (desde === null || desde === valor || quieto) { n.textContent = pesos(valor); return; }
    const t0 = performance.now();
    (function avanzar(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 380)), e = 1 - (1 - k) ** 3;
      n.textContent = pesos(k === 1 ? valor : Math.round((desde + (valor - desde) * e) / 100) * 100);
      if (k < 1) cuadro = requestAnimationFrame(avanzar);
    })(t0);
  }

  function pintarPrecio() {
    const r = ultimo;
    $('error-medidas').textContent = !r.ok && r.motivo === 'medida' ? r.mensaje : '';
    $('detalle').innerHTML = '';
    $('datos').textContent = '';
    if (!r.ok) {
      mostrarTotal(r.motivo === 'limite' ? 'A consultar' : '—');
      $('total-nota').textContent = r.mensaje;
      return;
    }
    const filas = r.lineas.map((l) => `<div><dt>${esc(l.nombre)}<small>${esc(l.detalle)}</small></dt><dd>${pesos(l.monto)}</dd></div>`);
    if (r.cantidad > 1) filas.push(`<div class="corte-suma"><dt>${r.cantidad} piezas<small>${pesos(r.unitario)} cada una</small></dt><dd>${pesos(r.unitario * r.cantidad)}</dd></div>`);
    if (r.descuento) filas.push(`<div><dt>Descuento por cantidad<small>${num(r.descuentoPct)} %</small></dt><dd>−${pesos(r.descuento)}</dd></div>`);
    filas.push(`<div class="corte-total"><dt>Total, IVA incluido</dt><dd>${pesos(r.total)}</dd></div>`);
    $('detalle').innerHTML = filas.join('');
    $('datos').textContent = `Medida final ${num(r.medidas.exterior.w)} × ${num(r.medidas.exterior.h)} cm. Peso aproximado ${num(r.peso)} kg por pieza. Plazo: ${cat.negocio.plazo}.`;
    mostrarTotal(r.total);
    $('total-nota').textContent = lejos < PASOS[cfg.tipo].length - 1 ? 'Precio desde' : r.cantidad > 1 ? `${r.cantidad} piezas, IVA incluido` : 'Total, IVA incluido';
  }

  /* ---------- Pasos ---------- */
  // Lo que ya tiene la pieza, como la cartela de una obra colgada
  function pintarCartela() {
    if (paso === 'trabajo' && lejos === 0) { $('cartela').textContent = 'Así puede quedar'; return; }
    const n = (lista, id) => buscar(cat[lista], id).nombre, partes = [`${{ obra: 'Tu obra', doble: 'Tu obra', espejo: 'Tu espejo', vidrio: 'Tu vidrio' }[cfg.tipo]}${medidaOk() ? `, ${num(cfg.w)} × ${num(cfg.h)} cm` : ''}`];
    if (visto('moldura')) partes.push(n('molduras', cfg.moldura));
    if (visto('margen') && cfg.margen) partes.push(cfg.tipo === 'doble' ? `${cfg.margen} cm de aire` : `Paspartú ${n('paspartus', cfg.paspartu).toLowerCase()}`);
    for (const [lista, k] of [['vidrios', 'vidrio'], ['espejos', 'espejo'], ['planchas', 'plancha'], ['bordes', 'borde']]) if (visto(k)) partes.push(n(lista, cfg[k]));
    $('cartela').innerHTML = partes.map((p, i) => `<span>${i ? '+ ' : ''}${esc(p)}</span>`).join(' ');
  }

  const indice = () => PASOS[cfg.tipo].findIndex(([id]) => id === paso);

  function pintarPasos() {
    const pasos = PASOS[cfg.tipo], i = indice(), ok = medidaOk();
    const foco = document.activeElement && document.activeElement.dataset.ir;
    document.querySelectorAll('[data-paso].paso').forEach((n) => { n.hidden = n.dataset.paso !== paso; });
    $('avance').innerHTML = pasos.map(([id, nombre], k) => {
      const hecho = k < i || (k <= lejos && k !== i);
      const estado = k === i ? 'actual' : hecho ? 'hecho' : '';
      // Con una medida inválida no hay precio: no se puede avanzar más allá de ese paso
      return `<li class="${estado}"><button type="button" data-ir="${id}" title="${nombre}" aria-label="${nombre}${hecho ? ', listo' : ''}"${k === i ? ' aria-current="step"' : ''}${!ok && k > 1 ? ' disabled' : ''}></button></li>`;
    }).join('');
    $('avance-texto').innerHTML = `<b>${pasos[i][1]}</b><span>${i + 1} de ${pasos.length}</span>`;
    if (foco) { const n = $('avance').querySelector(`[data-ir="${foco}"]`); if (n) n.focus({ preventScroll: true }); }

    const fin = i === pasos.length - 1, limite = !ultimo.ok && ultimo.motivo === 'limite', seguir = $('seguir');
    $('atras').hidden = i === 0;
    seguir.disabled = !ok && i > 0;
    $('credito').hidden = !fin; // el pie de Luis Design cierra el recorrido
    seguir.innerHTML = fin ? (limite ? 'Consultar esta medida' : editando ? 'Guardar cambios' : 'Agregar a mi cotización') : `<span>Siguiente<span class="proximo">: ${pasos[i + 1][1].toLowerCase()}</span></span>`;
    if (paso === 'resumen') {
      const nombre = (lista, id) => buscar(cat[lista], id).nombre;
      const valor = {
        trabajo: () => TIPOS.find(([id]) => id === cfg.tipo)[1], medidas: () => `${num(cfg.w)} × ${num(cfg.h)} cm`, moldura: () => nombre('molduras', cfg.moldura),
        margen: () => (cfg.margen ? `${cfg.tipo === 'doble' ? '' : nombre('paspartus', cfg.paspartu) + ', '}${cfg.margen} cm por lado` : cfg.tipo === 'doble' ? 'Sin aire' : 'Sin paspartú'),
        vidrio: () => nombre('vidrios', cfg.vidrio), espejo: () => nombre('espejos', cfg.espejo), plancha: () => nombre('planchas', cfg.plancha),
        borde: () => nombre('bordes', cfg.borde) + (cfg.perforaciones ? `, ${cfg.perforaciones} ${cfg.perforaciones === 1 ? 'perforación' : 'perforaciones'}` : ''),
      };
      $('elecciones').innerHTML = pasos.slice(0, -1).map(([id, n]) => `<div><dt>${n}</dt><dd>${esc(valor[id]())}</dd><dd><button class="enlace" type="button" data-ir="${id}">Cambiar<span class="oculto"> ${n.toLowerCase()}</span></button></dd></div>`).join('');
    }
  }

  // Cada paso queda en el historial: el botón Atrás del teléfono vuelve al paso anterior
  function irA(id, { historial = true, enfocar = true } = {}) {
    if (!PASOS[cfg.tipo].some(([x]) => x === id)) id = 'trabajo';
    if (!medidaOk() && PASOS[cfg.tipo].findIndex(([x]) => x === id) > 1) id = 'medidas';
    const cambia = id !== paso, antes = lejos, vidrioSuelto = cfg.tipo === 'vidrio';
    paso = id; lejos = Math.max(lejos, indice());
    const fin = paso === 'resumen';
    if (lejos > antes) entra = fin ? (vidrioSuelto ? '' : 'colgar') : paso;
    // Al terminar, la pieza se cuelga en la pared; al volver a editar, se mira de cerca
    if (!vistaElegida && cambia) fijarZoom(fin && !vidrioSuelto ? 0 : 2);
    asomo = null;
    if (historial && cambia) history.pushState({ paso }, '');
    actualizar();
    window.scrollTo(0, 0);
    if (enfocar) document.querySelector(`.paso[data-paso="${paso}"] h2`).focus({ preventScroll: true });
  }
  window.addEventListener('popstate', (e) => {
    if ($('hoja').open) $('hoja').close();
    irA((e.state && e.state.paso) || 'trabajo', { historial: false });
  });

  function actualizar() {
    const avisos = medidaOk() ? acomodar() : [];
    actual = provisional();
    ultimo = calcular(actual, cat);
    const lista = avisos.length > 1 ? `${avisos.slice(0, -1).join(', ')} y ${avisos.at(-1)}` : avisos[0];
    $('aviso').textContent = lista ? `Por el tamaño de la pieza, la ajustamos: ${lista}. Con una medida menor recuperas lo que elegiste.` : '';
    pintarOpciones();
    if (cfg.tipo !== 'vidrio') document.querySelectorAll('[data-corte]').forEach((n) => { n.innerHTML = Dibujo.corte(cfg, cat); });
    pintarEscena();
    pintarPrecio();
    pintarPasos();
    pintarCartela();
    const p = $('proporcion');
    p.hidden = !foto || !medidaOk() || Math.abs(cfg.w / cfg.h / (foto.w / foto.h) - 1) < 0.03;
    $('quitar-foto').hidden = !foto;
  }

  function escribirMedidas() { $('w').value = num(cfg.w); $('h').value = num(cfg.h); }
  const leerMedida = (t) => (/^\s*\d+([.,]\d+)?\s*$/.test(t) ? Math.round(parseFloat(t.replace(',', '.')) * 10) / 10 : NaN);

  /* ---------- Eventos del configurador ---------- */
  const formulario = $('configurar');
  formulario.addEventListener('submit', (e) => e.preventDefault());
  formulario.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.target.id === 'w' || e.target.id === 'h')) { e.preventDefault(); if (medidaOk()) $('seguir').click(); }
  });
  formulario.addEventListener('input', (e) => {
    if (e.target.id !== 'w' && e.target.id !== 'h') return;
    cfg[e.target.id] = leerMedida(e.target.value);
    e.target.setAttribute('aria-invalid', String(!(cfg[e.target.id] >= MIN && cfg[e.target.id] <= MAX)));
    actualizar();
  });
  formulario.addEventListener('change', (e) => {
    const { name, value, checked } = e.target;
    asomo = null;
    if (name === 'extra') cfg.extras = checked ? [...cfg.extras, value] : cfg.extras.filter((x) => x !== value);
    else if (name === 'margen') cfg.margen = elegido.margen = Number(value);
    else if (name === 'tipo') { cfg.tipo = value; lejos = 0; }
    else if (name in cfg) cfg[name] = elegido[name] = value;
    else return;
    actualizar();
  });
  formulario.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.ir) return irA(b.dataset.ir);
    if (b.dataset.w) { cfg.w = +b.dataset.w; cfg.h = +b.dataset.h; }
    else if (b.id === 'girar') [cfg.w, cfg.h] = [cfg.h, cfg.w];
    else if (b.id === 'proporcion') {
      const r = foto.w / foto.h;
      cfg.h = Math.round((cfg.w / r) * 10) / 10;
      if (cfg.h > MAX || cfg.h < MIN) { cfg.h = Math.min(MAX, Math.max(MIN, cfg.h)); cfg.w = Math.min(MAX, Math.max(MIN, Math.round(cfg.h * r * 10) / 10)); }
    } else if (b.id === 'reiniciar') return reiniciar();
    else if (b.id === 'quitar-foto') { foto = null; $('foto').value = ''; }
    else if (b.dataset.paso) {
      const n = b.parentNode, k = n.dataset.contador;
      cfg[k] = Math.min(+n.dataset.max, Math.max(+n.dataset.min, cfg[k] + +b.dataset.paso));
      return actualizar();
    } else return;
    const w = b.dataset.w;
    ['w', 'h'].forEach((k) => $(k).setAttribute('aria-invalid', 'false'));
    if (medidaOk()) escribirMedidas();
    actualizar();
    if (w) { const n = document.querySelector(`#formatos [data-w="${w}"][data-h="${b.dataset.h}"]`); if (n) n.focus({ preventScroll: true }); }
  });

  $('foto').addEventListener('change', (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    const falla = () => avisar('No pudimos abrir esa imagen. Prueba con un JPG, PNG o WebP.');
    const lector = new FileReader();
    lector.onerror = falla;
    lector.onload = () => {
      const img = new Image();
      img.onerror = falla;
      img.onload = () => {
        const reducir = (lado, calidad) => {
          const k = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
          const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
          x.drawImage(img, 0, 0, c.width, c.height);
          return c.toDataURL('image/jpeg', calidad);
        };
        foto = { src: reducir(1400, 0.86), mini: reducir(240, 0.75), w: img.naturalWidth, h: img.naturalHeight };
        actualizar();
      };
      img.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });

  const muestraPared = (c) => (c === SALA_LUZ ? '<img src="img/sala-luz.webp" alt="">' : `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="${c}"/></svg>`);
  $('paredes').innerHTML = PAREDES.map(([n, c]) => `<button type="button" data-pared="${c}">${muestraPared(c)}${n}</button>`).join('');
  function pintarPared() {
    document.documentElement.style.setProperty('--pared', pared);
    document.documentElement.style.setProperty('--sobre-pared', Dibujo.textoSobre(pared));
    document.querySelectorAll('[data-pared]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pared === pared)));
    const abrir = $('abrir-paredes');
    abrir.firstElementChild.innerHTML = muestraPared(pared);
    abrir.setAttribute('aria-label', `Color de la pared: ${PAREDES.find(([, c]) => c === pared)[0]}`);
  }
  function abrirParedes(si, foco) {
    $('paredes').hidden = !si;
    $('abrir-paredes').setAttribute('aria-expanded', String(si));
    if (si) $('paredes').querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    else if (foco) $('abrir-paredes').focus({ preventScroll: true });
  }
  document.addEventListener('pointerdown', (e) => { if (!$('paredes').hidden && !e.target.closest('.selector-pared')) abrirParedes(false); });
  document.querySelector('.selector-pared').addEventListener('keydown', (e) => {
    if ($('paredes').hidden) return;
    const ops = [...$('paredes').children], i = ops.indexOf(document.activeElement), paso = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.key === 'Escape') abrirParedes(false, true);
    else if (paso) { e.preventDefault(); ops[(i + paso + ops.length) % ops.length].focus(); }
  });
  document.querySelector('.selector-pared').addEventListener('focusout', (e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) abrirParedes(false); });

  function fijarZoom(n) {
    zoom = Math.min(2, Math.max(0, n));
    // aria-disabled en vez de disabled: así el botón no pierde el foco al llegar al tope
    $('acercar').setAttribute('aria-disabled', String(zoom === 2));
    $('alejar').setAttribute('aria-disabled', String(zoom === 0));
  }
  // Con mouse, pasar sobre una opción la muestra puesta antes de elegirla
  formulario.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const op = e.target.closest('.op'), i = op && op.querySelector('input[type="radio"]:not(:disabled)');
    const nuevo = i && ['moldura', 'margen', 'paspartu', 'vidrio', 'espejo', 'plancha', 'borde'].includes(i.name) && !i.checked ? { [i.name]: i.name === 'margen' ? Number(i.value) : i.value } : null;
    if (JSON.stringify(nuevo) === JSON.stringify(asomo)) return;
    asomo = nuevo; pintarEscena();
  });
  formulario.addEventListener('pointerleave', () => { if (asomo) { asomo = null; pintarEscena(); } });
  $('muro').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'abrir-paredes') return abrirParedes($('paredes').hidden, true);
    if (b.dataset.pared) { pared = b.dataset.pared; pintarPared(); abrirParedes(false, true); }
    if (b.dataset.zoom) { vistaElegida = true; fijarZoom(zoom + Number(b.dataset.zoom)); }
    pintarEscena();
  });
  new ResizeObserver(pintarEscena).observe($('lienzo'));

  /* ---------- Cotización ---------- */
  function resumen(c) {
    const n = (lista, id) => { const x = buscar(cat[lista], id); return x ? x.nombre : ''; };
    const extras = c.extras.map((id) => buscar(cat.extras, id)).filter((x) => x && x.activo && x.tipos.includes(c.tipo)).map((x) => x.nombre);
    const partes = {
      obra: () => [`Moldura ${n('molduras', c.moldura)}`, c.margen ? `Paspartú ${n('paspartus', c.paspartu).toLowerCase()} de ${c.margen} cm` : 'Sin paspartú', n('vidrios', c.vidrio)],
      doble: () => [`Moldura ${n('molduras', c.moldura)}`, c.margen ? `${c.margen} cm de aire` : 'Sin aire alrededor', `Dos hojas de ${n('vidrios', c.vidrio).toLowerCase()}`],
      espejo: () => [`Moldura ${n('molduras', c.moldura)}`, n('espejos', c.espejo)],
      vidrio: () => [n('planchas', c.plancha), n('bordes', c.borde), c.perforaciones ? `${c.perforaciones} ${c.perforaciones === 1 ? 'perforación' : 'perforaciones'}` : ''],
    }[c.tipo]();
    const titulo = { obra: 'Obra enmarcada', doble: 'Obra entre dos vidrios', espejo: 'Espejo con marco', vidrio: 'Vidrio a medida' }[c.tipo];
    return { titulo: `${titulo}, ${num(c.w)} × ${num(c.h)} cm`, partes: [...partes, ...extras].filter(Boolean) };
  }
  // Los precios se recalculan siempre con el catálogo actual
  function piezasConPrecio() {
    return carro.piezas.filter(vigente).map((p) => ({ ...p, r: calcular(p.cfg, cat), ...resumen(p.cfg) })).filter((p) => p.r.ok);
  }
  const fecha = (d) => d.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
  function venceEl() { const d = new Date(carro.fecha); d.setDate(d.getDate() + cat.negocio.vigencia); return fecha(d); }

  function pintarCarro() {
    const ps = piezasConPrecio(), total = ps.reduce((s, p) => s + p.r.total, 0), iva = desglosarIva(total, cat.reglas.iva);
    $('cuenta').textContent = ps.reduce((s, p) => s + p.r.cantidad, 0);
    $('vacia').hidden = ps.length > 0;
    $('hoja-cierre').hidden = !ps.length;
    $('piezas').innerHTML = ps.map((p) => `<li>${Dibujo.miniatura(p.cfg, cat, p.mini)}<div><b>${esc(p.titulo)}</b><p>${esc(p.partes.join(' · '))}</p><p>${p.r.cantidad} × ${pesos(p.r.unitario)}${p.r.descuento ? `, con ${num(p.r.descuentoPct)} % de descuento` : ''}</p><button class="enlace" type="button" data-editar="${esc(p.id)}">Editar</button><button class="enlace" type="button" data-quitar="${esc(p.id)}">Quitar</button></div><strong>${pesos(p.r.total)}</strong></li>`).join('') + (quitada ? `<li class="quitada"><span>Quitaste “${esc(resumen(quitada.pieza.cfg).titulo)}”.</span><button class="enlace" type="button" data-deshacer="1">Deshacer</button></li>` : '');
    $('sumas').innerHTML = `<div><dt>Neto</dt><dd>${pesos(iva.neto)}</dd></div><div><dt>IVA ${num(cat.reglas.iva)} %</dt><dd>${pesos(iva.iva)}</dd></div><div class="corte-total"><dt>Total</dt><dd>${pesos(total)}</dd></div>`;
    $('condiciones').textContent = cat.negocio.condiciones;
    return { ps, total, iva };
  }

  function numeroNuevo() {
    const d = new Date(), dos = (n) => String(n).padStart(2, '0');
    return `${String(d.getFullYear()).slice(2)}${dos(d.getMonth() + 1)}${dos(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')}`;
  }
  let brindisId;
  function avisar(t) { const b = $('brindis'); b.textContent = t; b.classList.add('visible'); clearTimeout(brindisId); brindisId = setTimeout(() => b.classList.remove('visible'), 3200); }

  // Sin el WhatsApp de un taller esto es una demostración: quien escribe contacta a Luis Design
  const LUIS_DESIGN = '56958217041';
  const numeroTaller = () => cat.negocio.whatsapp.replace(/\D/g, '');
  function abrirWhatsapp(texto) {
    const taller = numeroTaller();
    if (!taller) {
      const nombre = $('cliente').value.trim(), nota = $('comentario').value.trim();
      texto = `Hola Luis${nombre ? `, soy ${nombre}` : ''}. Vi el cotizador de marcos y vidrios y me gustaría saber más.${nota ? `\n\n${nota}` : ''}`;
    }
    window.open(`https://wa.me/${taller || LUIS_DESIGN}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
  }

  function reiniciar() {
    editando = null; lejos = 0; foto = null; $('foto').value = ''; vistaElegida = false;
    Object.assign(cfg, { cantidad: 1, perforaciones: 0, extras: [] });
    irA('trabajo');
  }
  $('atras').addEventListener('click', () => irA(PASOS[cfg.tipo][indice() - 1][0]));
  $('seguir').addEventListener('click', () => {
    const pasos = PASOS[cfg.tipo], i = indice();
    if (i < pasos.length - 1) return irA(pasos[i + 1][0]);
    if (!ultimo.ok) {
      const s = resumen(cfg);
      return abrirWhatsapp(`Hola, quiero consultar por una medida especial.\n${s.titulo}\n${s.partes.join(' · ')}\nCantidad: ${cfg.cantidad}`);
    }
    if (!carro.piezas.length) { carro.numero = numeroNuevo(); carro.fecha = new Date().toISOString(); }
    const usaFoto = foto && (cfg.tipo === 'obra' || cfg.tipo === 'doble');
    const pieza = { id: editando || Date.now().toString(36) + Math.random().toString(36).slice(2, 5), cfg: Catalogo.copiar(cfg), mini: usaFoto ? foto.mini : null };
    const k = carro.piezas.findIndex((p) => p.id === editando);
    if (k >= 0) carro.piezas[k] = pieza; else carro.piezas.push(pieza);
    editando = null;
    quitada = null; guardarCarro(); pintarCarro();
    // La próxima pieza parte de nuevo, con los mismos materiales y sin repetir cantidad ni foto
    const mensaje = k >= 0 ? 'Cambios guardados.' : 'Tu pieza quedó lista.';
    reiniciar();
    $('logro').textContent = mensaje; $('logro').hidden = false;
    $('hoja').showModal();
  });
  $('abrir-cotizacion').addEventListener('click', () => { $('logro').hidden = true; pintarCarro(); $('hoja').showModal(); });
  $('cerrar-hoja').addEventListener('click', () => $('hoja').close());
  $('hoja').addEventListener('click', (e) => { if (e.target === $('hoja')) $('hoja').close(); });
  $('piezas').addEventListener('click', (e) => {
    const { editar, quitar, deshacer } = e.target.dataset;
    if (deshacer && quitada) {
      carro.piezas.splice(quitada.lugar, 0, quitada.pieza); quitada = null;
      guardarCarro(); pintarCarro(); $('cerrar-hoja').focus();
      return;
    }
    if (!editar && !quitar) return;
    const p = carro.piezas.find((x) => x.id === (editar || quitar));
    if (quitar) {
      quitada = { pieza: p, lugar: carro.piezas.indexOf(p) }; $('logro').hidden = true;
      carro.piezas = carro.piezas.filter((x) => x !== p);
      if (editando === quitar) { editando = null; pintarPasos(); }
      guardarCarro(); pintarCarro(); $('piezas').querySelector('[data-deshacer]').focus();
      return;
    }
    Object.assign(cfg, Catalogo.copiar(p.cfg)); Object.assign(elegido, p.cfg);
    foto = p.mini ? (foto && foto.mini === p.mini ? foto : { src: p.mini, mini: p.mini, w: p.cfg.w, h: p.cfg.h }) : null;
    editando = editar; lejos = PASOS[cfg.tipo].length - 1;
    $('hoja').close(); escribirMedidas(); irA('resumen'); actualizar();
  });

  $('whatsapp').addEventListener('click', () => {
    const { ps, total } = pintarCarro(), nombre = $('cliente').value.trim(), nota = $('comentario').value.trim();
    const t = [`Hola${nombre ? `, soy ${nombre}` : ''}. Quiero hacer este pedido.`, `*Cotización ${carro.numero}*`, ''];
    ps.forEach((p, i) => t.push(`${i + 1}. *${p.titulo}*`, p.partes.join(' · '), `Medida final: ${num(p.r.medidas.exterior.w)} × ${num(p.r.medidas.exterior.h)} cm`, `${p.r.cantidad} × ${pesos(p.r.unitario)} = ${pesos(p.r.total)}`, ''));
    t.push(`*Total: ${pesos(total)}* (IVA incluido)`);
    if (nota) t.push('', `Comentario: ${nota}`);
    abrirWhatsapp(t.join('\n'));
  });

  function prepararImpresion() {
    const { ps, total, iva } = pintarCarro(), n = cat.negocio, cliente = $('cliente').value.trim(), nota = $('comentario').value.trim();
    if (!ps.length) { $('impresion').innerHTML = ''; return; }
    $('impresion').innerHTML = `<header><div><b>${esc(n.nombre)}</b><p>${[n.direccion, n.correo, n.whatsapp].filter(Boolean).map(esc).join(' · ') || esc(n.bajada)}</p></div><div><b>Cotización ${esc(carro.numero)}</b><p>${fecha(new Date(carro.fecha))}<br>Válida hasta el ${venceEl()}</p></div></header>
      ${cliente ? `<p>Cliente: ${esc(cliente)}</p>` : ''}
      <table><thead><tr><th colspan="2">Pieza</th><th>Cantidad</th><th>Unitario</th><th>Total</th></tr></thead><tbody>${ps.map((p) => `<tr><td>${Dibujo.miniatura(p.cfg, cat, p.mini)}</td><td><b>${esc(p.titulo)}</b><br>${esc(p.partes.join(' · '))}<br>Medida final ${num(p.r.medidas.exterior.w)} × ${num(p.r.medidas.exterior.h)} cm</td><td>${p.r.cantidad}</td><td>${pesos(p.r.unitario)}</td><td>${pesos(p.r.total)}${p.r.descuento ? `<br><small>−${num(p.r.descuentoPct)} % aplicado</small>` : ''}</td></tr>`).join('')}</tbody></table>
      <dl><div><dt>Neto</dt><dd>${pesos(iva.neto)}</dd></div><div><dt>IVA ${num(cat.reglas.iva)} %</dt><dd>${pesos(iva.iva)}</dd></div><div><dt>Total</dt><dd>${pesos(total)}</dd></div></dl>
      ${nota ? `<p>Comentario: ${esc(nota)}</p>` : ''}<p>Plazo estimado: ${esc(n.plazo)}.</p><p>${esc(n.condiciones)}</p>`;
  }
  window.addEventListener('beforeprint', prepararImpresion);
  $('pdf').addEventListener('click', () => {
    prepararImpresion();
    const titulo = document.title; document.title = `Cotización ${carro.numero} ${cat.negocio.nombre}`;
    window.print(); document.title = titulo;
  });

  /* ---------- Marca del taller ---------- */
  function pintarNegocio() {
    document.querySelectorAll('[data-negocio]').forEach((n) => { n.textContent = cat.negocio[n.dataset.negocio]; });
    document.title = `${cat.negocio.nombre} · Cotizador de marcos y vidrios`;
    $('whatsapp').textContent = numeroTaller() ? 'Enviar por WhatsApp' : 'Quiero saber más por WhatsApp';
    $('credito-demo').hidden = $('precios-demo').hidden = !!numeroTaller(); // la invitación es para talleres, no para los clientes de uno
    $('comentario-voz').textContent = numeroTaller() ? 'Comentario para el taller (opcional)' : 'Comentario (opcional)';
    const raiz = document.documentElement.style;
    raiz.setProperty('--acento', cat.negocio.acento);
    raiz.setProperty('--sobre-acento', Dibujo.textoSobre(cat.negocio.acento));
  }
  // Los cambios hechos en el panel del taller (otra pestaña) se ven al momento
  window.addEventListener('storage', (e) => {
    if (e.key === Catalogo.CLAVE || e.key === null) { cat = conEnlace(Catalogo.cargar()); pintarNegocio(); actualizar(); pintarCarro(); }
    if (e.key === CLAVE_CARRO) { carro = leerCarro(); pintarCarro(); }
  });

  history.replaceState({ paso }, '');
  pintarNegocio(); pintarPared(); fijarZoom(zoom); escribirMedidas(); actualizar(); pintarCarro();
})();
