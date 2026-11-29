/* Carolina Garagna — interazioni del sito (vanilla JS, nessuna libreria) */
(function () {
  'use strict';

  /* =====================================================================
     CONFIGURAZIONE INVIO MODULI
     Inserire l'endpoint di un servizio di invio autorizzato dalla
     professionista (es. Formspree, Getform o una funzione serverless),
     collegato a un recapito confermato da Carolina.
     Finché resta vuoto, i moduli NON inviano nulla e lo dichiarano.
     ===================================================================== */
  var FORM_ENDPOINT = '';
  var TOUR_ENDPOINT = ''; // facoltativo: se vuoto si usa FORM_ENDPOINT

  var INSTAGRAM_URL = 'https://www.instagram.com/carolinagaragna.lashtrainer/';
  var LASH_TOUR_URL = 'https://lashtourccm.netlify.app/';

  /* Edizioni LASH TOUR (mese: 0 = gennaio) */
  var EDITIONS = [
    { id: 'palermo-2026', city: 'Palermo', year: 2026, month: 10, days: [14, 15, 16] },
    { id: 'desenzano-2027', city: 'Desenzano del Garda', year: 2027, month: 0, days: [16, 17, 18] }
  ];

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Anno copyright ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Header ---------- */
  var header = document.querySelector('.site-header');
  function onScrollHeader() { header.classList.toggle('is-scrolled', window.scrollY > 8); }

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  var toggleLabel = toggle.querySelector('.visually-hidden');
  var mqMobile = window.matchMedia('(max-width: 1199px)');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    toggleLabel.textContent = open ? 'Chiudi il menu' : 'Apri il menu';
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a') && mqMobile.matches) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setMenu(false);
  });
  mqMobile.addEventListener('change', function () { setMenu(false); });

  /* ---------- Voce di menu attiva ---------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('ul a'));
  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var s = document.querySelector(a.getAttribute('href'));
      if (s) navObserver.observe(s);
    });
  }

  /* ---------- Comparsa progressiva ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Effetti legati allo scroll: timeline e orbita ---------- */
  var timeline = document.querySelector('[data-timeline]');
  var steps = timeline ? Array.prototype.slice.call(timeline.querySelectorAll('.timeline-step')) : [];
  var orbitRing = document.querySelector('.orbit-ring');

  function updateScrollEffects() {
    var vh = window.innerHeight;
    if (timeline) {
      var p;
      if (reduceMotion) { p = 1; }
      else {
        var r = timeline.getBoundingClientRect();
        // la linea si completa mentre la timeline attraversa la parte centrale dello schermo
        p = (vh * 0.78 - r.top) / (r.height + vh * 0.2);
        p = Math.max(0, Math.min(1, p));
      }
      timeline.style.setProperty('--p', p.toFixed(3));
      steps.forEach(function (step, i) {
        var threshold = steps.length > 1 ? i / (steps.length - 1) : 0;
        if (p >= threshold - 0.02 && p > 0) step.classList.add('is-active');
        else if (p < threshold - 0.1) step.classList.remove('is-active');
      });
    }
    if (orbitRing && !reduceMotion) {
      var o = orbitRing.getBoundingClientRect();
      var rot = ((vh - o.top) / (vh + o.height)) * 90 - 45; // ruota solo durante lo scroll
      orbitRing.style.setProperty('--orbit-rot', rot.toFixed(1) + 'deg');
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScrollHeader(); updateScrollEffects(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScrollHeader(); updateScrollEffects();

  /* ---------- FAQ: tutte chiuse all'apertura ---------- */
  document.querySelectorAll('.faq-q button').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      if (open) {
        panel.classList.remove('is-open');
        var done = function () { panel.hidden = true; panel.removeEventListener('transitionend', done); };
        if (reduceMotion) done(); else { panel.addEventListener('transitionend', done); setTimeout(done, 450); }
      } else {
        panel.hidden = false;
        void panel.offsetHeight;
        panel.classList.add('is-open');
      }
    });
  });

  /* ---------- Validazione moduli ---------- */
  var baseRules = {
    nome: function (v) { return v.trim().length >= 2 ? '' : 'Inserisci il tuo nome e cognome.'; },
    email: function (v) {
      if (!v.trim()) return 'Inserisci il tuo indirizzo email.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : "L'indirizzo email non sembra corretto: controlla la presenza di @ e del dominio.";
    },
    privacy: function (_v, el) { return el.checked ? '' : "Per proseguire è necessario prendere visione dell'informativa privacy."; }
  };
  function phoneRule(required) {
    return function (v) {
      if (!v.trim()) return required ? 'Inserisci un numero di telefono.' : '';
      return /^[+\d][\d\s().-]{5,}$/.test(v.trim()) ? '' : 'Il numero può contenere solo cifre, spazi e il prefisso +.';
    };
  }

  function setupForm(form, rules, endpoint, onReady) {
    var statusBox = form.querySelector('[data-form-status]');
    function validateField(el) {
      var rule = rules[el.name];
      if (!rule) return true;
      var msg = rule(el.value, el);
      var field = el.closest('.field');
      var err = document.getElementById(el.id + '-err');
      field.classList.toggle('has-error', !!msg);
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg;
      return !msg;
    }
    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      if (!el) return;
      el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox') validateField(el); });
      ['input', 'change'].forEach(function (ev) {
        el.addEventListener(ev, function () { if (el.closest('.field').classList.contains('has-error')) validateField(el); });
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      statusBox.textContent = '';
      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        var el = form.elements[name];
        if (el && !validateField(el) && !firstInvalid) firstInvalid = el;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }
      if (onReady && onReady() === false) return;

      if (!endpoint) {
        // Nessun sistema di invio configurato: nessuna simulazione e nessun falso messaggio di conferma.
        statusBox.innerHTML = form.dataset.unavailable;
        return;
      }
      var btn = form.querySelector('[type="submit"]');
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Invio in corso…';
      fetch(endpoint, { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(form) })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          form.reset();
          statusBox.textContent = form.dataset.success;
        })
        .catch(function () {
          statusBox.innerHTML = 'Si è verificato un problema e la richiesta <strong>non è stata inviata</strong>. Riprova più tardi oppure scrivimi su <a href="' + INSTAGRAM_URL + '" target="_blank" rel="noopener">Instagram</a>.';
        })
        .finally(function () { btn.disabled = false; btn.textContent = label; });
    });
  }

  /* Modulo contatti */
  var contactForm = document.getElementById('contact-form');
  contactForm.dataset.unavailable = 'La tua richiesta <strong>non è stata inviata</strong>: l\'invio online non è ancora attivo. Puoi scrivermi direttamente su <a href="' + INSTAGRAM_URL + '" target="_blank" rel="noopener">Instagram</a>.';
  contactForm.dataset.success = 'Grazie, la tua richiesta è stata inviata. Ti risponderò il prima possibile.';
  setupForm(contactForm, {
    nome: baseRules.nome,
    email: baseRules.email,
    telefono: phoneRule(false),
    motivo: function (v) { return v ? '' : 'Seleziona il motivo della richiesta.'; },
    messaggio: function (v) { return v.trim().length >= 10 ? '' : 'Scrivi un breve messaggio (almeno 10 caratteri).'; },
    privacy: baseRules.privacy
  }, FORM_ENDPOINT);

  /* ---------- LASH TOUR: dialog e calendario ---------- */
  var tourDialog = document.getElementById('tour-dialog');
  var tourForm = document.getElementById('tour-form');
  var calWrap = tourDialog.querySelector('[data-calendars]');
  var selectedLabel = tourForm.querySelector('[data-tour-selected]');
  var editionInput = document.getElementById('t-edizione');
  var lastTrigger = null;

  var MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var WEEKDAYS = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];

  function editionLabel(ed) { return ed.days.join(' · ') + ' ' + MONTHS[ed.month] + ' ' + ed.year; }

  function renderCalendars() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    calWrap.innerHTML = '';
    EDITIONS.forEach(function (ed) {
      var lastDay = new Date(ed.year, ed.month, ed.days[ed.days.length - 1]);
      var past = lastDay < today;
      var card = document.createElement('div');
      card.className = 'cal' + (past ? ' is-past' : '');
      card.dataset.edition = ed.id;

      var html = '<p class="cal-city"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>' + ed.city + '</p>';
      html += '<p class="cal-month">' + MONTHS[ed.month] + ' ' + ed.year + '</p>';
      html += '<div class="cal-grid" aria-hidden="true">';
      WEEKDAYS.forEach(function (w) { html += '<span class="cal-wd">' + w + '</span>'; });
      var first = new Date(ed.year, ed.month, 1).getDay();
      var offset = (first + 6) % 7; // lunedì come primo giorno
      var daysInMonth = new Date(ed.year, ed.month + 1, 0).getDate();
      for (var i = 0; i < offset; i++) html += '<span></span>';
      for (var d = 1; d <= daysInMonth; d++) {
        html += '<span class="cal-d' + (ed.days.indexOf(d) > -1 ? ' is-event' : '') + '">' + d + '</span>';
      }
      html += '</div>';
      html += '<p class="cal-dates">' + editionLabel(ed) + '</p>';
      html += past
        ? '<button type="button" class="btn btn-secondary cal-btn" disabled>Edizione conclusa</button>'
        : '<button type="button" class="btn btn-primary cal-btn" data-pick="' + ed.id + '">Iscriviti a ' + ed.city + '<span class="visually-hidden">, ' + editionLabel(ed) + '</span></button>';
      card.innerHTML = html;
      calWrap.appendChild(card);
    });
  }

  calWrap.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-pick]');
    if (!btn) return;
    var ed = EDITIONS.filter(function (x) { return x.id === btn.dataset.pick; })[0];
    calWrap.querySelectorAll('.cal').forEach(function (c) { c.classList.toggle('is-selected', c.dataset.edition === ed.id); });
    editionInput.value = ed.city + ' — ' + editionLabel(ed);
    selectedLabel.innerHTML = 'Edizione scelta: <strong>' + ed.city + '</strong>, ' + editionLabel(ed) + '.';
    tourForm.hidden = false;
    tourForm.querySelector('[data-form-status]').textContent = '';
    document.getElementById('t-nome').focus();
    tourForm.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  });

  tourForm.dataset.unavailable = 'La tua iscrizione <strong>non è stata inviata</strong>: l\'iscrizione online non è ancora attiva. Puoi scrivermi su <a href="' + INSTAGRAM_URL + '" target="_blank" rel="noopener">Instagram</a> oppure visitare il <a href="' + LASH_TOUR_URL + '" target="_blank" rel="noopener">sito del LASH TOUR</a>.';
  tourForm.dataset.success = 'Grazie, la tua richiesta di iscrizione è stata inviata. Ti contatteremo per confermare il posto.';
  setupForm(tourForm, {
    nome: baseRules.nome,
    email: baseRules.email,
    telefono: phoneRule(true),
    livello: function (v) { return v ? '' : 'Indica la tua esperienza.'; },
    privacy: baseRules.privacy
  }, TOUR_ENDPOINT || FORM_ENDPOINT);

  function openTour(trigger) {
    lastTrigger = trigger;
    renderCalendars();
    if (typeof tourDialog.showModal === 'function') tourDialog.showModal();
    else tourDialog.setAttribute('open', '');
    document.documentElement.style.overflow = 'hidden';
  }
  function afterClose() { document.documentElement.style.overflow = ''; }
  function closeTour() {
    if (tourDialog.open) tourDialog.close();
    afterClose();
    if (lastTrigger) lastTrigger.focus();
  }
  document.querySelectorAll('[data-open-tour]').forEach(function (b) {
    b.addEventListener('click', function () { openTour(b); });
  });
  tourDialog.querySelector('[data-close-tour]').addEventListener('click', closeTour);
  tourDialog.addEventListener('click', function (e) { if (e.target === tourDialog) closeTour(); }); // click sul backdrop
  tourDialog.addEventListener('close', afterClose); // chiusura con Esc
})();
