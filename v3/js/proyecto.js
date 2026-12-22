/* Página de proyecto: portada y recorrido lateral */
(function () {
  'use strict';
  var J = window.JNT, gsap = window.gsap, $ = J.$;
  var pista = $('pista'), rec = $('recorrido'), T = 0, ultimo = -1;
  var portada = document.querySelector('.portada-int'), imgs = J.todos('.cuadro');
  var sig = document.querySelector('.siguiente');

  if (J.horizontal) {
    var medir = function () {
      T = Math.max(0, pista.scrollWidth - innerWidth);
      rec.style.height = innerHeight + T + 'px';
      imgs.forEach(function (c) { c._x = c.offsetLeft; c._w = c.offsetWidth; c._img = c.querySelector('img'); });
      if (J.lenis) J.lenis.resize();
      ultimo = -1;
    };
    var pintar = function () {
      var x = J.limitar(J.lenis.scroll, 0, T);
      if (x === ultimo) return; ultimo = x;
      pista.style.transform = 'translate3d(' + -x + 'px,0,0)';
      portada.style.transform = 'translate3d(' + Math.min(x, innerWidth) * 0.28 + 'px,0,0)';
      imgs.forEach(function (c) {
        var d = (c._x + c._w / 2 - x - innerWidth / 2) / innerWidth;
        if (Math.abs(d) < 1.3) c._img.style.transform = 'translate3d(' + -d * 3.4 + '%,0,0)';
      });
      J.avance(T ? x / T : 1);
    };
    medir(); addEventListener('resize', medir); document.fonts.ready.then(medir);
    document.addEventListener('idioma', medir);
    gsap.ticker.add(pintar);
    addEventListener('keydown', function (e) {
      if (e.target.closest('input,textarea') || $('principal').inert) return;
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); J.irAY(J.limitar(J.lenis.targetScroll + d * innerWidth * 0.6, 0, T)); }
    });
    // Con teclado, el foco lleva el recorrido hasta el enlace
    sig.addEventListener('focus', function () { if (sig.matches(':focus-visible')) J.irAY(T); });
    $('principal').addEventListener('scroll', function (e) { e.target.scrollLeft = 0; }, true);
  }

  sig.addEventListener('click', function (e) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var f = sig.querySelector('.foto');
    J.salirConFoto(f.querySelector('img'), f.getBoundingClientRect(), sig.href);
  });

  J.entrada();
  if (!J.quieto && !document.documentElement.classList.contains('desde-foto')) J.descubrir($('portada'), 1.2, 0.05);
  if (!J.quieto) gsap.fromTo('#portada img', { scale: 1 }, { scale: 1.04, duration: 9, ease: 'sine.out' });

  // Para que la galería sepa de dónde vuelve y si la portada estaba a la vista
  addEventListener('pagehide', function () {
    J.guardar('jnt-desde', location.pathname.split('/').pop().replace('.html', ''));
    J.guardar('jnt-portada', (J.horizontal ? J.lenis.scroll < innerWidth * 0.4 : scrollY < 200) ? '1' : '');
  });
})();
