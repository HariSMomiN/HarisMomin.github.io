document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeLabel');
  var themeColorMeta = document.getElementById('themeColorMeta');

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Dark' : 'Light';
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'dark' ? '#070A0F' : '#F6F7F4');
    }
    if (persist) {
      try {
        localStorage.setItem('portfolio-theme', theme);
      } catch (e) {}
    }
  }

  (function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem('portfolio-theme');
    } catch (e) {}

    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved, false);
    } else {
      var prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      applyTheme(prefersLight ? 'light' : 'dark', false);
    }
  })();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  var colorSchemeQuery = window.matchMedia('(prefers-color-scheme: light)');
  if (colorSchemeQuery && typeof colorSchemeQuery.addEventListener === 'function') {
    colorSchemeQuery.addEventListener('change', function (e) {
      var saved = null;
      try {
        saved = localStorage.getItem('portfolio-theme');
      } catch (err) {}
      if (!saved) {
        applyTheme(e.matches ? 'light' : 'dark', false);
      }
    });
  }

  /* ---------- Sticky header elevation ---------- */
  var siteHeader = document.getElementById('siteHeader');
  function updateHeaderState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('scrolled', window.scrollY > 12);
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* ---------- Mobile navigation drawer ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  var navLinks = document.querySelectorAll('.nav-link');

  function setNavOpen(open) {
    if (!siteNav || !navToggle) return;
    siteNav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setNavOpen(!siteNav.classList.contains('open'));
    });

    document.addEventListener('click', function (e) {
      if (siteNav.classList.contains('open') && !siteNav.contains(e.target) && !navToggle.contains(e.target)) {
        setNavOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && siteNav.classList.contains('open')) {
        setNavOpen(false);
        navToggle.focus();
      }
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setNavOpen(false);
    });
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 960) {
      setNavOpen(false);
    }
  });

  /* ---------- Active section highlight on scroll ---------- */
  var sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (link) {
              link.classList.toggle('active', link.getAttribute('data-target') === entry.target.id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('in-view');
    });
  }

  /* ---------- Interactive spotlight hover on cards ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.spotlight-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
      });
    });
  }

  /* ---------- Copy email action ---------- */
  var copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn && navigator.clipboard) {
    copyEmailBtn.addEventListener('click', function () {
      var email = copyEmailBtn.getAttribute('data-copy');
      if (!email) return;
      navigator.clipboard.writeText(email).then(function () {
        var original = copyEmailBtn.textContent;
        copyEmailBtn.textContent = 'Copied';
        setTimeout(function () {
          copyEmailBtn.textContent = original;
        }, 1800);
      }).catch(function () {});
    });
  }

  /* ---------- Contact form -> Formspree ---------- */
  var contactForm = document.getElementById('contactForm');
  var formStatus = document.getElementById('formStatus');
  var submitBtn = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(contactForm);

      if (submitBtn) submitBtn.disabled = true;
      if (formStatus) {
        formStatus.className = 'form-note';
        formStatus.textContent = 'Sending message...';
      }

      fetch(contactForm.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      })
        .then(function (response) {
          if (response.ok) {
            if (formStatus) {
              formStatus.className = 'form-note is-success';
              formStatus.textContent = 'Message sent — thank you!';
            }
            contactForm.reset();
          } else {
            if (formStatus) {
              formStatus.className = 'form-note is-error';
              formStatus.textContent = 'Something went wrong. Please try again.';
            }
          }
        })
        .catch(function () {
          if (formStatus) {
            formStatus.className = 'form-note is-error';
            formStatus.textContent = 'Network error. Please try again.';
          }
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});
