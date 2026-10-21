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
