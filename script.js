(function () {
  'use strict';

  /* Mobile navigation */
  function initNav() {
    var btn = document.querySelector('.menu'), nav = document.getElementById('nav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      btn.setAttribute('aria-expanded', nav.classList.toggle('open'));
    });
  }

  /* Sketch viewer: buttons choose which highlighted sketch is shown */
  function initSketches() {
    document.querySelectorAll('.sketch').forEach(function (fig) {
      var btns = fig.querySelectorAll('.pick button'), imgs = fig.querySelectorAll('img');
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          imgs.forEach(function (i) { i.hidden = i.getAttribute('data-view') !== b.getAttribute('data-view'); });
        });
      });
    });
  }

  /* Contact form: sends through FormSubmit to aerisense.hk@gmail.com.
     If sending is not possible (opened as a local file, not activated yet, offline),
     it offers a Gmail draft and an email-app draft with the message already filled in. */
  function initForm() {
    var form = document.getElementById('inquiry'), msg = document.getElementById('status');
    if (!form) return;
    var EMAIL = 'aerisense.hk@gmail.com',
        btn = form.querySelector('button[type=submit]'), label = btn.textContent;
    form.elements['email'].addEventListener('input', function (e) { form.elements['_replyto'].value = e.target.value; });

    function say(cls, text, links) {
      msg.className = cls; msg.textContent = text;
      (links || []).forEach(function (l, i) {
        msg.appendChild(document.createTextNode(i ? ' or ' : ' '));
        var a = document.createElement('a'); a.href = l[1]; a.textContent = l[0];
        if (l[1].indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener'; }
        msg.appendChild(a);
      });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (el) {
        var bad = !el.value.trim() || !el.checkValidity();
        el.classList.toggle('err', bad);
        if (bad) ok = false;
      });
      if (!ok) { say('bad', 'Please fill in your name, a valid email, the inquiry type and your message.'); return; }
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      if (data._honey) return;
      data._replyto = data.email;
      var subject = 'Aerisense inquiry: ' + data.inquiry_type,
          body = 'Name: ' + data.name + '\nEmail: ' + data.email + '\nOrganization / role: ' + data.organization +
                 '\nInquiry type: ' + data.inquiry_type + '\n\n' + data.message,
          links = [
            ['Open a Gmail draft', 'https://mail.google.com/mail/?view=cm&fs=1&to=' + EMAIL + '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)],
            ['open your email app', 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)]
          ];
      if (location.protocol === 'file:') {
        say('bad', 'The form cannot send while this page is opened as a local file. It works once the site is online. For now, send your inquiry by email:', links);
        return;
      }
      btn.disabled = true; btn.textContent = 'Sending...'; say('good', 'Sending your inquiry...');
      fetch('https://formsubmit.co/ajax/' + EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res.success !== true && res.success !== 'true') throw new Error('not sent');
        say('good', 'Thank you, ' + data.name + '. Your inquiry has been sent to Aerisense. We will reply to ' + data.email + '.');
        form.reset();
      }).catch(function () {
        say('bad', 'Sorry, your inquiry could not be sent from this page. You can send it by email instead:', links);
      }).then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }

  /* Scroll reveal. Every element is revealed by IntersectionObserver, by a scroll/resize
     check, or by a 3s failsafe, so nothing can stay invisible. */
  function initReveal() {
    var els = Array.prototype.slice.call(document.querySelectorAll(
      'main h1, main h2, main .lead, main .prose, main .stat, main .rows article, main .flow li, ' +
      'main .sketch, main .rows article, main .mv article, main .team article, main .links a, main .note'));
    if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('js');
    els.forEach(function (e) { e.classList.add('rv'); });
    var pending = els.slice();
    function show(e) { e.classList.add('in'); }
    function check() {
      pending = pending.filter(function (e) {
        if (e.getBoundingClientRect().top < innerHeight * 0.98) { show(e); return false; }
        return true;
      });
      if (!pending.length) { removeEventListener('scroll', check); removeEventListener('resize', check); }
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (x) { if (x.isIntersecting) { show(x.target); io.unobserve(x.target); } });
      }, { threshold: 0 });
      els.forEach(function (e) { io.observe(e); });
    }
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    addEventListener('load', check);
    check();
    setTimeout(function () { els.forEach(show); }, 3000);
  }

  
  /* 4-layer neckband component selector */
  function initLayers() {
    var root = document.getElementById('layers-ui');
    if (!root) return;
    var buttons = root.querySelectorAll('[data-layer]');
    var panels = root.querySelectorAll('[data-layer-panel]');
    var imgs = root.querySelectorAll('img[data-layer-img]');
    function activate(id) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-layer') === id)); });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-layer-panel') !== id; });
      imgs.forEach(function (i) { i.hidden = i.getAttribute('data-layer-img') !== id; });
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { activate(b.getAttribute('data-layer')); });
    });
  }

  initNav(); initSketches(); initLayers(); initForm(); initReveal();
})();
