/* Datos del negocio: los mismos para marcos, ventanas y shower doors, que comparten una sola cotización.
   Son los valores de partida; lo que se cambie en el panel (cotizador-marcos/taller.html) los reemplaza en los tres.
   Con `whatsapp` vacío es una demostración y el botón escribe a Luis Design. */
(function (raiz) {
  'use strict';
  const datos = {
    nombre: 'Tu vidriería',
    bajada: 'Marcos, ventanas y shower doors a medida',
    whatsapp: '',
    correo: '',
    direccion: '',
    acento: '#1d4f73',
    vigencia: 15, // días
    condiciones: 'Valores referenciales. Se inicia el trabajo con un abono del 50 %.',
  };
  if (typeof module === 'object' && module.exports) module.exports = datos;
  else raiz.Negocio = datos;
})(globalThis);
