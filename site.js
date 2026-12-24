// Theme toggle: persisted in localStorage
(function () {
  // Progressive enhancement marker: scroll-reveal hiding only applies
  // when this class is present, so no-JS visitors see all content.
  document.documentElement.classList.add('js');

  // Default to light mode; only honour dark if the user explicitly chose it.
  const stored = localStorage.getItem('theme');
  const initial = stored || 'light';
  document.documentElement.setAttribute('data-theme', initial);

  function init() {
    const btn = document.querySelector('.theme-toggle');
    if (btn) {
      const SUN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg>';
      const MOON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.4 14.9A8.6 8.6 0 0 1 9.1 3.6a8.6 8.6 0 1 0 11.3 11.3z"/></svg>';
      const setIcon = () => {
        const t = document.documentElement.getAttribute('data-theme');
        btn.innerHTML = t === 'dark' ? MOON : SUN;
        btn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      };
      setIcon();
      btn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme');
        const next = cur === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        setIcon();
      });
    }

    // Mark active nav link
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.topbar nav a').forEach(a => {
      const href = a.getAttribute('href');
      if (href === path || (path === '' && href === 'index.html')) {
        a.classList.add('active');
      }
    });

    // Hero drift: "hello" and the name slide apart as you scroll.
    // Steady state (scrollY = 0) keeps both exactly in their layout position.
    const hero = document.querySelector('.hero');
    const hello = document.querySelector('.hero-hello');
    if (hero && hello) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let ticking = false;
      const updateDrift = () => {
        ticking = false;
        const vw = document.documentElement.clientWidth || window.innerWidth || 1280;
        if (reduceMotion.matches) {
          hero.style.setProperty('--hello-shift', '0px');
          hero.style.setProperty('--name-shift', '0px');
          return;
        }
        const scrollOffset = Math.max(0, window.scrollY);
        const baseSpeed = Math.max(0.85, Math.min(1.15, vw / 1400));
        const drift = vw <= 720
          ? Math.min(scrollOffset * 0.14, 28)
          : scrollOffset * baseSpeed * 0.6;
        hero.style.setProperty('--hello-shift', `${drift}px`);
        hero.style.setProperty('--name-shift', `${-drift}px`);
      };
      const requestDrift = () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateDrift);
        }
      };
      updateDrift();
      window.addEventListener('scroll', requestDrift, { passive: true });
      window.addEventListener('resize', requestDrift, { passive: true });
      if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', requestDrift);
    }

    // News list: show/hide older items
    const newsBtn = document.getElementById('news-toggle');
    const newsList = document.getElementById('news-list');
    if (newsBtn && newsList) {
      const hidden = newsList.querySelectorAll('.hidden-news');
      if (hidden.length === 0) {
        newsBtn.parentElement.style.display = 'none';
      } else {
        newsBtn.addEventListener('click', () => {
          const expanded = newsList.classList.toggle('expanded');
          newsBtn.textContent = expanded ? '– Show fewer' : '+ Show older news';
        });
      }
    }

    // Reveal on scroll: with fallback for elements already in viewport
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });

    const revealInView = () => {
      els.forEach(el => {
        if (el.classList.contains('in')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    };

    els.forEach(el => {
      const rect = el.getBoundingClientRect();
      // If already in viewport, reveal immediately
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('in');
      } else {
        io.observe(el);
      }
    });

    // Fallback: viewport size changes can bring sections into view
    window.addEventListener('resize', revealInView, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// Visitor analytics (Google Analytics 4), opt-in only.
// Nothing loads and no cookie is set until the visitor clicks "Accept".
// The choice is remembered in localStorage; "Cookie settings" in the footer reopens the banner.
(function () {
  var GA_ID = 'G-HHFSV57Z8S';
  var KEY = 'analytics-consent';
  var loaded = false;

  function loadGA() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function clearGACookies() {
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^_ga/.test(name)) {
        ['', location.hostname, '.' + location.hostname, '.github.io'].forEach(function (d) {
          document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  var banner;
  function hideBanner() { if (banner) { banner.remove(); banner = null; } }
  function choose(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    hideBanner();
    if (v === 'granted') loadGA();
    else { clearGACookies(); if (loaded) location.reload(); }
  }
  function showBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML =
      '<p>This site counts visits anonymously, without cookies. If you accept, it also uses Google Analytics ' +
      'cookies for more detail, such as which pages are read and roughly where visitors are from.</p>' +
      '<div class="consent-actions">' +
      '<button type="button" class="consent-btn" data-c="denied">Decline</button>' +
      '<button type="button" class="consent-btn consent-btn-primary" data-c="granted">Accept</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]');
      if (b) choose(b.getAttribute('data-c'));
    });
    document.body.appendChild(banner);
  }

  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  if (stored === 'granted') loadGA();

  function initUI() {
    var foot = document.querySelector('footer.site-foot');
    if (foot) {
      var link = document.createElement('button');
      link.type = 'button';
      link.className = 'consent-link';
      link.textContent = 'Cookie settings';
      link.addEventListener('click', showBanner);
      foot.appendChild(link);
    }
    if (stored !== 'granted' && stored !== 'denied') showBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
  else initUI();
})();

// Cookie-free visit counter (GoatCounter). Counts every visit, including people who
// decline the analytics banner: it sets no cookies, stores nothing in the browser and
// keeps no IP addresses, so it needs no consent. Dashboard: https://rohitmattu.goatcounter.com
(function () {
  var GC_CODE = 'rohitmattu';
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return; // don't count local previews
  var s = document.createElement('script');
  s.async = true;
  s.src = '//gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + GC_CODE + '.goatcounter.com/count');
  document.head.appendChild(s);
})();
