// Dezente Animationen: Einblenden beim Scrollen, Fristen-Countdown, hochzählende Zahl.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Countdown bis zur CRA-Frist (auch ohne Animation sinnvoll)
  document.querySelectorAll('.countdown[data-until]').forEach(function (el) {
    var tage = Math.ceil((new Date(el.dataset.until + 'T00:00:00') - new Date()) / 864e5);
    if (tage > 0) { el.textContent = 'Noch ' + tage.toLocaleString('de-DE') + ' Tage'; el.hidden = false; }
  });


  // Video: spielt stumm, sobald es im Bild ist, pausiert beim Rausscrollen
  var box = document.querySelector('.video-box');
  if (box) {
    var sichtbar = function () {
      return Array.prototype.find.call(box.querySelectorAll('video'), function (v) { return v.offsetParent; });
    };
    var ton = box.querySelector('.ton');
    ton.addEventListener('click', function () {
      var v = sichtbar(); if (!v) return;
      v.muted = !v.muted;
      if (!v.muted) v.play();
      ton.textContent = v.muted ? '🔇 Ton an' : '🔊 Ton aus';
      ton.setAttribute('aria-pressed', String(!v.muted));
    });
    if (!still && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        var v = sichtbar(); if (!v) return;
        if (e[0].isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); }
        else v.pause();
      }, { threshold: 0.5 }).observe(box);
    }
  }

  if (still || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('anim');

  var ziele = document.querySelectorAll(
    '.hero-text > *, .grid3 > *, .video-sec > *, #betreiber > *, #check > h2, #check > .intro, .card, .steps > li, .region > div, .team > *, .faq details, .contact > *, .risk > *, .legal > h2, .legal > ul, .legal > ol, .cta'
  );
  ziele.forEach(function (el, i) {
    el.classList.add('rv');
    // leichte Staffelung bei Geschwistern
    var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.transitionDelay = Math.min(idx, 4) * 80 + 'ms';
  });

  var io = new IntersectionObserver(function (eintraege) {
    eintraege.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  ziele.forEach(function (el) { io.observe(el); });

  // Zahl hochzählen, sobald sichtbar
  var zo = new IntersectionObserver(function (eintraege) {
    eintraege.forEach(function (e) {
      if (!e.isIntersecting) return;
      zo.unobserve(e.target);
      var el = e.target, ziel = +el.dataset.to, t0 = null;
      function schritt(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 1200, 1);
        el.textContent = Math.round(ziel * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(schritt);
      }
      requestAnimationFrame(schritt);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.count[data-to]').forEach(function (el) { zo.observe(el); });
})();
