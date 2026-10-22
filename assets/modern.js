// 3D particle-network background in the hero, via Three.js/Vanta.
// Lazy-inits only with WebGL + no reduced-motion preference; silently no-ops otherwise
// so the CSS grid/glow fallback already in modern-theme.css still looks right.
(function () {
  var mount = document.getElementById('home-3d-bg');
  if (!mount) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function hasWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }
  if (!hasWebGL()) return;

  function boot() {
    if (!window.VANTA || !window.VANTA.NET || !window.THREE) return;
    window.VANTA.NET({
      el: mount,
      THREE: window.THREE,
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.0,
      minWidth: 200.0,
      scale: 1.0,
      scaleMobile: 1.0,
      color: 0x6d8bff,
      backgroundAlpha: 0.0,
      points: 9.0,
      maxDistance: 22.0,
      spacing: 17.0,
      showDots: false
    });
  }

  var tries = 0;
  (function waitForLibs() {
    if (window.VANTA && window.VANTA.NET && window.THREE) {
      boot();
    } else if (tries < 40) {
      tries++;
      setTimeout(waitForLibs, 125);
    }
  })();
})();

// 3D tilt-on-hover for the hero terminal card and project cards (perspective transform).
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = document.querySelectorAll('.home__card, .project__card');
  els.forEach(function (el) {
    el.style.transformStyle = 'preserve-3d';
    el.style.willChange = 'transform';
    var raf = null;

    el.addEventListener('mousemove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        var rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        var rotX = (-py * 8).toFixed(2);
        var rotY = (px * 10).toFixed(2);
        el.style.transform = 'perspective(900px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg) translateZ(0)';
        raf = null;
      });
    });

    el.addEventListener('mouseleave', function () {
      el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    });
  });
})();

// Ambient cursor glow: tracks pointer position as CSS custom props on <html>.
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ticking = false;
  var lastX = 0, lastY = 0;
  function apply() {
    document.documentElement.style.setProperty('--mx', lastX + 'px');
    document.documentElement.style.setProperty('--my', lastY + 'px');
    ticking = false;
  }
  window.addEventListener('mousemove', function (e) {
    lastX = e.clientX;
    lastY = e.clientY;
    if (!ticking) {
      requestAnimationFrame(apply);
      ticking = true;
    }
  }, { passive: true });
})();

// Spotlight hover: adds a glow div to key cards and tracks local pointer position.
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cards = document.querySelectorAll('.home__card, .skills__card');
  cards.forEach(function (card) {
    var spot = document.createElement('div');
    spot.className = 'spotlight';
    card.appendChild(spot);
    card.addEventListener('mousemove', function (e) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });
})();

// Scroll-reveal: fades/lifts cards and list items into view as they enter the viewport.
(function () {
  var targets = document.querySelectorAll(
    '.skills__card, .project__card, .experience__item, .about__info-item, .blog__card, .home__social-icon'
  );
  if (!('IntersectionObserver' in window) || !targets.length) return;

  targets.forEach(function (el, i) {
    el.style.transitionDelay = (i % 6) * 60 + 'ms';
  });

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach(function (el) { observer.observe(el); });
})();
