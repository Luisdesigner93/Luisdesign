/* Shower doors: catálogo, reglas, precio y pasos. TODOS los precios son de ejemplo (CLP, IVA incluido)
   y los límites son referenciales: se reemplazan por los de la vidriería antes de usarlo con público. */
(function (raiz) {
  'use strict';
  const { buscar, num, lineas, cerrar, revisarMedidas } = typeof module === 'object' && module.exports ? require('../../comun/js/base.js') : raiz.Base;

  const PUERTA = 70, MAX_PUERTA = 90; // abatible: hasta 90 cm es solo puerta; más ancho, puerta de 70 y el resto fijo
  const TRASLAPO = 6;                 // cm que se cruzan los vidrios de una corredera
  const cat = {
    reglas: {
      herraje: { corredera: 95000, abatible: 78000, esquina: 135000, fijo: 48000 }, // $ por shower door
      union: 12000,           // $ extra por unir la puerta con un paño fijo (abatible)
      sellos: 6500,           // $ por metro de perfil y sello contra muro y piso
      fabricacion: 15000,
      descuentos: [{ desde: 2, pct: 5 }, { desde: 5, pct: 10 }],
    },
    tipos: [
      { id: 'corredera', nombre: 'Corredera', nota: 'Entre dos muros; no ocupa espacio', titulo: 'Shower door corredera', medidas: [['w', 'Ancho', 100, 200], ['h', 'Alto', 170, 220]], frecuentes: [[120, 190], [140, 190], [150, 190], [160, 200]] },
      { id: 'abatible', nombre: 'Abatible', nota: 'Entre dos muros; abre como puerta', titulo: 'Shower door abatible', medidas: [['w', 'Ancho', 60, 170], ['h', 'Alto', 170, 220]], frecuentes: [[70, 190], [80, 190], [90, 200], [120, 200]] },
      { id: 'esquina', nombre: 'En esquina', nota: 'Dos lados de vidrio y puerta corredera', titulo: 'Shower door en esquina', medidas: [['w', 'Frente', 80, 160], ['f', 'Fondo', 70, 120], ['h', 'Alto', 170, 220]], frecuentes: [[80, 190, 80], [90, 190, 90], [100, 190, 80], [120, 190, 90]] },
      { id: 'fijo', nombre: 'Panel fijo', nota: 'Un solo vidrio y entrada libre', titulo: 'Panel fijo de ducha', medidas: [['w', 'Ancho', 50, 140], ['h', 'Alto', 170, 230]], frecuentes: [[80, 200], [90, 200], [100, 200], [120, 200]] },
    ],
    // maxAncho × maxAlto: paño más grande, en cm
    vidrios: [
      { id: 't8', nombre: 'Templado 8 mm', nota: 'Firme y sólido al tacto. El más pedido.', espesor: 8, maxAncho: 120, maxAlto: 220, precio: 74000, sugerido: ['corredera', 'abatible', 'esquina', 'fijo'] },
      { id: 't6', nombre: 'Templado 6 mm', nota: 'Más liviano y económico. Solo para correderas.', espesor: 6, maxAncho: 100, maxAlto: 200, precio: 52000, tipos: ['corredera', 'esquina'] },
      { id: 't10', nombre: 'Templado 10 mm', nota: 'El más robusto, para paños grandes.', espesor: 10, maxAncho: 140, maxAlto: 230, precio: 96000 },
    ],
    // recargo: % sobre el vidrio
    acabados: [
      { id: 'incoloro', nombre: 'Incoloro', color: '#dfeee9', recargo: 0 },
      { id: 'satinado', nombre: 'Satinado', color: '#f3f6f5', recargo: 18 },
      { id: 'gris', nombre: 'Gris humo', color: '#6d7478', recargo: 15 },
      { id: 'bronce', nombre: 'Bronce', color: '#8f6f55', recargo: 15 },
    ],
    // recargo: % sobre los herrajes
    herrajes: [
      { id: 'cromo', nombre: 'Cromado', color: '#c3c9cc', recargo: 0 },
      { id: 'negro', nombre: 'Negro mate', color: '#26282a', recargo: 15 },
      { id: 'cepillado', nombre: 'Acero cepillado', color: '#989b9a', recargo: 10 },
      { id: 'dorado', nombre: 'Dorado', color: '#b8924a', recargo: 35 },
    ],
    tiradores: [
      { id: 'barra', nombre: 'Barra vertical', nota: 'Cómoda de tomar desde cualquier altura.', precio: 22000, sugerido: ['corredera', 'abatible', 'esquina'] },
      { id: 'perilla', nombre: 'Perilla', nota: 'Pequeña y discreta.', precio: 9000 },
      { id: 'toallero', nombre: 'Barra toallero', nota: 'Horizontal: abre la puerta y cuelga la toalla.', precio: 34000 },
    ],
    extras: [
      { id: 'instalacion', nombre: 'Instalación', nota: 'Montaje, nivelado y silicona.', precio: 65000, unidad: 'pieza' },
      { id: 'antisarro', nombre: 'Protección antisarro', nota: 'El agua resbala y se limpia más fácil.', precio: 14000, unidad: 'm2', minimo: 20000 },
      { id: 'retiro', nombre: 'Retiro de la mampara antigua', nota: 'La sacamos y nos llevamos los restos.', precio: 25000, unidad: 'pieza' },
    ],
  };

  const pasos = [
    { id: 'tipo', nombre: 'Tipo' },
    { id: 'medidas', nombre: 'Medidas', ayuda: 'Mide el ancho abajo, al medio y arriba, porque los muros rara vez son rectos. Escribe la menor medida.' },
    { id: 'vidrio', nombre: 'Vidrio', pregunta: 'Elige el vidrio', ayuda: 'Siempre templado: si se quiebra, lo hace en trozos pequeños y sin filo.', bloques: [{ k: 'vidrio', forma: 'lista' }, { k: 'acabado', forma: 'colores', titulo: 'Acabado' }] },
    { id: 'herrajes', nombre: 'Herrajes', pregunta: '¿Qué herrajes van con tu baño?', bloques: [{ k: 'herraje', forma: 'colores' }, { k: 'tirador', forma: 'lista', titulo: 'Tirador', ver: (c) => c.tipo !== 'fijo' }] },
    { id: 'resumen', nombre: 'Resumen' },
  ];
  const LISTA = { vidrio: 'vidrios', acabado: 'acabados', herraje: 'herrajes', tirador: 'tiradores' };
  const opciones = (k, cfg) => cat[LISTA[k]].filter((x) => !x.tipos || x.tipos.includes(cfg.tipo));

  // Vidrios que lleva cada tipo, en cm: { w, puerta } mirando de frente, más el costado en la esquina
  function panos(cfg) {
    const { tipo, w } = cfg;
    if (tipo === 'fijo') return [{ w }];
    if (tipo === 'abatible') return w <= MAX_PUERTA ? [{ w, puerta: true }] : [{ w: w - PUERTA }, { w: PUERTA, puerta: true }];
    const hoja = (w + TRASLAPO) / 2, frente = [{ w: hoja }, { w: hoja, puerta: true }];
    return tipo === 'esquina' ? [...frente, { w: cfg.f, costado: true }] : frente;
  }
  function limite(cfg) {
    const v = buscar(cat.vidrios, cfg.vidrio);
    if (cfg.h > v.maxAlto) return `Hasta ${v.maxAlto} cm de alto`;
    return panos(cfg).some((p) => p.w > v.maxAncho) ? `Vidrios de hasta ${v.maxAncho} cm de ancho` : '';
  }
  function calcular(cfg) {
    const r = cat.reglas, mal = revisarMedidas(cfg, buscar(cat.tipos, cfg.tipo));
    if (mal) return { ok: false, motivo: 'medida', mensaje: mal };
    const problema = limite(cfg);
    if (problema) return { ok: false, motivo: 'limite', detalle: problema, mensaje: 'Esta medida necesita revisión de la vidriería.' };
    const v = buscar(cat.vidrios, cfg.vidrio), a = buscar(cat.acabados, cfg.acabado), h = buscar(cat.herrajes, cfg.herraje), t = buscar(cat.tiradores, cfg.tirador);
    const ps = panos(cfg), area = (ps.reduce((s, p) => s + p.w, 0) * cfg.h) / 1e4, caja = lineas();
    caja.sumar(`${v.nombre}, ${a.nombre.toLowerCase()}`, `${num(area, 2)} m² en ${ps.length} ${ps.length === 1 ? 'vidrio' : 'vidrios'}`, area * v.precio * (1 + a.recargo / 100));
    const base = r.herraje[cfg.tipo] + (cfg.tipo === 'abatible' && ps.length > 1 ? r.union : 0);
    const que = { corredera: 'Riel, rodamientos y topes', abatible: 'Bisagras y fijaciones', esquina: 'Riel, rodamientos y uniones', fijo: 'Perfil y barra de soporte' }[cfg.tipo];
    caja.sumar(`Herrajes, ${h.nombre.toLowerCase()}`, que, base * (1 + h.recargo / 100));
    if (cfg.tipo !== 'fijo') caja.sumar(`Tirador: ${t.nombre.toLowerCase()}`, h.nombre, t.precio * (1 + h.recargo / 100));
    const metros = (cfg.w + (cfg.tipo === 'esquina' ? cfg.f : 0) + (cfg.tipo === 'fijo' ? 1 : 2) * cfg.h) / 100;
    caja.sumar('Perfiles y sellos', `${num(metros)} m contra muro y piso`, metros * r.sellos);
    caja.sumar('Fabricación', 'Corte, pulido y templado', r.fabricacion);
    const peso = area * v.espesor * 2.5, puerta = ps.find((p) => p.puerta);
    const nota = cfg.tipo === 'abatible' && ps.length > 1 ? ` La puerta mide ${PUERTA} cm y el resto es fijo.` : puerta && cfg.tipo !== 'abatible' ? ` El paso libre es de unos ${num(puerta.w - TRASLAPO - 3, 0)} cm.` : '';
    return { ...cerrar(caja, cfg, cat, area), area, peso, datos: `Peso aproximado ${num(peso, 0)} kg.${nota}` };
  }

  const nombre = (k, id) => buscar(cat[LISTA[k]], id).nombre;
  const api = {
    clave: 'cotizador-shower', interes: 'shower doors', una: 'Shower door',
    grupo: 'Shower doors', plazo: '7 a 10 días hábiles', condicion: 'Las medidas se confirman en una visita antes de fabricar.',
    frase: 'Arma tu shower door y conoce el precio al instante', pregunta: '¿Cómo será tu ducha?',
    cat, pasos, opciones, calcular, limite, panos, nombre, TRASLAPO,
    inicial: { tipo: 'corredera', w: 140, h: 190, f: 80, vidrio: 't8', acabado: 'incoloro', herraje: 'negro', tirador: 'barra', extras: [], cantidad: 1 },
    partes: (c) => [`${nombre('vidrio', c.vidrio)} ${nombre('acabado', c.acabado).toLowerCase()}`, `Herrajes ${nombre('herraje', c.herraje).toLowerCase()}`, c.tipo === 'fijo' ? '' : nombre('tirador', c.tirador)],
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (raiz.Productos = raiz.Productos || {})[api.clave] = api;
})(globalThis);
