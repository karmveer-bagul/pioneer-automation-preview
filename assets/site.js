/* Pioneer Automation Systems. No libraries, no build step. */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var body = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, params = new URLSearchParams(location.search);

/* ---- Measurement. Events go to dataLayer; nothing leaves the browser until a GTM id is set. ---- */
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
function track(name, data) { window.dataLayer.push(Object.assign({ event: name, page_type: body.dataset.page }, data || {})); }
var gtm = body.dataset.gtm, KEY = 'pioneer-consent', store = { get: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set: function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} } };
if (gtm) {
  var state = function (v) { return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v }; }, box = $('.consent'), loaded = false;
  gtag('consent', 'default', state('denied'));
  var load = function () { if (loaded) return; loaded = true; window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtm); document.head.appendChild(s); };
  if (store.get() === 'all') { gtag('consent', 'update', state('granted')); load(); } else if (store.get() !== 'none') box.hidden = false;
  $$('[data-consent]').forEach(function (b) { b.addEventListener('click', function () { var yes = b.dataset.consent === 'all'; store.set(b.dataset.consent); box.hidden = true; gtag('consent', 'update', state(yes ? 'granted' : 'denied')); if (yes) load(); }); });
  $$('[data-consent-open]').forEach(function (b) { b.addEventListener('click', function () { box.hidden = false; $('button', box).focus(); }); });
}
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('[data-track]'); if (!a) return;
  track(a.dataset.track + '_click', { link_text: a.textContent.trim().slice(0, 80), product: a.dataset.product || '' });
});

/* ---- Header ---- */
var top = $('.top'), nav = $('#nav'), burger = $('.burger'), up = $('.to-top'), dock = $('.dock'), last = 0;
if (top) {
  burger.addEventListener('click', function () { var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  var closeSubs = function (but) { $$('.sub-btn', nav).forEach(function (b) { if (b !== but) b.setAttribute('aria-expanded', 'false'); }); };
  $$('.sub-btn', nav).forEach(function (b) { b.addEventListener('click', function () { closeSubs(b); b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); }); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; closeSubs(); if (nav.classList.contains('open')) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus(); } });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) closeSubs(); });
  addEventListener('scroll', function () { var y = scrollY; if (Math.abs(y - last) < 8) return; top.classList.toggle('away', y > last && y > 400 && !nav.classList.contains('open')); up.hidden = y < 900; if (dock) dock.classList.toggle('show', y > 500); last = y; }, { passive: true });
}

/* ---- Tabs (what we do, project steps, production line, facilities) ---- */
$$('[data-tabs]').forEach(function (g) {
  var tabs = $$('[role=tab]', g);
  var strip = $('[role=tablist]', g), ind = g.classList.contains('tabs');
  function place() { var t = $('[aria-selected=true]', strip); strip.style.setProperty('--x', t.offsetLeft + 'px'); strip.style.setProperty('--y', t.offsetTop + t.offsetHeight - 3 + 'px'); strip.style.setProperty('--w', t.offsetWidth + 'px'); }
  if (ind) { place(); g.classList.add('ind'); addEventListener('resize', place); if (document.fonts) document.fonts.ready.then(place); }
  function show(t, focus) { g.classList.add('moved'); tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); if (focus) t.focus(); if (ind) place(); g.dispatchEvent(new CustomEvent('stage', { detail: tabs.indexOf(t) })); }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function (e) { show(t); if (e.isTrusted) g.dispatchEvent(new Event('hand')); });
    t.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = d ? (i + d + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1; if (n < 0) return; e.preventDefault(); show(tabs[n], true); });
  });
});

