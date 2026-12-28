/* ============================================
   Común a todas las páginas: scroll suave, idioma,
   contacto y transiciones entre páginas
   ============================================ */
(function () {
  'use strict';
  var raiz = document.documentElement, gsap = window.gsap;
  var $ = function (id) { return document.getElementById(id); };
  var todos = function (s, en) { return Array.prototype.slice.call((en || document).querySelectorAll(s)); };
  var quieto = raiz.classList.contains('quieto'), horizontal = raiz.classList.contains('horizontal');
  var esHome = document.body.classList.contains('home');
  var J = window.JNT = { $: $, todos: todos, quieto: quieto, horizontal: horizontal, esHome: esHome };

  J.guardar = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} };
  J.leer = function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  J.lista = function (img) {
    if (img.decode) return img.decode().catch(function () {});
    return new Promise(function (ok) { if (img.complete) ok(); else img.onload = img.onerror = ok; });
  };
  J.conLimite = function (promesa, ms) {
    return Promise.race([promesa, new Promise(function (ok) { setTimeout(ok, ms); })]);
  };
  J.limitar = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // El diseño cambia de lateral a vertical: se recarga para medir desde cero
  ['(min-width: 900px) and (min-height: 560px)', '(prefers-reduced-motion: reduce)'].forEach(function (m) {
    matchMedia(m).addEventListener('change', function () { location.reload(); });
  });

  /* ---------- Scroll suave ---------- */
  if (!quieto && window.Lenis) {
    J.lenis = new window.Lenis({ autoRaf: false, lerp: 0.1, gestureOrientation: horizontal ? 'both' : 'vertical' });
    gsap.ticker.add(function (t) { J.lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  J.irAY = function (y, directo) {
    if (J.lenis) J.lenis.scrollTo(y, { immediate: !!directo, duration: 1.4, easing: function (t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; } });
    else scrollTo(0, y);
  };

  /* ---------- Idioma ---------- */
  function leerIdioma() { try { return localStorage.getItem('jnt-idioma') || 'es'; } catch (e) { return 'es'; } }
  J.idioma = leerIdioma();
  J.ponerIdioma = function (l) {
    J.idioma = l; raiz.lang = l;
    try { localStorage.setItem('jnt-idioma', l); } catch (e) {}
    todos('[data-en]').forEach(function (el) {
      if (el.dataset.es === undefined) el.dataset.es = el.textContent;
      var t = l === 'en' ? el.dataset.en : el.dataset.es;
      el.textContent = t;
      if (el.classList.contains('rodillo')) el.dataset.texto = t;
      if (el.hasAttribute('data-letras')) partir(el);
    });
    todos('[data-en-label]').forEach(function (el) {
      if (!el.dataset.esLabel) el.dataset.esLabel = el.getAttribute('aria-label');
      el.setAttribute('aria-label', l === 'en' ? el.dataset.enLabel : el.dataset.esLabel);
    });
    todos('[data-idioma]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.idioma === l ? 'true' : 'false'); });
    document.dispatchEvent(new CustomEvent('idioma', { detail: l }));
  };
  function partir(el) {
    el.innerHTML = el.textContent.split('').map(function (c) { return '<span class="letra">' + c + '</span>'; }).join('');
  }
  J.partir = partir;
  todos('[data-idioma]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.idioma === J.idioma) return;
      if (quieto) { J.ponerIdioma(b.dataset.idioma); return; }
      var caja = $('principal');
      gsap.to(caja, { opacity: 0, duration: 0.2, onComplete: function () {
        J.ponerIdioma(b.dataset.idioma);
        gsap.to(caja, { opacity: 1, duration: 0.45, clearProps: 'opacity' });
      } });
    });
  });
  J.ponerIdioma(J.idioma);

  /* ---------- Contacto ----------
     Una sola página roja con dos formas de llegar:
     - clic en CONTACTO: crece desde esa palabra
     - final de la galería (home de escritorio): es la última tarjeta y crece con el scroll */
  var panel = $('contacto'), cerrar = $('cerrarContacto'), titulo = $('contactoTitulo');
  var enFlujo = esHome && !horizontal;       // en celular es la última sección de la home
  var clic = 0, tarjeta = null, origen = null, foco = null, completo = false, letrasFuera = false, centrado = 0;
  var resto = [$('barra'), $('principal'), $('pie')];
  if (!enFlujo) panel.classList.add('panel');

  function letras(mostrar) {
    if (quieto || mostrar === !letrasFuera) return;
    letrasFuera = !mostrar;
    var l = panel.querySelectorAll('.letra');
    gsap.killTweensOf(l);
    if (mostrar) gsap.to(l, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.025 });
    else gsap.set(l, { yPercent: 115 });
  }
  // En la tarjeta el título va apilado y centrado (JUNTOS debajo); en la página, en una línea
  var t1 = titulo.querySelector('.c-1'), t2 = titulo.querySelector('.c-2'), pila = null;
  function medirContacto() {
    var guardado = [titulo.style.transform, t1.style.transform, t2.style.transform];
    titulo.style.transform = t1.style.transform = t2.style.transform = '';
    var W = panel.offsetWidth, abajo = t1.offsetTop + t1.offsetHeight - t2.offsetTop;
    pila = horizontal ? { x1: W / 2 - (t1.offsetLeft + t1.offsetWidth / 2), x2: W / 2 - (t2.offsetLeft + t2.offsetWidth / 2), y2: abajo } : null;
    centrado = panel.offsetHeight / 2 - (titulo.offsetTop + titulo.offsetHeight / 2) - (pila ? abajo / 2 : 0);
    titulo.style.transform = guardado[0]; t1.style.transform = guardado[1]; t2.style.transform = guardado[2];
  }
  // JUNTOS primero se corre a su lado y luego sube a la línea, para no cruzar TRABAJEMOS
  function apilar(q) {
    if (!pila || q <= 0) { t1.style.transform = t2.style.transform = ''; return; }
    var suave = function (v) { v = J.limitar(v, 0, 1); return 0.5 - Math.cos(Math.PI * v) / 2; };
    var qx = 1 - suave((1 - q) / 0.6), qy = 1 - suave((1 - q - 0.4) / 0.6);
    t1.style.transform = 'translate3d(' + pila.x1 * qx + 'px,0,0)';
    t2.style.transform = 'translate3d(' + pila.x2 * qx + 'px,' + pila.y2 * qy + 'px,0)';
  }
  function pintarPanel() {
    var visible = clic > 0 || !!tarjeta, e = clic > 0 ? clic : tarjeta ? tarjeta.e : 0, st = panel.style;
    if (clic > 0) {
      var q = 1 - clic;
      st.transform = ''; titulo.style.transform = ''; apilar(0);
      st.clipPath = q ? 'inset(' + origen.t * q + 'px ' + origen.d * q + 'px ' + origen.b * q + 'px ' + origen.i * q + 'px)' : '';
    } else if (tarjeta) {
      // La tarjeta llega hasta el centro de la pantalla y ahí se queda: se alarga y crece desde el centro
      var w = tarjeta.w === undefined ? 1 : tarjeta.w, q = 1 - J.limitar((e - 0.4) / 0.55, 0, 1);
      st.clipPath = w < 1 ? 'inset(0px ' + (1 - w) / 2 * panel.offsetWidth + 'px)' : '';
      st.transform = e < 1 ? 'translate3d(' + (Math.max(tarjeta.x + w * panel.offsetWidth * tarjeta.s / 2, panel.offsetWidth / 2) - panel.offsetWidth * tarjeta.s / 2) + 'px,' + tarjeta.y + 'px,0) scale(' + tarjeta.s + ')' : '';
      titulo.style.transform = 'translateY(' + ((centrado + (pila ? pila.y2 / 2 : 0)) * (1 - e) - (pila ? pila.y2 / 2 * q : 0)) + 'px)';   // de tarjeta: solo el título, centrado
      apilar(q);
    }
    panel.classList.toggle('activo', visible);
    letras(clic > 0 ? clic > 0.35 : visible);
    panel.classList.toggle('dibujado', e > 0.72);
    var ahora = e > 0.985;
    if (ahora !== completo || panel.inert === undefined) {
      completo = ahora;
      panel.classList.toggle('completo', completo);
      resto.forEach(function (r) { r.inert = completo; });
    }
    panel.inert = !completo;
  }
  // La home avisa dónde va la tarjeta: {x, y, s: escala, e: avance 0-1} o null
  J.tarjetaContacto = function (t) { tarjeta = t; if (!clic) pintarPanel(); };
  J.medirContacto = medirContacto;

  J.abrirContacto = function (desde) {
    if (enFlujo) { J.irAY(panel.offsetTop); return; }
    if (tarjeta && J.finContacto) { J.irAY(J.finContacto()); return; }   // ya se ve la tarjeta: que crezca
    if (clic) return;
    foco = document.activeElement;
    var r = (desde && desde.getBoundingClientRect ? desde : document.querySelector('.barra [data-contacto]')).getBoundingClientRect();
    origen = { t: r.top, d: innerWidth - r.right, b: innerHeight - r.bottom, i: r.left };
    if (J.lenis) J.lenis.stop();
    animarClic(1, function () { cerrar.focus({ preventScroll: true }); });
  };
  function animarClic(a, fin) {
    var p = { v: clic };
    gsap.to(p, { v: a, duration: quieto ? 0 : 1.15, ease: 'expo.inOut', onUpdate: function () { clic = p.v; pintarPanel(); },
      onComplete: function () { clic = a; pintarPanel(); if (fin) fin(); } });
  }
  J.cerrarContacto = function () {
    if (!clic) { if (tarjeta && J.finGaleria) J.irAY(J.finGaleria()); return; }
    if (location.hash === '#contacto') history.replaceState(null, '', location.pathname + location.search);
    animarClic(0, function () {
      if (J.lenis) J.lenis.start();
      if (foco && foco.focus) foco.focus({ preventScroll: true });
      foco = null;
    });
  };
  if (enFlujo) {
    if (!quieto) {
      letras(false);
      new IntersectionObserver(function (e) { letras(e[0].isIntersecting); panel.classList.toggle('dibujado', e[0].isIntersecting); }, { rootMargin: '0px 0px -30% 0px' }).observe(panel);
      // En celular también se ensancha hasta los bordes al llegar
      var ensanchar = function () {
        var q = J.limitar(panel.getBoundingClientRect().top / innerHeight, 0, 1);
        panel.style.clipPath = 'inset(0px ' + 16 * q + 'px)';
      };
      addEventListener('scroll', ensanchar, { passive: true }); ensanchar();
    }
  } else {
    letras(false); medirContacto(); pintarPanel();
    addEventListener('resize', medirContacto); document.fonts.ready.then(medirContacto);
    document.addEventListener('idioma', function () { letrasFuera = false; if (!completo) letras(false); medirContacto(); pintarPanel(); });
  }
  cerrar.addEventListener('click', function () { J.cerrarContacto(); });
  // El nombre de la barra roja hace lo mismo que CERRAR; en celular (sin panel) sube a la galería
  $('marcaContacto').addEventListener('click', function () {
    var g = $('galeria');
    if (enFlujo && g) J.irAY(g.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(raiz).getPropertyValue('--barra')) || 0));
    else J.cerrarContacto();
  });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && completo) J.cerrarContacto(); });
  todos('[data-contacto]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); J.abrirContacto(a); }); });
  if (location.hash === '#contacto' && !raiz.classList.contains('con-intro')) setTimeout(J.abrirContacto, 500);

  /* ---------- Formulario ----------
     FormSubmit reenvía cada mensaje a tu correo, sin servidor propio.
     El primer envío desde el sitio llega como un correo de activación. */
  var form = $('formulario'), enviarTexto = $('enviarTexto'), aviso = $('aviso'), DESTINO = 'jernen302@gmail.com';
  var TXT = {
    es: { enviar: 'ENVIAR', enviando: 'ENVIANDO', enviado: 'ENVIADO', ok: 'Gracias. Te respondo pronto.', mal: 'No se pudo enviar. Escríbeme a ' },
    en: { enviar: 'SEND', enviando: 'SENDING', enviado: 'SENT', ok: 'Thank you. I’ll reply soon.', mal: 'It could not be sent. Write to ' }
  };
  function estado(k) { enviarTexto.textContent = TXT[J.idioma][k]; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, boton = form.querySelector('[type=submit]');
    if (f._honey.value) return;
    var servicios = todos('[name=servicio]:checked', form).map(function (c) { return c.value; }).join(', ');
    boton.disabled = true; estado('enviando'); aviso.textContent = '';
    fetch('https://formsubmit.co/ajax/' + DESTINO, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: f.name.value, email: f.email.value, Servicio: servicios || 'Sin especificar', Mensaje: f.message.value, _subject: 'Portafolio: mensaje de ' + f.name.value, _template: 'table' })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (String(d.success) !== 'true') throw new Error(d.message);
      form.reset(); estado('enviado'); aviso.textContent = TXT[J.idioma].ok;
      setTimeout(function () { estado('enviar'); boton.disabled = false; }, 6000);
    }).catch(function () {
      // Lo escrito se conserva y queda el correo directo como alternativa
      estado('enviar'); boton.disabled = false;
      aviso.textContent = TXT[J.idioma].mal;
      var a = document.createElement('a'); a.textContent = DESTINO;
      a.href = 'mailto:' + DESTINO + '?subject=' + encodeURIComponent('Proyecto: ' + f.name.value) + '&body=' + encodeURIComponent((servicios ? servicios + '\n\n' : '') + f.message.value);
      aviso.appendChild(a);
    });
  });

  /* ---------- Transiciones entre páginas ---------- */
  function limpiarSalida() {
    todos('.viaje,.cubre').forEach(function (n) { n.remove(); });
    gsap.set([$('principal')], { clearProps: 'opacity,transform' });
    saliendo = false;
  }
  var saliendo = false;
  function normal(e, a) { return !(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank'); }

  // Salida simple: el contenido sube y se va; barra y pie se quedan
  J.salir = function (href) {
    if (saliendo) return; saliendo = true;
    if (quieto) { location.href = href; return; }
    gsap.to($('principal'), { opacity: 0, y: -24, duration: 0.4, ease: 'power2.in', onComplete: function () { location.href = href; } });
  };

  // Rectángulo que ocuparía la foto completa (sin el recorte de object-fit)
  function fotoCompleta(img) {
    var b = img.getBoundingClientRect(), r = img.naturalWidth / img.naturalHeight;
    var w = b.width / b.height > r ? b.width : b.height * r, h = w / r;
    return { x: b.left + (b.width - w) / 2, y: b.top + (b.height - h) / 2, w: w, h: h };
  }
  // Foto que viaja entre su tarjeta y la portada del proyecto. p: 0 = tarjeta, 1 = portada
  function montarViaje(img, marco) {
    var viaje = document.createElement('div'), copia = new Image();
    viaje.className = 'viaje'; copia.src = img.currentSrc || img.src;
    var a = fotoCompleta(img), r = a.w / a.h;
    viaje.appendChild(copia); document.body.appendChild(viaje);
    var v = viaje.getBoundingClientRect();
    var fw = v.width / v.height > r ? v.width : v.height * r, fh = fw / r;
    var b = { x: (v.width - fw) / 2, y: (v.height - fh) / 2 };
    copia.style.width = fw + 'px'; copia.style.height = fh + 'px';
    var de = { t: marco.top - v.top, d: v.right - marco.right, a: v.bottom - marco.bottom, i: marco.left - v.left };
    return { nodo: viaje, pintar: function (p) {
      var q = 1 - p, s = (a.w / fw) * q + p;
      viaje.style.clipPath = 'inset(' + de.t * q + 'px ' + de.d * q + 'px ' + de.a * q + 'px ' + de.i * q + 'px)';
      copia.style.transform = 'translate(' + ((a.x - v.left) * q + b.x * p) + 'px,' + ((a.y - v.top) * q + b.y * p) + 'px) scale(' + s + ')';
    } };
  }
  // Ida: la imagen crece hasta la portada de la página siguiente
  J.salirConFoto = function (img, marco, href) {
    if (saliendo) return;
    if (quieto || !img.naturalWidth) { J.salir(href); return; }
    saliendo = true;
    var cubre = document.createElement('div'), grande = new Image(), p = { v: 0 };
    cubre.className = 'cubre'; document.body.appendChild(cubre); grande.src = img.src;
    var viaje = montarViaje(img, marco); viaje.pintar(0);
    if (J.lenis) J.lenis.stop();
    gsap.to(cubre, { opacity: 1, duration: 0.45, ease: 'power1.out' });
    var llegada = new Promise(function (ok) { gsap.to(p, { v: 1, duration: 1.05, ease: 'expo.inOut', onUpdate: function () { viaje.pintar(p.v); }, onComplete: ok }); });
    J.guardar('jnt-paso', href.split('/').pop());
    Promise.all([llegada, J.conLimite(J.lista(grande), 2500)]).then(function () { location.href = href; });
  };
  // Vuelta: la portada se encoge hasta su tarjeta
  J.volverConFoto = function (img, marco, fin) {
    var viaje = montarViaje(img, marco), p = { v: 1 }; viaje.pintar(1);
    gsap.to(p, { v: 0, duration: 1.15, ease: 'expo.inOut', onUpdate: function () { viaje.pintar(p.v); }, onComplete: function () { fin(); viaje.nodo.remove(); } });
  };
  // Descubre un bloque de abajo hacia arriba
  J.descubrir = function (el, dur, retraso) {
    var p = { v: 1 }; el.style.clipPath = 'inset(100% 0px 0px)';
    gsap.to(p, { v: 0, duration: dur || 1.2, delay: retraso || 0, ease: 'expo.inOut', onUpdate: function () { el.style.clipPath = 'inset(' + p.v * 100 + '% 0px 0px)'; }, onComplete: function () { el.style.clipPath = ''; } });
  };
  addEventListener('pageshow', function (e) { if (e.persisted) { limpiarSalida(); if (J.lenis) J.lenis.start(); if (J.alVolver) J.alVolver(); } });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || !normal(e, a)) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || a.hasAttribute('data-contacto')) return;
    if (u.pathname === location.pathname && (u.hash || esHome)) return;   // lo resuelve la home
    if (u.protocol.indexOf('http')) return;
    e.preventDefault(); J.salir(a.href);
  });
  // Adelantar la página al pasar el cursor
  document.addEventListener('pointerover', function (e) {
    var a = e.target.closest && e.target.closest('a[href*=".html"]');
    if (!a || a.dataset.lista || new URL(a.href).origin !== location.origin) return;
    a.dataset.lista = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
  });

  /* ---------- Entrada común ---------- */
  J.entrada = function () {
    if (quieto) return;
    var ui = document.querySelectorAll('[data-ui]');
    var dentro = J.leer('jnt-dentro');        // ya navegaba el sitio: la barra no se vuelve a animar
    var mover = todos('[data-ui]').filter(function (n) { return !(dentro && n.closest('.barra,.pie')); });
    gsap.set(mover, { yPercent: 110 });
    raiz.classList.add('lista');
    gsap.to(mover, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.05, delay: 0.1, clearProps: 'transform' });
    J.guardar('jnt-dentro', '1');
    return ui;
  };
  J.avance = function (p) { var a = $('avance'); if (a) a.style.transform = 'scaleX(' + p + ')'; };

  /* Fotos y textos que entran durante el recorrido (lateral o vertical) */
  if (!quieto) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { (x.target._ver || x.target).classList.add('visto'); io.unobserve(x.target); } });
    }, { rootMargin: horizontal ? '0px -7% 0px 0px' : '0px 0px -12% 0px' });
    // Se observa el contenedor: un elemento recortado por completo no se cruza con nada
    todos((horizontal ? '' : '.tarjeta .foto,') + '.cuadro .foto,.apoyo,.siguiente .foto').forEach(function (f) {
      var s = document.createElement('span'); s.className = 'por-ver'; s.style.cssText = 'display:block;height:100%;overflow:hidden';
      s.appendChild(f.firstElementChild); f.appendChild(s); f._ver = s; io.observe(f);
    });
    todos('.bloque > h1,.bloque > .datos,.bloque > p,.cuadro figcaption,.sig-texto,.legal-sec').forEach(function (n) { n.classList.add('sube'); io.observe(n); });
  }
})();
