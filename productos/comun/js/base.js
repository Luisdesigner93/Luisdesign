/* Base común de los cotizadores de ventanas y shower doors: formatos, cierre del precio y formas SVG.
   Sin estilos en línea, para cumplir la CSP del sitio. Medidas en cm, precios en CLP con IVA incluido. */
(function (raiz) {
  'use strict';

  const PASO = 100; // cada línea se redondea a $100, así el detalle siempre suma el total
  const redondear = (n) => Math.round(n / PASO) * PASO;
  const buscar = (lista, id) => lista.find((x) => x.id === id);
  const num = (n, dec = 1) => n.toLocaleString('es-CL', { maximumFractionDigits: dec });
  const pesos = (n) => '$' + Math.round(n).toLocaleString('es-CL', { useGrouping: 'always' });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const entre = (n, a, b) => Math.min(Math.max(n, a), Math.max(a, b));

  // Junta las líneas de una pieza y suma adicionales, cantidad y descuento
  function lineas() {
    const l = [];
    return { l, sumar(nombre, detalle, monto) { const m = redondear(monto); if (m > 0) l.push({ nombre, detalle, monto: m }); } };
  }
  function montoExtra(e, area) { return redondear(e.unidad === 'm2' ? Math.max(e.minimo || 0, e.precio * area) : e.precio); }
  function cerrar(caja, cfg, cat, area) {
    for (const id of cfg.extras || []) {
      const e = buscar(cat.extras, id);
      if (e && (!e.tipos || e.tipos.includes(cfg.tipo))) caja.sumar(e.nombre, e.unidad === 'm2' ? `${num(area, 2)} m²` : 'Por pieza', montoExtra(e, area));
    }
    const unitario = caja.l.reduce((s, x) => s + x.monto, 0), cantidad = Math.max(1, Math.round(cfg.cantidad) || 1);
    const tramo = cat.reglas.descuentos.filter((d) => cantidad >= d.desde).reduce((a, d) => Math.max(a, d.pct), 0);
    const descuento = redondear((unitario * cantidad * tramo) / 100);
    return { ok: true, lineas: caja.l, unitario, cantidad, descuentoPct: tramo, descuento, total: unitario * cantidad - descuento };
  }
  function desglosarIva(total, iva) { const neto = Math.round(total / (1 + iva / 100)); return { neto, iva: total - neto }; }

  // '' si todas las medidas sirven para el tipo, o el mensaje para el cliente
  function revisarMedidas(cfg, tipo) {
    for (const [k, nombre, min, max] of tipo.medidas) {
      if (!(cfg[k] >= min && cfg[k] <= max)) return `${nombre}: escribe entre ${min} y ${max} cm.`;
    }
    return '';
  }

  /* ---------- Color y formas ---------- */
  const f = (n) => +n.toFixed(2);
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  // v > 0 aclara, v < 0 oscurece
  function luz(hex, v) {
    const meta = v > 0 ? 255 : 0, k = Math.min(1, Math.abs(v));
    return '#' + rgb(hex).map((c) => Math.round(c + (meta - c) * k).toString(16).padStart(2, '0')).join('');
  }
  function luminancia(hex) {
    const [r, g, b] = rgb(hex).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const textoSobre = (hex) => (luminancia(hex) > 0.22 ? '#17211d' : '#ffffff');
  const rect = (x, y, w, h, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" ${extra}/>`;
  const poli = (pts, extra = '') => `<polygon points="${pts.map((p) => p.map(f).join(',')).join(' ')}" ${extra}/>`;

  // Marco de aluminio con ingletes: canto exterior, cara plana y canto hacia el vidrio. La luz viene de arriba a la izquierda.
  const LADOS = [1, -0.55, -1, 0.55];
  function perfil(x, y, w, h, a, color) {
    let s = '';
    for (const [t0, t1, pend] of [[0, 0.12, 0.8], [0.12, 0.84, 0], [0.84, 1, -0.9]]) {
      const p = a * t0, q = a * t1;
      const A = [[x + p, y + p], [x + w - p, y + p], [x + w - p, y + h - p], [x + p, y + h - p]];
      const B = [[x + q, y + q], [x + w - q, y + q], [x + w - q, y + h - q], [x + q, y + h - q]];
      LADOS.forEach((lado, i) => {
        const j = (i + 1) % 4, c = luz(color, pend * lado * 0.34 + lado * 0.04);
        s += poli([A[i], A[j], B[j], B[i]], `fill="${c}" stroke="${c}" stroke-width=".05"`);
      });
    }
    return s;
  }
  // Barra recta (pilar o travesaño) con el mismo volumen
  function barra(x, y, w, h, color) {
    const v = h > w, c = (v ? w : h) * 0.14;
    return rect(x, y, w, h, `fill="${color}"`) + (v
      ? rect(x, y, c, h, `fill="${luz(color, 0.22)}"`) + rect(x + w - c, y, c, h, `fill="${luz(color, -0.24)}"`)
      : rect(x, y, w, c, `fill="${luz(color, 0.26)}"`) + rect(x, y + h - c, w, c, `fill="${luz(color, -0.28)}"`));
  }
  const brillo = (id, op) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset=".14" stop-color="#fff" stop-opacity="0"/><stop offset=".15" stop-color="#fff" stop-opacity="${op}"/><stop offset=".33" stop-color="#fff" stop-opacity="${op * 0.4}"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".41" stop-color="#fff" stop-opacity="${op * 0.6}"/><stop offset=".46" stop-color="#fff" stop-opacity="${op * 0.3}"/><stop offset=".47" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

  const api = { redondear, buscar, num, pesos, esc, entre, lineas, montoExtra, cerrar, desglosarIva, revisarMedidas, f, luz, textoSobre, rect, poli, perfil, barra, brillo };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Base = api;
})(globalThis);
