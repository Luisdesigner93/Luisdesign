/* Dibujos SVG a escala (1 unidad = 1 cm). Sin estilos en línea, para cumplir la CSP del sitio. */
(function (raiz) {
  'use strict';
  const { medidas, buscar, num, REBAJE } = raiz.Calculo;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f = (n) => +n.toFixed(3);
  let serie = 0;

  function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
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

  // Perfil = bandas desde el borde exterior (0) al interior (1), con su inclinación:
  // +1 mira hacia afuera, 0 al frente, −1 hacia la obra. La luz viene de arriba a la izquierda.
  const PERFILES = {
    plano: [[0, 0.05, 0.8], [0.05, 0.9, 0], [0.9, 1, -0.9]],
    bocel: Array.from({ length: 10 }, (_, i) => [i / 10, (i + 1) / 10, Math.cos((Math.PI * (i + 0.5)) / 10)]),
    inclinado: [[0, 0.06, 0.9], [0.06, 0.16, 0], [0.16, 0.86, -0.4], [0.86, 0.93, 0], [0.93, 1, -1]],
    escalon: [[0, 0.06, 0.9], [0.06, 0.34, 0.12], [0.34, 0.42, -0.9], [0.42, 0.7, -0.1], [0.7, 0.76, 0.7], [0.76, 0.88, 0], [0.88, 1, -0.9]],
  };
  const LADOS = [1, -0.55, -1, 0.55]; // arriba, derecha, abajo, izquierda

  function marco(x, y, W, H, m) {
    const a = m.ancho, metal = m.acabado === 'metal';
    const fuerza = metal ? 0.42 : m.acabado === 'madera' ? 0.26 : 0.2;
    let s = '';
    for (const [t0, t1, pend] of PERFILES[m.perfil] || PERFILES.plano) {
      const p = a * t0, q = a * t1;
      const A = [[x + p, y + p], [x + W - p, y + p], [x + W - p, y + H - p], [x + p, y + H - p]];
      const B = [[x + q, y + q], [x + W - q, y + q], [x + W - q, y + H - q], [x + q, y + H - q]];
      LADOS.forEach((lado, i) => {
        const j = (i + 1) % 4;
        // En las caras planas, una diferencia mínima entre lados deja ver el inglete
        const c = luz(m.color, pend * lado * fuerza + lado * 0.035);
        s += `<polygon points="${[A[i], A[j], B[j], B[i]].map((v) => v.map(f).join(',')).join(' ')}" fill="${c}" stroke="${c}" stroke-width="${f(a * 0.012)}"/>`;
      });
    }
    if (m.acabado === 'madera') {
      for (let i = 0; i < 13; i++) {
        const o = a * (0.08 + (0.8 * ((i * 0.618) % 1)));
        const largo = 6 + ((i * 7) % 11);
        s += `<rect x="${f(x + o)}" y="${f(y + o)}" width="${f(W - 2 * o)}" height="${f(H - 2 * o)}" fill="none" stroke="${luz(m.color, i % 3 ? -0.35 : 0.25)}" stroke-opacity=".35" stroke-width="${f(0.025 + (i % 4) * 0.018)}" stroke-dasharray="${largo} ${0.6 + (i % 5) * 1.3} ${largo * 2.3} ${0.4 + (i % 3)}"/>`;
      }
    }
    const e = [[x, y, 1, 1], [x + W, y, -1, 1], [x + W, y + H, -1, -1], [x, y + H, 1, -1]];
    s += e.map(([cx, cy, dx, dy]) => `<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(cx + dx * a)}" y2="${f(cy + dy * a)}" stroke="#000" stroke-opacity=".28" stroke-width="${f(Math.max(0.03, a * 0.014))}"/>`).join('');
    return s;
  }

  // Obra de muestra: grabado de cordillera en tres tintas
  function obraMuestra(x, y, w, h) {
    const X = (t) => f(x + w * t), Y = (t) => f(y + h * t);
    const capa = (pts, c) => `<polygon points="${pts.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')}" fill="${c}"/>`;
    let s = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#e9b44c"/>`;
    s += `<circle cx="${X(0.66)}" cy="${Y(0.3)}" r="${f(Math.min(w, h) * 0.15)}" fill="#f6ead0"/>`;
    s += capa([[0, 0.56], [0.14, 0.43], [0.24, 0.5], [0.42, 0.3], [0.55, 0.47], [0.67, 0.4], [0.84, 0.54], [1, 0.45], [1, 1], [0, 1]], '#cf5c36');
    s += capa([[0.42, 0.3], [0.5, 0.405], [0.455, 0.39], [0.42, 0.43], [0.39, 0.385], [0.335, 0.395]], '#f6ead0');
    s += capa([[0, 0.7], [0.2, 0.58], [0.36, 0.68], [0.58, 0.55], [0.78, 0.67], [1, 0.6], [1, 1], [0, 1]], '#1d4e56');
    s += capa([[0, 0.86], [0.3, 0.74], [0.55, 0.83], [0.8, 0.76], [1, 0.84], [1, 1], [0, 1]], '#12282f');
    return s;
  }

  // Pieza completa con su esquina exterior en (x, y)
  function pieza(cfg, cat, x, y, o = {}) {
    const id = 'd' + ++serie;
    const med = medidas(cfg, cat);
    const { w: W, h: H } = med.exterior;
    const defs = [], s = [];
    const brillo = (op) => `<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".13" stop-color="#fff" stop-opacity="${op}"/><stop offset=".3" stop-color="#fff" stop-opacity="${op * 0.45}"/><stop offset=".31" stop-color="#fff" stop-opacity="0"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset=".37" stop-color="#fff" stop-opacity="${op * 0.6}"/><stop offset=".42" stop-color="#fff" stop-opacity="${op * 0.3}"/><stop offset=".43" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    const plata = `<linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef3f4"/><stop offset=".45" stop-color="#b9c6c9"/><stop offset=".55" stop-color="#dbe4e6"/><stop offset="1" stop-color="#93a3a7"/></linearGradient>`;
    const rect = (rx, ry, rw, rh, extra) => `<rect x="${f(rx)}" y="${f(ry)}" width="${f(rw)}" height="${f(rh)}" ${extra}/>`;
    // Sombras proyectadas: capas transparentes, más livianas que un filtro y sirven al imprimir
    const sombra = (rx, ry, rw, rh, d) => [1, 0.7, 0.45, 0.2].map((k) => rect(rx + d * (o.sol ? 0.7 : 0.25) - d * k * 0.4, ry + d * 0.6 - d * k * 0.3, rw + d * k * 0.8, rh + d * k * 0.9, `rx="${f(d * k * 0.5)}" fill="${o.sol ? '#3b2a20' : '#000'}" fill-opacity="${o.sol ? 0.12 : 0.09}"`)).join('');

    if (o.sinMoldura) {
      // Antes de elegir moldura: solo la obra o el espejo, con la silueta del marco por venir
      const ox = x + (W - cfg.w) / 2, oy = y + (H - cfg.h) / 2, g = Math.max(W, H) * 0.035;
      s.push(rect(ox - g, oy - g, cfg.w + 2 * g, cfg.h + 2 * g, `rx="${f(g * 0.2)}" fill="none" stroke="${o.trazo}" stroke-opacity=".6" stroke-width="${f(g * 0.1)}" stroke-dasharray="${f(g * 0.5)} ${f(g * 0.4)}"`));
      s.push(sombra(ox, oy, cfg.w, cfg.h, 1));
      if (cfg.tipo === 'espejo') { defs.push(plata); s.push(rect(ox, oy, cfg.w, cfg.h, `fill="url(#${id}m)"`)); }
      else s.push(o.foto ? `<image href="${esc(o.foto)}" x="${f(ox)}" y="${f(oy)}" width="${f(cfg.w)}" height="${f(cfg.h)}" preserveAspectRatio="xMidYMid slice"/>` : obraMuestra(ox, oy, cfg.w, cfg.h));
    } else if (cfg.tipo === 'vidrio') {
      const p = buscar(cat.planchas, cfg.plancha), b = buscar(cat.bordes, cfg.borde);
      const e = Math.max(0.3, p.espesor / 10);
      // La sombra de un vidrio se ve solo por fuera: si quedara detrás, lo ensuciaría
      if (o.sombra !== false) [0.5, 1, 1.6, 2.4].forEach((d) => s.push(`<path d="M${f(x + d * 0.4)} ${f(y + H)}H${f(x + W)}V${f(y + d * 0.6)}h${f(d * 0.7)}V${f(y + H + d)}H${f(x + d * 0.4)}Z" fill="#000" fill-opacity=".09"/>`));
      if (p.efecto === 'espejo') { defs.push(plata); s.push(rect(x, y, W, H, `fill="url(#${id}m)"`)); }
      else s.push(rect(x, y, W, H, `fill="#dff3eb" fill-opacity=".5"`));
      s.push(rect(x + e / 2, y + e / 2, W - e, H - e, `fill="none" stroke="${p.efecto === 'espejo' ? '#7d9094' : '#4f9c83'}" stroke-opacity=".8" stroke-width="${f(e)}"`));
      if (b.id === 'biselado') s.push(rect(x + 2, y + 2, W - 4, H - 4, 'fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".25"'));
      const n = Math.min(cfg.perforaciones || 0, 8), puntos = [[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]];
      const orilla = Math.min(5, W / 4, H / 4);
      puntos.slice(0, n).forEach(([a, c]) => s.push(`<circle cx="${f(x + orilla + a * (W - 2 * orilla))}" cy="${f(y + orilla + c * (H - 2 * orilla))}" r=".7" fill="#17211d" fill-opacity=".5" stroke="#fff" stroke-width=".2"/>`));
      defs.push(brillo(0.4)); s.push(rect(x, y, W, H, `fill="url(#${id}b)"`));
    } else {
      const m = buscar(cat.molduras, cfg.moldura), a = m.ancho;
      const ix = x + a, iy = y + a, iw = W - 2 * a, ih = H - 2 * a;          // luz interior visible
      const gx = x + a - REBAJE, gy = y + a - REBAJE;                         // esquina real del vidrio
      if (o.sombra !== false && cfg.tipo !== 'doble') s.push(sombra(x, y, W, H, 2.6));
      if (cfg.tipo === 'doble' && o.sombra !== false) {
        // El fondo es la pared: la sombra se dibuja como anillo para no oscurecerla
        s.push(`<g fill="none" stroke="#000" stroke-opacity=".09">${[0.6, 1.1, 1.7].map((k) => rect(x + a / 2 + 0.4, y + a / 2 + k * 0.9, W - a, H - a, `stroke-width="${f(a + k * 1.1)}"`)).join('')}</g>`);
      }
      if (cfg.tipo === 'espejo') {
        defs.push(plata); s.push(rect(ix, iy, iw, ih, `fill="url(#${id}m)"`));
        const e = buscar(cat.espejos, cfg.espejo);
        if (e.bisel && iw > 6 && ih > 6) s.push(rect(ix + 1, iy + 1, iw - 2, ih - 2, 'fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"') + rect(ix + 2, iy + 2, iw - 4, ih - 4, 'fill="none" stroke="#6f8488" stroke-opacity=".7" stroke-width=".14"'));
      } else {
        const ox = gx + med.margen, oy = gy + med.margen;
        if (cfg.tipo === 'obra') {
          const p = med.margen > 0 ? buscar(cat.paspartus, cfg.paspartu) : null;
          s.push(rect(ix, iy, iw, ih, `fill="${p ? p.color : '#efece4'}"`));
        } else s.push(rect(ix, iy, iw, ih, 'fill="#e4f3ee" fill-opacity=".14"') + sombra(ox, oy, cfg.w, cfg.h, 1.4));
        // Sin margen, la obra queda tapada por el rebaje de la moldura
        defs.push(`<clipPath id="${id}c">${rect(ix, iy, iw, ih, '')}</clipPath>`);
        const img = o.foto ? `<image href="${esc(o.foto)}" x="${f(ox)}" y="${f(oy)}" width="${f(cfg.w)}" height="${f(cfg.h)}" preserveAspectRatio="xMidYMid slice"/>` : obraMuestra(ox, oy, cfg.w, cfg.h);
        s.push(`<g clip-path="url(#${id}c)">${img}</g>`);
        if (cfg.tipo === 'obra' && med.margen > 0) {
          // Bisel a 45° de la ventana del paspartú
          s.push(`<path d="M${f(ox)} ${f(oy + cfg.h)}V${f(oy)}H${f(ox + cfg.w)}" fill="none" stroke="#cfcabd" stroke-width=".28"/><path d="M${f(ox + cfg.w)} ${f(oy)}V${f(oy + cfg.h)}H${f(ox)}" fill="none" stroke="#fff" stroke-width=".28"/>`);
        }
        const v = buscar(cat.vidrios, cfg.vidrio);
        const op = { claro: 0.26, museo: 0.05 }[v.efecto] || 0;
        if (op && !o.sinVidrio) { defs.push(brillo(op)); s.push(rect(ix, iy, iw, ih, `fill="url(#${id}b)"`)); }
        if (v.efecto === 'mate' && !o.sinVidrio) s.push(rect(ix, iy, iw, ih, 'fill="#fff" fill-opacity=".1"'));
      }
      // Destello que cruza el vidrio cuando se instala
      if (o.entra === 'vidrio' || o.entra === 'espejo') s.push(`<clipPath id="${id}d">${rect(ix, iy, iw, ih, '')}</clipPath><g clip-path="url(#${id}d)"><polygon class="destello" points="${f(ix)},${f(iy)} ${f(ix + iw * 0.3)},${f(iy)} ${f(ix + iw * 0.12)},${f(iy + ih)} ${f(ix - iw * 0.18)},${f(iy + ih)}" fill="#fff" fill-opacity=".55"/></g>`);
      // Sombra que la moldura deja caer sobre lo que está dentro
      [0.9, 0.55, 0.25].forEach((d) => s.push(`<path d="M${f(ix)} ${f(iy)}H${f(ix + iw)}V${f(iy + d)}H${f(ix + d)}V${f(iy + ih)}H${f(ix)}Z" fill="#000" fill-opacity=".1"/>`));
      s.push(`<g class="${o.entra === 'moldura' ? 'entra' : ''}">${marco(x, y, W, H, m)}</g>`);
    }
    return { svg: `<defs>${defs.join('')}</defs>${s.join('')}`, W, H };
  }

  function describir(cfg) {
    return { obra: 'Obra enmarcada', doble: 'Obra entre dos vidrios', espejo: 'Espejo enmarcado', vidrio: 'Vidrio a medida' }[cfg.tipo] + ` de ${num(cfg.w)} por ${num(cfg.h)} centímetros`;
  }

  // Foto de la sala (img/sala-luz.webp) en centímetros, estimados con el mueble de 75 cm de alto.
  // Si se cambia la foto, hay que volver a medir: piso, borde del mueble y borde de la planta.
  const SALA = { ancho: 488, alto: 325, piso: 299, planta: 55, luz: 172, foco: [180, 170] };
  const entre = (n, a, b) => Math.min(Math.max(n, a), Math.max(a, b));

  function escalaCerca(W, H, px) {
    const aire = Math.min(px.w, px.h) < 420 ? 44 : 84; // lugar para las cotas
    return Math.min((px.w - 2 * aire) / W, (px.h - 2 * aire) / H);
  }

  // Dónde va la foto (px, dentro del muro) y, en la vista de pared, dónde cuelga la pieza (cm).
  // Devuelve null si la pieza no cabe en el encuadre de la sala completa.
  // medio: nivel intermedio, la misma sala a mitad de camino hacia la pieza.
  function encuadre(cfg, cat, modo, muro, lienzo, medio) {
    const { exterior: { w: W, h: H } } = medidas(cfg, cat);
    const cubrir = Math.max(muro.w / SALA.ancho, muro.h / SALA.alto);
    if (modo === 'pared') {
      const k = cubrir, vw = muro.w / k, vh = muro.h / k;
      if (H > vh - 14 || W > vw - 12) return null;
      const altura = SALA.piso - Math.max(150, 25 + H / 2);           // centro de la pieza
      // En encuadres angostos se ve el lado de la ventana, donde cae la luz; en los anchos entra también el mueble
      const x0 = vw < 400 ? 0 : SALA.ancho - vw, y0 = entre(altura - vh * 0.45, 0, SALA.alto - vh);
      const x = entre(SALA.luz - W / 2, Math.max(x0, SALA.planta) + 10, x0 + vw - W - 6);
      const y = entre(altura - H / 2, y0 + 7, y0 + vh - H - 7);
      if (medio) {
        const k2 = entre(Math.sqrt(cubrir * escalaCerca(W, H, muro)), cubrir, Math.max(cubrir, 5.2)), vw2 = muro.w / k2, vh2 = muro.h / k2;
        const a = entre(x + W / 2 - vw2 / 2, 0, SALA.ancho - vw2), b = entre(y + H / 2 - vh2 / 2, 0, SALA.alto - vh2);
        return { k: k2, x: -a * k2, y: -b * k2, pieza: { x: (x - a) * k2, y: (y - b) * k2, e: k2 }, sala: { x: x - a, y: y - b, vw: vw2, vh: vh2 } };
      }
      return { k, x: -x0 * k, y: -y0 * k, pieza: { x: (x - x0) * k, y: (y - y0) * k, e: k }, sala: { x: x - x0, y: y - y0, vw, vh } };
    }
    // El acercamiento tiene tope: más allá, la foto pierde nitidez y deja de verse la luz de la ventana
    const k = entre(escalaCerca(W, H, lienzo), cubrir, Math.max(cubrir, 5.2));
    const x = entre(lienzo.w / 2 - SALA.foco[0] * k, muro.w - SALA.ancho * k, 0);
    const y = entre(lienzo.top + lienzo.h / 2 - SALA.foco[1] * k, muro.h - SALA.alto * k, 0);
    const e = escalaCerca(W, H, lienzo);
    return { k, x, y, pieza: { x: (lienzo.w - W * e) / 2, y: lienzo.top + (lienzo.h - H * e) / 2, e } };
  }

  // Partes de la pieza que reciben la luz de la sala, como trazado en px del muro. El vidrio
  // transparente y el espejo quedan fuera: dejan ver la pared o la reflejan, no muestran sombras.
  function zonaLuz(cfg, cat, { x, y, e }, sinMoldura) {
    const { exterior: { w: W, h: H } } = medidas(cfg, cat);
    const caja = (cx, cy, w, h) => `M${f(x + cx * e)} ${f(y + cy * e)}h${f(w * e)}v${f(h * e)}h${f(-w * e)}Z`;
    const obra = caja((W - cfg.w) / 2, (H - cfg.h) / 2, cfg.w, cfg.h);
    if (cfg.tipo === 'vidrio') return '';
    if (sinMoldura) return cfg.tipo === 'espejo' ? '' : obra;
    if (cfg.tipo === 'obra') return caja(0, 0, W, H);
    const a = buscar(cat.molduras, cfg.moldura).ancho, hueco = caja(a, a, W - 2 * a, H - 2 * a);
    return caja(0, 0, W, H) + (cfg.tipo === 'espejo' ? hueco : cfg.margen > 0 ? hueco + obra : '');
  }

  // Vista principal. px = tamaño del contenedor en píxeles, para que cotas y textos no cambien de tamaño.
  // etapa: { sinMoldura, sinVidrio, sinCotas, entra } según lo que la persona ya eligió
  function escena(cfg, cat, { foto, modo, medio, pared, px, sala, etapa = {} }) {
    let { exterior: { w: W, h: H } } = medidas(cfg, cat);
    const aspecto = px.w / px.h;
    let vw, vh, x, y, fondo = '', ventana = null;
    if (sala) ({ x, y, vw, vh } = sala);
    else if (modo === 'pared') {
      // Franja de piso suficiente para que los controles no tapen el sillón
      const suelo = 1 - Math.max(0.14, 78 / px.h), base = 150, centro = Math.max(base, 98 + H / 2);
      vh = Math.max(225, centro + H / 2 + 22) / suelo; vw = vh * aspecto;
      const minimo = Math.max(W + 40, 170);
      if (vw < minimo) { vw = minimo; vh = vw / aspecto; }
      const piso = vh * suelo;
      x = (vw - W) / 2; y = piso - centro - H / 2;
      const sx = vw / 2 - 95, t = luz(pared, luminancia(pared) > 0.3 ? -0.42 : 0.42), t2 = luz(t, -0.16), t3 = luz(t, 0.1);
      fondo = `<rect y="${f(piso - 8)}" width="${f(vw)}" height="8" fill="${luz(pared, 0.16)}"/><rect y="${f(piso)}" width="${f(vw)}" height="${f(vh - piso)}" fill="#9a7b5c"/><rect y="${f(piso)}" width="${f(vw)}" height="1" fill="#000" fill-opacity=".25"/>
        <g transform="translate(${f(sx)} ${f(piso + 6)})"><ellipse cx="95" cy="0" rx="98" ry="4" fill="#000" fill-opacity=".22"/><path d="M14 0v-12M176 0v-12" stroke="#2b211a" stroke-width="4"/>
        <rect x="10" y="-84" width="170" height="60" rx="9" fill="${t2}"/><rect x="18" y="-80" width="76" height="46" rx="7" fill="${t}"/><rect x="96" y="-80" width="76" height="46" rx="7" fill="${t}"/>
        <rect x="16" y="-46" width="79" height="20" rx="6" fill="${t3}"/><rect x="95" y="-46" width="79" height="20" rx="6" fill="${t3}"/><rect x="12" y="-28" width="166" height="18" rx="4" fill="${t}"/>
        <rect x="0" y="-60" width="20" height="50" rx="8" fill="${t}"/><rect x="170" y="-60" width="20" height="50" rx="8" fill="${t}"/></g>`;
    } else {
      const escala = escalaCerca(W, H, px);
      vw = px.w / escala; vh = px.h / escala;
      x = (vw - W) / 2; y = (vh - H) / 2;
    }
    if (medio && !sala && modo === 'pared') {
      const z = Math.max(1, Math.sqrt((escalaCerca(W, H, px) * vw) / px.w)), a = vw / z, b = vh / z;
      ventana = [entre(x + W / 2 - a / 2, 0, vw - a), entre(y + H / 2 - b / 2, 0, vh - b), a, b];
    }
    const u = vw / px.w; // cm por píxel
    const p = pieza(cfg, cat, x, y, { foto, trazo: textoSobre(pared), ...etapa });
    let cotas = '';
    if (modo !== 'pared' && !etapa.sinCotas) {
      // Sin marco se acota la obra; con marco, la medida final
      const aparte = etapa.sinMoldura ? Math.max(W, H) * 0.035 : 0;
      if (etapa.sinMoldura) { x += (W - cfg.w) / 2; y += (H - cfg.h) / 2; W = cfg.w; H = cfg.h; }
      const c = textoSobre(pared), g = 18 * u + aparte, t = 5 * u, by = y + H + g, rx = x + W + g;
      cotas = `<g stroke="${c}" stroke-width="${f(u)}" fill="none" stroke-opacity=".75"><path d="M${f(x)} ${f(by)}H${f(x + W)}M${f(x)} ${f(by - t)}v${f(2 * t)}M${f(x + W)} ${f(by - t)}v${f(2 * t)}"/><path d="M${f(rx)} ${f(y)}V${f(y + H)}M${f(rx - t)} ${f(y)}h${f(2 * t)}M${f(rx - t)} ${f(y + H)}h${f(2 * t)}"/></g>
        <g fill="${c}" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="${f(13 * u)}" text-anchor="middle"><text x="${f(x + W / 2)}" y="${f(by + 17 * u)}">${num(W)} cm</text><text transform="translate(${f(rx + 17 * u)} ${f(y + H / 2)}) rotate(-90)">${num(H)} cm</text></g>`;
    }
    return `<svg viewBox="${(ventana || [0, 0, vw, vh]).map(f).join(' ')}" width="100%" height="100%" role="img" aria-label="${esc(describir(cfg))}">${fondo}<g class="${etapa.entra === 'colgar' ? 'colgar' : etapa.entra === 'margen' ? 'crece' : ''}">${p.svg}</g>${cotas}</svg>`;
  }

  function miniatura(cfg, cat, foto) {
    const p = pieza(cfg, cat, 0, 0, { foto, sombra: false });
    return `<svg viewBox="0 0 ${f(p.W)} ${f(p.H)}" width="72" height="72" aria-hidden="true">${p.svg}</svg>`;
  }

  // Esquina de muestra, como las que cuelgan en el muro del taller: todas a la misma escala
  function esquina(m) {
    return `<svg viewBox="0 0 11 7" width="100%" preserveAspectRatio="xMinYMin slice" aria-hidden="true">${marco(0.6, 0.6, 40, 40, m)}</svg>`;
  }

  // Corte del marco visto desde arriba, con las capas reales de la configuración
  function corte(cfg, cat) {
    const m = buscar(cat.molduras, cfg.moldura);
    const capas = [];
    const v = buscar(cat.vidrios, cfg.vidrio), hayV = v && v.material !== 'ninguno';
    if (cfg.tipo === 'espejo') capas.push(['#a9bcc1', 7, buscar(cat.espejos, cfg.espejo).nombre]);
    else if (cfg.tipo === 'doble') { if (hayV) capas.push(['#a5d3c6', 6, v.nombre]); capas.push(['#cf5c36', 4, 'Tu obra']); if (hayV) capas.push(['#a5d3c6', 6, 'Segunda hoja']); }
    else {
      if (hayV) capas.push(['#a5d3c6', 6, v.nombre]);
      if (cfg.margen > 0) { const p = buscar(cat.paspartus, cfg.paspartu); capas.push([p.color, 7, `Paspartú ${p.nombre.toLowerCase()}`, 'pp']); }
      capas.push(['#cf5c36', 4, 'Tu obra']);
    }
    if (cfg.tipo !== 'doble') capas.push(['#a98256', 9, 'Trasera MDF']);
    const alto = capas.length * 25 + 24;
    let y = 22, s = '';
    for (const [c, e, nombre, tipo] of capas) {
      const fin = tipo === 'pp' ? 138 : 176;
      s += `<path d="M44 ${y}H${fin}${tipo === 'pp' ? `l7 ${e}` : `v${e}`}H44Z" fill="${c}" stroke="#17211d" stroke-opacity=".45" stroke-width=".8"/><path d="M${fin + 6} ${y + e / 2}H192" stroke="#17211d" stroke-opacity=".4"/><text x="198" y="${y + e / 2 + 4.5}">${esc(nombre)}</text>`;
      y += 25;
    }
    const fondoY = alto - 4;
    s += `<path d="M8 6H62V16H38V${fondoY}H8Z" fill="${m.color}" stroke="#17211d" stroke-opacity=".55"/>`;
    return `<svg viewBox="0 0 360 ${alto}" role="img" aria-label="Corte del marco. De adelante hacia atrás: ${esc(capas.map((c) => c[2]).join(', '))}" font-size="13" fill="#17211d">${s}</svg>`;
  }

  raiz.Dibujo = { SALA, encuadre, zonaLuz, escena, miniatura, esquina, corte, textoSobre, luz, esc, PERFILES: Object.keys(PERFILES) };
})(globalThis);
