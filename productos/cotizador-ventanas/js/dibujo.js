/* Ventanas a escala (1 unidad = 1 cm), vistas desde adentro y con un paisaje detrás del vidrio. */
(function (raiz) {
  'use strict';
  const { f, luz, rect, poli, perfil, barra, brillo, entre } = raiz.Base;
  const { datos } = raiz.Productos['cotizador-ventanas'];

  // La foto de la sala, medida a partir del mueble: piso a 299 cm del borde superior
  const SALA = { src: '../cotizador-marcos/img/sala-luz.webp', ancho: 488, alto: 325.3, piso: 299, desde: 70, hasta: 366, maximo: 292 };
  const FONDOS = [['Sala con luz natural', '#d8d0cb', SALA.src], ['Blanco', '#eceae5'], ['Verde petróleo', '#34524a'], ['Gris', '#a9b1af'], ['Terracota', '#b5694c'], ['Grafito', '#35383c']];
  let serie = 0;

  // El borde superior queda a 210 cm del piso, como una puerta; el ventanal llega al suelo
  const altura = (cfg) => (cfg.tipo === 'ventanal' ? SALA.piso - cfg.h : Math.min(SALA.piso - 210, SALA.piso - 20 - cfg.h));

  // Dónde va la pieza y qué hay detrás. Con la foto, la ventana no debe tapar la planta ni el mueble.
  function mundo(cfg, { pared, foto }) {
    const { w, h } = cfg, conFoto = foto && w <= SALA.maximo, piso = SALA.piso;
    const y = altura(cfg);
    if (conFoto) return { foto: true, ancho: SALA.ancho, alto: SALA.alto, x: entre(205 - w / 2, SALA.desde, SALA.hasta - w), y, fondo: `<image href="${SALA.src}" width="${SALA.ancho}" height="${SALA.alto}" preserveAspectRatio="none"/>` };
    const ancho = Math.max(SALA.ancho, w + 150);
    return { ancho, alto: SALA.alto, x: (ancho - w) / 2, y, fondo: rect(-2000, -2000, 5000, 2000 + piso, `fill="${pared}"`) + rect(-2000, piso - 8, 5000, 8, `fill="${luz(pared, 0.2)}"`) + rect(-2000, piso, 5000, 2000, 'fill="#9a7b5c"') + rect(-2000, piso, 5000, 1.2, 'fill="#000" fill-opacity=".25"') };
  }

  // Cordillera, cerros y jardín. El horizonte queda a la altura de los ojos, sin importar el alto de la ventana.
  function paisaje(id, x, y, w, h) {
    const c = x + w / 2, H = SALA.piso - 138, e = Math.max(0.6, w / 260);
    const cerro = (pts, color) => poli([...pts.map(([a, b]) => [c + a * e, H + b]), [c + 260 * e, H + 400], [c - 260 * e, H + 400]], `fill="${color}"`);
    return `<linearGradient id="${id}c" gradientUnits="userSpaceOnUse" x1="0" y1="${f(H - 150)}" x2="0" y2="${f(H)}"><stop offset="0" stop-color="#8fbbd8"/><stop offset="1" stop-color="#e6eff0"/></linearGradient><clipPath id="${id}v">${rect(x, y, w, h)}</clipPath>
      <g clip-path="url(#${id}v)">${rect(x, y, w, h, `fill="url(#${id}c)"`)}
      ${cerro([[-260, -22], [-200, -42], [-160, -30], [-112, -58], [-84, -44], [-50, -66], [-14, -40], [26, -62], [60, -46], [98, -56], [140, -34], [196, -46], [260, -24]], '#a9bccb')}
      ${[[-112, -58], [-50, -66], [26, -62], [98, -56]].map(([a, b]) => poli([[c + a * e, H + b], [c + (a + 13) * e, H + b + 9], [c + (a + 5) * e, H + b + 8], [c + (a - 1) * e, H + b + 13], [c + (a - 7) * e, H + b + 8], [c + (a - 14) * e, H + b + 10]], 'fill="#f7fafb"')).join('')}
      ${cerro([[-260, -10], [-180, -24], [-110, -12], [-40, -27], [40, -11], [120, -25], [200, -12], [260, -18]], '#7f9c94')}
      ${cerro([[-260, 4], [-150, -7], [-60, 3], [50, -6], [150, 4], [260, -4]], '#5f8467')}
      ${cerro([[-260, 22], [-90, 15], [80, 24], [260, 16]], '#7da06a')}
      ${[[-74, 15, 13], [-58, 18, 9], [66, 17, 14], [86, 20, 10]].map(([a, b, r]) => `<circle cx="${f(c + a * e)}" cy="${f(H + b - r * 0.5)}" r="${r}" fill="#466a4c"/><circle cx="${f(c + a * e - r * 0.3)}" cy="${f(H + b - r * 0.8)}" r="${f(r * 0.55)}" fill="#5d8560"/>`).join('')}
      ${rect(x, H + 92, w, 300, 'fill="#c9c0b2"')}${rect(x, H + 92, w, 1.5, 'fill="#a89e8e"')}</g>`;
  }

  function vidrio(id, x, y, w, h, v) {
    const base = { satinado: ['#f3f7f6', 0.86], doble: ['#cfe3dc', 0.16], lowe: ['#bcd3d6', 0.2], claro: ['#ffffff', 0.05] }[v.efecto];
    return rect(x, y, w, h, `fill="${base[0]}" fill-opacity="${base[1]}"`) + rect(x, y, w, h, `fill="url(#${id}b)"`)
      // El separador metálico del termopanel se ve como una línea junto al perfil
      + (v.efecto === 'doble' || v.efecto === 'lowe' ? rect(x + 0.8, y + 0.8, w - 1.6, h - 1.6, 'fill="none" stroke="#5c6467" stroke-opacity=".75" stroke-width=".7"') : '');
  }

  // Rectángulos de las hojas y paños. mueve: cm que se desliza al abrir. gira: se proyecta hacia afuera
  function hojas(cfg, x, y) {
    const { d, l } = datos(cfg), m = l.cara, a = m * 1.05, ix = x + m, iy = y + m, iw = cfg.w - 2 * m, ih = cfg.h - 2 * m;
    if (cfg.tipo === 'corredera' || cfg.tipo === 'ventanal') {
      const n = d.hojas, cruces = n === 4 ? 2 : n - 1, w = (iw + cruces * a) / n, p = w - a;
      const xs = n === 4 ? [0, p, p + w, 2 * p + w] : Array.from({ length: n }, (_, i) => i * p);
      const va = n === 4 ? [0, -p, p, 0] : xs.map((_, i) => (i === n - 1 ? -p : 0));
      return xs.map((dx, i) => ({ x: ix + dx, y: iy, w, h: ih, a, marco: true, mueve: va[i], manilla: va[i] < 0 ? (n === 4 ? 1 : 1) : va[i] > 0 ? -1 : 0 })).sort((p1, p2) => Math.abs(p1.mueve) - Math.abs(p2.mueve));
    }
    const n = d.hojas, w = (iw - (n - 1) * m) / n, alto = d.bajo ? ih * 0.62 - m / 2 : ih;
    const s = Array.from({ length: n }, (_, i) => ({ x: ix + i * (w + m), y: iy, w, h: alto, a, marco: d.abren > 0, gira: d.abren > 0 }));
    if (d.bajo) s.push({ x: ix, y: iy + alto + m, w: iw, h: ih - alto - m });
    return s;
  }

  // La ventana completa, con el vano en (x, y). t: 0 cerrada, 1 abierta
  function pieza(cfg, x, y, t = 0) {
    const id = 'v' + ++serie, { l, c, v, d } = datos(cfg), m = l.cara, { w, h } = cfg;
    let s = `<defs>${brillo(id + 'b', v.efecto === 'satinado' ? 0.25 : 0.34)}</defs>${paisaje(id, x, y, w, h)}${perfil(x, y, w, h, m, c.color)}`;
    if (!d.abren || cfg.tipo === 'proyectante') {
      const ancho = (w - 2 * m - (d.hojas - 1) * m) / d.hojas;
      for (let i = 1; i < d.hojas; i++) s += barra(x + m + i * ancho + (i - 1) * m, y + m, m, h - 2 * m, c.color);
      if (d.bajo) s += barra(x + m, y + m + (h - 2 * m) * 0.62 - m / 2, w - 2 * m, m, c.color);
    }
    for (const p of hojas(cfg, x, y)) {
      const px = p.x + (p.mueve || 0) * t;
      if (!p.marco) { s += vidrio(id, p.x, p.y, p.w, p.h, v); continue; }
      let hoja = vidrio(id, px + p.a, p.y + p.a, p.w - 2 * p.a, p.h - 2 * p.a, v) + perfil(px, p.y, p.w, p.h, p.a, luz(c.color, 0.03));
      const metal = luz(c.color, c.color === '#2a2c2f' ? 0.35 : -0.45);
      if (p.manilla) hoja += rect(px + (p.manilla > 0 ? p.a * 0.32 : p.w - p.a * 0.68), p.y + p.h / 2 - 7, p.a * 0.36, 14, `rx="${f(p.a * 0.15)}" fill="${metal}"`);
      if (p.gira) {
        hoja += rect(px + p.w / 2 - 6, p.y + p.h - p.a * 0.72, 12, p.a * 0.4, `rx="${f(p.a * 0.18)}" fill="${metal}"`);
        // Proyectada hacia afuera se ve más corta; su sombra queda en el marco
        if (t > 0) hoja = `<g transform="translate(0 ${f(p.y)}) scale(1 ${f(1 - 0.17 * t)}) translate(0 ${f(-p.y)})">${hoja}</g>`;
      } else if (p.mueve) hoja = rect(px - 1.6, p.y, 1.6, p.h, 'fill="#000" fill-opacity=".16"') + rect(px + p.w, p.y, 1.6, p.h, 'fill="#000" fill-opacity=".16"') + hoja;
      s += hoja;
    }
    // El muro es más grueso que el perfil: una sombra fina marca el borde del vano
    return s + rect(x - 0.4, y - 0.4, w + 0.8, h + 0.8, 'fill="none" stroke="#1c1512" stroke-opacity=".35" stroke-width=".8"');
  }

  // Solo el aluminio recibe la luz de la sala: el vidrio deja ver hacia afuera
  function zonaLuz(cfg, x, y) {
    const r = (a, b, w, h) => `M${f(a)} ${f(b)}h${f(w)}v${f(h)}h${f(-w)}Z`;
    return r(x, y, cfg.w, cfg.h) + hojas(cfg, x, y).map((p) => { const a = p.marco ? p.a : 0; return r(p.x + a, p.y + a, p.w - 2 * a, p.h - 2 * a); }).join('');
  }

  (raiz.Dibujos = raiz.Dibujos || {})['cotizador-ventanas'] = {
    FONDOS, mundo, pieza, zonaLuz,
    caja: (cfg) => ({ x: 0, y: 0, w: cfg.w, h: cfg.h }),
    // El ventanal llega al piso: su ancho se anota arriba, lejos de los botones
    cotas: (cfg) => [cfg.tipo === 'ventanal' ? { a: [0, 0], b: [cfg.w, 0], n: cfg.w, lado: 'arriba' } : { a: [0, cfg.h], b: [cfg.w, cfg.h], n: cfg.w, lado: 'abajo' }, { a: [cfg.w, 0], b: [cfg.w, cfg.h], n: cfg.h, lado: 'derecha' }],
    seAbre: (cfg) => datos(cfg).d.abren > 0,
    miniatura: (cfg) => `<svg viewBox="${f(-cfg.w * 0.03)} ${f(altura(cfg) - cfg.h * 0.03)} ${f(cfg.w * 1.06)} ${f(cfg.h * 1.06)}" width="72" height="72" aria-hidden="true">${pieza(cfg, 0, altura(cfg))}</svg>`,
    muestra: (k, item, cfg) => (k === 'tipo' ? { ...cfg, tipo: item.id, ...{ corredera: { w: 130, h: 110, diseno: 'c2' }, proyectante: { w: 100, h: 80, diseno: 'p1' }, fija: { w: 110, h: 120, diseno: 'f1' }, ventanal: { w: 170, h: 200, diseno: 'c2' } }[item.id] } : { ...cfg, [k]: item.id }),
  };
})(globalThis);
