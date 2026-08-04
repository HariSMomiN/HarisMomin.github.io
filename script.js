document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Theme toggle ---------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeLabel');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeLabel) themeLabel.textContent = theme === 'dark' ? 'dark_mode' : 'light_mode';
    try { localStorage.setItem('portfolio-theme', theme); } catch (e) {}
  }

  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('portfolio-theme'); } catch (e) {}
    if (saved) { applyTheme(saved); return; }
    var prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(prefersLight ? 'light' : 'dark');
  })();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });
  }

  var navLinkEls = document.querySelectorAll('.nav-link');
  navLinkEls.forEach(function (link) {
    link.addEventListener('click', function () {
      if (siteNav) siteNav.classList.remove('open');
    });
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && siteNav) {
      siteNav.classList.remove('open');
      if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- Active nav highlight on scroll ---------- */
  var sections = document.querySelectorAll('main section[id]');

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinkEls.forEach(function (l) { l.classList.remove('active'); });
          var active = document.querySelector('.nav-link[data-target="' + entry.target.id + '"]');
          if (active) active.classList.add('active');
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Metric bars fill on view ---------- */
  var bars = document.querySelectorAll('.metric-row .bar span');
  var statusLog = document.querySelector('.statuslog');

  if ('IntersectionObserver' in window && statusLog && bars.length) {
    var barObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          bars.forEach(function (b) { b.style.width = b.dataset.width + '%'; });
          barObserver.disconnect();
        }
      });
    }, { threshold: 0.3 });

    barObserver.observe(statusLog);
  } else if (bars.length) {
    bars.forEach(function (b) { b.style.width = b.dataset.width + '%'; });
  }

  /* ---------- Contact form -> Formspree ---------- */
  var contactForm = document.getElementById('contactForm');
  var formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(contactForm);

      if (formStatus) formStatus.textContent = 'sending...';

      fetch(contactForm.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      })
        .then(function (response) {
          if (response.ok) {
            if (formStatus) formStatus.textContent = 'message sent — thank you!';
            contactForm.reset();
          } else {
            if (formStatus) formStatus.textContent = 'something went wrong, try again';
          }
        })
        .catch(function () {
          if (formStatus) formStatus.textContent = 'network error, try again';
        });
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});