/* FIBC PACK — page behaviour. No dependencies. Strings come from window.FP (set per language). */
(() => {
  const FP = window.FP || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
  const wa = (text) => `https://wa.me/${FP.wa}?text=${encodeURIComponent(text)}`;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- header: shadow on scroll, mobile menu ---- */
  const hdr = $('.hdr');
  const nav = $('#nav');
  const burger = $('.burger');
  const setMenu = (open) => {
    if (!nav || !burger) return;
    if (open) document.documentElement.style.setProperty('--nav-top', `${Math.max(0, hdr.getBoundingClientRect().bottom)}px`);
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? burger.dataset.labelClose : burger.dataset.labelOpen);
    document.body.classList.toggle('nav-open', open);
  };
  burger?.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  nav?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 1200px)').addEventListener?.('change', (m) => m.matches && setMenu(false));

  /* ---- floating CTAs appear after the hero ---- */
  const mbar = $('.mbar');
  const fab = $('.fab');
  const hero = $('.hero');
  const onScroll = () => {
    const y = scrollY;
    hdr?.classList.toggle('is-scrolled', y > 8);
    const past = hero ? hero.getBoundingClientRect().bottom < 80 : y > 400;
    mbar?.classList.toggle('is-visible', past);
    fab?.classList.toggle('is-visible', past);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- current section in desktop nav ---- */
  const links = $$('.nav__list a');
  if ('IntersectionObserver' in window && links.length) {
    const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-current'));
        byId.get(en.target.id)?.classList.add('is-current');
      }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* ---- reveal on scroll (staggered inside a group) ---- */
  const items = $$('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    items.forEach((el) => {
      const sib = Array.from(el.parentElement.children).filter((c) => c.hasAttribute('data-reveal'));
      const i = sib.indexOf(el);
      if (i > 0) el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
    });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ---- flagship: gallery, quantity, price tier, WhatsApp link ---- */
  const main = $('#pdpMain');
  $$('.thumb').forEach((b) => b.addEventListener('click', () => {
    $$('.thumb').forEach((t) => t.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    if (!main) return;
    main.style.opacity = '0';
    setTimeout(() => { main.src = b.dataset.src; main.alt = b.dataset.alt; main.style.opacity = '1'; }, reduced ? 0 : 150);
  }));

  const qty = $('#qty');
  const buy = $('#buyWa');
  const rows = $$('.tiers tbody tr');
  const syncQty = () => {
    if (!qty) return;
    let n = Math.max(1, Math.round(Number(qty.value) || 1));
    let active = null;
    rows.forEach((r) => { if (n >= Number(r.dataset.min)) active = r; r.classList.remove('is-active'); });
    active?.classList.add('is-active');
    if (buy) buy.href = wa(fmt(FP.flagMsg, { qty: n }));
  };
  $$('.qty button').forEach((b) => b.addEventListener('click', () => {
    const n = Math.max(1, Math.round(Number(qty.value) || 1));
    const step = n >= 100 ? 10 : 1;
    qty.value = Math.max(1, n + Number(b.dataset.step) * step);
    syncQty();
  }));
  qty?.addEventListener('input', syncQty);
  qty?.addEventListener('blur', () => { qty.value = Math.max(1, Math.round(Number(qty.value) || 1)); syncQty(); });
  syncQty();

  /* ---- catalog filter ---- */
  const chips = $$('.chip-btn');
  const prods = $$('.prod');
  const empty = $('#prodsEmpty');
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    const f = c.dataset.filter;
    let shown = 0;
    prods.forEach((p) => {
      const ok = f === 'all' || p.dataset.tags.split(' ').includes(f);
      p.hidden = !ok;
      if (ok) { shown++; p.classList.add('is-in'); }
    });
    if (empty) empty.hidden = shown > 0;
  }));

  /* ---- calculator ---- */
  const cMat = $('#cMat');
  const cW = $('#cWeight');
  const cD = $('#cDensity');
  const out = { v: $('#rVol'), s: $('#rSize'), w: $('#rSwl') };
  const warn = $('#cWarn');
  const calcWa = $('#calcWa');
  const SWL = [500, 800, 1000, 1250, 1500, 2000];
  const nf = (n, d = 2) => n.toLocaleString(document.documentElement.lang === 'kk' ? 'kk-KZ' : 'ru-RU', { maximumFractionDigits: d });
  const calc = () => {
    if (!cW || !cD) return;
    const w = Math.max(0, Number(cW.value) || 0);
    const d = Math.max(0, Number(cD.value) || 0);
    const base = Number($('input[name="cBase"]:checked')?.value || 90);
    if (!w || !d) { out.v.textContent = out.s.textContent = out.w.textContent = '—'; return; }
    const vol = w / d;
    const b = base / 100;
    let h = Math.ceil(((vol * 1.1) / (b * b)) * 100 / 5) * 5;
    h = Math.max(40, h);
    const swl = SWL.find((x) => x >= w) || null;
    out.v.textContent = nf(vol);
    out.s.textContent = `${base}×${base}×${h}`;
    out.w.textContent = swl ? nf(swl, 0) : `>${nf(2000, 0)}`;
    let msg = '';
    if (!swl) msg = FP.calc.heavy;
    else if (h > 200) msg = FP.calc.tall;
    warn.hidden = !msg;
    warn.textContent = msg;
    const mat = cMat.options[cMat.selectedIndex].text;
    calcWa.href = wa(fmt(FP.calc.msg, { mat, w: nf(w, 0), v: nf(vol), size: `${base}×${base}×${h}`, swl: swl ? nf(swl, 0) : '2000+' }));
  };
  cMat?.addEventListener('change', () => {
    const d = Number(cMat.value);
    if (d > 0) cD.value = d; else { cD.value = ''; cD.focus(); }
    calc();
  });
  cD?.addEventListener('input', () => {
    const match = Array.from(cMat.options).findIndex((o) => Number(o.value) === Number(cD.value));
    cMat.selectedIndex = match >= 0 ? match : cMat.options.length - 1;
    calc();
  });
  cW?.addEventListener('input', calc);
  $$('input[name="cBase"]').forEach((r) => r.addEventListener('change', calc));
  calc();

  /* ---- quote form → WhatsApp (nothing is sent anywhere else) ---- */
  const form = $('#quoteForm');
  const err = $('#formErr');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const v = (k) => String(fd.get(k) || '').trim();
    const name = form.elements.name;
    const phone = form.elements.phone;
    const badName = !v('name');
    const badPhone = v('phone').replace(/\D/g, '').length < 10;
    name.setAttribute('aria-invalid', String(badName));
    phone.setAttribute('aria-invalid', String(badPhone));
    if (badName || badPhone) {
      err.textContent = FP.form.err;
      err.hidden = false;
      (badName ? name : phone).focus();
      return;
    }
    err.hidden = true;
    const e2 = FP.form.empty;
    const text = fmt(FP.form.msg, {
      name: v('name'), phone: v('phone'), product: v('product') || e2,
      qty: v('qty') || e2, size: v('size') || e2, comment: v('comment') || e2,
    });
    window.open(wa(text), '_blank', 'noopener');
  });

  /* ---- footer year ---- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
