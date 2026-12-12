/* Motor de precios: funciones puras, sin DOM. Medidas en cm, precios en CLP con IVA incluido. */
(function (raiz) {
  'use strict';

  const REBAJE = 0.6;      // cm de vidrio que quedan escondidos bajo la moldura, por lado
  const PASO = 100;        // cada línea se redondea a $100, así el detalle siempre suma el total
  const MIN = 10, MAX = 250;
  const DENSIDAD = { vidrio: 2.5, acrilico: 1.19, ninguno: 0 }; // kg por m² y mm de espesor
  const TRASERA_KG = 2.3, MOLDURA_KG = 0.18;                    // kg/m² de MDF 3 mm; kg/m por cm de cara

  const redondear = (n) => Math.round(n / PASO) * PASO;
  const buscar = (lista, id) => lista.find((x) => x.id === id);
  const num = (n, dec = 1) => n.toLocaleString('es-CL', { maximumFractionDigits: dec });
  const pesos = (n) => '$' + Math.round(n).toLocaleString('es-CL', { useGrouping: 'always' });

  // Medidas reales de cada parte según el tipo de trabajo
  function medidas(cfg, cat) {
    const conMargen = cfg.tipo === 'obra' || cfg.tipo === 'doble';
    const margen = conMargen ? cfg.margen : 0;
    const vidrio = { w: cfg.w + 2 * margen, h: cfg.h + 2 * margen };
    const m = cfg.tipo === 'vidrio' ? null : buscar(cat.molduras, cfg.moldura);
    const suma = m ? 2 * Math.max(0, m.ancho - REBAJE) : 0;
    return { margen, vidrio, exterior: { w: vidrio.w + suma, h: vidrio.h + suma } };
  }

  // Devuelve '' si la pieza cabe, o el motivo en lenguaje de cliente
  function limiteHoja(item, w, h) {
    const largo = Math.max(w, h), ancho = Math.min(w, h);
    return largo <= item.maxLargo && ancho <= item.maxAncho ? '' : `Hasta ${num(item.maxLargo)} × ${num(item.maxAncho)} cm`;
  }
  function limiteMoldura(m, cfg) {
    const suma = 2 * Math.max(0, m.ancho - REBAJE) + 2 * (cfg.tipo === 'espejo' ? 0 : cfg.margen);
    return Math.max(cfg.w, cfg.h) + suma <= m.maxLado ? '' : `Hasta ${num(m.maxLado)} cm de largo`;
  }

  const medidaValida = (n) => Number.isFinite(n) && n >= MIN && n <= MAX;

  function calcular(cfg, cat) {
    const r = cat.reglas;
    if (!medidaValida(cfg.w) || !medidaValida(cfg.h)) {
      return { ok: false, motivo: 'medida', mensaje: `Escribe medidas entre ${MIN} y ${MAX} cm.` };
    }
    const med = medidas(cfg, cat);
    const area = (med.vidrio.w * med.vidrio.h) / 1e4;
    const areaCobro = Math.max(area, r.areaMinima);
    const lineas = [];
    const sumar = (nombre, detalle, monto) => { const m = redondear(monto); if (m > 0) lineas.push({ nombre, detalle, monto: m }); };
    const m2 = `${num(areaCobro, 2)} m²${areaCobro > area ? ' (mínimo)' : ''}`;
    let peso = 0, problema = '';

    if (cfg.tipo === 'vidrio') {
      const p = buscar(cat.planchas, cfg.plancha), b = buscar(cat.bordes, cfg.borde);
      problema = limiteHoja(p, cfg.w, cfg.h);
      const perimetro = (2 * (cfg.w + cfg.h)) / 100;
      sumar(p.nombre, m2, areaCobro * p.precio);
      sumar(b.nombre, `${num(perimetro, 2)} m de borde`, perimetro * b.precio);
      if (cfg.perforaciones) sumar('Perforaciones', `${cfg.perforaciones} × ${pesos(r.perforacion)}`, cfg.perforaciones * r.perforacion);
      peso = area * p.espesor * DENSIDAD.vidrio;
    } else {
      const m = buscar(cat.molduras, cfg.moldura);
      problema = limiteMoldura(m, cfg);
      const perimetro = (2 * (med.exterior.w + med.exterior.h)) / 100;
      const metros = perimetro * (1 + r.merma / 100);
      sumar(`Moldura ${m.nombre}`, `${num(metros, 2)} m con cortes`, metros * m.precio);

      if (cfg.tipo === 'espejo') {
        const e = buscar(cat.espejos, cfg.espejo);
        problema = problema || limiteHoja(e, med.vidrio.w, med.vidrio.h);
        sumar(e.nombre, m2, areaCobro * e.precio);
        peso += area * e.espesor * DENSIDAD.vidrio;
      } else {
        const v = buscar(cat.vidrios, cfg.vidrio);
        const hojas = cfg.tipo === 'doble' ? 2 : 1;
        problema = problema || limiteHoja(v, med.vidrio.w, med.vidrio.h);
        sumar(hojas === 2 ? `${v.nombre}, dos hojas` : v.nombre, hojas === 2 ? `2 × ${m2}` : m2, areaCobro * v.precio * hojas);
        peso += area * v.espesor * DENSIDAD[v.material] * hojas;
        if (cfg.tipo === 'obra' && med.margen > 0) {
          const p = buscar(cat.paspartus, cfg.paspartu);
          sumar(`Paspartú ${p.nombre.toLowerCase()}`, `${num(med.margen)} cm por lado`, area * p.precio);
        }
      }
      if (cfg.tipo !== 'doble') { sumar('Trasera', `${num(area, 2)} m² de MDF`, area * r.trasera); peso += area * TRASERA_KG; }
      sumar('Corte y armado', 'Incluye colgador', r.armadoBase + perimetro * r.armadoMetro);
      peso += perimetro * m.ancho * MOLDURA_KG;
    }

    for (const id of cfg.extras || []) {
      const e = buscar(cat.extras, id);
      if (e && e.activo && e.tipos.includes(cfg.tipo)) sumar(e.nombre, 'Por pieza', e.precio);
    }
    if (problema) return { ok: false, motivo: 'limite', mensaje: 'Esta medida necesita revisión del taller.', medidas: med };

    let unitario = lineas.reduce((s, l) => s + l.monto, 0);
    if (cfg.tipo !== 'vidrio' && unitario < r.minimo) {
      const falta = Math.ceil((r.minimo - unitario) / PASO) * PASO;
      lineas.push({ nombre: 'Ajuste a cobro mínimo', detalle: pesos(r.minimo), monto: falta });
      unitario += falta;
    }
    const cantidad = Math.max(1, Math.round(cfg.cantidad) || 1);
    const tramo = r.descuentos.filter((d) => cantidad >= d.desde).reduce((a, d) => Math.max(a, d.pct), 0);
    const bruto = unitario * cantidad;
    const descuento = redondear((bruto * tramo) / 100);
    return { ok: true, lineas, unitario, cantidad, descuentoPct: tramo, descuento, total: bruto - descuento, medidas: med, peso };
  }

  function desglosarIva(total, iva) {
    const neto = Math.round(total / (1 + iva / 100));
    return { neto, iva: total - neto };
  }

  const api = { calcular, medidas, limiteHoja, limiteMoldura, desglosarIva, pesos, num, buscar, MIN, MAX, REBAJE };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Calculo = api;
})(globalThis);
