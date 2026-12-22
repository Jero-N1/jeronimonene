/* Flipbook: mismo libro del sitio anterior (StPageFlip, 52 páginas) */
(function () {
  'use strict';
  var J = window.JNT, $ = J.$, libro = $('libro'), caja = $('caja');
  var TOTAL = 52, FINAL = 26, pf = null;
  J.entrada();
  if (!window.St) return;

  // El libro ocupa lo que permita el alto; en celular, una página a la vez
  function lado() {
    var e = document.querySelector('.libro-escena'), alto = e.clientHeight - (J.horizontal ? innerHeight * 0.15 : 130);
    var doble = innerWidth > 640;
    return { doble: doble, l: Math.floor(Math.min(alto, doble ? innerWidth * (J.horizontal ? 0.36 : 0.44) : innerWidth - 32)) };
  }
  var m = lado();
  caja.style.setProperty('--libro', (m.doble ? m.l * 2 : m.l) + 'px');
  pf = new St.PageFlip(libro, {
    width: m.l, height: m.l, size: 'stretch', minWidth: m.doble ? 160 : Math.ceil(m.l * 0.6), maxWidth: 1100, minHeight: Math.min(m.l, 160), maxHeight: 1100,
    showCover: true, usePortrait: !m.doble, drawShadow: true, maxShadowOpacity: 0.32, flippingTime: J.quieto ? 1 : 850,
    mobileScrollSupport: true, swipeDistance: 24
  });
  var paginas = [];
  for (var i = 1; i <= TOTAL; i++) paginas.push(libro.dataset.img + 'page-' + ('0' + i).slice(-2) + '.jpg');
  pf.loadFromImages(paginas);

  function abierta(p) { return p <= 0 ? 0 : p >= TOTAL - 1 ? FINAL : Math.ceil(p / 2); }
  function pintar(p) {
    var a = abierta(p);
    $('cuenta').textContent = m.doble ? (a + 1) + ' / 27' : (p + 1) + ' / ' + TOTAL;
    $('anterior').disabled = p <= 0; $('siguiente').disabled = p >= TOTAL - 1;
    J.avance(m.doble ? a / FINAL : p / (TOTAL - 1));
    // Cerrado, el libro se centra; al abrirse, recupera su lugar
    caja.style.translate = !m.doble ? '' : a === 0 ? '-25% 0' : a === FINAL ? '25% 0' : '0 0';
  }
  pf.on('flip', function (e) { pintar(e.data); });
  pintar(0);
  if (!J.quieto) gsap.from(caja, { y: innerHeight * 0.9, duration: 1.35, delay: 0.1, ease: 'expo.out', clearProps: 'transform' });
  function pasar(d) {
    var p = pf.getCurrentPageIndex();
    if (d > 0 ? p >= TOTAL - 1 : p <= 0) return;
    if (m.doble) { var n = abierta(p) + d; caja.style.translate = n <= 0 ? '-25% 0' : n >= FINAL ? '25% 0' : '0 0'; }
    if (d > 0) pf.flipNext('bottom'); else pf.flipPrev('bottom');
  }
  $('siguiente').addEventListener('click', function () { pasar(1); });
  $('anterior').addEventListener('click', function () { pasar(-1); });
  addEventListener('keydown', function (e) {
    if ($('principal').inert) return;
    if (e.key === 'ArrowRight') pasar(1); else if (e.key === 'ArrowLeft') pasar(-1);
  });
  var espera; addEventListener('resize', function () {
    if (innerWidth === m.ancho) return;
    clearTimeout(espera); espera = setTimeout(function () { var n = lado(); if (n.doble !== m.doble) location.reload(); m = n; caja.style.setProperty('--libro', (m.doble ? m.l * 2 : m.l) + 'px'); pf.update(); }, 200);
  });
})();