/* ---- Home page: supply in, injector, DC out ---- */
var stage = $('[data-stage]'), pick = $('[data-picker]');
if (stage) {
  var pin = $('.w-in', stage), pout = $('.w-out', stage), pdata = $('.w-data', stage), unitBody = $('.body', stage), grow = calm ? 1 : 0, mx = 0, my = 0, cx = 0, cy = 0, tin = $('[data-tag-in]', stage), tout = $('[data-tag-out]', stage), phase = 0, seen = true, y = 0, goal = 0, raf = 0, before = 0;
  var val = function (n) { return $('input[name=' + n + ']:checked', pick).value; }, level = function (v) { return 215 - (v - 20) * 3.6; };
  var draw = function () {
    var s = val('supply'), d = '';
    if (s !== 'dc') for (var x = 0, end = 600 * Math.min(1, grow * 2); x <= end; x += 6) d += (x ? 'L' : 'M') + x + ' ' + (150 - 62 * Math.sin(x / 34 - phase)).toFixed(1);
    if (s !== 'ac') d += 'M0 ' + level(48) + 'H' + 600 * Math.min(1, grow * 2);
    pin.setAttribute('d', d); var o = 'M600 ' + y.toFixed(1) + 'H' + (600 + 600 * Math.max(0, Math.min(1, grow * 2 - 1))).toFixed(0); pout.setAttribute('d', o); pdata.setAttribute('d', o); if (grow >= .5) stage.classList.add('lit'); };
  var loop = function (t) { raf = 0; var dt = Math.min(t - before, 50); before = t; phase += dt * .0022; grow = Math.min(1, grow + dt / 1500); cx += (mx - cx) * .07; cy += (my - cy) * .07; unitBody.style.setProperty('--px', cx.toFixed(2) + 'px'); unitBody.style.setProperty('--py', cy.toFixed(2) + 'px'); y += (goal - y) * Math.min(1, dt * .009); draw(); if (seen && !document.hidden) raf = requestAnimationFrame(loop); };
  var kick = function () { if (!calm && !raf) { before = performance.now(); raf = requestAnimationFrame(loop); } };
  var names = { ac: ['230 V AC in', 'AC to DC PoE injector', 'ac-dc-poe-injector'], dc: ['DC supply in', 'DC to DC PoE injector', 'dc-dc-poe-injector'], both: ['230 V AC or 48 V DC in', 'Universal input PoE injector', 'universal-input-poe-injector'] };
  var update = function () { var n = names[val('supply')], v = val('volts'), w = val('watts'); goal = level(+v); if (calm) y = goal; tin.textContent = n[0]; tout.textContent = v + ' V DC out'; tout.style.top = goal / 3 + '%'; $('[data-picked]').textContent = n[1] + ', ' + v + ' V, ' + w + ' W'; draw(); };
  y = level(48); update(); kick();
  pick.addEventListener('change', function () { update(); kick(); });
  document.addEventListener('visibilitychange', kick);
  if (!calm && matchMedia('(hover:hover)').matches) stage.parentNode.addEventListener('pointermove', function (e) { mx = (e.clientX / innerWidth - .5) * 18; my = (e.clientY / innerHeight - .5) * 10; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; if (seen) kick(); }).observe(stage);
  pick.addEventListener('submit', function (e) { e.preventDefault(); var n = names[val('supply')]; track('product_enquiry_click', { product: n[1] }); location.href = pick.action + '?product=' + n[2] + '&volts=' + val('volts') + '&watts=' + val('watts'); });
}

/* ---- Numbers count up once ---- */
if (!calm && 'IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (!x.isIntersecting) return; io.unobserve(x.target); var el = x.target, end = +el.dataset.count, from = +(el.dataset.from || 0), final = el.textContent, t0 = performance.now(); (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / 900)), v = Math.round(from + (end - from) * (1 - Math.pow(1 - k, 3))); el.textContent = k < 1 ? (final.indexOf(',') > 0 ? v.toLocaleString('en-IN') : v) : final; if (k < 1) requestAnimationFrame(f); })(t0); }); }, { threshold: .6 });
  $$('[data-count]').forEach(function (el) { io.observe(el); });
}

/* ---- Product catalogue ---- */
var cat = $('[data-catalogue]');
if (cat) {
  var btns = $$('button[data-family]', cat), cards = $$('.items>li', cat), find = $('[data-search]', cat), fam = params.get('family') || '', timer;
  if (!btns.some(function (b) { return b.dataset.family === fam; })) fam = '';
  find.value = params.get('q') || '';
  var norm = function (s) { return s.toLowerCase().replace(/(\d)\s+(v|w|a)\b/g, '$1$2').trim(); };
  var run = function (push) { var words = norm(find.value).split(/\s+/).filter(Boolean), n = 0; cards.forEach(function (c) { var t = norm(c.dataset.text), ok = (!fam || c.dataset.family === fam) && words.every(function (w) { return t.indexOf(w) > -1; }); c.hidden = !ok; if (ok) n++; }); btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.family === fam); }); $('[data-found]', cat).textContent = n + (n === 1 ? ' product' : ' products'); $('[data-none]', cat).hidden = n > 0;
    if (push) { var p = new URLSearchParams(); if (fam) p.set('family', fam); if (find.value.trim()) p.set('q', find.value.trim()); history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '')); } };
  var smooth = function (f) { if (calm || !document.startViewTransition) return f(); cat.classList.add('sorting'); var v = document.startViewTransition(f), off = function () { cat.classList.remove('sorting'); }; v.finished.then(off, off); };
  btns.forEach(function (b) { b.addEventListener('click', function () { fam = b.dataset.family; smooth(function () { run(true); }); track('catalogue_filter', { family: fam || 'all' }); }); });
  find.addEventListener('input', function () { run(true); clearTimeout(timer); timer = setTimeout(function () { if (find.value.trim()) track('catalogue_search', { search_term: find.value.trim().slice(0, 60) }); }, 900); });
  $('[data-reset]', cat).addEventListener('click', function () { fam = ''; find.value = ''; run(true); find.focus(); });
  run();
}

