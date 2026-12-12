// node --test productos/cotizador-shower/tests/producto.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/producto.js');
const cfg = (x = {}) => ({ ...P.inicial, herraje: 'cromo', ...x });

test('corredera 140×190 de 8 mm: cada línea calculada a mano', () => {
  const r = P.calcular(cfg());
  // Dos vidrios de 73×190 = 2,774 m² × 74.000 = 205.276. Sellos (1,4 + 3,8) m × 6.500 = 33.800
  assert.deepEqual(r.lineas.map((l) => l.monto), [205300, 95000, 22000, 33800, 15000]);
  assert.equal(r.total, 371100);
});
test('el detalle siempre suma el valor unitario', () => {
  for (const t of P.cat.tipos) for (const [w, h, f] of t.frecuentes) for (const v of P.opciones('vidrio', { tipo: t.id })) for (const a of P.cat.acabados) {
    const r = P.calcular(cfg({ tipo: t.id, w, h, f: f || 80, vidrio: v.id, acabado: a.id, herraje: 'dorado', extras: ['instalacion', 'antisarro'] }));
    if (r.ok) assert.equal(r.lineas.reduce((s, x) => s + x.monto, 0), r.unitario);
  }
});
test('toda medida frecuente se puede fabricar en 8 mm', () => {
  for (const t of P.cat.tipos) for (const [w, h, f] of t.frecuentes) assert.ok(P.calcular(cfg({ tipo: t.id, w, h, f: f || 80 })).ok, `${t.id} ${w}`);
});
test('abatible: hasta 90 cm es una puerta; más ancho suma un paño fijo', () => {
  assert.equal(P.panos({ tipo: 'abatible', w: 90 }).length, 1);
  assert.deepEqual(P.panos({ tipo: 'abatible', w: 120 }).map((p) => p.w), [50, 70]);
});
test('el fondo solo importa en la esquina', () => {
  assert.equal(P.calcular(cfg({ f: NaN })).ok, true);
  assert.equal(P.calcular(cfg({ tipo: 'esquina', w: 90, f: NaN })).motivo, 'medida');
  assert.ok(P.calcular(cfg({ tipo: 'esquina', w: 100, f: 120, vidrio: 't10' })).total > P.calcular(cfg({ tipo: 'esquina', w: 100, f: 80, vidrio: 't10' })).total);
});
test('panel fijo no cobra tirador y 6 mm no se ofrece en abatible', () => {
  assert.ok(!P.calcular(cfg({ tipo: 'fijo', w: 90, h: 200 })).lineas.some((l) => /Tirador/.test(l.nombre)));
  assert.ok(!P.opciones('vidrio', { tipo: 'abatible' }).some((v) => v.id === 't6'));
});
