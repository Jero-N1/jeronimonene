/* ============================================
   Home v3: carga + hero
   1. Ráfaga: imágenes que suben una sobre otra dentro de una tarjeta
   2. La última se expande hasta ocupar el hero
   3. El nombre sale y entran navegación y rótulo
   4. El hero cambia de proyecto con el mismo gesto (sube desde abajo)
   ============================================ */
(function () {
  'use strict';

  var raiz = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var marco = $('marco'), rafaga = $('rafaga'), hero = $('hero');
  var cat = $('rotuloCat'), proy = $('rotuloProy');
  var laminas = Array.prototype.slice.call(document.querySelectorAll('.lamina'));
  var ui = document.querySelectorAll('[data-ui]');
  var velo = document.querySelector('[data-velo]');

  var RAFAGA = ['d1-habitacion', 'v1-cocina', 'd5-tayrona-ilustracion', 'd2-lounge-2', 'interwind-hero', 'v2-vivienda-rural-fachada'];
  var PAUSA = 4.6;       // segundos que se queda cada proyecto
  var CAMBIO = 1.25;     // duración del cambio

  if (!window.gsap) { raiz.classList.add('lista'); return; }
  var reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducido) return;  // hero fijo, sin carga ni cambios automáticos

  /* ---------- Utilidades ---------- */
  function lista(img) {
    if (img.decode) return img.decode().catch(function () {});
    return new Promise(function (ok) { if (img.complete) ok(); else img.onload = img.onerror = ok; });
  }
  function conLimite(promesa, ms) {
    return Promise.race([promesa, new Promise(function (ok) { setTimeout(ok, ms); })]);
  }
  function imagen(l) { return l.querySelector('img'); }

  /* ---------- Hero: cambio de proyecto ---------- */
  var actual = 0, espera = null, cambiando = false;

  function acercar(img) {
    gsap.fromTo(img, { scale: 1 }, { scale: 1.06, duration: PAUSA + CAMBIO * 2, ease: 'none', overwrite: true });
  }

  function cambiarTexto(el, texto, retraso) {
    gsap.timeline({ delay: retraso })
      .to(el, { yPercent: -105, duration: 0.45, ease: 'power3.in' })
      .add(function () { el.textContent = texto; })
      .fromTo(el, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' });
  }

  function programar() {
    if (espera) espera.kill();
    espera = gsap.delayedCall(PAUSA, siguiente);
  }

  function siguiente() {
    var n = (actual + 1) % laminas.length;
    var sale = laminas[actual], entra = laminas[n];
    if (cambiando) return;
    cambiando = true;
    // Nunca mostrar una foto a medio cargar
    conLimite(lista(imagen(entra)), 8000).then(function () {
      if (!imagen(entra).naturalWidth) { cambiando = false; programar(); return; }
      entra.classList.add('es-activa');
      gsap.set(entra, { zIndex: 3 });
      gsap.set(sale, { zIndex: 2 });
      acercar(imagen(entra));
      gsap.timeline({
        defaults: { duration: CAMBIO, ease: 'expo.inOut' },
        onComplete: function () {
          sale.classList.remove('es-activa');
          gsap.set([sale, sale.firstElementChild], { clearProps: 'transform' });
          actual = n; cambiando = false; programar();
        }
      })
        .fromTo(entra, { yPercent: 100 }, { yPercent: 0 }, 0)
        .fromTo(entra.firstElementChild, { yPercent: -70 }, { yPercent: 0 }, 0)
        .to(sale.firstElementChild, { yPercent: -18 }, 0)
        .add(function () { hero.href = entra.dataset.href; }, CAMBIO / 2);
      if (cat.textContent !== entra.dataset.cat) cambiarTexto(cat, entra.dataset.cat, 0.15);
      cambiarTexto(proy, entra.dataset.proyecto, 0.22);
    });
  }

  function arrancarHero() {
    acercar(imagen(laminas[actual]));
    programar();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) gsap.globalTimeline.pause(); else gsap.globalTimeline.resume();
  });
  // Con foco de teclado el enlace no cambia bajo los dedos
  hero.addEventListener('focus', function () { if (hero.matches(':focus-visible') && espera) espera.pause(); });
  hero.addEventListener('blur', function () { if (espera) espera.resume(); });

  /* ---------- Entrada corta (ya vio la carga en esta visita) ---------- */
  function entradaCorta() {
    gsap.set(ui, { yPercent: 110 });
    raiz.classList.add('lista');
    gsap.fromTo(marco, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' });
    gsap.to(ui, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.1, clearProps: 'transform' });
    arrancarHero();
  }

  /* ---------- Carga completa ---------- */
  function medirTarjeta() {
    var movil = innerWidth <= 760;
    var fw = marco.offsetWidth, fh = marco.offsetHeight;
    var tw = Math.min(movil ? innerWidth * 0.68 : innerWidth * 0.345, fw);
    var th = Math.min(movil ? innerWidth * 0.84 : innerHeight * 0.59, fh * 0.86);
    if (!movil) tw = Math.min(tw, th * 1.25);
    raiz.style.setProperty('--tw', tw + 'px');
    raiz.style.setProperty('--th', th + 'px');
    // El nombre mide apenas más que la tarjeta: al expandirse se completa
    var nombre = $('firmaNombre');
    raiz.style.setProperty('--tf', '100px');
    raiz.style.setProperty('--tf', (100 * tw * 1.012 / nombre.getBoundingClientRect().width) + 'px');
    return { fw: fw, fh: fh, tw: tw, th: th };
  }

  function cargaCompleta() {
    var fotos = RAFAGA.map(function (n) {
      var i = new Image(); i.alt = ''; i.src = 'img/reel/' + n + '.webp'; rafaga.appendChild(i); return i;
    });
    var primera = imagen(laminas[0]);
    var fuentes = document.fonts ? Promise.all([document.fonts.load('900 40px "Archivo Expanded"', 'JERÓNIMO'), document.fonts.load('400 40px "Space Mono"')]) : Promise.resolve();

    conLimite(Promise.all(fotos.concat(primera).map(lista).concat(fuentes)), 6000).then(function () {
      fotos = fotos.filter(function (f) { if (f.naturalWidth) return true; f.remove(); return false; });

      var nombre = $('firmaNombre');
      nombre.innerHTML = nombre.textContent.split('').map(function (c) { return '<span class="letra">' + c + '</span>'; }).join('');

      var m = medirTarjeta();
      var ix = (m.fw - m.tw) / 2, iy = (m.fh - m.th) / 2;
      // El recorte se escribe a mano en cada cuadro: el navegador abrevia
      // inset(a b a b) a dos valores y GSAP abriría un lado antes que el otro.
      var recorte = { p: 1 };
      function recortar() { marco.style.clipPath = 'inset(' + iy * recorte.p + 'px ' + ix * recorte.p + 'px)'; }
      var s0 = Math.min(1, Math.max(0.72, m.tw / m.fw, m.th / m.fh) + 0.01);
      var subida = (m.fh + m.th) / 2 - (1 - s0) / 2 * m.fh;
      var PASO = 0.17, tUltima = fotos.length * PASO, tAbre = tUltima + 0.85;

      gsap.set(ui, { yPercent: 110 });
      gsap.set(velo, { autoAlpha: 0 });
      recortar();
      gsap.set(laminas[0], { zIndex: 2, y: subida });
      gsap.set(primera, { scale: s0 });
      gsap.set(fotos, { yPercent: 101 });
      raiz.classList.add('lista');

      var tl = gsap.timeline({ onComplete: terminar });
      // 1. Ráfaga
      tl.to(fotos, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: PASO }, 0.15)
        .to(laminas[0], { y: 0, duration: 1, ease: 'expo.out' }, 0.15 + tUltima)
      // 2. Expansión
        .to(recorte, { p: 0, duration: 1.25, ease: 'expo.inOut', onUpdate: recortar }, tAbre)
        .to(primera, { scale: 1, duration: 1.25, ease: 'expo.inOut' }, tAbre)
      // 3. Sale el nombre, entra la interfaz
        .to('#firmaNombre .letra', { yPercent: -125, duration: 0.7, ease: 'power3.inOut', stagger: 0.028 }, tAbre + 1.12)
        .to('#firmaApellido', { yPercent: -125, duration: 0.7, ease: 'power3.inOut' }, tAbre + 1.2)
        .to(velo, { autoAlpha: 1, duration: 0.8, ease: 'none' }, tAbre + 1.3)
        .to(ui, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.06 }, tAbre + 1.5);

      function acelerar() { gsap.to(tl, { timeScale: 3.5, duration: 0.2 }); }
      var gestos = ['wheel', 'touchmove', 'keydown', 'resize'];
      gestos.forEach(function (g) { addEventListener(g, acelerar, { passive: true }); });

      function terminar() {
        gestos.forEach(function (g) { removeEventListener(g, acelerar); });
        marco.style.clipPath = '';
        gsap.set(laminas[0], { clearProps: 'transform' });
        gsap.set(ui, { clearProps: 'transform' });
        raiz.classList.remove('con-intro');
        rafaga.textContent = '';
        try { sessionStorage.setItem('jnt-intro', '1'); } catch (e) {}
        arrancarHero();
      }
    });
  }

  if (raiz.classList.contains('con-intro')) cargaCompleta(); else entradaCorta();
})();
