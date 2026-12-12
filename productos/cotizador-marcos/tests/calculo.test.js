// node --test productos/cotizador-marcos/tests/calculo.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/calculo.js');
const K = require('../js/catalogo.js');

const cat = K.normalizar(null);
const cfg = (x = {}) => ({ tipo: 'obra', w: 50, h: 70, moldura: 'roble', margen: 5, paspartu: 'blanco', vidrio: 'claro', espejo: 'espejo-4', plancha: 'inc-4', borde: 'pulido', perforaciones: 0, extras: [], cantidad: 1, ...x });

test('obra 50×70 con paspartú: cada línea calculada a mano', () => {
  const r = C.calcular(cfg(), cat);
  // Vidrio 60×80 = 0,48 m². Exterior 62,8×82,8 → perímetro 2,912 m; con 10 % de merma 3,2032 m
  assert.deepEqual(r.lineas.map((l) => l.monto), [28500, 8600, 10600, 4300, 9500]);
  assert.equal(r.total, 61500);
  assert.equal(r.medidas.exterior.w.toFixed(1), '62.8');
});
test('el detalle siempre suma el valor unitario', () => {
  for (const tipo of ['obra', 'doble', 'espejo', 'vidrio'])
    for (const w of [10, 33.3, 61, 90]) {
      const r = C.calcular(cfg({ tipo, w, h: 40, extras: ['embalaje', 'conservacion'] }), cat);
      assert.ok(r.ok);
      assert.equal(r.lineas.reduce((s, l) => s + l.monto, 0), r.unitario);
    }
});
test('doble vidrio cobra dos hojas, sin paspartú ni trasera', () => {
  const r = C.calcular(cfg({ tipo: 'doble' }), cat);
  assert.equal(r.lineas[1].monto, 17300);
  assert.ok(!r.lineas.some((l) => /Paspartú|Trasera/.test(l.nombre)));
});
test('vidrio a medida: área, canto y perforaciones', () => {
  const r = C.calcular(cfg({ tipo: 'vidrio', w: 100, h: 60, perforaciones: 2 }), cat);
  assert.deepEqual(r.lineas.map((l) => l.monto), [10200, 12800, 10000]);
  assert.equal(r.peso.toFixed(1), '6.0');
});
test('área mínima y cobro mínimo', () => {
  assert.equal(C.calcular(cfg({ tipo: 'vidrio', w: 10, h: 10 }), cat).lineas[0].monto, 2600);
  const caro = K.copiar(cat); caro.reglas.minimo = 50000;
  assert.equal(C.calcular(cfg({ w: 10, h: 10, margen: 0 }), caro).unitario, 50000);
});
test('descuento por cantidad usa el tramo más alto', () => {
  assert.equal(C.calcular(cfg({ cantidad: 4 }), cat).descuento, 0);
  assert.equal(C.calcular(cfg({ cantidad: 5 }), cat).descuentoPct, 5);
  const r = C.calcular(cfg({ cantidad: 10 }), cat);
  assert.equal(r.total, 553500);
});
test('medidas fuera de rango o que no caben no entregan precio', () => {
  assert.equal(C.calcular(cfg({ w: NaN }), cat).motivo, 'medida');
  assert.equal(C.calcular(cfg({ w: 251 }), cat).motivo, 'medida');
  assert.equal(C.calcular(cfg({ w: 115, h: 70, margen: 5 }), cat).motivo, 'limite'); // 125 cm supera el vidrio claro
  assert.equal(C.limiteHoja(cat.vidrios[0], 90, 120), '');                          // se puede girar la hoja
});
test('IVA: neto más IVA da el total', () => {
  assert.deepEqual(C.desglosarIva(119000, 19), { neto: 100000, iva: 19000 });
});
test('un catálogo importado dañado queda utilizable', () => {
  const n = K.normalizar({ negocio: { acento: 'red;x', nombre: 5 }, reglas: { iva: 'abc', descuentos: [{ desde: 0, pct: 5 }, null] }, molduras: [{ id: 'x', precio: -4, color: 'url(x)', activo: false }], vidrios: [] });
  assert.equal(n.negocio.acento, K.BASE.negocio.acento);
  assert.equal(n.reglas.iva, 19);
  assert.deepEqual(n.reglas.descuentos, []);
  assert.equal(n.molduras[0].precio, K.BASE.molduras[0].precio);
  assert.equal(n.molduras[0].activo, true);
  assert.equal(n.vidrios.length, 5);
});
