/* Horizon 4 You — interactions & NL/EN language switching */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');

  var DICT = window.H4Y_I18N || {};
  var KEY = 'h4y-lang';
  var page = document.body.getAttribute('data-page') || 'home';

  function getLang() {
    try { var l = localStorage.getItem(KEY); if (l === 'nl' || l === 'en') return l; } catch (e) {}
    return 'nl';
  }
  function saveLang(l) { try { localStorage.setItem(KEY, l); } catch (e) {} }

  function applyLang(lang) {
    doc.setAttribute('lang', lang);
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (DICT[k] && DICT[k][lang] != null) el.innerHTML = DICT[k][lang];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-ph');
      if (DICT[k] && DICT[k][lang] != null) el.setAttribute('placeholder', DICT[k][lang]);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (DICT[k] && DICT[k][lang] != null) el.setAttribute('aria-label', DICT[k][lang]);
    });
    var t = DICT['meta.' + page + '.title'], d = DICT['meta.' + page + '.desc'];
    if (t) document.title = t[lang];
    if (d) { var m = document.querySelector('meta[name="description"]'); if (m) m.setAttribute('content', d[lang]); }
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
  }

  var current = getLang();
  if (current !== 'nl') applyLang(current); else applyLang('nl');

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]');
    if (!b) return;
    current = b.getAttribute('data-lang');
    saveLang(current);
    applyLang(current);
  });

  /* Header shadow on scroll */
  var header = document.querySelector('.header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile drawer */
  var burger = document.querySelector('.hamburger');
  var drawer = document.getElementById('drawer');
  function setDrawer(open) {
    if (!burger || !drawer) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('no-scroll', open);
  }
  if (burger) burger.addEventListener('click', function () { setDrawer(burger.getAttribute('aria-expanded') !== 'true'); });
  if (drawer) drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1024) setDrawer(false); });

  /* Desktop dropdown */
  document.querySelectorAll('.nav__item--dd').forEach(function (item) {
    var btn = item.querySelector('.nav__link');
    var timer;
    function open(v) { item.classList.toggle('is-open', v); btn.setAttribute('aria-expanded', v ? 'true' : 'false'); }
    item.addEventListener('mouseenter', function () { clearTimeout(timer); open(true); });
    item.addEventListener('mouseleave', function () { timer = setTimeout(function () { open(false); }, 150); });
    btn.addEventListener('click', function (e) { e.preventDefault(); open(!item.classList.contains('is-open')); });
    item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) open(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    setDrawer(false);
    document.querySelectorAll('.nav__item--dd.is-open').forEach(function (i) { i.classList.remove('is-open'); });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav__item--dd')) document.querySelectorAll('.nav__item--dd.is-open').forEach(function (i) { i.classList.remove('is-open'); });
  });

  /* Reveal on scroll */
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('is-in'); }); }

  /* Year */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Contact form — composes an email in the visitor's mail app (no third-party form service) */
  var form = document.getElementById('contact-form');
  if (form) {
    var TO = 'info@horizon-4-you.com';
    function tr(k) { return (DICT[k] && DICT[k][current]) || ''; }
    function val(n) { var f = form.elements[n]; return f ? String(f.value || '').trim() : ''; }
    function mark(name, bad) { var f = form.querySelector('[name="' + name + '"]'); if (f) f.closest('.field').classList.toggle('is-invalid', bad); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (val('website')) return; // honeypot
      var name = val('name'), email = val('email'), msg = val('message');
      var okName = name.length >= 2;
      var okMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      var okMsg = msg.length >= 10;
      mark('name', !okName); mark('email', !okMail); mark('message', !okMsg);
      var consent = form.elements['consent'];
      var okConsent = consent && consent.checked;
      var cWrap = form.querySelector('.consent');
      if (cWrap) cWrap.style.color = okConsent ? '' : '#A93226';
      if (!(okName && okMail && okMsg && okConsent)) {
        var first = form.querySelector('.is-invalid input, .is-invalid textarea');
        if (first) first.focus();
        return;
      }
      var sel = form.elements['service'];
      var service = sel && sel.selectedIndex > 0 ? sel.options[sel.selectedIndex].text : '-';
      var lines = [
        tr('form.mail.name') + ': ' + name,
        tr('form.mail.company') + ': ' + (val('company') || '-'),
        tr('form.mail.email') + ': ' + email,
        tr('form.mail.phone') + ': ' + (val('phone') || '-'),
        tr('form.mail.service') + ': ' + service,
        '',
        msg
      ];
      var subject = tr('form.mail.subject') + ' — ' + name;
      window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      var st = document.getElementById('form-status');
      if (st) st.classList.add('is-visible');
    });
    form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f) f.classList.remove('is-invalid'); });
  }
})();
