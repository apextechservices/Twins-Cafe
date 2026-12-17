/* =========================================================
   TWINS — The Twins Experience (photo gallery page)
   Photo river hero, filterable masonry with wipe-in reveals,
   pointer tilt, and a swipeable lightbox. No dependencies.
   ========================================================= */
(function () {
  'use strict';
  var CFG = window.TWINS_CONFIG, I18N = window.TWINS_I18N;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var lang = root.lang === 'ar' ? 'ar' : 'en';

  // tags: food | places | nights
  var PHOTOS = [
    { f: 'gallery/branch-night', w: 1000, h: 800, tags: ['places', 'nights'], en: 'A Twins branch after sunset', ar: 'فرع توينز بعد المغرب' },
    { f: 'gallery/zalabia-tea', w: 1000, h: 1054, tags: ['food'], en: 'Zalabia and milk tea for the table', ar: 'زلابية وشاي باللبن للطاولة' },
    { f: 'gallery/nile-sunset', w: 1000, h: 1333, tags: ['places'], en: 'Sunset over the Nile', ar: 'غروب على النيل' },
    { f: 'gallery/zalabia-pistachio', w: 950, h: 1080, tags: ['food'], en: 'Pistachio, Nutella and white chocolate zalabia', ar: 'زلابية فستق ونوتيلا وشكلاتة بيضاء' },
    { f: 'gallery/garden-path', w: 1000, h: 1333, tags: ['places', 'nights'], en: 'The lantern path', ar: 'ممر الفوانيس' },
    { f: 'gallery/agashi-plate', w: 1000, h: 999, tags: ['food'], en: 'Agashi skewers with fresh juices', ar: 'أقاشي مع العصائر الفريش' },
    { f: 'gallery/garden-night', w: 722, h: 1280, tags: ['nights'], en: 'Garden nights', ar: 'سهرات الجنينة' },
    { f: 'gallery/tea-zalabia', w: 1000, h: 1151, tags: ['food'], en: 'Shai and zalabia, the ritual', ar: 'الشاي والزلابية، الطقس الأصلي' },
    { f: 'gallery/nile-terrace', w: 1000, h: 1000, tags: ['places'], en: 'Terrace seating by the river', ar: 'جلسات التراس على النهر' },
    { f: 'gallery/event-night', w: 1000, h: 1214, tags: ['nights'], en: 'Twins music nights', ar: 'ليالي توينز الغنائية' },
    { f: 'gallery/zalabia-juices', w: 1000, h: 1021, tags: ['food'], en: 'Colourful zalabia and cold drinks', ar: 'زلابية ملونة ومشروبات باردة' },
    { f: 'gallery/twins-sign', w: 1000, h: 1333, tags: ['places'], en: 'Welcome to Twins', ar: 'أهلًا بيك في توينز' },
    { f: 'hero-branch', w: 1400, h: 1120, tags: ['places', 'nights'], en: 'The garden terrace, lit up', ar: 'تراس الجنينة منوّر' },
    { f: 'gallery/garden-lights', w: 1000, h: 1333, tags: ['nights', 'places'], en: 'String lights on the lawn', ar: 'أنوار على النجيلة' },
    { f: 'gallery/nile-tea', w: 676, h: 1080, tags: ['food', 'places'], en: 'Tea with a Nile view', ar: 'شاي بإطلالة على النيل' },
    { f: 'gallery/zalabia-spread', w: 1000, h: 935, tags: ['food'], en: 'A full zalabia spread', ar: 'صينية زلابية كاملة' }
  ];
  function src(p) { return 'assets/img/' + p.f + '.jpg'; }
  function L(o) { return o[lang] || o.en; }
  function t(k) { var v = I18N[lang][k]; return v === undefined ? (I18N.en[k] || k) : v; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- i18n ---------- */
  function applyI18n() {
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $$('.lang__opt').forEach(function (o) { o.classList.toggle('is-on', o.getAttribute('data-l') === lang); });
    $('#langToggle').setAttribute('aria-label', t('lang.switch'));
    document.title = (lang === 'ar' ? 'تجربة توينز' : 'The Twins Experience') + ' | Twins توينز';
    splitTitle();
    root.classList.remove('i18n-pending');
  }

  // Title words rise in one by one
  function splitTitle() {
    var h = $('.exp-title'), i = 0;
    function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement('span'); o.className = 'word';
            var inner = document.createElement('span'); inner.className = 'word__in'; inner.style.setProperty('--w', i++);
            inner.textContent = w; o.appendChild(inner); frag.appendChild(o);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    }
    wrap(h);
  }

  /* ---------- hero river: 3 columns drifting in opposite directions ---------- */
  function renderRiver() {
    var cols = [[], [], []];
    PHOTOS.forEach(function (p, i) { cols[i % 3].push(p); });
    $('#river').innerHTML = cols.map(function (c, k) {
      var imgs = c.concat(c).map(function (p, j) {
        return '<img src="' + src(p) + '" width="' + p.w + '" height="' + p.h + '" alt="" ' + (j < 2 ? '' : 'loading="lazy" ') + 'decoding="async">';
      }).join('');
      return '<div class="river__col river__col--' + (k + 1) + '"><div class="river__track">' + imgs + '</div></div>';
    }).join('');
  }

  /* ---------- masonry grid ---------- */
  var filter = 'all';
  function visible() { return PHOTOS.filter(function (p) { return filter === 'all' || p.tags.indexOf(filter) > -1; }); }

  function renderGrid() {
    $('#expGrid').innerHTML = PHOTOS.map(function (p, i) {
      var on = filter === 'all' || p.tags.indexOf(filter) > -1;
      return '<figure class="xshot"' + (on ? '' : ' hidden') + ' data-i="' + i + '">' +
        '<button class="xshot__btn" type="button" aria-label="' + esc(t('exp.view') + ': ' + L(p)) + '">' +
        '<span class="xshot__media"><img src="' + src(p) + '" width="' + p.w + '" height="' + p.h + '" alt="' + esc(L(p)) + '" loading="lazy" decoding="async"></span>' +
        '<figcaption class="xshot__cap"><span>' + esc(L(p)) + '</span><svg class="ic" aria-hidden="true"><use href="#i-expand"/></svg></figcaption>' +
        '</button></figure>';
    }).join('');
    $('#expTotal').textContent = PHOTOS.length;
    observeShots();
  }

  var shotObs = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    var batch = entries.filter(function (e) { return e.isIntersecting; });
    batch.forEach(function (e, k) {
      e.target.style.setProperty('--d', k);
      e.target.classList.add('is-in');
      shotObs.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 }) : null;

  function observeShots() {
    $$('#expGrid .xshot:not([hidden])').forEach(function (el) {
      el.classList.remove('is-in');
      if (!shotObs || reduceMotion) el.classList.add('is-in'); else shotObs.observe(el);
    });
  }

  function setFilter(f) {
    if (f === filter) return;
    filter = f;
    $$('#expFilters [data-f]').forEach(function (b) {
      var on = b.getAttribute('data-f') === f;
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
    });
    moveInd();
    var grid = $('#expGrid');
    if (reduceMotion) { applyFilter(); return; }
    grid.classList.add('is-filtering');
    setTimeout(function () { applyFilter(); grid.classList.remove('is-filtering'); }, 280);
  }
  function applyFilter() {
    $$('#expGrid .xshot').forEach(function (el) {
      var p = PHOTOS[+el.getAttribute('data-i')];
      el.hidden = !(filter === 'all' || p.tags.indexOf(filter) > -1);
    });
    observeShots();
  }

  function moveInd(instant) {
    var g = $('#expFilters'), b = $('[aria-selected="true"]', g), ind = $('.sm-ind', g);
    if (!b || !b.offsetWidth) return;
    if (instant) g.classList.add('no-anim');
    ind.style.width = b.offsetWidth + 'px'; ind.style.height = b.offsetHeight + 'px';
    ind.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)';
    if (instant) { void g.offsetWidth; g.classList.remove('no-anim'); }
  }

  /* subtle 3D tilt that follows the pointer (desktop only) */
  function initTilt() {
    if (!finePointer || reduceMotion) return;
    var grid = $('#expGrid');
    grid.addEventListener('pointermove', function (e) {
      var m = e.target.closest('.xshot__btn'); if (!m) return;
      var r = m.getBoundingClientRect();
      m.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2) + 'deg');
      m.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -7).toFixed(2) + 'deg');
    });
    grid.addEventListener('pointerout', function (e) {
      var m = e.target.closest('.xshot__btn');
      if (m && !m.contains(e.relatedTarget)) { m.style.setProperty('--rx', '0deg'); m.style.setProperty('--ry', '0deg'); }
    });
  }

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox'), cur = 0, lastFocus = null;
  function show(i, dir) {
    var list = visible(); if (!list.length) return;
    cur = (i + list.length) % list.length;
    var p = list[cur], img = $('#lbImg');
    img.classList.remove('lb-from-next', 'lb-from-prev'); void img.offsetWidth;
    if (dir) img.classList.add(dir > 0 ? 'lb-from-next' : 'lb-from-prev');
    img.src = src(p); img.alt = L(p);
    $('#lbCap').textContent = L(p);
    $('#lbCount').textContent = (cur + 1) + ' / ' + list.length;
  }
  function step(d) { show(cur + d, d); }
  function openLb(photo) {
    lastFocus = document.activeElement;
    var list = visible();
    show(list.indexOf(photo));
    lb.showModal(); document.body.classList.add('is-locked');
  }
  function closeLb() {
    if (!lb.open) return;
    if (reduceMotion) { lb.close(); return; }
    lb.classList.add('is-closing');
    setTimeout(function () { lb.classList.remove('is-closing'); lb.close(); }, 220);
  }
  function initLightbox() {
    $('#expGrid').addEventListener('click', function (e) {
      var f = e.target.closest('.xshot'); if (f) openLb(PHOTOS[+f.getAttribute('data-i')]);
    });
    lb.addEventListener('close', function () { document.body.classList.remove('is-locked'); if (lastFocus) lastFocus.focus(); });
    lb.addEventListener('cancel', function (e) { e.preventDefault(); closeLb(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    $('#lbClose').addEventListener('click', closeLb);
    // "previous" is visually on the start side, so in RTL it moves the other way
    $('#lbPrev').addEventListener('click', function () { step(-1); });
    $('#lbNext').addEventListener('click', function () { step(1); });
    lb.addEventListener('keydown', function (e) {
      var rtl = root.dir === 'rtl';
      if (e.key === 'ArrowRight') step(rtl ? -1 : 1);
      if (e.key === 'ArrowLeft') step(rtl ? 1 : -1);
    });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) step((dx < 0 ? 1 : -1) * (root.dir === 'rtl' ? -1 : 1));
    });
  }

  /* ---------- shared chrome ---------- */
  function initChrome() {
    var c = CFG.contact;
    $$('[data-href]').forEach(function (a) {
      var k = a.getAttribute('data-href');
      if (k === 'instagram') a.href = c.instagram;
      if (k === 'facebook') a.href = c.facebook;
    });
    $('#year').textContent = new Date().getFullYear();

    $('#langToggle').addEventListener('click', function () {
      lang = lang === 'ar' ? 'en' : 'ar';
      try { localStorage.setItem('twins.lang', lang); } catch (e) {}
      applyI18n(); renderGrid(); moveInd(true);
      $$('.exp-title .word').forEach(function (w) { w.classList.add('is-in'); });
    });

    var nav = $('#nav');
    function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    var drawer = $('#drawer'), burger = $('#burger');
    function openDrawer() { drawer.hidden = false; document.body.classList.add('is-locked'); burger.setAttribute('aria-expanded', 'true'); requestAnimationFrame(function () { drawer.classList.add('is-open'); }); }
    function closeDrawer() { if (drawer.hidden) return; drawer.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('is-locked'); setTimeout(function () { drawer.hidden = true; }, 420); }
    burger.addEventListener('click', openDrawer);
    drawer.addEventListener('click', function (e) { if (e.target.closest('[data-close-drawer]')) closeDrawer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

    $('#expFilters').addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]'); if (b) setFilter(b.getAttribute('data-f'));
    });
    $('#expFilters').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var tabs = $$('[role="tab"]', $('#expFilters')), i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var d = (e.key === 'ArrowRight' ? 1 : -1) * (root.dir === 'rtl' ? -1 : 1);
      var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); e.preventDefault();
    });
    window.addEventListener('resize', function () { moveInd(true); });

    // fade-up reveals
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.add('is-in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' }) : null;
    $$('[data-anim]').forEach(function (el) {
      if (el.hasAttribute('data-delay')) el.style.setProperty('--d', el.getAttribute('data-delay'));
      if (!io || reduceMotion) el.classList.add('is-in'); else io.observe(el);
    });

    if (finePointer && !reduceMotion) {
      $$('.magnetic').forEach(function (b) {
        b.addEventListener('pointermove', function (e) {
          var r = b.getBoundingClientRect();
          b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + 'px)';
        });
        b.addEventListener('pointerleave', function () { b.style.transform = ''; });
      });
    }
  }

  function boot() {
    applyI18n();
    renderRiver();
    renderGrid();
    initChrome();
    initTilt();
    initLightbox();
    moveInd(true);
    var ready = function () {
      requestAnimationFrame(function () {
        document.body.classList.add('is-ready');
        $$('.exp-title .word').forEach(function (w) { w.classList.add('is-in'); });
        moveInd(true);
      });
    };
    if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 900); })]).then(ready); else ready();
  }
  boot();
})();
