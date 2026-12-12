/* Ventanas de aluminio: catálogo, reglas, precio y pasos. TODOS los precios son de ejemplo (CLP, IVA incluido)
   y los límites son referenciales: se reemplazan por los de la fábrica antes de usarlo con público. */
(function (raiz) {
  'use strict';
  const { buscar, num, pesos, lineas, cerrar, revisarMedidas } = typeof module === 'object' && module.exports ? require('../../comun/js/base.js') : raiz.Base;

  const TODAS = ['corredera', 'proyectante', 'fija', 'ventanal'];
  const cat = {
    reglas: {
      merma: 8,               // % extra de perfil por cortes
      areaMinima: 0.4,        // m² mínimos que se cobran por vidrio
      fabricacion: 18000,     // $ por ventana
      herraje: { corredera: 14000, proyectante: 19000, fija: 0, ventanal: 28000 }, // $ por hoja que se abre
      descuentos: [{ desde: 3, pct: 5 }, { desde: 6, pct: 10 }],
    },
    // medidas: [campo, nombre, mínimo, máximo] en cm
    tipos: [
      { id: 'corredera', nombre: 'Corredera', nota: 'Se desliza hacia el lado', titulo: 'Ventana corredera', medidas: [['w', 'Ancho', 60, 400], ['h', 'Alto', 40, 200]], frecuentes: [[100, 100], [120, 100], [150, 120], [180, 120]] },
      { id: 'proyectante', nombre: 'Proyectante', nota: 'Se abre hacia afuera, desde abajo', titulo: 'Ventana proyectante', medidas: [['w', 'Ancho', 40, 240], ['h', 'Alto', 35, 200]], frecuentes: [[60, 40], [60, 60], [80, 60], [60, 120]] },
      { id: 'fija', nombre: 'Fija', nota: 'No se abre: más luz y vista', titulo: 'Ventana fija', medidas: [['w', 'Ancho', 30, 400], ['h', 'Alto', 30, 240]], frecuentes: [[60, 60], [100, 100], [100, 150], [150, 150]] },
      { id: 'ventanal', nombre: 'Ventanal', nota: 'Puerta corredera para terraza', titulo: 'Ventanal corredero', medidas: [['w', 'Ancho', 120, 480], ['h', 'Alto', 180, 240]], frecuentes: [[150, 200], [180, 210], [240, 210], [300, 220]] },
    ],
    // hojas: divisiones a lo ancho. abren: cuántas se mueven. bajo: lleva además un paño fijo inferior
    disenos: [
      { id: 'c2', nombre: 'Dos hojas', hojas: 2, abren: 2, tipos: ['corredera', 'ventanal'] },
      { id: 'c3', nombre: 'Tres hojas', hojas: 3, abren: 3, tipos: ['corredera', 'ventanal'] },
      { id: 'c4', nombre: 'Cuatro hojas', hojas: 4, abren: 4, tipos: ['corredera', 'ventanal'] },
      { id: 'p1', nombre: 'Una hoja', hojas: 1, abren: 1, tipos: ['proyectante'] },
      { id: 'p2', nombre: 'Dos hojas', hojas: 2, abren: 2, tipos: ['proyectante'] },
      { id: 'pf', nombre: 'Con paño fijo', hojas: 1, abren: 1, bajo: true, tipos: ['proyectante'] },
      { id: 'f1', nombre: 'Un paño', hojas: 1, abren: 0, tipos: ['fija'] },
      { id: 'f2', nombre: 'Dos paños', hojas: 2, abren: 0, tipos: ['fija'] },
      { id: 'f3', nombre: 'Tres paños', hojas: 3, abren: 0, tipos: ['fija'] },
    ],
    // cara: ancho visible del perfil en cm. precio: $ por metro. maxVidrio: espesor total que acepta, en mm
    lineas: [
      { id: 'media', nombre: 'Línea reforzada', nota: 'Más firme y hermética. Acepta termopanel.', cara: 5, precio: 11500, maxAncho: 120, maxAlto: 220, maxVidrio: 24, sugerido: TODAS, tipos: TODAS },
      { id: 'basica', nombre: 'Línea básica', nota: 'Liviana y económica. Solo para vidrio simple.', cara: 3.6, precio: 7500, maxAncho: 90, maxAlto: 140, maxVidrio: 6, tipos: ['corredera', 'proyectante', 'fija'] },
      { id: 'rpt', nombre: 'Con corte térmico', nota: 'Separa el aluminio de adentro y afuera: menos frío y condensación.', cara: 6.4, precio: 21500, maxAncho: 140, maxAlto: 240, maxVidrio: 32, tipos: TODAS },
    ],
    // recargo: % sobre el perfil
    colores: [
      { id: 'natural', nombre: 'Aluminio mate', color: '#b9bdbf', recargo: 0 },
      { id: 'blanco', nombre: 'Blanco', color: '#f1f1ee', recargo: 5 },
      { id: 'negro', nombre: 'Negro mate', color: '#2a2c2f', recargo: 12 },
      { id: 'titanio', nombre: 'Titanio', color: '#6f6a64', recargo: 12 },
      { id: 'madera', nombre: 'Tipo madera', color: '#8a5a37', recargo: 35 },
    ],
    // maxM2: paño más grande. kg: peso por m²
    vidrios: [
      { id: 'termo', nombre: 'Termopanel', nota: 'Dos vidrios con cámara de aire: aísla del frío y del ruido.', efecto: 'doble', espesor: 18, kg: 20, maxM2: 2.2, precio: 45000, sugerido: ['corredera', 'proyectante', 'fija'] },
      { id: 'simple', nombre: 'Vidrio simple 4 mm', nota: 'El más económico. Aísla poco.', efecto: 'claro', espesor: 4, kg: 10, maxM2: 1.5, precio: 17000 },
      { id: 'satinado', nombre: 'Satinado 4 mm', nota: 'Deja pasar la luz sin que se vea hacia adentro. Ideal para baños.', efecto: 'satinado', espesor: 4, kg: 10, maxM2: 1.5, precio: 26000 },
      { id: 'termo-seg', nombre: 'Termopanel de seguridad', nota: 'Aísla y, si se quiebra, los trozos quedan pegados.', efecto: 'doble', espesor: 24, kg: 30, maxM2: 3.2, precio: 78000, seguridad: true, sugerido: ['ventanal'] },
      { id: 'laminado', nombre: 'Laminado de seguridad', nota: 'Dos vidrios unidos por una lámina: si se quiebra, no se desprende.', efecto: 'claro', espesor: 6, kg: 15, maxM2: 3, precio: 39000, seguridad: true },
      { id: 'lowe', nombre: 'Termopanel Low-E', nota: 'Con una capa invisible que conserva mejor el calor.', efecto: 'lowe', espesor: 18, kg: 20, maxM2: 2.6, precio: 69000 },
    ],
    extras: [
      { id: 'instalacion', nombre: 'Instalación', nota: 'Fijación, nivelado y sellos.', precio: 28000, unidad: 'm2', minimo: 35000 },
      { id: 'mosquitero', nombre: 'Mosquitero', nota: 'Malla con marco del mismo color.', precio: 22000, unidad: 'm2', minimo: 18000, tipos: ['corredera', 'ventanal', 'proyectante'] },
      { id: 'retiro', nombre: 'Retiro de la ventana antigua', nota: 'La sacamos y nos llevamos los restos.', precio: 25000, unidad: 'pieza' },
    ],
  };

  const pasos = [
    { id: 'tipo', nombre: 'Tipo' },
    { id: 'medidas', nombre: 'Medidas', ayuda: 'Mide el hueco del muro, de lado a lado, en tres puntos. Escribe la menor medida.' },
    { id: 'diseno', nombre: 'Diseño', pregunta: '¿Cómo la dividimos?', bloques: [{ k: 'diseno', forma: 'dibujos' }] },
    { id: 'aluminio', nombre: 'Aluminio', pregunta: 'Elige el aluminio', bloques: [{ k: 'linea', forma: 'lista' }, { k: 'color', forma: 'colores', titulo: 'Color' }] },
    { id: 'vidrio', nombre: 'Vidrio', pregunta: '¿Qué vidrio le ponemos?', bloques: [{ k: 'vidrio', forma: 'lista' }] },
    { id: 'resumen', nombre: 'Resumen' },
  ];
  const LISTA = { diseno: 'disenos', linea: 'lineas', color: 'colores', vidrio: 'vidrios' };

  const opciones = (k, cfg) => cat[LISTA[k]].filter((x) => (!x.tipos || x.tipos.includes(cfg.tipo)) && (k !== 'vidrio' || cfg.tipo !== 'ventanal' || x.seguridad));

  // Parte de todo lo que necesitan el precio y los límites
  function datos(cfg) {
    const d = buscar(cat.disenos, cfg.diseno), hojaW = cfg.w / d.hojas, hojaH = d.bajo ? cfg.h * 0.62 : cfg.h;
    return { d, l: buscar(cat.lineas, cfg.linea), c: buscar(cat.colores, cfg.color), v: buscar(cat.vidrios, cfg.vidrio), hojaW, hojaH };
  }
  // '' si se puede fabricar, o el motivo en lenguaje de cliente
  function limite(cfg) {
    const { d, l, v, hojaW, hojaH } = datos(cfg);
    if (d.abren && hojaW < 30) return 'Las hojas quedarían muy angostas';
    if (d.abren && hojaW > l.maxAncho) return `Hojas de hasta ${l.maxAncho} cm de ancho`;
    if (cfg.h > l.maxAlto) return `Hasta ${l.maxAlto} cm de alto`;
    if (cfg.tipo === 'proyectante' && hojaH > 130) return 'La hoja quedaría muy alta';
    if (v.espesor > l.maxVidrio) return 'No cabe en esta línea de aluminio';
    if ((hojaW * hojaH) / 1e4 > v.maxM2) return `Paños de hasta ${num(v.maxM2)} m²`;
    return '';
  }

  function calcular(cfg) {
    const r = cat.reglas, mal = revisarMedidas(cfg, buscar(cat.tipos, cfg.tipo));
    if (mal) return { ok: false, motivo: 'medida', mensaje: mal };
    const problema = limite(cfg);
    if (problema) return { ok: false, motivo: 'limite', detalle: problema, mensaje: 'Esta medida necesita revisión de la fábrica.' };
    const { d, l, c, v, hojaW, hojaH } = datos(cfg), caja = lineas(), m = (n) => n / 100;
    const area = m(cfg.w) * m(cfg.h), cobro = Math.max(area, r.areaMinima);
    // Marco completo + contorno de cada hoja que se abre + divisiones fijas
    const metros = (2 * (m(cfg.w) + m(cfg.h)) + d.abren * 2 * (m(hojaW) + m(hojaH)) + (d.abren ? 0 : (d.hojas - 1) * m(cfg.h)) + (d.bajo ? m(cfg.w) : 0)) * (1 + r.merma / 100);
    caja.sumar(`${l.nombre}, ${c.nombre.toLowerCase()}`, `${num(metros)} m de perfil con cortes`, metros * l.precio * (1 + c.recargo / 100));
    caja.sumar(v.nombre, `${num(cobro, 2)} m²${cobro > area ? ' (mínimo)' : ''}`, cobro * v.precio);
    if (d.abren) caja.sumar('Cierres y herrajes', `${d.abren} ${d.abren === 1 ? 'hoja' : 'hojas'} × ${pesos(r.herraje[cfg.tipo])}`, d.abren * r.herraje[cfg.tipo]);
    caja.sumar('Fabricación', 'Corte, armado y sellos', r.fabricacion);
    const peso = area * v.kg + metros * l.cara * 0.22;
    return { ...cerrar(caja, cfg, cat, area), area, peso, datos: `Peso aproximado ${num(peso, 0)} kg por ventana.` };
  }

  const nombre = (k, id) => buscar(cat[LISTA[k]], id).nombre;
  const api = {
    clave: 'cotizador-ventanas', interes: 'ventanas de aluminio', una: 'Ventana',
    grupo: 'Ventanas', plazo: '10 a 15 días hábiles', condicion: 'Las medidas se confirman en una visita antes de fabricar.',
    frase: 'Arma tu ventana y conoce el precio al instante', pregunta: '¿Qué ventana necesitas?',
    cat, pasos, opciones, calcular, limite, datos, nombre,
    inicial: { tipo: 'corredera', w: 150, h: 120, diseno: 'c2', linea: 'media', color: 'negro', vidrio: 'termo', extras: [], cantidad: 1 },
    partes: (c) => [nombre('diseno', c.diseno), `${nombre('linea', c.linea)}, ${nombre('color', c.color).toLowerCase()}`, nombre('vidrio', c.vidrio)],
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (raiz.Productos = raiz.Productos || {})[api.clave] = api;
})(globalThis);
