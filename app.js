/* Newvora Interactive Runtime — Shared across /, /india/, and /gurugram/ */
(function () {
  'use strict';

  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };

  /* Mobile nav drawer */
  var burger = document.querySelector('[data-burger]');
  var navlinks = document.getElementById('navlinks');
  if (burger && navlinks) {
    burger.addEventListener('click', function () {
      var open = navlinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('a', navlinks).forEach(function (a) {
      a.addEventListener('click', function () {
        navlinks.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Smart sticky header */
  var hdr = document.querySelector('[data-header]');
  var lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    if (!hdr) return;
    var y = window.scrollY;
    hdr.classList.toggle('scrolled', y > 24);
    var menuOpen = navlinks && navlinks.classList.contains('open');
    if (!RM && !menuOpen) {
      hdr.classList.toggle('hide', y > 420 && y > lastY);
    }
    lastY = y;
  }, { passive: true });

  /* Hero rotating media console */
  (function initHeroVideos() {
    var CLIPS = ['/hero.mp4', '/media/c2.mp4', '/media/c4.mp4', '/media/c3.mp4', '/media/c1.mp4'];
    var tiles = $$('.ctile');
    if (!tiles.length) return;
    var alive = [];
    var probed = 0;

    function setTile(tile, src) {
      var v = tile.querySelector('video');
      if (!v) return;
      v.src = src;
      if (!RM) v.play().catch(function () {});
    }

    function start() {
      alive.sort(function (a, b) { return CLIPS.indexOf(a) - CLIPS.indexOf(b); });
      if (!alive.length) {
        tiles.forEach(function (t, i) { if (i > 0) t.style.display = 'none'; });
        setTile(tiles[0], '/hero.mp4');
        return;
      }
      tiles.forEach(function (t, i) { setTile(t, alive[i % alive.length]); });
      if (alive.length <= tiles.length || RM) return;
      var idx = tiles.length;
      var slot = 0;
      setInterval(function () {
        var t = tiles[slot];
        t.classList.add('out');
        setTimeout(function () {
          setTile(t, alive[idx % alive.length]);
          idx++;
          t.classList.remove('out');
          t.classList.add('in');
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { t.classList.remove('in'); });
          });
        }, 650);
        slot = (slot + 1) % tiles.length;
      }, 5200);
    }

    CLIPS.forEach(function (src) {
      var v = document.createElement('video');
      v.preload = 'metadata';
      var done = function () {
        probed++;
        if (probed === CLIPS.length) start();
      };
      v.onloadedmetadata = function () { alive.push(src); done(); };
      v.onerror = done;
      v.src = src;
    });
  })();

  /* Higgsfield engineering showcase film */
  (function initFilm() {
    var v = document.getElementById('film');
    if (!v) return;
    var mobile = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
    v.poster = mobile ? '/assets/film/chaos-to-system-mobile.jpg' : '/assets/film/chaos-to-system.jpg';
    v.src = mobile ? '/assets/film/chaos-to-system-mobile.mp4' : '/assets/film/chaos-to-system.mp4';
    if (RM) {
      v.removeAttribute('autoplay');
      v.controls = true;
      return;
    }
    v.play().catch(function () {});
  })();

  /* Hover-to-preview demo cards & Lightbox */
  (function initDemos() {
    $$('.demo-card[data-lb]').forEach(function (card) {
      var v = card.querySelector('video[data-hover]');
      if (!v) return;
      if (window.matchMedia && window.matchMedia('(hover: hover)').matches && !RM) {
        card.addEventListener('mouseenter', function () {
          if (!v.src) v.src = v.dataset.hover;
          v.play().then(function () { card.classList.add('playing'); }).catch(function () {});
        });
        card.addEventListener('mouseleave', function () {
          v.pause();
          card.classList.remove('playing');
        });
      } else {
        var h = card.querySelector('.demo-hint');
        if (h) h.textContent = 'TAP TO WATCH';
      }
    });

    var dlg = document.querySelector('[data-lightbox]');
    var body = document.querySelector('[data-lb-body]');
    if (!dlg || !body || !dlg.showModal) return;

    function openLB(el) {
      var src = el.dataset.lb || '';
      var poster = el.dataset.poster || '';
      var title = el.dataset.title || 'Live Workflow Demo';
      body.innerHTML =
        '<video src="' + src + '" poster="' + poster + '" controls autoplay playsinline></video>' +
        '<div class="lb-bar"><b>' + title + '</b>' +
        '<a class="btn btn-primary" href="https://calendly.com/ry342315/30min" target="_blank" rel="noopener">Book a call for this workflow →</a></div>';
      dlg.showModal();
    }

    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-lb]');
      if (!el) return;
      e.preventDefault();
      openLB(el);
    });

    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-lb]')) {
        e.preventDefault();
        openLB(e.target);
      }
    });

    dlg.addEventListener('close', function () { body.innerHTML = ''; });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    var closeBtn = dlg.querySelector('[data-lb-close]');
    if (closeBtn) closeBtn.addEventListener('click', function () { dlg.close(); });
  })();

  /* Interactive Scope & Tier Selector */
  (function initScopeFinder() {
    var root = document.querySelector('[data-scope-finder]');
    if (!root) return;
    var tabs = $$('[data-scope-tab]', root);
    var outBadge = root.querySelector('[data-scope-badge]');
    var outTitle = root.querySelector('[data-scope-title]');
    var outSummary = root.querySelector('[data-scope-summary]');
    var outPrice = root.querySelector('[data-scope-price]');
    var outTimeline = root.querySelector('[data-scope-timeline]');
    var prefillBtn = root.querySelector('[data-scope-prefill]');
    var activePrefill = '';

    function selectTab(btn) {
      tabs.forEach(function (t) {
        var active = t === btn;
        t.classList.toggle('active', active);
        t.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (outBadge) outBadge.textContent = btn.dataset.badge || '';
      if (outTitle) outTitle.textContent = btn.dataset.pkg || '';
      if (outSummary) outSummary.textContent = btn.dataset.summary || '';
      if (outPrice) outPrice.textContent = btn.dataset.price || '';
      if (outTimeline) outTimeline.textContent = btn.dataset.timeline || '';
      activePrefill = btn.dataset.prefill || '';

      $$('.pkg-card').forEach(function (c) { c.classList.remove('is-selected'); });
      if (btn.dataset.cardId) {
        var target = document.getElementById(btn.dataset.cardId);
        if (target) target.classList.add('is-selected');
      }
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { selectTab(t); });
    });

    if (tabs.length) selectTab(tabs[0]);

    if (prefillBtn) {
      prefillBtn.addEventListener('click', function () {
        var msg = document.getElementById('p-msg');
        var nameInput = document.getElementById('p-name');
        var contact = document.getElementById('contact');
        if (msg && activePrefill) {
          msg.value = activePrefill;
        }
        if (contact) {
          contact.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
        }
        if (nameInput) {
          setTimeout(function () { nameInput.focus(); }, 300);
        }
      });
    }
  })();

  /* Scroll Reveal & Odometers */
  (function initMotion() {
    var targets = $$('.cap-card, .demo-card, .ind-card, .arch-card, .tech-col, .gov-card, .pipe-step, .model-card, .pkg-card, .prose-card, .faq-item');
    targets.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 3) * 60 + 'ms';
    });

    if ('IntersectionObserver' in window && !RM) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });
      targets.forEach(function (t) { io.observe(t); });
    } else {
      targets.forEach(function (t) { t.classList.add('in'); });
    }

    var odos = $$('[data-odo]');
    if (!odos.length) return;
    var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
    if ('IntersectionObserver' in window && !RM) {
      var oio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          oio.unobserve(entry.target);
          var el = entry.target;
          var to = Number(el.dataset.value || 0);
          var num = el.querySelector('[data-odo-num]');
          if (!num) return;
          var t0 = performance.now();
          function step(t) {
            var p = Math.min(1, (t - t0) / 1100);
            var k = 1 - Math.pow(1 - p, 4);
            num.textContent = fmt(to * k);
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      }, { threshold: 0.35 });
      odos.forEach(function (o) { oio.observe(o); });
    } else {
      odos.forEach(function (o) {
        var num = o.querySelector('[data-odo-num]');
        if (num) num.textContent = fmt(Number(o.dataset.value || 0));
      });
    }
  })();

  /* FAQ Accordion */
  $$('[data-faq-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var ans = item && item.querySelector('.faq-a');
      if (!item || !ans) return;
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      ans.style.maxHeight = open ? ans.scrollHeight + 'px' : '0';
    });
  });

  /* Project Form (Vercel function /api/project, emails via Resend) + WhatsApp/Email Fallback */
  (function initForm() {
    var f = document.getElementById('pForm');
    if (!f) return;
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      var fd = new FormData(f);
      var ok = document.getElementById('pOk');
      try {
        var r = await fetch('/api/project', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(fd).toString()
        });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        $$('input, textarea, button, select', f).forEach(function (x) { x.disabled = true; });
        if (ok) ok.style.display = 'block';
      } catch (_) {
        var keep = ['name', 'phone', 'business', 'preferred_way', 'best_time', 'email', 'message'];
        var msg = 'Call back request:\n' + keep.filter(function (k) { return fd.get(k); })
          .map(function (k) { return k.replace('_', ' ') + ': ' + fd.get(k); }).join('\n');
        var mail = 'mailto:riya@newvora.in?subject=' + encodeURIComponent('Call back request from newvora.in') + '&body=' + encodeURIComponent(msg);
        var wa = 'https://wa.me/918377062790?text=' + encodeURIComponent(msg);
        var viaWa = /whatsapp/i.test(fd.get('preferred_way') || '');
        var box = document.getElementById('pFallback');
        if (!box) {
          box = document.createElement('div');
          box.id = 'pFallback';
          box.className = 'form-fallback';
          f.appendChild(box);
        }
        var bMail = '<a class="btn btn-mail" data-mail="form" href="' + mail + '" style="flex:1">Send by email</a>';
        var bWa = '<a class="btn btn-wa" href="' + wa + '" target="_blank" rel="noopener" style="flex:1">Send on WhatsApp</a>';
        box.innerHTML = '<p style="margin:0 0 10px">Our form did not go through just now. One tap sends your details to Riya instead:</p>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap">' + (viaWa ? bWa + bMail : bMail + bWa) + '</div>';
      }
    });
  })();

  /* Calendly Popup Widget */
  (function initCalendly() {
    var URL = 'https://calendly.com/ry342315/30min';
    var loading = null;
    function load() {
      if (window.Calendly) return Promise.resolve();
      if (loading) return loading;
      loading = new Promise(function (res, rej) {
        var l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = 'https://assets.calendly.com/assets/external/widget.css';
        document.head.appendChild(l);
        var s = document.createElement('script');
        s.src = 'https://assets.calendly.com/assets/external/widget.js';
        s.async = true;
        s.onload = res;
        s.onerror = rej;
        document.head.appendChild(s);
      });
      return loading;
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="' + URL + '"]');
      if (!a) return;
      e.preventDefault();
      var path = window.location.pathname;
      var src = path.indexOf('/india') === 0 ? 'india' : (path.indexOf('/gurugram') === 0 ? 'gurugram' : 'home');
      var url = URL + '?hide_gdpr_banner=1&utm_source=newvora.in&utm_medium=website&utm_campaign=' + src;
      load().then(function () {
        window.Calendly.initPopupWidget({ url: url });
      }).catch(function () {
        window.open(url, '_blank', 'noopener');
      });
    });
  })();

  /* One-click Email Toast + Clipboard Copy + Gmail Fallback */
  (function initMailToast() {
    var ADDR = 'riya@newvora.in';
    var toast = document.createElement('div');
    toast.className = 'mtoast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
    var timer;
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-mail]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      var q = href.split('?')[1] || '';
      var p = new URLSearchParams(q);
      var gm = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + ADDR +
        '&su=' + encodeURIComponent(p.get('subject') || 'Project enquiry') +
        '&body=' + encodeURIComponent(p.get('body') || '');
      try {
        if (navigator.clipboard) navigator.clipboard.writeText(ADDR);
      } catch (_) {}
      toast.innerHTML = 'Opening your email app&hellip; ' + ADDR + ' is copied. <a href="' + gm + '" target="_blank" rel="noopener">Use Gmail instead</a>';
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('show'); }, 7000);
      try {
        if (window.gtag) window.gtag('event', 'email_click', { location: a.dataset.mail });
      } catch (_) {}
    });
  })();
})();