/* ---- Product pictures ---- */
var gal = $('[data-gallery]'), dlg = $('.viewer');
if (gal && dlg && dlg.showModal) {
  gal.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $('img', dlg).src = b.dataset.full; $('img', dlg).alt = b.dataset.cap; $('p', dlg).textContent = b.dataset.cap; dlg.showModal(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.close')) dlg.close(); });
}

/* ---- Industries: mark the section being read ---- */
var side = $$('.sectors nav a, .toc a');
if (side.length && 'IntersectionObserver' in window) { var so = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) side.forEach(function (a) { a.classList.toggle('on', a.hash === '#' + x.target.id); }); }); }, { rootMargin: '-25% 0px -65% 0px' }); $$('.sectors article, .article h2[id]').forEach(function (a) { so.observe(a); }); }

/* ---- Pictures built in stages: a part shows while the stage is between data-from and data-to ---- */
function stageTo(root, n) { $$('[data-from]', root).forEach(function (p) { p.classList.toggle('on', n >= +p.dataset.from && n <= (p.dataset.to ? +p.dataset.to : 99)); }); root.dataset.at = n; }
var story = $('[data-story]');
if (story && 'IntersectionObserver' in window) {
  var ch = $$('.chapters li', story), list = $('.chapters', story), tick = false;
  var go = function (n) { stageTo(story, n); ch.forEach(function (c, i) { c.classList.toggle('now', i === n); c.classList.toggle('past', i < n); }); };
  story.classList.add('live'); go(0);
  var line = function () { tick = false; var phone = innerWidth <= 768, mid = innerHeight * (phone ? .72 : .5), b = list.getBoundingClientRect(), n = 0; list.style.setProperty('--p', Math.max(0, Math.min(1, (mid - b.top) / b.height)).toFixed(3)); ch.forEach(function (c, i) { if (c.getBoundingClientRect().top < mid) n = i; }); if (+story.dataset.at !== n) go(n); };
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(line); } }, { passive: true }); line();
}
var belt = $('[data-line]');
if (belt) {
  var bl = belt.parentNode, runBtn = $('[data-run]'), timer2, stops = $$('[role=tab]', bl);
  var move = function (n) { stageTo(belt, n); belt.style.setProperty('--i', n); belt.classList.add('running'); clearTimeout(belt.t); belt.t = setTimeout(function () { belt.classList.remove('running'); }, 800); };
  var halt = function () { clearInterval(timer2); timer2 = 0; runBtn.textContent = 'Run the line'; };
  stageTo(belt, 0); runBtn.hidden = false;
  bl.addEventListener('stage', function (e) { move(e.detail); }); bl.addEventListener('hand', halt); bl.addEventListener('keydown', halt);
  runBtn.addEventListener('click', function () { if (timer2) return halt(); var n = 0; stops[0].click(); runBtn.textContent = 'Stop'; track('line_run'); timer2 = setInterval(function () { if (++n >= stops.length) return halt(); stops[n].click(); }, 1700); });
}

/* ---- PoE cable calculator. Same sum as poe_drop() in app/lib.php ---- */
var calc = $('[data-calc]');
if (calc) {
  var cf = $('form', calc), used = false;
  var work = function () {
    var v = +cf.elements.v.value, w = +cf.elements.w.value, m = +cf.elements.m.value, R = .125 * m, d = v * v - 4 * R * w, ok = d > 0, x = ok ? (v + Math.sqrt(d)) / 2 : 0, lost = ok ? (v - x) * w / x : 0, need = (w + lost) * 1.2, y = 40 + (ok ? (v - x) / v * 260 : 130), low = !ok || (v - x) / v > .1;
    $('[data-w]', calc).textContent = w + ' W'; $('[data-m]', calc).textContent = m + ' m';
    $('[data-out]', calc).textContent = ok ? x.toFixed(1) + ' V' : 'Will not run'; $('[data-say]', calc).textContent = ok ? 'at the device. ' + lost.toFixed(1) + ' W is lost in the cable.' : 'The cable cannot carry this power at ' + v + ' V over ' + m + ' m.';
    var pick2 = need <= 18 ? 18 : need <= 30 ? 30 : 0;
    $('[data-tip]', calc).textContent = !ok ? 'Use a higher voltage, a shorter cable or less power.' : (low ? 'More than 10% of the voltage is lost. Check the lowest voltage the device accepts. ' : '') + (pick2 ? 'With a 20% margin, choose the ' + pick2 + ' W injector.' : 'With a 20% margin this is above 30 W, so ask us before ordering.');
    $('.fall', calc).setAttribute('d', 'M40 40 560 ' + y.toFixed(1)); var en = $('.end', calc); en.setAttribute('cy', y.toFixed(1)); en.classList.toggle('low', low);
    $('[data-calc-link]', calc).href = $('[data-calc-link]', calc).href.split('?')[0] + (ok && pick2 ? '?topic=quotation&volts=' + v + '&watts=' + pick2 + '&metres=' + m : '?topic=quotation'); };
  cf.addEventListener('input', function () { work(); if (!used) { used = true; track('calculator_used'); } }); cf.addEventListener('submit', function (e) { e.preventDefault(); }); work();
}

