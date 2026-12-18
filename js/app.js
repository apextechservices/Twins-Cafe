/* =========================================================
   TWINS توينز — app
   Vanilla JS, no dependencies. Sections:
   1. helpers & state     5. customizer        9. forms
   2. i18n                6. cart              (gallery lives on experience.html)
   3. static renders      7. checkout/payments 11. motion
   4. menu                8. branches          12. boot
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- 1. helpers & state ---------------- */
  var CFG = window.TWINS_CONFIG, M = window.TWINS_MENU, I18N = window.TWINS_I18N;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };

  var state = {
    lang: root.lang === 'ar' ? 'ar' : 'en',
    cat: 'all',
    q: '',
    country: 'EG',
    branchId: null,
    cart: store.get('twins.cart', []),
    prefBranch: store.get('twins.branch', null)
  };

  var ITEM = {};
  M.ITEMS.forEach(function (it) { ITEM[it.id] = it; });
  var BRANCH = {};
  CFG.branches.forEach(function (b) { BRANCH[b.id] = b; });

  function t(key) {
    var v = I18N[state.lang][key];
    return v === undefined ? (I18N.en[key] !== undefined ? I18N.en[key] : key) : v;
  }
  function L(obj, base) { // localized field: L(item) -> item.en / item.ar ; L(item,'d') -> item.den / item.dar
    base = base || '';
    return obj[base + state.lang] || obj[base + 'en'] || '';
  }
  function money(n) { return state.lang === 'ar' ? n + ' ج.م' : n + ' EGP'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function imgSrc(name) {
    var jpg = /^zal-/.test(name) || name === 'shai-maqannan' || name === 'shai-bedra' || name === 'agashi';
    return 'assets/img/menu/' + name + (jpg ? '.jpg' : '.webp');
  }
  function icon(id, cls) { return '<svg class="ic ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }
  function wa(number, text) { return 'https://wa.me/' + number + '?text=' + encodeURIComponent(text); }
  function catOf(id) { for (var i = 0; i < M.CATEGORIES.length; i++) if (M.CATEGORIES[i].id === id) return M.CATEGORIES[i]; }
  function itemPrice(it, sizeKey) {
    if (it.sizes) { for (var i = 0; i < it.sizes.length; i++) if (it.sizes[i].k === sizeKey) return it.sizes[i].p; return it.sizes[0].p; }
    return it.price;
  }
  function minPrice(it) { return it.sizes ? it.sizes[0].p : it.price; }
  function onlineBranch(b) { return b && b.country === 'EG' && b.online; }

  function toast(msg) {
    var box = $('#toasts'), el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = icon('check') + '<span>' + esc(msg) + '</span>';
    box.appendChild(el);
    setTimeout(function () { el.classList.add('is-leaving'); setTimeout(function () { el.remove(); }, 260); }, 3200);
  }

  /* lock scroll for sheets */
  var locks = 0;
  function lock(on) { locks = Math.max(0, locks + (on ? 1 : -1)); document.body.classList.toggle('is-locked', locks > 0); }

  /* ---------------- 2. i18n ---------------- */
  function applyI18n() {
    root.lang = state.lang;
    root.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); }); // trusted dictionary only
    $$('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $$('[data-i18n-alt]').forEach(function (el) { el.alt = t(el.getAttribute('data-i18n-alt')); });
    $$('.lang__opt').forEach(function (o) { o.classList.toggle('is-on', o.getAttribute('data-l') === state.lang); });
    $('#langToggle').setAttribute('aria-label', t('lang.switch'));
    document.title = state.lang === 'ar'
      ? 'توينز Twins | زلابية وشاي مقنن وأكل سوداني في القاهرة'
      : 'Twins توينز | Sudanese Zalabia, Shai Maqannan & Café in Cairo';
    root.classList.remove('i18n-pending');
  }

  function setLang(l) {
    state.lang = l;
    store.set('twins.lang', l);
    try { localStorage.setItem('twins.lang', l); } catch (e) {}
    applyI18n();
    renderAllDynamic();
  }

  function renderAllDynamic() {
    renderSeason(); renderSwipeMenu(); renderHeroDots();
    renderBranches(); fillBranchSelects(); renderCart();
  }

  /* ---------------- 3. static renders ---------------- */
  function fillLinks() {
    var c = CFG.contact;
    $$('[data-href]').forEach(function (a) {
      var k = a.getAttribute('data-href');
      if (k === 'instagram') a.href = c.instagram;
      if (k === 'facebook') a.href = c.facebook;
      if (k === 'whatsapp') a.href = 'https://wa.me/' + c.egyptWhatsapp;
      if (k === 'tel') { a.href = 'tel:' + c.phone; a.textContent = c.phoneDisplay; }
      if (k === 'mail') { a.href = 'mailto:' + c.email; a.textContent = c.email; }
    });
    $('#year').textContent = new Date().getFullYear();
  }

  function renderSeason() {
    var s = CFG.seasonal, el = $('#season');
    if (!s || !s.enabled || store.get('twins.season.dismissed') === s.id) { el.hidden = true; return; }
    el.hidden = false;
    $('#seasonText').textContent = state.lang === 'ar' ? s.ar : s.en;
    var cta = $('#seasonCta');
    cta.textContent = state.lang === 'ar' ? s.ctaAr : s.ctaEn;
    cta.href = s.href || '#menu';
  }

  /* ---------------- 4. menu: swipe-through carousel ---------------- */
  // Three tabs (zalabia / drinks / food); drinks splits into hot / cold.
  var SM_GROUPS = {
    zalabia: ['zalabia'],
    hot: ['hot'],
    cold: ['cold', 'shakes', 'mojito'],
    food: ['breakfast', 'baladi', 'agashi', 'shawarma', 'burgers', 'fries', 'sour']
  };
  var sm = { tab: 'zalabia', sub: 'hot', items: [], idx: 0, pos: 0, spacing: 360, dir: 1, started: false };

  function smKey() { return sm.tab === 'drinks' ? sm.sub : sm.tab; }
  function smItems() {
    var cats = SM_GROUPS[smKey()];
    return M.ITEMS.filter(function (it) { return cats.indexOf(it.cat) > -1; })
      .sort(function (a, b) { return cats.indexOf(a.cat) - cats.indexOf(b.cat); });
  }
  function orderable(it) { return !(it.price === null && !it.sizes); }

  function smPrice(it) {
    if (!orderable(it)) return '<p class="sc__price">' + esc(t('menu.ask')) + '</p>';
    if (it.sizes && it.sizes.length > 1) {
      var sz = t('sizes');
      return '<p class="sc__price">' + it.sizes.map(function (s) { return esc(sz[s.k]) + ' <b>' + s.p + '</b>'; }).join(' · ') + '</p>';
    }
    return '<p class="sc__price"><b>' + money(minPrice(it)) + '</b></p>';
  }

  function smCard(it, i) {
    var c = catOf(it.cat), tag = it.tags && it.tags[0];
    var catLabel = L(c) + (c.brand ? ' · ' + L(M.BRANDS[c.brand]).replace(/^by |^من /, '') : '');
    return '<article class="sc" data-i="' + i + '" aria-roledescription="slide" aria-label="' + (i + 1) + ' / ' + sm.items.length + ': ' + esc(L(it)) + '">' +
      '<div class="sc__in">' +
      '<div class="sc__media"><div class="sc__photo"><img src="' + imgSrc(it.img) + '" width="720" height="560" alt="" loading="lazy" decoding="async" draggable="false"></div>' +
      (tag ? '<span class="sc__tag">' + esc(t('tag.' + tag)) + '</span>' : '') + '</div>' +
      '<p class="sc__cat">' + esc(catLabel) + '</p>' +
      '<h3 class="sc__name">' + esc(L(it)) + '</h3>' +
      smPrice(it) +
      '<p class="sc__desc">' + esc(L(it, 'd')) + '</p>' +
      (orderable(it)
        ? '<button class="sc__add" type="button" data-customize="' + it.id + '" tabindex="-1">' + icon('plus') + '<span>' + esc(t('sm.order')) + '</span></button>'
        : '<p class="sc__ask">' + esc(t('menu.ask')) + '</p>') +
      '</div></article>';
  }

  function smMeasure() {
    var stage = $('#smStage'), card = $('.sc', stage);
    var w = stage.clientWidth, cw = card ? card.offsetWidth : 360;
    sm.dir = root.dir === 'rtl' ? -1 : 1;
    // desktop: neighbours sit beside the active card; mobile: they peek in from the edges
    sm.spacing = w < 700 ? cw * 0.84 : Math.min(cw * 0.95, (w - cw) / 2 + cw * 0.2);
    sm.side = w < 700 ? 0.82 : 0.74;
  }

  // Lay every card out around a (possibly fractional) position. Only transforms + opacity: GPU-cheap.
  function smLayout(pos) {
    sm.pos = pos;
    var active = Math.round(pos);
    $$('#smTrack .sc').forEach(function (el, i) {
      var o = i - pos, a = Math.abs(o);
      var s = a < 1 ? 1 - (1 - sm.side) * a : sm.side - 0.08 * (a - 1);
      var x = o * sm.spacing * sm.dir;
      var op = a < 1 ? 1 : a < 2 ? 1 - (a - 1) * 0.55 : Math.max(0, 0.45 - (a - 2) * 0.6);
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) scale(' + Math.max(0.5, s).toFixed(3) + ')';
      el.style.opacity = op.toFixed(3);
      el.style.zIndex = String(100 - Math.round(a * 10));
      el.style.visibility = a > 2.8 ? 'hidden' : 'visible';
      var on = i === active;
      if (el.classList.contains('is-active') !== on) {
        el.classList.toggle('is-active', on);
        var b = $('.sc__add', el); if (b) b.tabIndex = on ? 0 : -1;
      }
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }

  function smUpdateNav() {
    var n = sm.items.length, i = sm.idx;
    $$('.sm-arrow').forEach(function (b) {
      var d = +b.getAttribute('data-go');
      b.disabled = d < 0 ? i === 0 : i === n - 1;
    });
    $$('#smDots .sm-dot').forEach(function (d, k) { d.setAttribute('aria-current', String(k === i)); });
    var pad = function (v) { return (v < 10 ? '0' : '') + v; };
    $('#smCount').textContent = pad(i + 1);
    $('#smTotal').textContent = pad(n);
    $('#smBar').style.width = ((i + 1) / n * 100) + '%';
    var it = sm.items[i];
    if (it) $('#smLive').textContent = L(it) + ', ' + (i + 1) + ' / ' + n;
  }

  function smGo(i, instant) {
    var n = sm.items.length; if (!n) return;
    sm.idx = Math.max(0, Math.min(n - 1, i));
    var stage = $('#smStage');
    if (instant) stage.classList.add('is-dragging');
    smLayout(sm.idx);
    if (instant) { void stage.offsetWidth; stage.classList.remove('is-dragging'); }
    smUpdateNav();
  }

  function smRender(animate) {
    sm.items = smItems();
    var n = sm.items.length;
    $('#smTrack').innerHTML = sm.items.map(smCard).join('');
    // dots for short lists, a counter + progress bar for long ones
    var useDots = n <= 12;
    $('#smDots').hidden = !useDots;
    $('#smProgress').hidden = useDots;
    $('#smDots').innerHTML = useDots ? sm.items.map(function (it, k) {
      return '<button class="sm-dot" type="button" data-dot="' + k + '" aria-label="' + esc(t('sm.go') + ' ' + (k + 1) + ': ' + L(it)) + '"></button>';
    }).join('') : '';
    smMeasure();
    var start = Math.min(n > 2 ? 1 : 0, n - 1);
    smGo(sm.idx >= 0 && sm.keepIdx ? sm.idx : start, true);
    sm.keepIdx = false;
    if (animate && !reduceMotion) {
      $$('#smTrack .sc').forEach(function (el, i) {
        var a = Math.abs(i - sm.idx);
        if (a > 3) return;
        el.style.setProperty('--ed', (a * 90) + 'ms');
        el.classList.add('is-entering');
        setTimeout(function () { el.classList.remove('is-entering'); }, 900 + a * 90);
      });
    }
  }

  // Sliding pill under the selected tab
  function smIndicator(group, instant) {
    var g = $(group), btn = $('[aria-selected="true"]', g), ind = $('.sm-ind', g);
    if (!btn || !ind || !btn.offsetWidth) return;
    if (instant) g.classList.add('no-anim');
    ind.style.width = btn.offsetWidth + 'px'; ind.style.height = btn.offsetHeight + 'px';
    ind.style.transform = 'translate(' + btn.offsetLeft + 'px,' + btn.offsetTop + 'px)';
    if (instant) { void g.offsetWidth; g.classList.remove('no-anim'); }
  }

  function smSwitch(apply) {
    var stage = $('#smStage');
    if (reduceMotion || !sm.started) { apply(); smRender(sm.started); return; }
    stage.classList.add('is-leaving');
    setTimeout(function () { stage.classList.remove('is-leaving'); apply(); smRender(true); }, 260);
  }

  function smSelect(group, attr, val) {
    $$('[' + attr + ']', $(group)).forEach(function (b) {
      var on = b.getAttribute(attr) === val;
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
    });
    smIndicator(group);
  }

  function renderSwipeMenu() {
    // re-render after a language switch keeps the current tab and position
    sm.keepIdx = true;
    smRender(false);
    smIndicator('#smTabs', true); smIndicator('#smSub', true);
  }

  function initMenu() {
    var stage = $('#smStage');

    $('#smTabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]'); if (!b) return;
      var v = b.getAttribute('data-tab'); if (v === sm.tab) return;
      smSelect('#smTabs', 'data-tab', v);
      $('#smSubWrap').classList.toggle('is-open', v === 'drinks');
      if (v === 'drinks') requestAnimationFrame(function () { smIndicator('#smSub', true); });
      smSwitch(function () { sm.tab = v; });
    });
    $('#smSub').addEventListener('click', function (e) {
      var b = e.target.closest('[data-sub]'); if (!b) return;
      var v = b.getAttribute('data-sub'); if (v === sm.sub) return;
      smSelect('#smSub', 'data-sub', v);
      smSwitch(function () { sm.sub = v; });
    });
    // arrow keys move between tabs (WAI-ARIA tabs pattern)
    ['#smTabs', '#smSub'].forEach(function (g) {
      $(g).addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        var tabs = $$('[role="tab"]', $(g)), cur = tabs.indexOf(document.activeElement);
        if (cur < 0) return;
        var step = (e.key === 'ArrowRight' ? 1 : -1) * (root.dir === 'rtl' ? -1 : 1);
        var nx = tabs[(cur + step + tabs.length) % tabs.length];
        nx.focus(); nx.click(); e.preventDefault();
      });
    });

    $$('.sm-arrow').forEach(function (b) {
      b.addEventListener('click', function () { smGo(sm.idx + +b.getAttribute('data-go')); });
    });
    $('#smDots').addEventListener('click', function (e) {
      var d = e.target.closest('[data-dot]'); if (d) smGo(+d.getAttribute('data-dot'));
    });
    stage.addEventListener('keydown', function (e) {
      var fwd = root.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight', back = root.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === fwd) { smGo(sm.idx + 1); e.preventDefault(); }
      else if (e.key === back) { smGo(sm.idx - 1); e.preventDefault(); }
      else if (e.key === 'Home') { smGo(0); e.preventDefault(); }
      else if (e.key === 'End') { smGo(sm.items.length - 1); e.preventDefault(); }
      else if ((e.key === 'Enter' || e.key === ' ') && e.target === stage) {
        var it = sm.items[sm.idx]; if (it && orderable(it)) { openCustomizer(it.id); e.preventDefault(); }
      }
    });

    // --- drag / swipe ---
    // Touch screens use touch events: once a gesture is clearly sideways we lock it and stop
    // the page from scrolling, so iOS/Android can't cancel the swipe halfway. Mouse and pen use pointer events.
    var drag = null, moved = false;
    function dStart(x, y, id) {
      moved = false;
      var now = performance.now();
      drag = { x: x, y: y, start: sm.pos, id: id, live: false, samples: [{ x: x, t: now }] };
    }
    // returns true while the gesture is a horizontal swipe
    function dMove(x, y) {
      if (!drag) return false;
      var dx = x - drag.x, dy = y - drag.y;
      if (!drag.live) {
        if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return false;
        if (Math.abs(dy) > Math.abs(dx) * 1.15) { drag = null; return false; } // clearly vertical: let the page scroll
        drag.live = true; moved = true;
        stage.classList.add('is-dragging');
      }
      var now = performance.now();
      drag.samples.push({ x: x, t: now });
      while (drag.samples.length > 2 && now - drag.samples[0].t > 90) drag.samples.shift();
      var p = drag.start - (dx / sm.spacing) * sm.dir, max = sm.items.length - 1;
      if (p < 0) p = p * 0.35; else if (p > max) p = max + (p - max) * 0.35; // rubber band at the ends
      smLayout(p);
      return true;
    }
    function dEnd() {
      if (!drag) return;
      if (drag.live) {
        stage.classList.remove('is-dragging');
        // speed over the last ~90ms, so a quick flick always counts even if the finger stops at the end
        var a = drag.samples[0], b = drag.samples[drag.samples.length - 1];
        var v = (b.x - a.x) / Math.max(16, b.t - a.t);
        v = Math.max(-1.2, Math.min(1.2, v)); // px per ms, capped so a flick moves a few cards, not the whole list
        var proj = sm.pos - (v * 160 / sm.spacing) * sm.dir;
        var target = Math.round(proj), from = Math.round(drag.start);
        // a short drag (an eighth of a card) or a light flick is enough to move one card
        if (target === from && (Math.abs(sm.pos - drag.start) > 0.12 || Math.abs(v) > 0.25)) {
          var fwd = Math.abs(v) > 0.25 ? (v * sm.dir < 0) : (sm.pos > drag.start);
          target = from + (fwd ? 1 : -1);
        }
        var reach = Math.round(Math.abs(sm.pos - drag.start)) + 1;
        target = Math.max(from - reach, Math.min(from + reach, target));
        smGo(target);
        // touch swipes fire no click, so don't let the "was dragged" flag swallow the next tap
        setTimeout(function () { moved = false; }, 60);
      }
      drag = null;
    }

    stage.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { drag = null; return; }
      dStart(e.touches[0].clientX, e.touches[0].clientY, 'touch');
    }, { passive: true });
    stage.addEventListener('touchmove', function (e) {
      if (!drag || drag.id !== 'touch') return;
      if (dMove(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault();
    }, { passive: false });
    stage.addEventListener('touchend', function () { if (drag && drag.id === 'touch') dEnd(); });
    stage.addEventListener('touchcancel', function () { if (drag && drag.id === 'touch') dEnd(); });

    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return; // handled by the touch events above
      moved = false;
      if (e.button !== 0 || e.target.closest('.sc__add')) return;
      dStart(e.clientX, e.clientY, e.pointerId);
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var wasLive = drag.live;
      if (dMove(e.clientX, e.clientY) && !wasLive) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    function pEnd(e) { if (drag && e.pointerId === drag.id) dEnd(); }
    stage.addEventListener('pointerup', pEnd);
    stage.addEventListener('lostpointercapture', pEnd);
    stage.addEventListener('pointercancel', function (e) { if (drag && e.pointerId === drag.id) { if (drag.live) { stage.classList.remove('is-dragging'); smGo(sm.idx); } drag = null; } });
    // stop images from being picked up as a "drag image" mid-swipe
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // clicks: a drag never counts as a click; side cards come to the centre; the centre card opens the customizer
    stage.addEventListener('click', function (e) {
      if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; return; }
      var card = e.target.closest('.sc'); if (!card) return;
      var i = +card.getAttribute('data-i');
      if (i !== sm.idx) { e.stopPropagation(); e.preventDefault(); smGo(i); return; }
      if (!e.target.closest('.sc__add')) { var it = sm.items[i]; if (it && orderable(it)) openCustomizer(it.id); }
    }, true);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // trackpad horizontal swipes
    var wheelAcc = 0, wheelLock = 0;
    stage.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      var now = Date.now(); if (now < wheelLock) return;
      wheelAcc += e.deltaX;
      if (Math.abs(wheelAcc) > 50) { smGo(sm.idx + (wheelAcc > 0 ? 1 : -1) * sm.dir); wheelAcc = 0; wheelLock = now + 380; }
    }, { passive: false });

    var rz;
    window.addEventListener('resize', function () {
      cancelAnimationFrame(rz);
      rz = requestAnimationFrame(function () { smMeasure(); smGo(sm.idx, true); smIndicator('#smTabs', true); smIndicator('#smSub', true); });
    });

    smRender(false);
    smIndicator('#smTabs', true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { smIndicator('#smTabs', true); smMeasure(); smGo(sm.idx, true); });
    // cards fly in the first time the carousel scrolls into view
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en, ob) {
        if (!en[0].isIntersecting) return;
        ob.disconnect(); sm.started = true; sm.keepIdx = true; smRender(true);
      }, { threshold: 0.25 }).observe(stage);
    } else sm.started = true;
  }

  /* ---------------- 5. customizer ---------------- */
  var cu = { item: null, size: null, opts: {}, qty: 1, editKey: null };
  var dlgCustom = $('#customizer');

  /* ---- per-drink theme: colours come from the drink's own cup colour ---- */
  function hexToHsl(hex) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) {
      s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return { h: Math.round(h), s: s, l: l };
  }
  function hsl(h, s, l, a) { return 'hsl(' + h + ' ' + Math.round(s * 100) + '% ' + Math.round(l * 100) + '%' + (a !== undefined ? ' / ' + a : '') + ')'; }
  // Shai maqannan (and food / zalabia) keep the house look: a very light beige stage for the
  // glass and the maroon panel softened with a little beige. Every other drink is themed from its colour.
  var HOUSE_THEME = { stage: '#FBF6EC', stage2: '#F4E7D1', body: 'color-mix(in srgb, #6E1A1A 84%, #F3E3CB)', hi: '#F4D27A', deep: '#7A1E1E', glow: 'rgba(244, 196, 96, .55)', fx: 'rgba(122, 30, 30, .55)' };
  function drinkTheme(it) {
    if (!it.cup || it.id === 'shai-maqannan') return HOUSE_THEME;
    var c = hexToHsl(it.cup), h = c.h, s = Math.min(c.s, .62);
    if (c.s < .12) s = .14; // near-neutral drinks (tabaldi, vanilla, oreo) stay soft
    return {
      stage: hsl(h, Math.max(s, .25), .96), stage2: hsl(h, Math.max(s, .3), .89),
      body: 'color-mix(in srgb, ' + hsl(h, Math.min(s + .05, .6), .2) + ' 86%, #F3E3CB)',
      hi: hsl(h, Math.max(Math.min(c.s, .62), .38), .77), deep: hsl(h, Math.min(s + .1, .7), .2),
      glow: hsl(h, Math.max(c.s, .5), .58, .55), fx: hsl(h, Math.min(s + .1, .7), .32, .55)
    };
  }
  function applyDrinkTheme(it) {
    var th = drinkTheme(it), st = dlgCustom.style;
    st.setProperty('--cu-stage', th.stage); st.setProperty('--cu-stage-2', th.stage2);
    st.setProperty('--cu-body', th.body); st.setProperty('--cu-hi', th.hi);
    st.setProperty('--cu-deep', th.deep); st.setProperty('--cu-glow', th.glow); st.setProperty('--cu-fx', th.fx);
  }

  /* ---- minimal ambient particles behind the glass, picked per drink ---- */
  var FX_SHAPES = {
    bean: '<svg viewBox="0 0 20 28"><ellipse cx="10" cy="14" rx="8.5" ry="12.5" fill="currentColor"/><path d="M10 3c-5 6 5 15 0 22" fill="none" stroke="var(--cu-stage)" stroke-width="1.8" stroke-linecap="round"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M3 21C3 9 11 3 21 3c0 11-7 18-18 18Z" fill="currentColor"/><path d="M4 20 16 8" stroke="var(--cu-stage)" stroke-width="1.4" stroke-linecap="round"/></svg>',
    petal: '<svg viewBox="0 0 24 24"><path d="M12 2c8 5 9 15 0 20C3 17 4 7 12 2Z" fill="currentColor"/></svg>',
    bubble: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="8.5" r="2" fill="currentColor"/></svg>',
    choc: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3.5" fill="currentColor"/><path d="M12 4v16M4 12h16" stroke="var(--cu-stage)" stroke-width="1.4" opacity=".7"/></svg>',
    drop: '<svg viewBox="0 0 24 24"><path d="M12 2s-7 9-7 14a7 7 0 0 0 14 0c0-5-7-14-7-14Z" fill="currentColor"/></svg>',
    cookie: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><circle cx="8" cy="9" r="1.4" fill="var(--cu-stage)"/><circle cx="15" cy="8" r="1.2" fill="var(--cu-stage)"/><circle cx="14" cy="15" r="1.5" fill="var(--cu-stage)"/><circle cx="8.5" cy="15.5" r="1" fill="var(--cu-stage)"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24"><path d="M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2Z" fill="currentColor"/></svg>',
    berry: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="9" fill="currentColor"/><path d="M9 5l3 3 3-3" fill="none" stroke="var(--cu-stage)" stroke-width="1.6" stroke-linecap="round"/></svg>',
    cube: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4" fill="currentColor"/></svg>',
    citrus: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4v16M4.5 8.5l15 7M4.5 15.5l15-7" stroke="currentColor" stroke-width="1.2" opacity=".7"/></svg>',
    seed: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="5" ry="8" fill="currentColor"/></svg>',
    ice: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 8l3 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };
  function fxKinds(it) {
    var id = it.id;
    if (/coffee|nescafe|jebena/.test(id)) return ['bean'];
    if (it.cat === 'mojito') return ['leaf', 'bubble'];
    if (/chocolate|nutella|ms-dark|galaxy|kinder/.test(id)) return ['choc', 'drop'];
    if (/oreo|lotus/.test(id)) return ['cookie'];
    if (/caramel/.test(id)) return ['drop'];
    if (/vanilla|ms-white/.test(id)) return ['sparkle'];
    if (/blueberry|strawberry/.test(id)) return ['berry'];
    if (id === 'mango') return ['cube'];
    if (/lemon|7up|bozianos|kiwi/.test(id)) return ['citrus', 'bubble'];
    if (/karkade|red-tea/.test(id)) return ['petal'];
    if (/pepsi|steam/.test(id)) return ['bubble'];
    if (id === 'tabaldi') return ['seed'];
    if (/shai|green-tea/.test(id)) return ['leaf'];
    return it.hot ? ['sparkle'] : ['ice'];
  }
  function fxLayer(it) {
    if (!it.cup) return '';
    var kinds = fxKinds(it), out = '', n = 11;
    if (!it.hot && kinds.indexOf('ice') < 0 && kinds.indexOf('bubble') < 0) kinds = kinds.concat('ice');
    for (var i = 0; i < n; i++) {
      var k = kinds[i % kinds.length];
      // spread across the stage, keeping the middle column (the glass) fairly clear
      var x = (i % 2 ? 62 : 4) + ((i * 37) % 34), y = (i * 53) % 92;
      var rise = k === 'bubble';
      out += '<i class="fx__p' + (rise ? ' fx__p--rise' : '') + '" style="--x:' + x + '%;--y:' + y + '%;--s:' + (12 + (i * 7) % 12) +
        'px;--dur:' + (rise ? 7 + (i % 4) * 1.5 : 9 + (i % 5) * 1.6) + 's;--delay:-' + ((i * 1.7) % 9).toFixed(1) + 's;--rot:' + ((i * 47) % 360) + 'deg;--sway:' + (i % 2 ? 14 : -14) + 'px">' + FX_SHAPES[k] + '</i>';
    }
    return '<div class="fx" aria-hidden="true">' + out + '</div>';
  }

  function cupSvg(it) {
    var cold = !it.hot;
    var glass = cold
      ? 'M52 40 L148 40 L138 236 Q137 248 125 248 L75 248 Q63 248 62 236 Z'
      : 'M46 78 L154 78 L144 222 Q142 236 128 236 L72 236 Q58 236 56 222 Z';
    var top = cold ? 70 : 104;
    var fizzy = it.cat === 'mojito' || /pepsi|7up|steam|bozianos/.test(it.id);
    var s = '<svg class="cup" viewBox="0 0 220 270" role="img" aria-label="' + esc(L(it)) + '">' +
      '<defs><clipPath id="cupClip"><path d="' + glass + '"/></clipPath>' +
      '<radialGradient id="cupHalo"><stop offset="0" style="stop-color:var(--cu-glow)"/><stop offset="1" style="stop-color:var(--cu-glow);stop-opacity:0"/></radialGradient>' +
      '<linearGradient id="cupSheen" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="cupShine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<ellipse class="cup__halo" cx="100" cy="' + (cold ? 146 : 160) + '" rx="112" ry="124" fill="url(#cupHalo)"/>' +
      '<ellipse cx="100" cy="256" rx="78" ry="9" class="cup__shadow"/>' +
      '<g class="cup__body" id="cupBody">' +
      (cold ? '' : '<path class="cup__handle" d="M152 104 q34 2 32 34 q-2 30 -38 32" fill="none" stroke-width="7" stroke-linecap="round"/>') +
      '<g clip-path="url(#cupClip)">' +
      '<rect class="cup__liquid" id="cupLiquid" x="0" y="' + top + '" width="220" height="220" fill="' + it.cup + '" style="transform:translateY(200px)"/>' +
      (it.hot ? '<rect x="0" y="' + top + '" width="220" height="10" fill="#fff" opacity=".18" class="cup__liquid" id="cupFoam" style="transform:translateY(200px)"/>' : '') +
      (cold ? '<g class="cup__ice" id="cupIce">' +
        '<rect x="70" y="76" width="30" height="30" rx="6" fill="#fff" fill-opacity=".38" stroke="#fff" stroke-opacity=".6" transform="rotate(-12 85 91)"/>' +
        '<rect x="104" y="84" width="28" height="28" rx="6" fill="#fff" fill-opacity=".34" stroke="#fff" stroke-opacity=".6" transform="rotate(16 118 98)"/>' +
        '<rect x="84" y="112" width="26" height="26" rx="6" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-opacity=".55" transform="rotate(8 97 125)"/></g>' : '') +
      (fizzy ? '<g class="cup__bubbles"><circle cx="80" cy="230" r="3" fill="#fff"/><circle cx="110" cy="235" r="2.5" fill="#fff"/><circle cx="125" cy="228" r="3.5" fill="#fff"/><circle cx="95" cy="232" r="2" fill="#fff"/></g>' : '') +
      '</g>' +
      '<g clip-path="url(#cupClip)"><rect class="cup__sheen" x="-70" y="0" width="46" height="270" fill="url(#cupSheen)" transform="skewX(-14)"/></g>' +
      '<path class="cup__glass" d="' + glass + '" fill="url(#cupShine)" stroke-width="3.5"/>' +
      (cold ? '<path d="M126 10 L112 120" stroke="#F4C95D" stroke-width="7" stroke-linecap="round"/>' : '') +
      '</g>' +
      (it.hot ? '<g class="cup__steam" fill="none" stroke-width="4" stroke-linecap="round"><path d="M80 66 q-10 -14 0 -26 q10 -12 0 -24"/><path d="M102 60 q-10 -14 0 -26 q10 -12 0 -24"/><path d="M124 66 q-10 -14 0 -26 q10 -12 0 -24"/></g>' : '') +
      '<g class="cup__sugar" id="cupSugar">' +
      '<rect x="176" y="226" width="16" height="16" rx="3"/><rect x="194" y="226" width="16" height="16" rx="3"/><rect x="185" y="209" width="16" height="16" rx="3"/></g>' +
      '</svg>';
    return s;
  }

  function updateCup() {
    var it = cu.item; if (!it || !it.cup) return;
    var body = $('#cupBody'), liq = $$('#customizer .cup__liquid');
    var scale = { s: .86, m: .93, l: 1 }[cu.size] || 1;
    if (body) body.style.transform = 'scale(' + scale + ')';
    requestAnimationFrame(function () { liq.forEach(function (l) { l.style.transform = 'translateY(0)'; }); });
    // ice amount: 0 normal (3 cubes), 1 light (1 cube), 2 none
    var ice = $$('#cupIce rect');
    if (ice.length) {
      var lvl = cu.opts.ice !== undefined ? cu.opts.ice : 0, show = [3, 1, 0][lvl];
      ice.forEach(function (r, i) { r.style.opacity = i < show ? 1 : 0; });
    }
    // sugar cubes next to the cup
    var sugar = $$('#cupSugar rect'), sKey = it.opts.indexOf('turkish') > -1 ? 'turkish' : 'sugar';
    var sv = cu.opts[sKey];
    var cubes = it.opts.indexOf(sKey) > -1 ? [0, 1, 2, 3][sv === undefined ? 2 : sv] : 0;
    sugar.forEach(function (r, i) {
      r.style.opacity = i < cubes ? 1 : 0;
      r.style.transform = i < cubes ? 'none' : 'translateY(-14px)';
      r.style.transformBox = 'fill-box';
    });
  }

  function cuTotal() { return itemPrice(cu.item, cu.size) * cu.qty; }
  function updateCuPrice() { $('#cuPrice').textContent = money(cuTotal()); $('#cuQty').textContent = cu.qty; }

  function openCustomizer(id, line) {
    var it = ITEM[id]; if (!it || (it.price === null && !it.sizes)) return;
    cu.item = it; cu.qty = line ? line.qty : 1; cu.editKey = line ? line.key : null;
    cu.size = line ? line.size : (it.sizes ? (it.sizes.length === 3 ? 'm' : it.sizes[0].k) : null);
    cu.opts = {};
    (it.opts || []).forEach(function (o) { var def = M.OPTIONS[o]; if (def) cu.opts[o] = line && line.opts[o] !== undefined ? line.opts[o] : (def.def || 0); });

    var media = $('#cuMedia');
    media.classList.toggle('has-cup', !!it.cup);
    media.classList.toggle('is-hot', !!it.hot);
    applyDrinkTheme(it);
    media.innerHTML = fxLayer(it) + (it.cup ? cupSvg(it) : '') + '<img class="cu-photo" src="' + imgSrc(it.img) + '" alt="" width="720" height="560">';
    var c = catOf(it.cat);
    $('#cuCat').textContent = L(c) + (c.brand ? ' · ' + L(M.BRANDS[c.brand]) : '');
    $('#cuTitle').textContent = L(it);
    $('#cuDesc').textContent = L(it, 'd');
    $('#cuNote').value = line ? line.note || '' : '';

    var html = '';
    if (it.sizes && it.sizes.length > 1) {
      var sz = t('sizes');
      html += '<fieldset class="opt-group"><legend>' + esc(t('cu.size')) + '</legend><div class="pills">' +
        it.sizes.map(function (s) {
          return '<label class="pill"><input type="radio" name="cu-size" value="' + s.k + '"' + (s.k === cu.size ? ' checked' : '') + '><span>' + esc(sz[s.k]) + ' <small>' + s.p + '</small></span></label>';
        }).join('') + '</div></fieldset>';
    }
    (it.opts || []).forEach(function (o) {
      var def = M.OPTIONS[o]; if (!def) return;
      html += '<fieldset class="opt-group"><legend>' + esc(L(def)) + '</legend><div class="pills">' +
        def.choices.map(function (ch, i) {
          return '<label class="pill"><input type="radio" name="cu-' + o + '" value="' + i + '"' + (i === cu.opts[o] ? ' checked' : '') + '><span>' + esc(L(ch)) + '</span></label>';
        }).join('') + '</div></fieldset>';
    });
    $('#cuOptions').innerHTML = html;
    $('#cuAdd').firstElementChild.textContent = line ? t('cu.update') : t('cu.add');
    updateCuPrice();
    showDialog(dlgCustom);
    updateCup();
  }

  function initCustomizer() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-customize]');
      if (b) { e.preventDefault(); openCustomizer(b.getAttribute('data-customize')); }
    });
    $('#cuOptions').addEventListener('change', function (e) {
      var n = e.target.name;
      if (n === 'cu-size') cu.size = e.target.value;
      else if (n && n.indexOf('cu-') === 0) cu.opts[n.slice(3)] = +e.target.value;
      updateCuPrice(); updateCup();
    });
    $('#cuMinus').addEventListener('click', function () { if (cu.qty > 1) { cu.qty--; updateCuPrice(); } });
    $('#cuPlus').addEventListener('click', function () { if (cu.qty < 50) { cu.qty++; updateCuPrice(); } });
    $('#cuAdd').addEventListener('click', function () {
      var line = { id: cu.item.id, size: cu.size, opts: cu.opts, note: $('#cuNote').value.trim().slice(0, 120), qty: cu.qty };
      line.key = [line.id, line.size || '', JSON.stringify(line.opts), line.note].join('|');
      if (cu.editKey) state.cart = state.cart.filter(function (l) { return l.key !== cu.editKey; });
      var ex = state.cart.filter(function (l) { return l.key === line.key; })[0];
      if (ex) ex.qty = Math.min(99, ex.qty + line.qty); else state.cart.push(line);
      saveCart();
      closeDialog(dlgCustom);
      toast(L(cu.item) + ' ' + t('cart.added'));
      var btn = $('#cartOpen'); btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
    });
  }

  /* dialogs with exit animation + focus return */
  var lastFocus = null;
  function showDialog(d) {
    lastFocus = document.activeElement;
    if (!d.open) { d.showModal(); lock(true); }
  }
  function closeDialog(d) {
    if (!d.open) return;
    if (reduceMotion) { d.close(); return; }
    d.classList.add('is-closing');
    setTimeout(function () { d.classList.remove('is-closing'); d.close(); }, 200);
  }
  [dlgCustom, $('#checkout'), $('#reserveDlg'), $('#cateringDlg')].forEach(function (d) {
    d.addEventListener('close', function () { lock(false); if (lastFocus && lastFocus.focus) lastFocus.focus(); });
    d.addEventListener('cancel', function (e) { e.preventDefault(); closeDialog(d); });
    d.addEventListener('click', function (e) { if (e.target === d) closeDialog(d); }); // click on backdrop
  });
  $('#customForm').addEventListener('submit', function (e) { e.preventDefault(); closeDialog(dlgCustom); });

  /* ---------------- 6. cart ---------------- */
  function cartCount() { return state.cart.reduce(function (n, l) { return n + l.qty; }, 0); }
  function cartTotal() { return state.cart.reduce(function (n, l) { var it = ITEM[l.id]; return it ? n + itemPrice(it, l.size) * l.qty : n; }, 0); }
  function saveCart() {
    state.cart = state.cart.filter(function (l) { return ITEM[l.id]; });
    store.set('twins.cart', state.cart); renderCart();
  }
  function lineMeta(l) {
    var it = ITEM[l.id], parts = [];
    if (l.size && it.sizes && it.sizes.length > 1) parts.push(t('sizes')[l.size]);
    Object.keys(l.opts || {}).forEach(function (o) {
      var def = M.OPTIONS[o]; if (def && def.choices[l.opts[o]]) parts.push(L(def.choices[l.opts[o]]));
    });
    if (l.note) parts.push('“' + l.note + '”');
    return parts.join(' · ');
  }
  function renderCart() {
    var n = cartCount(), total = cartTotal();
    var cnt = $('#cartCount'); cnt.textContent = n; cnt.classList.toggle('has-items', n > 0);
    $('#cartOpen').setAttribute('aria-label', t('cart.open') + (n ? ' (' + n + ')' : ''));
    $('#cartBarCount').textContent = n;
    $('#cartBarTotal').textContent = money(total);
    var bar = $('#cartBar');
    bar.hidden = n === 0;
    requestAnimationFrame(function () { bar.classList.toggle('is-shown', n > 0 && window.innerWidth < 1100); });
    $('#cartSubtotal').textContent = money(total);
    $('#cartFoot').hidden = n === 0;
    if (!n) {
      $('#cartBody').innerHTML = '<div class="cart-empty"><img src="assets/brand/logo-mark.png" width="498" height="355" alt=""><h3>' + esc(t('cart.empty')) + '</h3><p>' + esc(t('cart.emptySub')) + '</p><a class="btn btn--gold" href="#menu" data-close-cart>' + esc(t('cart.browse')) + '</a></div>';
      return;
    }
    $('#cartBody').innerHTML = state.cart.map(function (l) {
      var it = ITEM[l.id];
      return '<div class="line-item"><img src="' + imgSrc(it.img) + '" alt="" width="64" height="64" loading="lazy">' +
        '<div><h3>' + esc(L(it)) + '</h3><p class="line-item__meta">' + esc(lineMeta(l)) + '</p>' +
        '<div class="mini-stepper"><button type="button" data-dec="' + esc(l.key) + '" aria-label="' + esc(t('cart.dec')) + '">' + icon('minus') + '</button><span>' + l.qty + '</span>' +
        '<button type="button" data-inc="' + esc(l.key) + '" aria-label="' + esc(t('cart.inc')) + '">' + icon('plus') + '</button></div></div>' +
        '<div><p class="line-item__price">' + money(itemPrice(it, l.size) * l.qty) + '</p><button type="button" class="line-item__remove" data-remove="' + esc(l.key) + '">' + esc(t('cart.remove')) + '</button></div></div>';
    }).join('');
  }
  function openCart() { var c = $('#cart'); c.hidden = false; lock(true); requestAnimationFrame(function () { c.classList.add('is-open'); }); $('#cartBar').classList.remove('is-shown'); setTimeout(function () { var b = $('#cart .sheet__head .icon-btn'); b && b.focus(); }, 50); }
  function closeCart() { var c = $('#cart'); if (c.hidden) return; c.classList.remove('is-open'); lock(false); setTimeout(function () { c.hidden = true; renderCart(); }, 420); }
  function initCart() {
    $('#cartOpen').addEventListener('click', openCart);
    $('#cartBar').addEventListener('click', openCart);
    $('#cart').addEventListener('click', function (e) {
      if (e.target.closest('[data-close-cart]')) { closeCart(); return; }
      var k;
      if ((k = e.target.closest('[data-inc]'))) change(k.getAttribute('data-inc'), 1);
      else if ((k = e.target.closest('[data-dec]'))) change(k.getAttribute('data-dec'), -1);
      else if ((k = e.target.closest('[data-remove]'))) change(k.getAttribute('data-remove'), -999);
    });
    function change(key, d) {
      state.cart = state.cart.map(function (l) { if (l.key === key) l.qty = Math.min(99, l.qty + d); return l; }).filter(function (l) { return l.qty > 0; });
      saveCart();
    }
    $('#checkoutBtn').addEventListener('click', function () { closeCart(); setTimeout(openCheckout, 200); });
    window.addEventListener('resize', function () { renderCartBarOnly(); });
  }
  function renderCartBarOnly() { $('#cartBar').classList.toggle('is-shown', cartCount() > 0 && window.innerWidth < 1100 && $('#cart').hidden); }

  /* ---------------- 7. checkout & payments ---------------- */
  var co = { step: 1, method: null };
  var dlgCo = $('#checkout');

  function branchLabel(b) { return L(b) + ' — ' + (state.lang === 'ar' ? b.cityAr : b.cityEn); }
  function selectableBranches() { return CFG.branches.filter(function (b) { return b.status !== 'temporarily-closed'; }); }

  function fillBranchSelects() {
    var groups = [['EG', t('br.eg')], ['SD', t('br.sd')]];
    var opts = groups.map(function (g) {
      return '<optgroup label="' + esc(g[1]) + '">' + selectableBranches().filter(function (b) { return b.country === g[0]; }).map(function (b) {
        return '<option value="' + b.id + '">' + esc(branchLabel(b)) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
    ['#rBranch', '#coBranch'].forEach(function (s) {
      var el = $(s), v = el.value; el.innerHTML = opts;
      if (v) el.value = v; else if (state.prefBranch && BRANCH[state.prefBranch]) el.value = state.prefBranch;
    });
  }

  function coBranch() { return BRANCH[$('#coBranch').value]; }
  function otype() { var r = $('input[name="otype"]:checked'); return r ? r.value : 'pickup'; }

  function methodsFor(b) {
    if (onlineBranch(b)) return [
      { id: 'card', ic: 'card', online: true }, { id: 'wallet', ic: 'wallet', online: true },
      { id: 'instapay', ic: 'bank' }, { id: 'cash', ic: 'cash' }];
    return [{ id: 'bankak', ic: 'bank' }, { id: 'cash', ic: 'cash' }];
  }

  function renderStep1() {
    var b = coBranch();
    $('#coBranchHelp').textContent = onlineBranch(b) ? t('co.egHelp') : t('co.sudanHelp');
    $('#coTableWrap').hidden = otype() !== 'dinein';
    $('#coAddrWrap').hidden = otype() !== 'delivery';
    $('#coSummary').innerHTML = state.cart.map(function (l) {
      var it = ITEM[l.id];
      return '<div class="co-summary__row"><span>' + l.qty + '× ' + esc(L(it)) + (l.size && it.sizes && it.sizes.length > 1 ? ' (' + esc(t('sizes')[l.size]) + ')' : '') + '</span><span>' + money(itemPrice(it, l.size) * l.qty) + '</span></div>';
    }).join('') + '<div class="co-totals__row co-totals__row--total"><span>' + esc(t('co.subtotal')) + '</span><span>' + money(cartTotal()) + '</span></div>';
  }

  function renderStep3() {
    var b = coBranch(), ms = methodsFor(b);
    if (!co.method || !ms.some(function (m) { return m.id === co.method; })) co.method = ms[0].id;
    $('#payMethods').innerHTML = ms.map(function (m) {
      return '<label class="choice"><input type="radio" name="pmethod" value="' + m.id + '"' + (m.id === co.method ? ' checked' : '') + '><span class="choice__in">' + icon(m.ic) + '<b>' + esc(t('pm.' + m.id)) + '</b><small>' + esc(t('pm.' + m.id + 'S')) + '</small></span></label>';
    }).join('');
    renderPayInfo();
    var fee = otype() === 'delivery' ? CFG.payments.deliveryFee : 0;
    $('#coTotals').innerHTML =
      '<div class="co-totals__row"><span>' + esc(t('co.subtotal')) + ' · ' + cartCount() + ' ' + esc(t('co.items')) + '</span><span>' + money(cartTotal()) + '</span></div>' +
      (otype() === 'delivery' ? '<div class="co-totals__row"><span>' + esc(t('co.delFee')) + '</span><span>' + (fee ? money(fee) : esc(t('co.delFeeTbd'))) + '</span></div>' : '') +
      '<div class="co-totals__row co-totals__row--total"><span>' + esc(t('co.total')) + '</span><span>' + money(cartTotal() + fee) + '</span></div>';
    $('#coError').hidden = true;
  }

  function renderPayInfo() {
    var info = '';
    if (co.method === 'card' || co.method === 'wallet') info = esc(t('pm.secure'));
    if (co.method === 'instapay') info = esc(t('pm.instapayInfo')) + ' <strong class="ltr">' + esc(CFG.payments.instapayHandle) + '</strong> (' + esc(CFG.payments.instapayName) + ') ' + esc(t('pm.instapayInfo2'));
    $('#payInfo').innerHTML = info;
    var online = co.method === 'card' || co.method === 'wallet';
    $('#coNextLabel').textContent = co.step === 3 ? (online ? t('co.payNow') + ' ' + money(cartTotal() + (otype() === 'delivery' ? CFG.payments.deliveryFee : 0)) : t('co.place')) : t('co.next');
  }

  function goStep(n) {
    co.step = n;
    $$('.co-step').forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    $$('#coProgress li').forEach(function (li, i) { li.classList.toggle('is-active', i === n - 1); li.classList.toggle('is-done', i < n - 1 || n === 4); });
    $('#coBack').hidden = n === 1 || n === 4;
    $('#coFoot').hidden = n === 4;
    if (n === 1) renderStep1();
    if (n === 3) renderStep3();
    $('#coNextLabel').textContent = t('co.next');
    if (n === 3) renderPayInfo();
    $('#coBody').scrollTop = 0;
  }

  function openCheckout() {
    if (!state.cart.length) { toast(t('co.empty')); return; }
    fillBranchSelects();
    var table = new URLSearchParams(location.search).get('table');
    if (table) { $('input[name="otype"][value="dinein"]').checked = true; $('#coTable').value = table.slice(0, 4); }
    goStep(1);
    showDialog(dlgCo);
  }

  /* validation */
  function setErr(id, msg) {
    var inp = $('#' + id), e = $('#' + id + '-err');
    if (msg) { inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', id + '-err'); e.textContent = msg; }
    else { inp.removeAttribute('aria-invalid'); e.textContent = ''; }
    return !msg;
  }
  function validPhone(v) { var d = v.replace(/[^\d]/g, ''); return d.length >= 9 && d.length <= 15; }
  function validEmail(v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function todayISO() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }

  function validateStep2() {
    var ok = true, first = null;
    function chk(id, cond, key) { var r = setErr(id, cond ? '' : t(key)); if (!r && !first) first = id; ok = ok && r; }
    chk('coName', $('#coName').value.trim().length >= 2, 'err.name');
    chk('coPhone', validPhone($('#coPhone').value), 'err.phone');
    chk('coEmail', validEmail($('#coEmail').value.trim()), 'err.email');
    if (otype() === 'delivery') chk('coAddr', $('#coAddr').value.trim().length >= 8, 'err.addr'); else setErr('coAddr', '');
    if (first) $('#' + first).focus();
    return ok;
  }

  function orderRef() { return 'TW-' + Date.now().toString(36).toUpperCase().slice(-6); }

  function orderMessage(ref, paid) {
    var w = t('wa'), b = coBranch(), lines = [];
    lines.push('*' + w.order + '*' + (paid ? ' ✅ ' + w.paid : ''));
    lines.push(w.ref + ': ' + ref);
    lines.push(w.branch + ': ' + branchLabel(b));
    lines.push(w.type + ': ' + t('otype')[otype()] + (otype() === 'dinein' && $('#coTable').value ? ' · ' + w.table + ' ' + $('#coTable').value : ''));
    lines.push('');
    state.cart.forEach(function (l) {
      var it = ITEM[l.id], meta = lineMeta(l);
      lines.push('• ' + l.qty + '× ' + L(it) + (meta ? ' (' + meta + ')' : '') + ' — ' + money(itemPrice(it, l.size) * l.qty));
    });
    lines.push('');
    lines.push(w.total + ': ' + money(cartTotal()));
    lines.push(w.payment + ': ' + t('pm.' + co.method));
    lines.push(w.name + ': ' + $('#coName').value.trim());
    lines.push(w.phone + ': ' + $('#coPhone').value.trim());
    if (otype() === 'delivery') lines.push(w.address + ': ' + $('#coAddr').value.trim());
    if ($('#coNotes').value.trim()) lines.push(w.notes + ': ' + $('#coNotes').value.trim());
    return lines.join('\n');
  }

  function finishOrder(ref, paid, msgKey) {
    var b = coBranch(), link = wa(b.whatsapp, orderMessage(ref, paid));
    $('#doneText').textContent = t(msgKey);
    $('#doneRef').textContent = t('co.ref') + ': ' + ref;
    $('#doneWa').href = link;
    $('#doneWa').hidden = false;
    goStep(4);
    window.open(link, '_blank', 'noopener');
    state.cart = []; saveCart();
  }

  async function placeOrder() {
    var ref = orderRef(), btn = $('#coNext');
    store.set('twins.branch', $('#coBranch').value);
    if (co.method !== 'card' && co.method !== 'wallet') { finishOrder(ref, false, 'co.doneCash'); return; }

    btn.classList.add('is-loading'); $('#coNextLabel').textContent = t('pm.redirecting');
    var payload = {
      ref: ref, branchId: coBranch().id, type: otype(), method: co.method, lang: state.lang,
      items: state.cart.map(function (l) { return { id: l.id, size: l.size, qty: l.qty, opts: lineMeta(l) }; }),
      customer: { name: $('#coName').value.trim(), phone: $('#coPhone').value.trim(), email: $('#coEmail').value.trim(), address: $('#coAddr').value.trim() },
      returnUrl: location.origin + location.pathname
    };
    try {
      var res = await fetch(CFG.payments.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      var data = res.ok ? await res.json() : null;
      if (!data || !data.url) throw new Error('no-url');
      // keep the order to send to the branch after Paymob redirects back
      store.set('twins.pending', {
        ref: ref, branch: $('#coBranch').value, otype: otype(), table: $('#coTable').value, method: co.method,
        name: payload.customer.name, phone: payload.customer.phone, addr: payload.customer.address, notes: $('#coNotes').value.trim()
      });
      location.href = data.url;
    } catch (err) {
      btn.classList.remove('is-loading');
      renderPayInfo();
      var e = $('#coError'); e.textContent = t('pm.unavailable'); e.hidden = false;
    }
  }

  function handlePaymentReturn() {
    var p = new URLSearchParams(location.search);
    if (!p.has('success') && p.get('payment') !== 'return') return;
    var pend = store.get('twins.pending', null);
    var ok = p.get('success') === 'true';
    history.replaceState(null, '', location.pathname + location.hash);
    if (!pend) return;
    fillBranchSelects();
    $('#coBranch').value = pend.branch;
    $$('input[name="otype"]').forEach(function (r) { r.checked = r.value === pend.otype; });
    $('#coTable').value = pend.table || ''; $('#coName').value = pend.name; $('#coPhone').value = pend.phone;
    $('#coAddr').value = pend.addr || ''; $('#coNotes').value = pend.notes || '';
    co.method = pend.method;
    showDialog(dlgCo);
    if (ok) { store.set('twins.pending', null); finishOrder(pend.ref, true, 'co.donePaid'); }
    else {
      $('#doneText').textContent = t('co.doneFailed'); $('#doneRef').textContent = t('co.ref') + ': ' + pend.ref;
      $('#doneWa').hidden = true; goStep(4); $('#doneTitle').textContent = '—';
    }
  }

  function initCheckout() {
    $('#coClose').addEventListener('click', function () { closeDialog(dlgCo); });
    $('#coBack').addEventListener('click', function () { goStep(Math.max(1, co.step - 1)); });
    $('#coNext').addEventListener('click', function () {
      if (co.step === 1) goStep(2);
      else if (co.step === 2) { if (validateStep2()) goStep(3); }
      else if (co.step === 3) placeOrder();
    });
    dlgCo.addEventListener('change', function (e) {
      if (e.target.name === 'otype' || e.target.id === 'coBranch') renderStep1();
      if (e.target.name === 'pmethod') { co.method = e.target.value; renderPayInfo(); }
    });
    ['coName', 'coPhone', 'coEmail', 'coAddr'].forEach(function (id) {
      $('#' + id).addEventListener('blur', function () { if ($('#' + id).getAttribute('aria-invalid')) validateStep2(); });
    });
    dlgCo.addEventListener('close', function () { $('#doneTitle').textContent = t('co.doneT'); });
  }

  /* ---------------- 8. branches ---------------- */
  function nowIn(tz) {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var h = 0, m = 0;
    parts.forEach(function (p) { if (p.type === 'hour') h = +p.value % 24; if (p.type === 'minute') m = +p.value; });
    return h * 60 + m;
  }
  function toMin(s) { var a = s.split(':'); return +a[0] * 60 + +a[1]; }
  function fmtTime(s) {
    var a = s.split(':'), d = new Date(Date.UTC(2000, 0, 1, +a[0], +a[1]));
    return new Intl.DateTimeFormat(state.lang === 'ar' ? 'ar-EG' : 'en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(d);
  }
  function branchStatus(b) {
    if (b.status === 'temporarily-closed') return { cls: 'temp', text: t('br.temp') };
    var n = nowIn(b.tz), o = toMin(b.hours.open), c = toMin(b.hours.close);
    var open = c > o ? (n >= o && n < c) : (n >= o || n < c);
    return open ? { cls: 'open', text: t('br.open') + ' · ' + t('br.closes') + ' ' + fmtTime(b.hours.close) }
                : { cls: 'closed', text: t('br.closed') + ' · ' + t('br.opens') + ' ' + fmtTime(b.hours.open) };
  }

  function renderBranches() {
    var list = CFG.branches.filter(function (b) { return b.country === state.country; });
    if (!state.branchId || BRANCH[state.branchId].country !== state.country) state.branchId = list[0].id;
    $('#branchList').innerHTML = list.map(function (b, i) {
      var st = branchStatus(b), mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(b.maps);
      return '<li class="branch' + (b.id === state.branchId ? ' is-active' : '') + '" style="--i:' + i + '" data-branch="' + b.id + '">' +
        '<div class="branch__top"><div><h3>' + esc(L(b)) + '</h3><span class="branch__city">' + esc(state.lang === 'ar' ? b.cityAr : b.cityEn) + '</span></div>' +
        '<span class="status status--' + st.cls + '">' + esc(st.text) + '</span></div>' +
        '<p class="branch__addr">' + icon('pin') + '<span>' + esc(state.lang === 'ar' ? b.addrAr : b.addrEn) + '</span></p>' +
        '<p class="branch__hours">' + icon('clock') + '<span>' + esc(t('br.daily')) + ' ' + fmtTime(b.hours.open) + ' – ' + fmtTime(b.hours.close) + '</span></p>' +
        '<div class="branch__actions">' +
        '<button class="btn btn--line" type="button" data-showmap="' + b.id + '">' + icon('pin') + '<span>' + esc(t('br.showMap')) + '</span></button>' +
        '<a class="btn btn--ghost" href="' + mapsUrl + '" target="_blank" rel="noopener">' + esc(t('br.directions')) + '</a>' +
        '<a class="btn btn--ghost" href="tel:' + esc(b.phone) + '">' + icon('phone') + '<span>' + esc(t('br.call')) + '</span></a>' +
        '<a class="btn btn--ghost" href="https://wa.me/' + b.whatsapp + '" target="_blank" rel="noopener">' + icon('whatsapp') + '<span>' + esc(t('br.whatsapp')) + '</span></a>' +
        (b.status !== 'temporarily-closed' ? '<button class="btn btn--gold" type="button" data-orderfrom="' + b.id + '">' + esc(t('br.order')) + '</button>' : '') +
        '</div></li>';
    }).join('');
    $$('#countryTabs [role="tab"]').forEach(function (tb) { tb.setAttribute('aria-selected', String(tb.getAttribute('data-country') === state.country)); });
    if (mapReady) loadMap();
  }

  var mapReady = false;
  function loadMap() {
    var b = BRANCH[state.branchId], wrap = $('#mapWrap');
    var src = 'https://www.google.com/maps?q=' + encodeURIComponent(b.maps) + '&hl=' + state.lang + '&z=15&output=embed';
    var f = $('iframe', wrap);
    if (!f) {
      f = document.createElement('iframe');
      f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.addEventListener('load', function () { $('#mapPh').hidden = true; });
      wrap.appendChild(f);
    }
    f.title = 'Map: Twins ' + b.en;
    if (f.getAttribute('src') !== src) f.src = src;
  }

  function initBranches() {
    $('#countryTabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-country]'); if (!b) return;
      state.country = b.getAttribute('data-country'); state.branchId = null; renderBranches();
    });
    $('#branchList').addEventListener('click', function (e) {
      var s = e.target.closest('[data-showmap]'), o = e.target.closest('[data-orderfrom]');
      if (s) {
        state.branchId = s.getAttribute('data-showmap');
        $$('.branch').forEach(function (li) { li.classList.toggle('is-active', li.getAttribute('data-branch') === state.branchId); });
        mapReady = true; loadMap();
        if (window.innerWidth < 900) $('#mapWrap').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }
      if (o) {
        state.prefBranch = o.getAttribute('data-orderfrom'); store.set('twins.branch', state.prefBranch);
        fillBranchSelects(); $('#coBranch').value = state.prefBranch;
        document.getElementById('menu').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
    $$('[data-country-link]').forEach(function (a) {
      a.addEventListener('click', function () { state.country = a.getAttribute('data-country-link'); state.branchId = null; renderBranches(); });
    });
    new IntersectionObserver(function (en, ob) {
      if (en[0].isIntersecting) { mapReady = true; loadMap(); ob.disconnect(); }
    }, { rootMargin: '300px' }).observe($('#mapWrap'));
    setInterval(function () { if (!document.hidden) renderBranches(); }, 60000);
  }

  /* ---------------- 9. forms ---------------- */
  function sendFormspree(data) {
    if (!CFG.formspree) return;
    fetch(CFG.formspree, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(function () {});
  }

  function initForms() {
    var today = todayISO();
    $('#rDate').min = today; $('#cDate').min = today;
    if (!$('#rDate').value) $('#rDate').value = today;

    // guests stepper
    $$('#reserveForm .stepper__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = $('#rGuests'); i.value = Math.min(40, Math.max(1, (+i.value || 1) + +b.getAttribute('data-step')));
      });
    });

    $('#reserveForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      function chk(id, cond, key) { var r = setErr(id, cond ? '' : t(key)); if (!r && !first) first = id; ok = ok && r; }
      chk('rDate', $('#rDate').value && $('#rDate').value >= today, 'err.date');
      chk('rTime', !!$('#rTime').value, 'err.time');
      chk('rName', $('#rName').value.trim().length >= 2, 'err.name');
      chk('rPhone', validPhone($('#rPhone').value), 'err.phone');
      if (!ok) { $('#' + first).focus(); return; }
      var b = BRANCH[$('#rBranch').value], w = t('wa');
      var msg = ['*' + w.reserve + '*', w.branch + ': ' + branchLabel(b), w.date + ': ' + $('#rDate').value, w.time + ': ' + $('#rTime').value,
        w.guests + ': ' + $('#rGuests').value, w.occasion + ': ' + t('occasions')[$('#rOccasion').value],
        w.name + ': ' + $('#rName').value.trim(), w.phone + ': ' + $('#rPhone').value.trim()];
      if ($('#rNotes').value.trim()) msg.push(w.notes + ': ' + $('#rNotes').value.trim());
      sendFormspree({ form: 'reservation', branch: b.en, date: $('#rDate').value, time: $('#rTime').value, guests: $('#rGuests').value, name: $('#rName').value, phone: $('#rPhone').value, notes: $('#rNotes').value });
      window.open(wa(b.whatsapp, msg.join('\n')), '_blank', 'noopener');
      toast(t('res.ok')); closeDialog($('#reserveDlg'));
    });

    $('#cateringForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      function chk(id, cond, key) { var r = setErr(id, cond ? '' : t(key)); if (!r && !first) first = id; ok = ok && r; }
      chk('cName', $('#cName').value.trim().length >= 2, 'err.name');
      chk('cPhone', validPhone($('#cPhone').value), 'err.phone');
      chk('cEmail', validEmail($('#cEmail').value.trim()), 'err.email');
      chk('cDate', $('#cDate').value && $('#cDate').value >= today, 'err.date');
      if (!ok) { $('#' + first).focus(); return; }
      var w = t('wa'), sel = $('#cType');
      var msg = ['*' + w.catering + '*', w.name + ': ' + $('#cName').value.trim(), w.phone + ': ' + $('#cPhone').value.trim()];
      if ($('#cCompany').value.trim()) msg.push(w.company + ': ' + $('#cCompany').value.trim());
      if ($('#cEmail').value.trim()) msg.push(w.email + ': ' + $('#cEmail').value.trim());
      msg.push(w.event + ': ' + sel.options[sel.selectedIndex].text, w.date + ': ' + $('#cDate').value, w.guests + ': ' + $('#cGuests').value,
        w.city + ': ' + $('#cCity').options[$('#cCity').selectedIndex].text);
      if ($('#cDetails').value.trim()) msg.push(w.details + ': ' + $('#cDetails').value.trim());
      var number = $('#cCity').value === 'Sudan' ? CFG.contact.phone.replace(/\D/g, '') : CFG.contact.egyptWhatsapp;
      sendFormspree({ form: 'catering', name: $('#cName').value, company: $('#cCompany').value, phone: $('#cPhone').value, email: $('#cEmail').value, type: sel.value, date: $('#cDate').value, guests: $('#cGuests').value, city: $('#cCity').value, details: $('#cDetails').value });
      window.open(wa(number, msg.join('\n')), '_blank', 'noopener');
      toast(t('cat.ok')); closeDialog($('#cateringDlg'));
    });

    // clear error state as the user fixes a field
    $$('.form input, .form textarea').forEach(function (i) {
      i.addEventListener('input', function () { if (i.getAttribute('aria-invalid') && i.id) setErr(i.id, ''); });
    });
  }

  /* ---------------- 11. motion ---------------- */
  var animObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    // also reveal anything the user jumped past (anchor links), so scrolling back up never shows blanks
    entries.forEach(function (en) { if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add('is-in'); animObserver.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;

  function observeAnims(scope) {
    $$('[data-anim]', scope || document).forEach(function (el) {
      if (el.hasAttribute('data-delay')) el.style.setProperty('--d', el.getAttribute('data-delay'));
      if (!animObserver || reduceMotion) el.classList.add('is-in'); else if (!el.classList.contains('is-in')) animObserver.observe(el);
    });
  }

  function countUp() {
    $$('[data-count]').forEach(function (el) {
      var end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';
      if (reduceMotion) { el.textContent = end + suf; return; }
      var t0 = null, dur = 1600;
      function step(ts) {
        if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(end * e) + suf;
        if (p < 1) requestAnimationFrame(step);
      }
      setTimeout(function () { requestAnimationFrame(step); }, 900);
    });
  }

  function initMotion() {
    observeAnims();
    // shai maqannan glass fills when visible
    var mq = $('#maqannan');
    new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { mq.classList.add('is-in'); ob.disconnect(); } }, { threshold: .3 }).observe(mq);

    // nav background + active link
    var nav = $('#nav'), ticking = false;
    var px = finePointer && !reduceMotion && window.innerWidth > 900 ? $$('.parallax, .parallax-in') : [];
    function onScroll() {
      nav.classList.toggle('is-scrolled', window.scrollY > 24);
      px.forEach(function (el) {
        var r = el.getBoundingClientRect(), speed = parseFloat(el.getAttribute('data-speed')) || .05;
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var off = (r.top + r.height / 2 - window.innerHeight / 2) * speed;
        el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    ['menu', 'maqannan', 'branches', 'story'].forEach(function (id) {
      linkObs.observe(document.getElementById(id));
    });

    // magnetic primary button (desktop only)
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
  var linkObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) $$('.nav__links a').forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  /* ---------------- 11b. hero slideshow ---------------- */
  // Photos glide in from the right, one every ~7s. The progress fill on the active dot
  // drives the timing, so pausing the animation pauses the slideshow too.
  var HERO_CAPS = [
    { en: 'A Twins branch after sunset', ar: 'فرع توينز بعد المغرب' },
    { en: 'A full zalabia spread', ar: 'صينية زلابية كاملة' },
    { en: 'The lantern path', ar: 'ممر الفوانيس' },
    { en: 'Shai and zalabia, the ritual', ar: 'الشاي والزلابية، الطقس الأصلي' },
    { en: 'Twins music nights', ar: 'ليالي توينز الغنائية' },
    { en: 'Lotus, Nutella and Oreo zalabia with milk tea', ar: 'زلابية لوتس ونوتيلا وأوريو مع شاي باللبن' }
  ];
  var hero = { cur: 0, paused: false };
  function heroCaption() {
    var cap = $('#heroCap'); if (!cap) return;
    cap.classList.remove('is-in'); void cap.offsetWidth;
    cap.textContent = L(HERO_CAPS[hero.cur]); cap.classList.add('is-in');
  }
  function renderHeroDots() {
    var box = $('#heroDots'); if (!box) return;
    box.innerHTML = HERO_CAPS.map(function (c, i) {
      return '<button class="hero__dot' + (i === hero.cur ? ' is-active' : '') + '" type="button" data-hs="' + i + '" aria-label="' + esc(L(c)) + '" aria-current="' + (i === hero.cur) + '"><span></span></button>';
    }).join('');
    heroCaption();
  }
  function heroGo(i) {
    var slides = $$('#heroSlides .hs__slide'), n = slides.length;
    if (!n) return;
    i = (i + n) % n; if (i === hero.cur) return;
    var prev = slides[hero.cur], next = slides[i];
    prev.classList.remove('is-active'); prev.classList.add('is-leaving');
    next.classList.remove('is-leaving'); next.classList.add('is-active');
    setTimeout(function () { prev.classList.remove('is-leaving'); }, 1900);
    hero.cur = i;
    $$('#heroDots .hero__dot').forEach(function (d, k) {
      d.classList.toggle('is-active', k === i); d.setAttribute('aria-current', String(k === i));
    });
    heroCaption();
  }
  function initHero() {
    var root_ = $('#top'), box = $('#heroDots'); if (!root_ || !box) return;
    renderHeroDots();
    box.addEventListener('click', function (e) { var d = e.target.closest('[data-hs]'); if (d) heroGo(+d.getAttribute('data-hs')); });
    // the fill animation on the active dot ends -> next photo
    box.addEventListener('animationend', function (e) { if (e.target.parentNode.classList.contains('is-active')) heroGo(hero.cur + 1); });
    if (reduceMotion) root_.classList.add('is-static');
    // no pause button: the slideshow rests while a mouse is over it or a key has focus inside it
    function setPaused(p) { root_.classList.toggle('is-paused', p); }
    root_.addEventListener('mouseenter', function (e) { if (finePointer) setPaused(true); });
    root_.addEventListener('mouseleave', function () { setPaused(false); });
    root_.addEventListener('focusin', function () { setPaused(true); });
    root_.addEventListener('focusout', function (e) { if (!root_.contains(e.relatedTarget)) setPaused(false); });
    // stop working while the hero is off screen or the tab is hidden
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { root_.classList.toggle('is-off', !en[0].isIntersecting); }).observe(root_);
    document.addEventListener('visibilitychange', function () { root_.classList.toggle('is-hidden', document.hidden); });
    // swipe on touch screens
    var x0 = null;
    root_.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root_.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 60) heroGo(hero.cur + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------------- 11c. reservation + catering dialogs (from the ☰ menu) ---------------- */
  function openFormDialog(name) {
    var d = $('#' + name + 'Dlg'); if (!d) return;
    showDialog(d);
    setTimeout(function () { var f = $('select, input', d); if (f && finePointer) f.focus(); }, 80);
  }

  /* ---------------- 12. boot ---------------- */
  function initChrome() {
    $('#langToggle').addEventListener('click', function () { setLang(state.lang === 'ar' ? 'en' : 'ar'); });
    $('#seasonClose').addEventListener('click', function () { store.set('twins.season.dismissed', CFG.seasonal.id); $('#season').hidden = true; });
    // mobile drawer
    var drawer = $('#drawer'), burger = $('#burger');
    function openDrawer() { drawer.hidden = false; lock(true); burger.setAttribute('aria-expanded', 'true'); requestAnimationFrame(function () { drawer.classList.add('is-open'); }); setTimeout(function () { $('.drawer__close').focus(); }, 60); }
    function closeDrawer() { if (drawer.hidden) return; drawer.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); lock(false); setTimeout(function () { drawer.hidden = true; }, 420); burger.focus({ preventScroll: true }); }
    burger.addEventListener('click', openDrawer);
    drawer.addEventListener('click', function (e) { if (e.target.closest('[data-close-drawer]')) closeDrawer(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeDrawer(); closeCart(); }
    });
    // links inside the cart (e.g. "Browse the menu") close it
    document.addEventListener('click', function (e) { var a = e.target.closest('#cart a[href^="#"]'); if (a) closeCart(); });
    // Reserve / Catering live behind the ☰ menu
    document.addEventListener('click', function (e) {
      var o = e.target.closest('[data-open]');
      if (o) { e.preventDefault(); var name = o.getAttribute('data-open'); closeDrawer(); setTimeout(function () { openFormDialog(name); }, drawer.hidden ? 0 : 180); return; }
      var c = e.target.closest('[data-close-dialog]');
      if (c) closeDialog(c.closest('dialog'));
    });
    function fromHash() { var h = location.hash.slice(1); if (h === 'reserve' || h === 'catering') { openFormDialog(h); history.replaceState(null, '', location.pathname + location.search); } }
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  function boot() {
    fillLinks();
    applyI18n();
    renderAllDynamic();
    initChrome(); initHero(); initMenu(); initCustomizer(); initCart(); initCheckout(); initBranches(); initForms();
    initMotion(); countUp();
    handlePaymentReturn();
    var ready = function () { requestAnimationFrame(function () { document.body.classList.add('is-ready'); }); };
    if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 900); })]).then(ready); else ready();
  }

  boot();
})();
