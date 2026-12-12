// node --test productos/cotizador-ventanas/tests/producto.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/producto.js');
const cfg = (x = {}) => ({ ...P.inicial, color: 'natural', ...x });

test('corredera 150×120 con termopanel: cada línea calculada a mano', () => {
  const r = P.calcular(cfg());
  // Marco 5,4 m + dos hojas de 75×120 (7,8 m) = 13,2 m; con 8 % de merma 14,256 m × 11.500 = 163.944
  // Vidrio 1,8 m² × 45.000 = 81.000. Herrajes 2 × 14.000. Fabricación 18.000
  assert.deepEqual(r.lineas.map((l) => l.monto), [163900, 81000, 28000, 18000]);
  assert.equal(r.total, 290900);
});
test('el detalle siempre suma el valor unitario, en todas las combinaciones que se pueden fabricar', () => {
  let n = 0;
  for (const t of P.cat.tipos) for (const [w, h] of t.frecuentes) {
    const c = cfg({ tipo: t.id, w, h, extras: ['instalacion', 'mosquitero', 'retiro'] });
    for (const d of P.opciones('diseno', c)) for (const l of P.opciones('linea', c)) for (const v of P.opciones('vidrio', c)) {
      const r = P.calcular({ ...c, diseno: d.id, linea: l.id, vidrio: v.id });
      if (!r.ok) continue;
      n++; assert.equal(r.lineas.reduce((s, x) => s + x.monto, 0), r.unitario);
    }
  }
  assert.ok(n > 60);
});
test('toda medida frecuente se puede fabricar con lo recomendado', () => {
  for (const t of P.cat.tipos) for (const [w, h] of t.frecuentes) {
    const c = cfg({ tipo: t.id, w, h }), s = (k) => P.opciones(k, c).find((x) => x.sugerido && x.sugerido.includes(t.id)).id;
    assert.ok(P.opciones('diseno', c).some((d) => P.calcular({ ...c, linea: s('linea'), vidrio: s('vidrio'), diseno: d.id }).ok), `${t.id} ${w}×${h}`);
  }
});
test('el ventanal solo ofrece vidrio de seguridad y no la línea básica', () => {
  const c = cfg({ tipo: 'ventanal' });
  assert.ok(P.opciones('vidrio', c).every((v) => v.seguridad));
  assert.ok(!P.opciones('linea', c).some((l) => l.id === 'basica'));
});
test('límites: termopanel en línea básica, hoja ancha y medida fuera de rango', () => {
  assert.equal(P.calcular(cfg({ linea: 'basica', w: 120 })).motivo, 'limite');
  assert.equal(P.calcular(cfg({ w: 300 })).motivo, 'limite');
  assert.equal(P.calcular(cfg({ w: 10 })).motivo, 'medida');
  assert.equal(P.calcular(cfg({ w: NaN })).motivo, 'medida');
});
test('área mínima, adicional con mínimo y descuento', () => {
  const r = P.calcular(cfg({ tipo: 'proyectante', diseno: 'p1', w: 60, h: 40, extras: ['instalacion'], cantidad: 6 }));
  assert.equal(r.lineas[1].monto, 18000);
  assert.equal(r.lineas.at(-1).monto, 35000);
  assert.equal(r.descuentoPct, 10);
  assert.equal(r.total, r.unitario * 6 - r.descuento);
});