/* ---- Product page: chosen voltage and power travel to the enquiry ---- */
var opt = $('[data-options]'), quote = $('[data-quote]');
if (opt) { var carry = function () { quote.href = quote.href.split('?')[0] + '?' + new URLSearchParams(new FormData(opt)); }; opt.addEventListener('change', carry); carry(); }

/* ---- Enquiry form ---- */
var form = $('[data-form]');
if (form) {
  var preview = body.dataset.preview === '1', out = $('.result', form), send = $('[type=submit]', form), started = false;
  [['topic', params.get('topic')], ['product', params.get('product')]].forEach(function (x) { if (x[1]) $$('#' + x[0] + ' option').forEach(function (o) { if (o.dataset.key === x[1]) o.selected = true; }); });
  if (/^\d+$/.test(params.get('volts') || '') && /^\d+$/.test(params.get('watts') || '')) form.elements.message.value = 'I need a PoE injector with ' + params.get('volts') + ' V output, ' + params.get('watts') + ' W.' + (/^\d+$/.test(params.get('metres') || '') ? '\nCable length: ' + params.get('metres') + ' m' : '') + '\nDevice make and model: \nDelivery city: ';
  var hint = $('[data-hint]', form), asks = function () { var o = form.elements.product.selectedOptions[0], a = o && o.dataset.ask; hint.hidden = !a; if (a) { var ul = $('ul', hint); ul.textContent = ''; a.split('|').forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); }); } };
  form.elements.product.addEventListener('change', asks); asks();
  var rules = {
    name: function (v) { return v.trim().length < 2 && 'Enter your name.'; },
    email: function (v) { return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && 'Enter an email address, for example name@company.com.'; },
    phone: function (v) { var n = v.replace(/\D/g, '').length; return v.trim() && (n < 8 || n > 15) && 'Enter a phone number with 8 to 15 digits, or leave it empty.'; },
    message: function (v) { return v.trim().length < 10 && 'Tell us what you need in a sentence or two.'; },
    agree: function (v, el) { return !el.checked && 'Tick the box so we may reply to you.'; } };
  var mark = function (k, msg) { var el = form.elements[k], id = k + '-error', old = document.getElementById(id); if (old) old.remove(); if (!msg) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); return; } el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id); var s = document.createElement('span'); s.className = 'error'; s.id = id; s.textContent = msg; el.closest('p').appendChild(s); };
  var check = function (k) { var el = form.elements[k], m = rules[k](el.value, el); mark(k, m); return !m; };
  var say = function (msg, bad) { out.className = 'result' + (bad ? ' bad' : ''); out.innerHTML = ''; var p = document.createElement('p'); p.textContent = msg; out.appendChild(p); out.hidden = false; out.focus(); };
  Object.keys(rules).forEach(function (k) { form.elements[k].addEventListener(k === 'agree' ? 'change' : 'blur', function () { if (form.elements[k].hasAttribute('aria-invalid') || form.elements[k].value && k !== 'agree') check(k); }); });
  form.addEventListener('input', function () { if (!started) { started = true; track('form_start', { form_name: 'enquiry' }); } });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); out.hidden = true;
    var bad = Object.keys(rules).filter(function (k) { return !check(k); });
    if (bad.length) { form.elements[bad[0]].focus(); track('form_error', { form_name: 'enquiry', fields: bad.join(',') }); return; }
    if (preview) { say('Everything is filled in correctly. This is a preview, so nothing was sent. On the live website this enquiry goes to the Pioneer sales team.'); return; }
    send.disabled = true; send.textContent = 'Sending';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'X-Requested-With': 'fetch' } }).then(function (r) { return r.json(); }).then(function (r) {
      if (r.ok) { track('generate_lead', { form_name: 'enquiry', topic: form.elements.topic.value, product: form.elements.product.value }); form.reset(); say(r.message); return; }
      Object.keys(r.errors || {}).forEach(function (k) { if (rules[k]) mark(k, r.errors[k]); }); say(r.message, true);
    }).catch(function () { say('We could not reach the server. Check your connection and send it again, or call us.', true); }).then(function () { send.disabled = false; send.textContent = 'Send enquiry'; });
  });
}
})();
