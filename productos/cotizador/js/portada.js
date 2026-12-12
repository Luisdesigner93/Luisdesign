/* Portada: muestra cada producto en su lugar, con los mismos dibujos a escala de su cotizador. */
(function () {
  'use strict';
  const { f } = Base;
  const marcos = Productos['cotizador-marcos'], V = Dibujos['cotizador-ventanas'], S = Dibujos['cotizador-shower'];
  const [, pared, foto] = V.FONDOS[0];

  // Encuadre: centro de la pieza y ancho en cm que debe verse siempre; el alto sobra y se recorta según la tarjeta
  const svg = (cx, cy, w, h, dentro) => `<svg viewBox="${[cx - w / 2, cy - h / 2, w, h].map(f).join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${dentro}</svg>`;
  const sala = (cfg) => V.mundo(cfg, { pared, foto: !!foto });

  function cuadros() {
    const c = { tipo: 'obra', margen: 5, perforaciones: 0, extras: [], cantidad: 1 }, primero = (lista) => marcos.cat[lista].find((x) => x.activo).id;
    for (const [lista, k] of [['vidrios', 'vidrio'], ['paspartus', 'paspartu'], ['espejos', 'espejo'], ['planchas', 'plancha'], ['bordes', 'borde']]) c[k] = primero(lista);
    const activas = marcos.cat.molduras.filter((m) => m.activo), moldura = (i) => activas[i % activas.length].id;
    const colgar = (cfg, x, y) => {
      const { w, h } = Calculo.medidas(cfg, marcos.cat).exterior;
      const sombra = `<rect x="${f(x + 1.5)}" y="${f(y + 2)}" width="${f(w)}" height="${f(h)}" fill="#2a2320" fill-opacity=".28"/>`;
      return sombra + Dibujo.miniatura(cfg, marcos.cat).replace('width="72" height="72"', `x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"`);
    };
    const fondo = sala({ tipo: 'corredera', w: 100, h: 100 }).fondo;
    return svg(201, 152, 124, 207, fondo + colgar({ ...c, w: 50, h: 70, moldura: moldura(0) }, 146, 108) + colgar({ ...c, tipo: 'espejo', w: 38, h: 52, moldura: moldura(3) }, 216, 124));
  }
  function ventana() {
    const c = { ...Productos['cotizador-ventanas'].inicial, tipo: 'corredera', w: 120, h: 110 }, m = sala(c);
    return svg(m.x + 60, m.y + 55, 146, 243, m.fondo + V.pieza(c, m.x, m.y, 0.35));
  }
  function ducha() {
    const c = { ...Productos['cotizador-shower'].inicial, tipo: 'corredera', w: 140, h: 190 }, m = S.mundo(c, { pared: S.FONDOS[0][1] });
    return svg(m.x + 70, m.y + 90, 196, 326, m.fondo + S.pieza(c, m.x, m.y, 0.3));
  }

  const ESCENAS = { 'cotizador-marcos': cuadros, 'cotizador-ventanas': ventana, 'cotizador-shower': ducha };
  const enlaces = [...document.querySelectorAll('[data-ir-a]')];
  const pintar = () => { for (const a of enlaces) a.querySelector('.escena').innerHTML = ESCENAS[a.dataset.irA](); };
  for (const a of enlaces) a.href = Cotizacion.ruta(a.dataset.irA);
  pintar();
  Cotizacion.iniciar({
    catalogo: pintar,
    cambio(cuentas) {
      for (const a of enlaces) { const n = cuentas[a.dataset.irA] || 0, marca = a.querySelector('.llevas'); marca.hidden = !n; marca.textContent = `${n} en tu cotización`; }
    },
  });
})();
