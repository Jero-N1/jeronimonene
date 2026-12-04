// ============================================
// Portafolio — interactividad compartida
// ============================================

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Menú global de pantalla completa ---------- */
  var menuToggle = document.getElementById('fnToggle');
  var menuClose = document.getElementById('menuClose');
  var menu = document.getElementById('portfolioMenu');
  var menuItems = menu ? menu.querySelectorAll('.menu-wordmark, .menu-contact, .menu-close, .menu-primary-link, .menu-project-card, .portfolio-menu-footer > *') : [];
  var menuTopItems = menu ? menu.querySelectorAll('.menu-wordmark, .menu-contact, .menu-close') : [];
  var menuLinks = menu ? menu.querySelectorAll('.menu-primary-link') : [];
  var menuProjects = menu ? menu.querySelectorAll('.menu-project-card') : [];
  var menuFooterItems = menu ? menu.querySelectorAll('.portfolio-menu-footer > *') : [];
  var menuOpen = false, menuTimeline = null, previousFocus = null, previousBodyOverflow = '', previousRootOverflow = '';
  var menuMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function setMenuExpanded(expanded) {
    if (!menuToggle) return;
    menuToggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', expanded ? 'Cerrar menú' : 'Abrir menú');
  }
  function closePortfolioMenu(restoreFocus) {
    if (!menu || !menuOpen) return;
    menuOpen = false; setMenuExpanded(false);
    if ((menuMotion && menuMotion.matches) || !window.gsap) {
      menu.hidden = true; menu.classList.remove('is-open'); menu.style.clipPath = ''; document.body.style.overflow = previousBodyOverflow; document.documentElement.style.overflow = previousRootOverflow;
      if (restoreFocus && previousFocus && previousFocus.focus) previousFocus.focus();
      return;
    }
    if (menuTimeline) menuTimeline.kill();
    menuTimeline = window.gsap.timeline({ onComplete: function () {
      menu.hidden = true; menu.classList.remove('is-open'); menu.style.clipPath = ''; document.body.style.overflow = previousBodyOverflow; document.documentElement.style.overflow = previousRootOverflow;
      if (restoreFocus && previousFocus && previousFocus.focus) previousFocus.focus();
    }});
    menuTimeline.to(menuFooterItems, { autoAlpha: 0, y: 16, duration: 0.14, stagger: 0.015, ease: 'power1.in' });
    menuTimeline.to(menuProjects, { autoAlpha: 0, y: 12, duration: 0.14, stagger: 0.018, ease: 'power1.in' }, '-=0.1');
    menuTimeline.to(menuLinks, { autoAlpha: 0, y: -10, duration: 0.14, stagger: 0.014, ease: 'power1.in' }, '-=0.1');
    menuTimeline.to(menuTopItems, { autoAlpha: 0, y: -14, duration: 0.14, stagger: 0.018, ease: 'power1.in' }, '-=0.1');
    menuTimeline.to(menu, { clipPath: 'inset(0 0 100% 0 round 0 0 24px 24px)', duration: 0.32, ease: 'power3.inOut' }, '-=0.08');
  }
  function openPortfolioMenu() {
    if (!menu || menuOpen) return;
    menuOpen = true; previousFocus = document.activeElement;
    previousBodyOverflow = document.body.style.overflow; previousRootOverflow = document.documentElement.style.overflow; document.body.style.overflow = 'hidden'; document.documentElement.style.overflow = 'hidden';
    menu.hidden = false; menu.classList.add('is-open'); setMenuExpanded(true);
    if ((menuMotion && menuMotion.matches) || !window.gsap) {
      menu.style.clipPath = 'none';
      menuItems.forEach(function (item) { item.style.opacity = '1'; item.style.visibility = 'visible'; item.style.transform = 'none'; });
    } else {
      if (menuTimeline) menuTimeline.kill();
      window.gsap.set(menu, { clipPath: 'inset(0 0 100% 0 round 0 0 24px 24px)', transformOrigin: 'top center' });
      window.gsap.set(menuTopItems, { autoAlpha: 0, y: -14 });
      window.gsap.set(menuLinks, { autoAlpha: 0, y: 12 });
      window.gsap.set(menuProjects, { autoAlpha: 0, y: 16 });
      window.gsap.set(menuFooterItems, { autoAlpha: 0, y: 14 });
      menuTimeline = window.gsap.timeline();
      menuTimeline.to(menu, { clipPath: 'inset(0 0 0% 0 round 0)', duration: 0.42, ease: 'power4.out' });
      menuTimeline.to(menuTopItems, { autoAlpha: 1, y: 0, duration: 0.26, stagger: 0.035, ease: 'power3.out' }, '-=0.23');
      menuTimeline.to(menuLinks, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.045, ease: 'power3.out' }, '-=0.1');
      menuTimeline.to(menuProjects, { autoAlpha: 1, y: 0, duration: 0.34, stagger: 0.055, ease: 'power3.out' }, '-=0.21');
      menuTimeline.to(menuFooterItems, { autoAlpha: 1, y: 0, duration: 0.26, stagger: 0.035, ease: 'power3.out' }, '-=0.19');
    }
    if (menuClose) menuClose.focus();
  }
  if (menuToggle) menuToggle.addEventListener('click', function () { if (menuOpen) closePortfolioMenu(false); else openPortfolioMenu(); });
  if (menuClose) menuClose.addEventListener('click', function () { closePortfolioMenu(true); });
  if (menu) {
    menu.addEventListener('click', function (event) { if (event.target === menu) closePortfolioMenu(true); });
    menu.querySelectorAll('a').forEach(function (link) { link.addEventListener('click', function () { closePortfolioMenu(false); }); });
    menu.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { event.preventDefault(); closePortfolioMenu(true); return; }
      if (event.key !== 'Tab') return;
      var focusable = Array.prototype.slice.call(menu.querySelectorAll('a[href],button:not([disabled])'));
      if (!focusable.length) return;
      var first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
  }
  /* ---------- Hotspots interactivos (si existen en la página) ---------- */
  var hotspots = document.querySelectorAll('.hotspot');
  var bubbles = document.querySelectorAll('.bubble');
  if (hotspots.length) {
    function closeAllBubbles() {
      hotspots.forEach(function (h) { h.classList.remove('active'); });
      bubbles.forEach(function (b) { b.classList.remove('show'); });
    }
    hotspots.forEach(function (hotspot) {
      hotspot.addEventListener('click', function (e) {
        e.stopPropagation();
        var targetId = hotspot.getAttribute('data-bubble');
        var bubble = document.getElementById(targetId);
        var isOpen = bubble && bubble.classList.contains('show');
        closeAllBubbles();
        if (bubble && !isOpen) {
          bubble.classList.add('show');
          hotspot.classList.add('active');
        }
      });
    });
    document.addEventListener('click', closeAllBubbles);
    bubbles.forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); });
    });
  }

  /* ---------- Reveal on scroll: se repite cada vez que entra/sale de la vista ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ============================================
     LANDING INMERSIVO (solo index.html)
     ============================================ */

  var floatingNav = document.getElementById('floatingNav');
  if (floatingNav) {

    var fnToggle = document.getElementById('fnToggle');
    var fnLinks = document.getElementById('fnLinks');
    if (fnToggle && fnLinks) {
      fnToggle.addEventListener('click', function () {
        fnLinks.classList.toggle('open');
        fnToggle.setAttribute('aria-expanded', fnLinks.classList.contains('open') ? 'true' : 'false');
      });
    }

    // #inicio existe solo en index.html. En páginas interiores (proyecto, trabajo)
    // usamos .pd-hero si existe, y el nav queda visible desde el inicio (no oculto).
    var hero = document.getElementById('inicio');
    var heroEl = hero || document.querySelector('.pd-hero');
    var alwaysVisible = !hero;

    if (hero) {
      var heroImages = hero.querySelectorAll('.hi-bg');
      var heroTitle = document.getElementById('heroProjectTitle');
      var heroSlides = [
        { src: 'img/d1-restaurante-bahia-aerea.jpg', title: 'Restaurante Bahía' },
        { src: 'img/d2-studio.jpg', title: 'Studio Pilates' },
        { src: 'img/d3-sol-fernandez-salon.jpg', title: 'Sol Fernández' },
        { src: 'img/d4-enea-habitaciones.jpg', title: 'Complejo residencial La Enea' },
        { src: 'img/d5-tayrona-ilustracion.jpg', title: 'Pabellón Tayrona' },
        { src: 'img/v1-renovacion-vivienda-sala.jpg', title: 'Renovación de vivienda' },
        { src: 'img/v2-vivienda-rural-fachada.jpg', title: 'Vivienda rural' }
      ];
      var heroSlideIndex = 0;
      var heroActiveLayer = 0;
      var heroSlideLoading = false;
      var reducedHeroMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (heroImages.length > 1 && !reducedHeroMotion) {
        var preloadHeroSlide = new Image();
        preloadHeroSlide.src = heroSlides[1].src;

        window.setInterval(function () {
          if (heroSlideLoading) return;
          heroSlideLoading = true;
          var nextIndex = (heroSlideIndex + 1) % heroSlides.length;
          var incoming = heroImages[1 - heroActiveLayer];
          var outgoing = heroImages[heroActiveLayer];
          var finishedLoading = false;

          function dissolveHeroSlide() {
            if (finishedLoading) return;
            finishedLoading = true;
            incoming.onload = null;
            incoming.onerror = null;
            if (window.gsap) {
              window.gsap.killTweensOf([incoming, outgoing]);
              if (heroTitle) {
                window.gsap.killTweensOf(heroTitle);
                window.gsap.to(heroTitle, { autoAlpha: 0, y: 4, duration: 0.18, delay: 0.5, ease: 'power2.in', onComplete: function () {
                  heroTitle.textContent = heroSlides[nextIndex].title;
                  window.gsap.fromTo(heroTitle, { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power3.out' });
                }});
              }
              window.gsap.set(incoming, { opacity: 0 });
              window.gsap.to(incoming, { opacity: 1, duration: 1.05, ease: 'power1.inOut' });
              window.gsap.to(outgoing, {
                opacity: 0,
                duration: 1.05,
                ease: 'power1.inOut',
                onComplete: function () {
                  outgoing.classList.remove('is-active');
                  outgoing.style.removeProperty('opacity');
                  incoming.classList.add('is-active');
                  incoming.style.removeProperty('opacity');
                }
              });
            } else {
              outgoing.classList.remove('is-active');
              incoming.classList.add('is-active');
            }
            heroSlideIndex = nextIndex;
            heroActiveLayer = 1 - heroActiveLayer;
            if (!window.gsap && heroTitle) heroTitle.textContent = heroSlides[nextIndex].title;
            heroSlideLoading = false;
            preloadHeroSlide.src = heroSlides[(nextIndex + 1) % heroSlides.length].src;
          }

          incoming.onload = dissolveHeroSlide;
          incoming.onerror = function () {
            incoming.onload = null;
            incoming.onerror = null;
            heroSlideLoading = false;
          };
          incoming.src = heroSlides[nextIndex].src;
          if (incoming.complete && incoming.naturalWidth) dissolveHeroSlide();
          else if (incoming.decode) incoming.decode().then(dissolveHeroSlide).catch(function () {});
        }, 9000);
      }
    }

    var navTransferItems = [];
    var navTransferClones = [];
    var navTransferWidth = 0;
    var navTransferHeight = 0;
    var navTransferEnabled = Boolean(
      hero &&
      hero.querySelector('.hero-nav') &&
      window.matchMedia &&
      window.matchMedia('(min-width: 901px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    var navTransferDefinitions = hero ? [
      { source: hero.querySelector('.hero-nav a[href="#servicios"]'), target: document.querySelector('.fn-link[data-section="servicios"]'), delay: 0, kind: 'link' },
      { source: hero.querySelector('.hero-nav a[href="#proyectos"]'), target: document.querySelector('.fn-link[data-section="proyectos"]'), delay: 0.08, kind: 'link' },
      { source: hero.querySelector('.hero-nav a[href="#flipbook"]'), target: document.querySelector('.fn-link[data-section="flipbook"]'), delay: 0.16, kind: 'link' },
      { source: hero.querySelector('.hi-contact'), target: document.querySelector('.fn-contact'), delay: 0.22, kind: 'contact' }
    ].filter(function (item) { return item.source && item.target; }) : [];

    function clearNavTransferClones() {
      navTransferClones.forEach(function (item) {
        if (item.ghost.parentNode) item.ghost.parentNode.removeChild(item.ghost);
      });
      navTransferClones = [];
    }

    function measureNavTransfer() {
      clearNavTransferClones();
      floatingNav.classList.add('nav-transfer-measuring');
      navTransferItems = navTransferDefinitions.map(function (item) {
        var sourceRect = item.source.getBoundingClientRect();
        var targetRect = item.target.getBoundingClientRect();
        var sourceStyle = window.getComputedStyle(item.source);
        var targetStyle = window.getComputedStyle(item.target);
        var ghost = document.createElement('span');
        ghost.className = 'nav-transfer-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        ghost.textContent = item.source.textContent.trim();
        ghost.style.fontFamily = sourceStyle.fontFamily;
        ghost.style.fontSize = sourceStyle.fontSize;
        ghost.style.fontWeight = sourceStyle.fontWeight;
        ghost.style.letterSpacing = sourceStyle.letterSpacing;
        ghost.style.lineHeight = sourceStyle.lineHeight;
        ghost.style.textTransform = sourceStyle.textTransform;
        ghost.style.color = sourceStyle.color;
        ghost.style.width = sourceRect.width.toFixed(1) + 'px';
        ghost.style.height = sourceRect.height.toFixed(1) + 'px';
        ghost.style.borderRadius = item.kind === 'contact' ? '999px' : '0';
        ghost.style.background = 'transparent';
        document.body.appendChild(ghost);
        return {
          source: item.source,
          target: item.target,
          delay: item.delay,
          kind: item.kind,
          ghost: ghost,
          start: { x: sourceRect.left, y: sourceRect.top, width: sourceRect.width, height: sourceRect.height },
          end: { x: targetRect.left, y: targetRect.top, width: targetRect.width, height: targetRect.height },
          startColor: sourceStyle.color,
          endColor: targetStyle.color
        };
      });
      floatingNav.classList.remove('nav-transfer-measuring');
      navTransferWidth = window.innerWidth;
      navTransferHeight = window.innerHeight;
      navTransferClones = navTransferItems;
    }

    function updateHeroNavTransfer() {
      if (!hero) return;
      var isDesktop = window.matchMedia && window.matchMedia('(min-width: 901px)').matches;
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!isDesktop || reduceMotion || !navTransferDefinitions.length) {
        clearNavTransferClones();
        hero.classList.remove('nav-transfer-sources-hidden');
        floatingNav.classList.remove('nav-transfer-pending', 'nav-transfer-measuring');
        return;
      }

      var viewportHeight = window.innerHeight || 1;
      var transferStart = viewportHeight * 0.24;
      var transferLength = viewportHeight * 0.52;
      var rawProgress = ((window.scrollY || 0) - transferStart) / transferLength;
      var progress = Math.max(0, Math.min(1, rawProgress));

      if (progress <= 0) {
        clearNavTransferClones();
        hero.classList.remove('nav-transfer-sources-hidden');
        floatingNav.classList.add('nav-transfer-pending');
        return;
      }

      if (progress >= 1) {
        clearNavTransferClones();
        hero.classList.add('nav-transfer-sources-hidden');
        floatingNav.classList.remove('nav-transfer-pending');
        return;
      }

      hero.classList.add('nav-transfer-sources-hidden');
      floatingNav.classList.add('nav-transfer-pending');
      if (!navTransferClones.length || navTransferWidth !== window.innerWidth || navTransferHeight !== window.innerHeight) {
        measureNavTransfer();
      }

      navTransferItems.forEach(function (item) {
        var itemProgress = Math.max(0, Math.min(1, (progress - item.delay) / (1 - item.delay)));
        var start = item.start;
        var end = item.end;
        var dx = end.x - start.x;
        var dy = end.y - start.y;
        var t = itemProgress;
        var inverse = 1 - t;
        var c1x = start.x + dx * 0.16;
        var c1y = start.y - Math.min(74, Math.abs(dy) * 0.28);
        var c2x = start.x + dx * 0.82;
        var c2y = end.y + Math.min(64, Math.abs(dy) * 0.22);
        var x = inverse * inverse * inverse * start.x +
          3 * inverse * inverse * t * c1x +
          3 * inverse * t * t * c2x +
          t * t * t * end.x;
        var y = inverse * inverse * inverse * start.y +
          3 * inverse * inverse * t * c1y +
          3 * inverse * t * t * c2y +
          t * t * t * end.y;
        var scaleX = start.width ? end.width / start.width : 1;
        var scaleY = start.height ? end.height / start.height : 1;
        item.ghost.style.transform =
          'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' +
          (1 + (scaleX - 1) * t).toFixed(3) + ',' +
          (1 + (scaleY - 1) * t).toFixed(3) + ')';
        if (item.kind === 'contact') {
          item.ghost.style.color = t > 0.72 ? '#1c1b18' : item.startColor;
          item.ghost.style.background = t > 0.72
            ? 'rgba(255,255,255,' + Math.min(1, (t - 0.72) / 0.28).toFixed(3) + ')'
            : 'transparent';
        } else if (t > 0.78) {
          item.ghost.style.color = item.endColor;
        }
      });
    }

    if (navTransferEnabled) floatingNav.classList.add('nav-transfer-pending');

    function updateNavVisibility() {
      if (!heroEl) { floatingNav.classList.add('visible'); return; }
      var heroBottom = heroEl.getBoundingClientRect().bottom;
      floatingNav.classList.toggle('visible', alwaysVisible || heroBottom < 80 || window.scrollY > 40);
      // Solo mientras la barra está encima del hero (foto oscura) usamos vidrio oscuro;
      // en cuanto se pasa, vuelve al vidrio claro consistente del resto del sitio.
      floatingNav.classList.toggle('on-dark', heroBottom > 60);
    }

    var fnLinkEls = document.querySelectorAll('.fn-link[data-section]');
    var indicator = document.getElementById('fnIndicator');
    var sections = ['inicio', 'servicios', 'visualizacion', 'servicios-diseno', 'proyectos', 'flipbook']
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    function moveIndicator(link) {
      if (!indicator || !link) return;
      indicator.style.width = link.offsetWidth + 'px';
      indicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    }

    var homeLink = document.querySelector('.fn-link[data-section="inicio"]');
    if (homeLink) {
      homeLink.addEventListener('click', function (event) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (fnLinks) fnLinks.classList.remove('open');
      });
    }

    function updateActiveSection() {
      var scrollPos = window.scrollY + window.innerHeight * 0.4;
      var currentId = sections[0] ? sections[0].id : 'inicio';
      sections.forEach(function (sec) {
        if (sec.offsetTop <= scrollPos) currentId = sec.id;
      });
      fnLinkEls.forEach(function (link) {
        var isActive = link.getAttribute('data-section') === currentId;
        link.classList.toggle('active', isActive);
        if (isActive) moveIndicator(link);
      });
      var projectsRect = projectsSection && projectsSection.getBoundingClientRect();
      var projectsNavCover = window.matchMedia && window.matchMedia('(max-width: 760px)').matches ? 80 : 160;
      var projectsNavActive = projectsRect && projectsRect.top <= projectsNavCover && projectsRect.bottom > 0;
      floatingNav.classList.toggle('projects-section-active', Boolean(projectsNavActive));
      if (projectsSection) projectsSection.classList.toggle('projects-cover-active', Boolean(projectsNavActive));
      var visualizationSection = document.getElementById('visualizacion');
      var visualizationRect = visualizationSection && visualizationSection.getBoundingClientRect();
      var visualizationNavActive = visualizationRect && visualizationRect.top <= projectsNavCover && visualizationRect.bottom > projectsNavCover;
      floatingNav.classList.toggle('visualization-section-active', Boolean(visualizationNavActive));
      floatingNav.classList.toggle('design-section-active', Boolean(projectsNavActive));
      var sectionTitle = floatingNav.querySelector('.fn-section-title');
      var nextTitle = projectsNavActive ? 'Diseño' : 'Visualización';
      if (sectionTitle && sectionTitle.textContent !== nextTitle) sectionTitle.textContent = nextTitle;
    }

    var ticking = false;

    var servicesSection = document.getElementById('servicios');
    var projectsSection = document.getElementById('proyectos');

    // La navegación conserva un aterrizaje cómodo bajo la barra fija.
    var servicesNavLink = document.querySelector('.fn-link[data-section="servicios"]');
    if (servicesNavLink && servicesSection) {
      servicesNavLink.addEventListener('click', function (event) {
        event.preventDefault();
        var destination = window.scrollY + servicesSection.getBoundingClientRect().top - 80;
        if (window.history && window.history.pushState) window.history.pushState(null, '', '#servicios');
        window.scrollTo({ top: Math.max(0, destination), behavior: 'smooth' });
        if (fnLinks) fnLinks.classList.remove('open');
      });
    }

    // La transición funciona como un destello visual breve antes de la galería.
    // La galería conserva su lectura si GSAP no está disponible o hay movimiento reducido.
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      ['#servicios', '#servicios-diseno'].forEach(function (selector) {
        var transitionFrames = document.querySelectorAll(selector + ' .transition-frames img');
        window.gsap.fromTo(transitionFrames, { autoAlpha: 0, scale: 0.94, y: 18 }, {
          autoAlpha: 0.82, scale: 1, y: 0, duration: 0.42, stagger: 0.055, ease: 'power2.out',
          scrollTrigger: { trigger: selector, start: 'top 72%', toggleActions: 'restart none restart none' }
        });
      });
      window.gsap.fromTo('#visualizacion .visualization-card',
        { y: 34, autoAlpha: 0.72 },
        { y: 0, autoAlpha: 1, duration: 0.72, stagger: 0.09, ease: 'power2.out',
          scrollTrigger: { trigger: '#visualizacion .visualization-grid', start: 'top 76%', once: true } }
      );
      window.gsap.fromTo('#proyectos .design-card', { y: 30, autoAlpha: 0.72 }, {
        y: 0, autoAlpha: 1, duration: 0.72, stagger: 0.085, ease: 'power2.out',
        scrollTrigger: { trigger: '#proyectos .design-grid', start: 'top 76%', once: true }
      });
    }
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateNavVisibility();
          updateHeroNavTransfer();
          updateActiveSection();
          ticking = false;
        });
        ticking = true;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    setTimeout(onScroll, 200);

    // El enlace del menú lleva directo al visor (no al inicio de la sección),
    // para que el libro quede centrado en la ventana con buen zoom.
    var flipbookNavLink = document.querySelector('.fn-link[data-section="flipbook"]');
    var flipbookBookTarget = document.getElementById('flipbookBook');
    if (flipbookNavLink && flipbookBookTarget) {
      flipbookNavLink.addEventListener('click', function (e) {
        e.preventDefault();
        flipbookBookTarget.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        if (history.pushState) history.pushState(null, '', '#flipbook');
      });
    }

  }

  /* ============================================
     CARRUSELES ARRASTRABLES (páginas de proyecto)
     Autoscroll + drag + click, sin tocar la rueda
     (el wheel solo pausa/reanuda, nunca hace scroll horizontal)
     ============================================ */
  var dragCarousels = document.querySelectorAll('.pd-carousel');
  if (dragCarousels.length) {
    dragCarousels.forEach(function (track) {
      var speed = parseFloat(track.dataset.speed) || 0.6;
      var autoplay = true;
      var isDown = false;
      var startX = 0, startScroll = 0, dragged = false;
      var resumeTimer = null;
      // scrollLeft se redondea a píxel entero en el navegador: si solo sumáramos
      // el valor fraccionario a track.scrollLeft, cada cuadro se redondearía de
      // vuelta al mismo entero y el carrusel nunca se movería. Por eso llevamos
      // la posición exacta en esta variable y solo escribimos el valor redondeado.
      var pos = track.scrollLeft;

      function half() { return track.scrollWidth / 2; }

      function pause() { autoplay = false; }
      function resumeLater() {
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(function () {
          pos = track.scrollLeft;
          autoplay = true;
        }, 1800);
      }

      function tick() {
        if (autoplay && !isDown) {
          pos += speed;
          var h = half();
          if (h > 0 && pos >= h) pos -= h;
          track.scrollLeft = Math.round(pos);
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);

      var pointerId = null;

      track.addEventListener('pointerdown', function (e) {
        isDown = true;
        dragged = false;
        startX = e.clientX;
        startScroll = track.scrollLeft;
        pointerId = e.pointerId;
        pause();
      });

      track.addEventListener('pointermove', function (e) {
        if (!isDown) return;
        var dx = e.clientX - startX;
        if (!dragged && Math.abs(dx) > 4) {
          dragged = true;
          track.classList.add('dragging');
          // Capturamos el puntero SOLO al confirmar que es un arrastre real.
          // Si se captura desde el pointerdown, el navegador reasigna hasta
          // el "click" sintético al elemento capturador y el enlace nunca navega,
          // aunque el usuario solo haya hecho clic sin mover el mouse.
          try { track.setPointerCapture(pointerId); } catch (err) {}
        }
        if (dragged) track.scrollLeft = startScroll - dx;
      });

      function endDrag() {
        if (!isDown) return;
        isDown = false;
        track.classList.remove('dragging');
        if (dragged && pointerId != null) {
          try { track.releasePointerCapture(pointerId); } catch (err) {}
        }
        var h = half();
        if (h > 0) {
          if (track.scrollLeft < 0) track.scrollLeft += h;
          if (track.scrollLeft >= h) track.scrollLeft -= h;
        }
        pos = track.scrollLeft;
        resumeLater();
      }
      track.addEventListener('pointerup', endDrag);
      track.addEventListener('pointerleave', endDrag);
      track.addEventListener('pointercancel', endDrag);

      // Evita que un drag termine navegando al enlace (pero deja pasar los clicks normales)
      track.addEventListener('click', function (e) {
        if (dragged) {
          e.preventDefault();
          e.stopPropagation();
          dragged = false;
        }
      }, true);

      // La rueda del mouse solo pausa/retoma el autoscroll; nunca se captura ni redirige a scroll horizontal
      track.addEventListener('wheel', function () {
        pause();
        resumeLater();
      }, { passive: true });

      var wrap = track.closest('.pd-carousel-wrap');
      if (wrap) {
        var prevBtn = wrap.querySelector('.pd-arrow--prev');
        var nextBtn = wrap.querySelector('.pd-arrow--next');
        if (prevBtn) prevBtn.addEventListener('click', function () {
          pause();
          track.scrollBy({ left: -track.clientWidth * 0.6, behavior: 'smooth' });
          resumeLater();
        });
        if (nextBtn) nextBtn.addEventListener('click', function () {
          pause();
          track.scrollBy({ left: track.clientWidth * 0.6, behavior: 'smooth' });
          resumeLater();
        });
      }
    });
  }

  /* ---------- Categorías fijadas (página de Visualización) ---------- */
  var galleryCategoryBar = document.querySelector('.work-category-bar');
  var galleryStages = document.querySelectorAll('[data-gallery-stage]');
  if (galleryCategoryBar && galleryStages.length) {
    var galleryCategoryLinks = galleryCategoryBar.querySelectorAll('[data-gallery-category]');
    var galleryUpdateQueued = false;

    function updateGalleryCategory() {
      var threshold = galleryCategoryBar.getBoundingClientRect().bottom + 8;
      var activeCategory = galleryStages[0].getAttribute('data-gallery-stage');

      galleryStages.forEach(function (stage) {
        if (stage.getBoundingClientRect().top <= threshold) {
          activeCategory = stage.getAttribute('data-gallery-stage');
        }
      });

      galleryCategoryLinks.forEach(function (link) {
        var isActive = link.getAttribute('data-gallery-category') === activeCategory;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    function queueGalleryCategoryUpdate() {
      if (galleryUpdateQueued) return;
      galleryUpdateQueued = true;
      window.requestAnimationFrame(function () {
        updateGalleryCategory();
        galleryUpdateQueued = false;
      });
    }

    window.addEventListener('scroll', queueGalleryCategoryUpdate, { passive: true });
    window.addEventListener('resize', queueGalleryCategoryUpdate);
    galleryCategoryLinks.forEach(function (link) {
      link.addEventListener('click', function (event) {
        var targetId = link.getAttribute('href');
        var target = targetId && document.querySelector(targetId);
        if (target) {
          event.preventDefault();
          var targetTop = window.scrollY + target.getBoundingClientRect().top;
          var stickyTop = parseFloat(window.getComputedStyle(galleryCategoryBar).top) || 0;
          var landingGap = stickyTop + galleryCategoryBar.offsetHeight + 6;
          window.scrollTo({ top: Math.max(0, targetTop - landingGap), behavior: 'smooth' });
          if (window.history && window.history.pushState) {
            window.history.pushState(null, '', targetId);
          }
        }
        window.setTimeout(updateGalleryCategory, 350);
      });
    });
    updateGalleryCategory();
    window.setTimeout(updateGalleryCategory, 250);
  }

  /* ============================================
     LIGHTBOX — zoom semi-completo (solo carruseles .work-carousel)
     ============================================ */
  var lb = document.getElementById('lightbox');
  var wcItems = document.querySelectorAll('.work-carousel .pd-item, .work-carousel .wg-img');
  if (lb && wcItems.length) {
    var lbImg = document.getElementById('lightboxImg');
    wcItems.forEach(function (item) {
      item.addEventListener('click', function () {
        var img = item.querySelector('img');
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lb.classList.add('active');
      });
    });
    lb.addEventListener('click', function () { lb.classList.remove('active'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') lb.classList.remove('active');
    });
  }

  /* ============================================
     FLIPBOOK — motor StPageFlip
     El motor gestiona el giro 3D, drag/touch y el retorno.
     Los controles y la interfaz siguen siendo propios.
     ============================================ */
  var fbEl = document.getElementById('flipbookBook');
  if (fbEl && window.St && window.St.PageFlip) {
    var fbTotal = 52;
    var fbPageWidth = 560;
    var fbPageHeight = 560;
    var fbImages = [];
    for (var i = 1; i <= fbTotal; i++) {
      fbImages.push('img/flipbook/page-' + String(i).padStart(2,'0') + '.jpg');
    }

    var pageFlip = new St.PageFlip(fbEl, {
      width: fbPageWidth,
      height: fbPageHeight,
      size: 'stretch',
      minWidth: 280,
      maxWidth: 560,
      minHeight: 280,
      maxHeight: 560,
      showCover: true,
      usePortrait: true,
      startPage: 0,
      drawShadow: true,
      maxShadowOpacity: 0.32,
      flippingTime: 720,
      mobileScrollSupport: true,
      clickEventForward: true,
      useMouseEvents: true,
      swipeDistance: 24,
      showPageCorners: true,
      disableFlipByClick: false
    });

    pageFlip.loadFromImages(fbImages);

    var fbIndicator = document.getElementById('fbIndicator');
    var fbProgress = document.getElementById('fbProgress');
    var fbHomeBtn = document.getElementById('fbHome');
    var fbEndBtn = document.getElementById('fbEnd');
    var fbSidePrev = document.getElementById('fbSidePrev');
    var fbSideNext = document.getElementById('fbSideNext');
    var fbFullscreen = document.getElementById('fbFullscreen');
    var fbProgressTrack = document.querySelector('.fb-progress-track');
    var fbProgressFill = document.querySelector('.fb-progress-fill');
    var fbProgressThumb = document.querySelector('.fb-progress-thumb');

    function fbPageIndex() { return pageFlip.getCurrentPageIndex(); }

    // 52 imágenes forman 27 estados visuales: portada + 25 dobles páginas + contraportada.
    function fbSpreadIndex(pageIndex) {
      if (pageIndex <= 0) return 0;
      if (pageIndex >= fbTotal - 1) return 26;
      return Math.ceil(pageIndex / 2);
    }

    function fbSpreadPageIndex(spreadIndex) {
      if (spreadIndex <= 0) return 0;
      if (spreadIndex >= 26) return fbTotal - 1;
      return spreadIndex * 2;
    }

    function fbUpdateUI() {
      var current = fbPageIndex();
      var spread = fbSpreadIndex(current);
      var progressMax = 26;
      var percent = (spread / progressMax) * 100;

      if (fbIndicator) fbIndicator.textContent = (spread + 1) + ' / 27';
      if (fbProgress) fbProgress.value = spread;
      if (fbProgressFill) fbProgressFill.style.width = percent + '%';
      if (fbProgressThumb) fbProgressThumb.style.left = percent + '%';

      var atStart = spread <= 0;
      var atEnd = spread >= progressMax;
      [fbSidePrev, fbHomeBtn].forEach(function(b){ if(b) b.disabled = atStart; });
      [fbSideNext, fbEndBtn].forEach(function(b){ if(b) b.disabled = atEnd; });
    }

    pageFlip.on('flip', function(e) {
      var current = typeof e.data === 'number' ? e.data : fbPageIndex();
      if (fbIndicator) fbIndicator.textContent = (current + 1) + ' / ' + fbTotal;
      if (fbProgress) fbProgress.value = current;
      fbUpdateUI();
    });

    pageFlip.on('init', fbUpdateUI);
    pageFlip.on('changeOrientation', function(){
      requestAnimationFrame(fbUpdateUI);
    });

    function fbNext() { pageFlip.flipNext('top'); }
    function fbPrev() { pageFlip.flipPrev('top'); }
    function fbHome() { pageFlip.turnToPage(0); fbUpdateUI(); }
    function fbEnd() { pageFlip.turnToPage(fbTotal - 1); fbUpdateUI(); }

    if (fbSidePrev) fbSidePrev.addEventListener('click', fbPrev);
    if (fbSideNext) fbSideNext.addEventListener('click', fbNext);
    if (fbHomeBtn) fbHomeBtn.addEventListener('click', fbHome);
    if (fbEndBtn) fbEndBtn.addEventListener('click', fbEnd);

    if (fbProgress) {
      fbProgress.max = 26;
      fbProgress.value = 0;
      fbProgress.addEventListener('input', function() {
        var spread = Number(this.value);
        pageFlip.turnToPage(fbSpreadPageIndex(spread));
        fbUpdateUI();
      });
    }

    document.addEventListener('keydown', function(e) {
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var rect = fbEl.getBoundingClientRect();
      var visible = rect.bottom > 0 && rect.top < window.innerHeight;
      if (!visible) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); fbNext(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); fbPrev(); }
      if (e.key === 'Home') { e.preventDefault(); fbHome(); }
      if (e.key === 'End') { e.preventDefault(); fbEnd(); }
    });

    if (fbFullscreen) {
      fbFullscreen.addEventListener('click', function(){
        var wrapper = fbEl.closest('.fb-book-row') || fbEl;
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else if (wrapper.requestFullscreen) {
          wrapper.requestFullscreen();
        } else {
          wrapper.classList.toggle('fb-fullscreen');
        }
      });
    }

    fbUpdateUI();
  }

});





