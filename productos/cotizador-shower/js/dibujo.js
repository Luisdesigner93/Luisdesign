/* Shower doors a escala (1 unidad = 1 cm), dentro de un baño dibujado. El color elegido es el del revestimiento. */
(function (raiz) {
  'use strict';
  const { f, luz, rect, poli, brillo, buscar } = raiz.Base;
  const { cat, panos, TRASLAPO } = raiz.Productos['cotizador-shower'];

  const FONDOS = [['Piedra', '#cfc8bd'], ['Blanco', '#e9ebea'], ['Verde salvia', '#9fb0a0'], ['Azul', '#6f8ea3'], ['Terracota', '#b97a5d'], ['Grafito', '#4b5053']];
  const PISO = 282, ALTO = 312, TECHO = 24;
  const DX = 0.42, DY = -0.17; // cuánto se corre cada cm de fondo en la esquina
  let serie = 0;

  const muro = (c) => luz(c, 0.72);
  // Barra con su cabezal, mezclador y repisa con frascos
  function ducha(x, y, metal) {
    const m = `fill="${metal}"`;
    return rect(x - 0.8, y, 1.6, 112, m) + rect(x - 0.8, y, 24, 1.6, m) + rect(x + 21.6, y, 1.6, 6, m) + `<ellipse cx="${f(x + 22.4)}" cy="${f(y + 7)}" rx="13" ry="1.8" ${m}/>`
      + rect(x - 9, y + 108, 18, 5, `rx="2.4" ${m}`) + `<circle cx="${f(x - 9)}" cy="${f(y + 110.5)}" r="3.4" ${m}/><circle cx="${f(x + 9)}" cy="${f(y + 110.5)}" r="3.4" ${m}/>`;
  }
  function nicho(x, y, tono) {
    return rect(x, y, 36, 26, `fill="${luz(tono, -0.28)}"`) + rect(x, y, 36, 3, 'fill="#000" fill-opacity=".14"') + rect(x + 2, y + 24.5, 32, 1.5, `fill="${luz(tono, 0.3)}"`)
      + rect(x + 6, y + 8, 6.5, 16.5, 'rx="1.6" fill="#f2efe8"') + rect(x + 7.8, y + 5, 3, 3.4, 'fill="#3a3f40"') + rect(x + 15, y + 11, 6, 13.5, 'rx="1.6" fill="#7f9a86"') + rect(x + 24, y + 16, 8, 8.5, 'rx="1.6" fill="#d7b98e"');
  }
  const azulejo = (id, c, extra = '') => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="30" height="60" ${extra}>${rect(0, 0, 30, 60, `fill="${c}"`)}${rect(0.4, 0.4, 29.2, 1, `fill="${luz(c, 0.18)}"`)}<path d="M0 0H30M0 0V60" stroke="${luz(c, -0.16)}" stroke-width=".9"/></pattern>`;

  const tramo = (cfg) => cfg.w + (cfg.tipo === 'fijo' ? 68 : 0); // el panel fijo deja una entrada libre al lado

  function mundo(cfg, { pared }) {
    const id = 'm' + ++serie, total = cfg.tipo === 'esquina' ? cfg.w + cfg.f * DX : tramo(cfg), ancho = Math.max(400, total + 190);
    const x = (ancho - total) / 2, y = PISO - cfg.h, yeso = muro(pared), piso = luz(pared, -0.22), metal = '#8d9599';
    let s = `<defs>${azulejo(id + 'a', pared, `x="${f(x)}" y="${f(PISO % 60)}"`)}${azulejo(id + 'l', luz(pared, -0.12), `patternTransform="translate(${f(x)} ${PISO}) skewY(${f((Math.atan(DY / DX) * 180) / Math.PI)}) scale(${DX} 1)"`)}<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".3" stop-color="#000" stop-opacity="0"/></linearGradient></defs>`;
    if (cfg.tipo === 'esquina') {
      const dx = cfg.f * DX, dy = cfg.f * DY, bx = x + dx, by = PISO + dy, k = 14;
      s += rect(-2000, -2000, 5000, 5000, `fill="${yeso}"`) + rect(bx, -2000, cfg.w + 34, 2000 + by, `fill="url(#${id}a)"`);
      s += poli([[bx, -2000], [bx, by], [x - k * dx, PISO - k * dy], [x - k * dx, -2000]], `fill="${luz(yeso, -0.07)}"`);
      s += poli([[bx, -2000], [bx, by], [x - dx * 0.2, PISO - dy * 0.2], [x - dx * 0.2, -2000]], `fill="url(#${id}l)"`);
      s += poli([[bx, by], [3000, by], [3000, 3000], [x - k * dx, 3000], [x - k * dx, PISO - k * dy]], `fill="${piso}"`);
      s += poli([[x, PISO], [x + cfg.w, PISO], [x + cfg.w + dx, by], [bx, by]], `fill="${luz(pared, 0.55)}" stroke="${luz(pared, 0.1)}" stroke-width=".8"`);
      s += `<ellipse cx="${f(x + cfg.w / 2 + dx / 2)}" cy="${f(PISO + dy / 2)}" rx="6" ry="1.9" fill="${metal}"/>`;
      s += ducha(bx + cfg.w * 0.3, by - 214, metal) + (cfg.w >= 90 ? nicho(bx + cfg.w * 0.62 - 6, by - 136, pared) : '');
    } else {
      const z = tramo(cfg), p = 13, q = 9, b = PISO - 13;
      s += rect(-2000, -2000, 5000, 5000, `fill="${yeso}"`) + rect(-2000, PISO, 5000, 2000, `fill="${piso}"`) + rect(-2000, PISO - 7, 5000, 7, `fill="${luz(yeso, 0.4)}"`) + rect(-2000, PISO, 5000, 1, 'fill="#000" fill-opacity=".2"');
      s += rect(x + p, TECHO + q, z - 2 * p, b - TECHO - q, `fill="url(#${id}a)"`);
      s += poli([[x, TECHO], [x + p, TECHO + q], [x + p, b], [x, PISO]], `fill="${luz(pared, -0.2)}"`) + poli([[x + z, TECHO], [x + z - p, TECHO + q], [x + z - p, b], [x + z, PISO]], `fill="${luz(pared, -0.09)}"`);
      s += poli([[x, TECHO], [x + z, TECHO], [x + z - p, TECHO + q], [x + p, TECHO + q]], `fill="${luz(pared, 0.35)}"`);
      s += poli([[x, PISO], [x + z, PISO], [x + z - p, b], [x + p, b]], `fill="${luz(pared, 0.5)}"`) + `<ellipse cx="${f(x + z / 2)}" cy="${f(PISO - 6)}" rx="6" ry="1.6" fill="${metal}"/>`;
      s += rect(x + p, TECHO + q, z - 2 * p, b - TECHO - q, `fill="url(#${id}s)"`);
      s += ducha(x + p + (z - 2 * p) * 0.22, PISO - 222, metal) + (z >= 95 ? nicho(x + z - p - 36 - (z - 2 * p) * 0.12, PISO - 140, pared) : '');
      s += rect(x, PISO - 2.5, z, 2.5, `fill="${luz(pared, 0.72)}"`);
    }
    return { ancho, alto: ALTO, x, y, fondo: s };
  }

  const TONO = { incoloro: ['#cfe8df', 0.17], satinado: ['#f4f8f7', 0.8], gris: ['#3f474b', 0.5], bronce: ['#6e4d35', 0.48] };
  // Un vidrio de cuatro puntas: arriba-izquierda, arriba-derecha, abajo-derecha, abajo-izquierda
  function hoja(id, pts, acabado) {
    const [c, op] = TONO[acabado];
    return poli(pts, `fill="${c}" fill-opacity="${op}"`) + poli(pts, `fill="url(#${id}b)"`) + poli(pts, 'fill="none" stroke="#6fa596" stroke-opacity=".8" stroke-width=".7"');
  }
  const caras = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  function tirador(cfg, x, y, w, h, metal, lado) {
    const bx = lado > 0 ? x + w - 8 : x + 8, cy = y + h - 98;
    const sombra = (s) => `<g transform="translate(1 1.2)" opacity=".25">${s('#000')}</g>${s(metal)}`;
    if (cfg.tirador === 'perilla') return sombra((c) => `<circle cx="${f(bx)}" cy="${f(cy)}" r="2.8" fill="${c}"/>`);
    if (cfg.tirador === 'toallero') return sombra((c) => rect(x + w * 0.2, cy - 1, w * 0.6, 2.2, `rx="1.1" fill="${c}"`) + `<circle cx="${f(x + w * 0.25)}" cy="${f(cy)}" r="1.9" fill="${c}"/><circle cx="${f(x + w * 0.75)}" cy="${f(cy)}" r="1.9" fill="${c}"/>`);
    return sombra((c) => rect(bx - 1.1, cy - 24, 2.2, 48, `rx="1.1" fill="${c}"`) + `<circle cx="${f(bx)}" cy="${f(cy - 17)}" r="1.9" fill="${c}"/><circle cx="${f(bx)}" cy="${f(cy + 17)}" r="1.9" fill="${c}"/>`);
  }

  function pieza(cfg, x, y, t = 0) {
    const id = 's' + ++serie, metal = buscar(cat.herrajes, cfg.herraje).color, ps = panos(cfg), { w, h } = cfg, a = cfg.acabado;
    const m = `fill="${metal}"`, claro = `fill="${luz(metal, 0.3)}"`, pie = y + h;
    let s = `<defs>${brillo(id + 'b', a === 'satinado' ? 0.3 : 0.36)}</defs>`;
    const canal = (cx) => rect(cx, y, 1.8, h, m), base = (bx, bw) => rect(bx, pie - 1.8, bw, 1.8, m);
    if (cfg.tipo === 'fijo') {
      s += hoja(id, caras(x, y, w, h), a) + canal(x) + base(x, w);
      return s + poli([[x + w - 9, y - 0.5], [x + w - 6.5, y - 0.5], [x + w + 5, y - 11], [x + w + 2.5, y - 11]], m) + rect(x + w - 10.5, y - 1.5, 5.5, 5, `rx=".8" ${m}`) + rect(x + w + 0.5, y - 13.5, 7, 3.5, `rx="1" ${claro}`);
    }
    if (cfg.tipo === 'abatible') {
      const puerta = ps.at(-1).w, dx = x + w - puerta;
      if (ps.length > 1) s += hoja(id, caras(x, y, puerta === w ? 0 : w - puerta, h), a) + canal(x) + base(x, w - puerta);
      // Gira sobre el muro derecho y se acerca a quien mira: el canto libre crece y se angosta la hoja
      const ang = t * 1.2, libre = x + w - puerta * Math.cos(ang), abre = 13 * Math.sin(ang);
      const q = [[libre, y - abre], [x + w, y], [x + w, pie - 1], [libre, pie - 1 + abre]];
      s += hoja(id, q, a);
      for (const k of [0.13, 0.87]) s += rect(x + w - 7, y + h * k - 5, 7, 10, `rx=".8" ${m}`) + rect(x + w - 2.4, y + h * k - 5, 2.4, 10, claro);
      const ancho = x + w - libre, mango = tirador(cfg, dx, y, puerta, h, metal, -1);
      return s + (t > 0 ? `<g transform="translate(${f(libre)} 0) scale(${f(Math.max(0.05, ancho / puerta))} 1) translate(${f(-dx)} 0)">${mango}</g>` : mango);
    }
    // Correderas: paño fijo a la izquierda y puerta por delante
    const hw = ps[0].w, px = x + w - hw - t * (hw - TRASLAPO - 2);
    if (cfg.tipo === 'esquina') {
      const dx = cfg.f * DX, dy = cfg.f * DY;
      s += hoja(id, [[x + w, y], [x + w + dx, y + dy], [x + w + dx, pie + dy], [x + w, pie]], a);
      s += poli([[x + w, pie - 1.8], [x + w + dx, pie + dy - 1.8], [x + w + dx, pie + dy], [x + w, pie]], m) + poli([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + dy + 2.4], [x + w, y + 2.4]], m) + rect(x + w + dx - 1, y + dy, 1.4, h, m);
    }
    s += hoja(id, caras(x, y + 3, hw, h - 3), a) + canal(x) + base(x, hw);
    s += rect(px - 1.4, y + 6, 1.4, h - 8, 'fill="#000" fill-opacity=".07"') + hoja(id, caras(px, y + 5, hw, h - 7), a);
    s += rect(x, y + 1, w, 3.6, `rx=".6" ${m}`) + rect(x, y + 1, w, 1, claro);
    for (const k of [0.2, 0.8]) s += `<circle cx="${f(px + hw * k)}" cy="${f(y + 2.8)}" r="3.9" ${m}/><circle cx="${f(px + hw * k)}" cy="${f(y + 2.8)}" r="1.6" ${claro}/>` + rect(px + hw * k - 1.3, y + 5, 2.6, 7, m);
    s += rect(x + hw - 4, pie - 3.4, 8, 3.4, `rx=".8" ${m}`) + (cfg.tipo === 'esquina' ? rect(x + w - 1.2, y, 2.4, h, m) : canal(x + w - 1.8));
    return s + tirador(cfg, px, y, hw, h, metal, 1);
  }

  const caja = (cfg) => (cfg.tipo === 'esquina' ? { x: 0, y: cfg.f * DY, w: cfg.w + cfg.f * DX, h: cfg.h - cfg.f * DY } : { x: 0, y: 0, w: cfg.w, h: cfg.h });
  function cotas(cfg) {
    const { w, h } = cfg, s = [{ a: [0, h], b: [w, h], n: w, lado: 'abajo' }];
    if (cfg.tipo !== 'esquina') return [...s, { a: [w, 0], b: [w, h], n: h, lado: 'derecha' }];
    const dx = cfg.f * DX, dy = cfg.f * DY;
    return [...s, { a: [w + dx, dy], b: [w + dx, h + dy], n: h, lado: 'derecha' }, { a: [w, h], b: [w + dx, h + dy], n: cfg.f, lado: 'fondo' }];
  }

  (raiz.Dibujos = raiz.Dibujos || {})['cotizador-shower'] = {
    FONDOS, mundo, pieza, caja, cotas, zonaLuz: () => '', muro,
    seAbre: (cfg) => cfg.tipo !== 'fijo',
    miniatura(cfg) {
      const b = caja(cfg), p = 8;
      return `<svg viewBox="${f(b.x - p)} ${f(b.y - p)} ${f(b.w + 2 * p)} ${f(b.h + 2 * p)}" width="72" height="72" aria-hidden="true">${rect(b.x - p, b.y - p, b.w + 2 * p, b.h + 2 * p, `fill="${FONDOS[0][1]}"`)}${pieza(cfg, 0, 0)}</svg>`;
    },
    muestra: (k, item, cfg) => ({ ...cfg, tipo: item.id, h: 190, f: 90, w: { corredera: 140, abatible: 80, esquina: 100, fijo: 95 }[item.id] }),
  };
})(globalThis);
