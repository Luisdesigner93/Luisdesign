/* Los marcos dentro de la cotización común: cómo se llaman, qué materiales usan y cómo se valora una pieza guardada. */
(function (raiz) {
  'use strict';
  const { calcular, num, buscar } = raiz.Calculo;
  // Materiales que usa cada tipo: [lista del catálogo, campo de la configuración]
  const MATERIALES = {
    obra: [['molduras', 'moldura'], ['vidrios', 'vidrio'], ['paspartus', 'paspartu']],
    doble: [['molduras', 'moldura'], ['vidrios', 'vidrio']],
    espejo: [['molduras', 'moldura'], ['espejos', 'espejo']],
    vidrio: [['planchas', 'plancha'], ['bordes', 'borde']],
  };
  let cat = raiz.Catalogo.cargar();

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

  (raiz.Productos = raiz.Productos || {})['cotizador-marcos'] = {
    clave: 'cotizador-marcos', interes: 'marcos y vidrios', una: 'Marco', grupo: 'Marcos y vidrios',
    condicion: 'El precio de los marcos se confirma al recibir la obra.',
    get plazo() { return cat.negocio.plazo; },
    get cat() { return cat; },
    recargar() { cat = raiz.Catalogo.cargar(); },
    MATERIALES, resumen,
    // Una pieza guardada puede apuntar a un material que ya no se ofrece
    valorar(p) {
      if (!MATERIALES[p.cfg.tipo].every(([lista, k]) => (buscar(cat[lista], p.cfg[k]) || {}).activo)) return null;
      const r = calcular(p.cfg, cat);
      if (!r.ok) return null;
      const { w, h } = r.medidas.exterior;
      return { r, dibujo: raiz.Dibujo.miniatura(p.cfg, cat, p.mini), detalle: `Medida final ${num(w)} × ${num(h)} cm`, ...resumen(p.cfg) };
    },
  };
})(globalThis);
