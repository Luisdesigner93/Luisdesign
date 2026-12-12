/* Catálogo inicial del cotizador. TODOS los precios son de ejemplo (CLP, IVA incluido):
   se reemplazan por los del taller desde taller.html o importando un archivo JSON. */
(function (raiz) {
  'use strict';

  const CATALOGO_BASE = {
    version: 1,
    negocio: {
      nombre: 'Tu taller de marcos',
      bajada: 'Enmarcaciones, espejos y vidrios a medida',
      whatsapp: '',
      correo: '',
      direccion: '',
      acento: '#1f5c4d',
      vigencia: 15,
      plazo: '5 a 7 días hábiles',
      condiciones: 'Valores referenciales. El taller confirma el precio final al recibir la obra y revisar las medidas. Se inicia el trabajo con un abono del 50 %.',
    },
    reglas: {
      iva: 19,              // % incluido en los precios; solo se usa para desglosar
      merma: 10,            // % extra de moldura por cortes en inglete
      areaMinima: 0.15,     // m² mínimos que se cobran por vidrio
      trasera: 9000,        // $ por m² de respaldo MDF de 3 mm
      armadoBase: 6000,     // $ por marco
      armadoMetro: 1200,    // $ por metro de perímetro exterior
      minimo: 15000,        // cobro mínimo por pieza enmarcada
      perforacion: 5000,    // $ por perforación en vidrio a medida
      descuentos: [{ desde: 5, pct: 5 }, { desde: 10, pct: 10 }],
    },
    // ancho: cara visible en cm. maxLado: lado exterior más largo que soporta, en cm.
    molduras: [
      { id: 'roble', nombre: 'Roble natural', perfil: 'plano', acabado: 'madera', color: '#c49a6c', ancho: 2, maxLado: 130, precio: 8900, activo: true },
      { id: 'rauli', nombre: 'Raulí', perfil: 'bocel', acabado: 'madera', color: '#8d4a34', ancho: 3, maxLado: 180, precio: 10900, activo: true },
      { id: 'nogal', nombre: 'Nogal', perfil: 'inclinado', acabado: 'madera', color: '#5b3d2b', ancho: 4, maxLado: 220, precio: 13900, activo: true },
      { id: 'negra', nombre: 'Negra mate', perfil: 'plano', acabado: 'pintado', color: '#26272a', ancho: 2, maxLado: 130, precio: 6900, activo: true },
      { id: 'blanca', nombre: 'Blanca', perfil: 'plano', acabado: 'pintado', color: '#f0efec', ancho: 2, maxLado: 130, precio: 6900, activo: true },
      { id: 'negra-ancha', nombre: 'Negra escalonada', perfil: 'escalon', acabado: 'pintado', color: '#2b2a2c', ancho: 5, maxLado: 220, precio: 12900, activo: true },
      { id: 'dorada', nombre: 'Dorada clásica', perfil: 'escalon', acabado: 'metal', color: '#b88d3e', ancho: 4.5, maxLado: 220, precio: 15900, activo: true },
      { id: 'plata', nombre: 'Plata envejecida', perfil: 'bocel', acabado: 'metal', color: '#a3a39d', ancho: 3, maxLado: 180, precio: 13500, activo: true },
      { id: 'aluminio', nombre: 'Aluminio negro', perfil: 'plano', acabado: 'metal', color: '#34363a', ancho: 1, maxLado: 100, precio: 7900, activo: true },
    ],
    // maxLargo × maxAncho: pieza más grande posible, en cm. material define el peso.
    vidrios: [
      { id: 'claro', nombre: 'Vidrio claro', nota: 'El clásico. Puede reflejar ventanas y lámparas.', efecto: 'claro', material: 'vidrio', espesor: 2, maxLargo: 120, maxAncho: 90, precio: 18000, activo: true },
      { id: 'antirreflejo', nombre: 'Antirreflejo mate', nota: 'Difumina los reflejos. Suaviza un poco la imagen.', efecto: 'mate', material: 'vidrio', espesor: 2, maxLargo: 120, maxAncho: 90, precio: 32000, activo: true },
      { id: 'museo', nombre: 'Museo con filtro UV', nota: 'Casi invisible y protege los colores de la luz.', efecto: 'museo', material: 'vidrio', espesor: 2.5, maxLargo: 150, maxAncho: 110, precio: 118000, activo: true },
      { id: 'acrilico', nombre: 'Acrílico', nota: 'Liviano y difícil de quebrar. Ideal para piezas grandes o niños.', efecto: 'claro', material: 'acrilico', espesor: 3, maxLargo: 240, maxAncho: 120, precio: 39000, activo: true },
      { id: 'sin', nombre: 'Sin vidrio', nota: 'Para óleos y telas que necesitan respirar.', efecto: 'ninguno', material: 'ninguno', espesor: 0, maxLargo: 250, maxAncho: 250, precio: 0, activo: true },
    ],
    espejos: [
      { id: 'espejo-4', nombre: 'Espejo 4 mm', nota: 'Borde oculto bajo el marco.', bisel: false, espesor: 4, maxLargo: 220, maxAncho: 150, precio: 27000, activo: true },
      { id: 'espejo-bisel', nombre: 'Espejo biselado 4 mm', nota: 'Con bisel de 2 cm visible junto al marco.', bisel: true, espesor: 4, maxLargo: 200, maxAncho: 120, precio: 46000, activo: true },
    ],
    paspartus: [
      { id: 'blanco', nombre: 'Blanco', color: '#faf9f5', precio: 22000, activo: true },
      { id: 'marfil', nombre: 'Marfil', color: '#ece3cf', precio: 22000, activo: true },
      { id: 'gris', nombre: 'Gris piedra', color: '#b4b4ae', precio: 22000, activo: true },
      { id: 'negro', nombre: 'Negro', color: '#242426', precio: 24000, activo: true },
      { id: 'azul', nombre: 'Azul noche', color: '#2c3e57', precio: 24000, activo: true },
      { id: 'burdeo', nombre: 'Burdeo', color: '#6d2b33', precio: 24000, activo: true },
    ],
    planchas: [
      { id: 'inc-4', nombre: 'Incoloro 4 mm', nota: 'Ventanas, repisas chicas y cubiertas protegidas.', efecto: 'claro', espesor: 4, maxLargo: 220, maxAncho: 160, precio: 17000, activo: true },
      { id: 'inc-6', nombre: 'Incoloro 6 mm', nota: 'Cubiertas apoyadas sobre madera.', efecto: 'claro', espesor: 6, maxLargo: 250, maxAncho: 180, precio: 26000, activo: true },
      { id: 'temp-8', nombre: 'Templado 8 mm', nota: 'Mesas y repisas. Más resistente; no se puede cortar después.', efecto: 'claro', espesor: 8, maxLargo: 240, maxAncho: 150, precio: 72000, activo: true },
      { id: 'temp-10', nombre: 'Templado 10 mm', nota: 'Mesas grandes y barandas, con revisión del taller.', efecto: 'claro', espesor: 10, maxLargo: 240, maxAncho: 150, precio: 89000, activo: true },
      { id: 'esp-4', nombre: 'Espejo 4 mm', nota: 'Para pegar al muro o a un mueble.', efecto: 'espejo', espesor: 4, maxLargo: 220, maxAncho: 150, precio: 27000, activo: true },
    ],
    bordes: [
      { id: 'matado', nombre: 'Canto matado', nota: 'Sin filo, terminación simple.', precio: 1500, activo: true },
      { id: 'pulido', nombre: 'Canto pulido', nota: 'Brillante y suave al tacto.', precio: 4000, activo: true },
      { id: 'biselado', nombre: 'Biselado', nota: 'Borde rebajado en ángulo.', precio: 7500, activo: true },
    ],
    extras: [
      { id: 'conservacion', nombre: 'Montaje libre de ácido', nota: 'Para originales, grabados y fotos antiguas.', precio: 6000, tipos: ['obra', 'doble'], activo: true },
      { id: 'embalaje', nombre: 'Embalaje para traslado', nota: 'Esquineros y cartón corrugado.', precio: 3500, tipos: ['obra', 'doble', 'espejo', 'vidrio'], activo: true },
    ],
  };

  const CLAVE = 'cotizador-marcos:catalogo';
  const LISTAS = ['molduras', 'vidrios', 'espejos', 'paspartus', 'planchas', 'bordes', 'extras'];
  const copiar = (x) => JSON.parse(JSON.stringify(x));
  const esHex = (x) => /^#[0-9a-f]{6}$/i.test(x);

  // Convierte un valor al tipo del valor de referencia; si no sirve, queda la referencia.
  function ajustar(valor, ref, clave) {
    if (typeof ref === 'number') {
      const n = Number(valor);
      return valor !== '' && valor !== null && Number.isFinite(n) && n >= 0 ? n : ref;
    }
    if (typeof ref === 'boolean') return typeof valor === 'boolean' ? valor : ref;
    if (clave === 'color' || clave === 'acento') return esHex(valor) ? valor : ref;
    return typeof valor === 'string' ? valor.slice(0, 600) : ref;
  }

  // Deja cualquier catálogo (guardado o importado) con una forma segura de usar.
  function normalizar(entrada) {
    const base = copiar(CATALOGO_BASE);
    if (!entrada || typeof entrada !== 'object') return base;
    for (const grupo of ['negocio', 'reglas']) {
      for (const k of Object.keys(base[grupo])) {
        if (k === 'descuentos') continue;
        if (entrada[grupo] && k in entrada[grupo]) base[grupo][k] = ajustar(entrada[grupo][k], base[grupo][k], k);
      }
    }
    if (entrada.reglas && Array.isArray(entrada.reglas.descuentos)) {
      base.reglas.descuentos = entrada.reglas.descuentos
        .map((d) => ({ desde: Math.round(Number(d && d.desde)), pct: Number(d && d.pct) }))
        .filter((d) => d.desde >= 2 && d.pct > 0 && d.pct <= 100)
        .sort((a, b) => a.desde - b.desde);
    }
    for (const lista of LISTAS) {
      if (!Array.isArray(entrada[lista])) continue;
      const modelo = CATALOGO_BASE[lista][0];
      const usados = new Set();
      const filas = entrada[lista].filter((f) => f && typeof f === 'object').map((fila, i) => {
        const ref = CATALOGO_BASE[lista].find((r) => r.id === fila.id) || modelo;
        const limpia = {};
        for (const k of Object.keys(ref)) {
          if (k === 'tipos') limpia.tipos = Array.isArray(fila.tipos) ? fila.tipos.filter((t) => ['obra', 'doble', 'espejo', 'vidrio'].includes(t)) : [...ref.tipos];
          else limpia[k] = ajustar(fila[k], ref[k], k);
        }
        limpia.id = typeof fila.id === 'string' && fila.id && !usados.has(fila.id) ? fila.id : `${lista}-${i}-${Date.now().toString(36)}`;
        usados.add(limpia.id);
        return limpia;
      });
      // Siempre queda algo que ofrecer (los extras sí pueden quedar vacíos).
      if (filas.length || lista === 'extras') base[lista] = filas;
      if (lista !== 'extras' && !base[lista].some((f) => f.activo)) base[lista][0].activo = true;
    }
    return base;
  }

  function cargar() {
    try { return normalizar(JSON.parse(localStorage.getItem(CLAVE))); } catch { return copiar(CATALOGO_BASE); }
  }
  function guardar(cat) {
    try { localStorage.setItem(CLAVE, JSON.stringify(cat)); return true; } catch { return false; }
  }
  function restablecer() {
    try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
    return copiar(CATALOGO_BASE);
  }

  const api = { BASE: CATALOGO_BASE, CLAVE, LISTAS, normalizar, cargar, guardar, restablecer, copiar, esHex };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Catalogo = api;
})(globalThis);
