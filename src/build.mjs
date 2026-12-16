// Builds the static site: index.html (RU) and kz/index.html (KZ) from one template.
// Run: node src/build.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { productImages } from './svg.mjs';
import ru from './i18n/ru.mjs';
import kk from './i18n/kk.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// ---- Client contacts (from Instagram @fibc_pack.kz) ----
const SITE = 'https://fibc-pack.store/';

const C = {
  wa: '77756248534',
  phoneTel: '+77756248534',
  phone: '+7 775 624 85 34',
  ig: 'https://www.instagram.com/fibc_pack.kz/',
  igName: '@fibc_pack.kz',
};

const waUrl = (text) => `https://wa.me/${C.wa}?text=${encodeURIComponent(text)}`;
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const strip = (s) => String(s).replace(/\[\[|\]\]/g, '').replace(/<[^>]+>/g, '');
// [[text]] in the dictionaries = a slot the client still has to fill in
const slots = (html) => html.replace(/\[\[(.+?)\]\]/g, '<span class="ph">$1</span>');

// ---- Icons (custom sprite, no icon library) ----
const ICONS = {
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  wa: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.8 8.2c.2-.5.5-.5.8-.5h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .5-.1.6l-.5.6c-.1.2-.2.3 0 .6.5.9 1.2 1.6 2.1 2.1.3.2.4.1.6 0l.6-.6c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.3.3.6-.1.8-.9 1.6-1.7 1.7-.6.1-1.4.1-3.4-1-2-1.1-3.4-3.1-3.6-3.5-.2-.4-.9-1.4-.6-2.6z" fill="currentColor" stroke="none"/>',
  ig: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/>',
  pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  factory: '<path d="M3 21V10l5 3V10l5 3V10l5 3V4h3v17z"/><path d="M7 17h2M12 17h2M17 17h1"/>',
  ruler: '<path d="M3 16 16 3l5 5L8 21z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/>',
  doc: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
  building: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6M8 11h2M14 11h2"/>',
  grain: '<path d="M12 21V8"/><path d="M12 9c-3 0-4-2-4-5 3 0 4 2 4 5zM12 9c3 0 4-2 4-5-3 0-4 2-4 5zM12 15c-3 0-4-2-4-5 3 0 4 2 4 5zM12 15c3 0 4-2 4-5-3 0-4 2-4 5z"/>',
  mine: '<path d="M4 20 14 10"/><path d="M8 5c4-2 9-1 12 3-4-1-8-.5-10 1.5z"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  food: '<path d="M12 7c-1-2-3-3-5-2 0 0 1 2 5 2z"/><path d="M12 8c4-2 8 0 8 5s-4 8-8 7c-4 1-8-2-8-7s4-7 8-5z"/>',
  train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 19l-2 2M16 19l2 2M9 13.5h.01M15 13.5h.01"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M8 18h2M12 18h4"/>',
};
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(ICONS)
  .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`)
  .join('')}</defs></svg>`;
const ic = (name, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

// ---- Section header ----
const sh = (s, extra = '') => `<header class="sh ${extra}" data-reveal>
  <p class="sh__num"><span>${s.num}</span>${s.eyebrow}</p>
  <h2 class="sh__title">${s.title}</h2>
  ${s.lead ? `<p class="sh__lead">${s.lead}</p>` : ''}
</header>`;

function page(t, { base, self, alt, path }) {
  const url = SITE + path;
  const ruUrl = SITE;
  const kkUrl = SITE + 'kz/';
  const img = (p) => `${base}assets/img/${p}`;
  const pimg = (p) => `${base}assets/img/products/${p}.svg`;
  const waBtn = (text, label, cls = 'btn btn--gold') =>
    `<a class="${cls}" href="${waUrl(text)}" target="_blank" rel="noopener">${ic('wa')}<span>${label}</span></a>`;
  const langSwitch = `<div class="lang" role="group" aria-label="${t.ui.langLabel}">
      <a href="${t.lang === 'ru' ? '#top' : alt}" ${t.lang === 'ru' ? 'aria-current="true"' : ''} hreflang="ru" lang="ru">RU</a>
      <a href="${t.lang === 'kk' ? '#top' : alt}" ${t.lang === 'kk' ? 'aria-current="true"' : ''} hreflang="kk" lang="kk">ҚАЗ</a>
    </div>`;

  const jsT = {
    wa: C.wa,
    flagMsg: t.flag.waMsg,
    calc: { msg: t.calc.waMsg, heavy: t.calc.warnHeavy, tall: t.calc.warnTall, units: t.calc.units },
    form: { msg: t.custom.waMsg, err: t.custom.err, empty: t.custom.empty },
  };

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'FIBC PACK',
    description: t.meta.desc,
    telephone: C.phoneTel,
    url,
    image: `${SITE}assets/img/logo-512.png`,
    address: { '@type': 'PostalAddress', streetAddress: t.lang === 'ru' ? 'ул. Чекалина, 2Б' : 'Чекалин көшесі, 2Б', addressLocality: t.lang === 'ru' ? 'Актобе' : 'Ақтөбе', addressCountry: 'KZ' },
    sameAs: [C.ig],
  };

  const html = `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t.meta.title}</title>
<meta name="description" content="${esc(t.meta.desc)}">
<meta name="theme-color" content="#011D3F">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ru" href="${ruUrl}">
<link rel="alternate" hreflang="kk" href="${kkUrl}">
<link rel="alternate" hreflang="x-default" href="${ruUrl}">
<link rel="icon" type="image/png" href="${img('favicon.png')}">
<link rel="apple-touch-icon" href="${img('apple-touch-icon.png')}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="FIBC PACK">
<meta property="og:title" content="${esc(t.meta.title)}">
<meta property="og:description" content="${esc(t.meta.desc)}">
<meta property="og:image" content="${SITE}assets/img/logo-512.png">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta property="og:locale" content="${t.lang === 'ru' ? 'ru_RU' : 'kk_KZ'}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;800&family=Onest:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap">
<link rel="stylesheet" href="${base}assets/css/style.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
${sprite}
<a class="skip" href="#main">${t.ui.skip}</a>

<div class="topbar"><div class="wrap topbar__in">
  <p>${ic('factory')}<span>${t.topbar.split(' · ').map((x, i) => (i ? `<span class="tb-x"> · ${x}</span>` : x)).join('')}</span></p>
  <div class="topbar__links">
    <a href="tel:${C.phoneTel}">${ic('phone')}<span>${C.phone}</span></a>
    <a href="${C.ig}" target="_blank" rel="noopener">${ic('ig')}<span>${C.igName}</span></a>
  </div>
</div></div>

<header class="hdr" id="top">
  <div class="wrap hdr__in">
    <a class="brand" href="${self}" aria-label="FIBC PACK">
      <img src="${img('logo.webp')}" width="52" height="52" alt="">
      <span class="brand__txt"><b>FIBC PACK</b><small>Big bag solutions</small></span>
    </a>
    <nav class="nav" id="nav" aria-label="${t.ui.menu}">
      <ul class="nav__list">${t.nav.map(([id, label, sec]) => `<li${sec ? ' class="nav__sec"' : ''}><a href="#${id}">${label}</a></li>`).join('')}</ul>
      <div class="nav__extra">
        ${langSwitch}
        <a class="btn btn--ghost btn--block" href="tel:${C.phoneTel}">${ic('phone')}<span>${C.phone}</span></a>
        ${waBtn(t.wa.general, t.ui.whatsapp, 'btn btn--gold btn--block')}
      </div>
    </nav>
    <div class="hdr__act">
      ${langSwitch}
      <a class="hdr__phone" href="tel:${C.phoneTel}" aria-label="${t.ui.call}: ${C.phone}">${ic('phone')}</a>
      ${waBtn(t.wa.general, t.ui.whatsappShort, 'btn btn--gold btn--sm hdr__wa')}
      <button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="${t.ui.menu}" data-label-open="${t.ui.menu}" data-label-close="${t.ui.close}">
        ${ic('menu', 'i i--menu')}${ic('close', 'i i--close')}
      </button>
    </div>
  </div>
</header>

<main id="main">

<!-- HERO -->
<section class="hero">
  <div class="wrap hero__grid">
    <div class="hero__copy">
      <p class="eyebrow"><span class="pulse"></span>${t.hero.eyebrow}</p>
      <h1 class="hero__title">${t.hero.title}</h1>
      <p class="hero__lead">${t.hero.lead}</p>
      <div class="hero__cta">
        ${waBtn(t.wa.general, t.hero.cta1, 'btn btn--gold btn--lg')}
        <a class="btn btn--ghost btn--lg" href="#catalog"><span>${t.hero.cta2}</span>${ic('arrow')}</a>
      </div>
      <ul class="hero__facts">${t.hero.facts.map((f) => `<li><b>${f.v}</b><span>${f.l}</span></li>`).join('')}</ul>
    </div>
    <figure class="hero__visual">
      <div class="blueprint">
        <img src="${pimg('hero-bag')}" width="400" height="400" alt="${esc(strip(t.hero.imgAlt))}" fetchpriority="high">
        ${t.hero.callouts.map((c, i) => `<span class="callout callout--${i + 1}"><i>${c.k}</i><b>${c.v}</b></span>`).join('')}
      </div>
      <figcaption>${t.hero.note}</figcaption>
    </figure>
  </div>
</section>

<!-- TRUST STRIP -->
<section class="trust" aria-label="${esc(t.trustLabel)}">
  <div class="wrap trust__grid">
    ${t.trust.map((x) => `<div class="trust__item" data-reveal>${ic(x.i)}<div><b>${x.t}</b><span>${x.d}</span></div></div>`).join('')}
  </div>
</section>

<!-- PRODUCTS -->
<section class="sec" id="products">
  <div class="wrap">
    ${sh(t.products)}
    <div class="cats">
      ${t.products.items
        .map(
          (p, i) => `<article class="cat ${i === 0 ? 'cat--lead' : ''}" data-reveal>
        <div class="cat__img ${p.photo ? 'cat__img--photo' : ''}"><img src="${p.photo ? img(p.photo) : pimg(p.img)}" alt="${esc(strip(p.title))}" loading="lazy" width="400" height="400"></div>
        <div class="cat__body">
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <ul class="chips">${p.chips.map((c) => `<li>${c}</li>`).join('')}</ul>
          <div class="cat__act">
            ${waBtn(fmt(t.wa.cat, { name: strip(p.title) }), t.products.cta, 'btn btn--navy btn--sm')}
            ${p.link ? `<a class="link" href="${p.link}">${p.linkText}${ic('arrow')}</a>` : ''}
          </div>
        </div>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>

<!-- FLAGSHIP PRODUCT -->
<section class="sec sec--white" id="flagship">
  <div class="wrap">
    ${sh(t.flag)}
    <div class="pdp">
      <div class="pdp__gallery" data-reveal>
        <div class="pdp__main">
          <img id="pdpMain" src="${pimg(t.flag.gallery[0].img)}" alt="${esc(t.flag.gallery[0].alt)}" width="400" height="400">
          <span class="badge">${t.flag.badge}</span>
        </div>
        <div class="pdp__thumbs" role="group" aria-label="${esc(t.flag.galleryLabel)}">
          ${t.flag.gallery
            .map(
              (g, i) =>
                `<button type="button" class="thumb" aria-pressed="${i === 0}" data-src="${pimg(g.img)}" data-alt="${esc(g.alt)}" aria-label="${esc(g.alt)}"><img src="${pimg(g.img)}" alt="" width="400" height="400" loading="lazy"></button>`
            )
            .join('')}
        </div>
      </div>
      <div class="pdp__info" data-reveal>
        <p class="pdp__sku">${t.flag.sku}</p>
        <h3 class="pdp__title">${t.flag.name}</h3>
        <p class="pdp__example">${t.flag.example}</p>
        <p class="pdp__rating"><span class="stars">${ic('star')}${ic('star')}${ic('star')}${ic('star')}${ic('star')}</span><span>${t.flag.rating}</span></p>
        <p class="pdp__price"><b>${fmt(t.priceFmt, { p: t.flag.price })}</b><small>${t.flag.priceNote}</small></p>
        <p class="pdp__desc">${t.flag.desc}</p>
        <table class="tiers">
          <caption class="sr">${t.flag.tiersCaption}</caption>
          <thead><tr><th scope="col">${t.flag.tiersHead[0]}</th><th scope="col">${t.flag.tiersHead[1]}</th></tr></thead>
          <tbody>${t.flag.tiers.map(([min, label]) => `<tr data-min="${min}"><td>${label}</td><td>${t.flag.tierPrice}</td></tr>`).join('')}</tbody>
        </table>
        <div class="buy">
          <div class="qty">
            <button type="button" data-step="-1" aria-label="−">${ic('minus')}</button>
            <label class="sr" for="qty">${t.flag.qtyLabel}</label>
            <input id="qty" type="number" inputmode="numeric" min="1" step="1" value="100">
            <button type="button" data-step="1" aria-label="+">${ic('plus')}</button>
          </div>
          <a class="btn btn--gold btn--lg buy__cta" id="buyWa" href="${waUrl(fmt(t.flag.waMsg, { qty: 100 }))}" target="_blank" rel="noopener">${ic('wa')}<span>${t.flag.cta}</span></a>
        </div>
        <a class="btn btn--ghost btn--block" href="#custom"><span>${t.flag.cta2}</span>${ic('arrow')}</a>
        <ul class="assure">${t.flag.assure.map(([i, x]) => `<li>${ic(i)}<span>${x}</span></li>`).join('')}</ul>
        <p class="pdp__lead">${ic('clock')}<span>${t.flag.leadTime}</span></p>
      </div>
    </div>
    <div class="pdp__more">
      <div class="specs" data-reveal>
        <h3>${t.flag.specsTitle}</h3>
        <dl>${t.flag.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      </div>
      <div class="uses" data-reveal>
        <h3>${t.flag.useTitle}</h3>
        <ul>${t.flag.uses.map((u) => `<li>${ic('check')}<span>${u}</span></li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>

<!-- CATALOG -->
<section class="sec" id="catalog">
  <div class="wrap">
    ${sh(t.catalog)}
    <div class="filters" role="group" aria-label="${esc(t.catalog.filterLabel)}" data-reveal>
      ${t.catalog.filters.map(([k, l], i) => `<button type="button" class="chip-btn" aria-pressed="${i === 0}" data-filter="${k}">${l}</button>`).join('')}
    </div>
    <div class="prods" id="prods">
      ${t.catalog.items
        .map(
          (p) => `<article class="prod" data-tags="${p.tags}" data-reveal>
        <div class="prod__img">
          <img src="${pimg(p.img)}" alt="${esc(strip(p.name))}" loading="lazy" width="400" height="400">
          ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
        </div>
        <div class="prod__body">
          <p class="prod__code">${p.code}</p>
          <h3>${p.name}</h3>
          <dl class="prod__spec">${p.spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          <div class="prod__foot">
            <p class="prod__price">${fmt(t.priceFmt, { p: t.catalog.price })}</p>
            ${waBtn(fmt(t.wa.cat, { name: strip(p.name) }), t.catalog.cta, 'btn btn--navy btn--sm')}
          </div>
        </div>
      </article>`
        )
        .join('')}
    </div>
    <p class="empty" id="prodsEmpty" hidden>${t.catalog.empty}</p>
  </div>
</section>

<!-- CALCULATOR -->
<section class="sec sec--navy" id="calc">
  <div class="wrap">
    ${sh(t.calc, 'sh--light')}
    <div class="calc" data-reveal>
      <form class="calc__form" id="calcForm" onsubmit="return false">
        <label class="field">
          <span>${t.calc.mat}</span>
          <select id="cMat">${t.calc.materials.map(([n, d], i) => `<option value="${d}" ${i === 0 ? 'selected' : ''}>${n}</option>`).join('')}</select>
        </label>
        <label class="field">
          <span>${t.calc.weight}</span>
          <span class="unit"><input id="cWeight" type="number" inputmode="decimal" min="1" max="5000" step="50" value="1000"><i>${t.calc.units.kg}</i></span>
        </label>
        <label class="field">
          <span>${t.calc.density}</span>
          <span class="unit"><input id="cDensity" type="number" inputmode="decimal" min="100" max="5000" step="10" value="${t.calc.materials[0][1]}"><i>${t.calc.units.kgm3}</i></span>
        </label>
        <fieldset class="field">
          <legend>${t.calc.base}</legend>
          <div class="seg">${t.calc.bases.map((b, i) => `<label><input type="radio" name="cBase" value="${b}" ${i === 0 ? 'checked' : ''}><span>${b}×${b}</span></label>`).join('')}</div>
        </fieldset>
      </form>
      <div class="calc__out" aria-live="polite">
        <div class="res"><span>${t.calc.rVol}</span><b><output id="rVol">—</output> <i>${t.calc.units.m3}</i></b></div>
        <div class="res res--main"><span>${t.calc.rSize}</span><b><output id="rSize">—</output> <i>${t.calc.units.cm}</i></b></div>
        <div class="res"><span>${t.calc.rSwl}</span><b><output id="rSwl">—</output> <i>${t.calc.units.kg}</i></b></div>
        <p class="calc__warn" id="cWarn" hidden></p>
        <p class="calc__note">${t.calc.note}</p>
        <a class="btn btn--gold btn--block btn--lg" id="calcWa" href="${waUrl(t.wa.general)}" target="_blank" rel="noopener">${ic('wa')}<span>${t.calc.cta}</span></a>
      </div>
    </div>
  </div>
</section>

<!-- CUSTOM ORDER -->
<section class="sec" id="custom">
  <div class="wrap">
    ${sh(t.custom)}
    <ol class="steps">
      ${t.custom.steps.map((s, i) => `<li data-reveal><span class="steps__n">0${i + 1}</span><h3>${s.t}</h3><p>${s.d}</p></li>`).join('')}
    </ol>
    <div class="custom">
      <div class="quote" data-reveal>
        <h3>${t.custom.formTitle}</h3>
        <p>${t.custom.formLead}</p>
        <form id="quoteForm" novalidate>
          <div class="form__row">
            <label class="field"><span>${t.custom.fields.name} *</span><input name="name" autocomplete="name" required placeholder="${esc(t.custom.ph.name)}"></label>
            <label class="field"><span>${t.custom.fields.phone} *</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+7 7__ ___ __ __"></label>
          </div>
          <div class="form__row">
            <label class="field"><span>${t.custom.fields.product}</span><select name="product">${t.custom.productOpts.map((o) => `<option>${o}</option>`).join('')}</select></label>
            <label class="field"><span>${t.custom.fields.qty}</span><input name="qty" inputmode="numeric" placeholder="${esc(t.custom.ph.qty)}"></label>
          </div>
          <label class="field"><span>${t.custom.fields.size}</span><input name="size" placeholder="${esc(t.custom.ph.size)}"></label>
          <label class="field"><span>${t.custom.fields.comment}</span><textarea name="comment" rows="3" placeholder="${esc(t.custom.ph.comment)}"></textarea></label>
          <p class="form__err" id="formErr" role="alert" hidden></p>
          <button class="btn btn--gold btn--block btn--lg" type="submit">${ic('wa')}<span>${t.custom.submit}</span></button>
          <p class="form__note">${t.custom.note}</p>
        </form>
      </div>
      <aside class="checklist" data-reveal>
        <h3>${t.custom.checkTitle}</h3>
        <ul>${t.custom.check.map((c) => `<li>${ic('check')}<span>${c}</span></li>`).join('')}</ul>
        <div class="checklist__call">
          <p>${t.custom.callText}</p>
          <a class="btn btn--ghost btn--block" href="tel:${C.phoneTel}">${ic('phone')}<span>${C.phone}</span></a>
        </div>
      </aside>
    </div>
  </div>
</section>

<!-- INDUSTRIES -->
<section class="sec sec--white" id="industries">
  <div class="wrap">
    ${sh(t.industries)}
    <ul class="inds">
      ${t.industries.items.map((x, i) => `<li data-reveal><span class="inds__n">${String(i + 1).padStart(2, '0')}</span>${ic(x.i, 'i i--lg')}<h3>${x.t}</h3><p>${x.d}</p></li>`).join('')}
    </ul>
  </div>
</section>

<!-- ABOUT / PRODUCTION -->
<section class="sec" id="about">
  <div class="wrap about">
    <div class="about__media" data-reveal>
      <figure class="m m--1"><img src="${img('prod-1.webp')}" alt="${esc(t.about.imgAlt[0])}" loading="lazy" width="724" height="618"></figure>
      <figure class="m m--2"><img src="${img('prod-2.webp')}" alt="${esc(t.about.imgAlt[1])}" loading="lazy" width="422" height="274"></figure>
      <figure class="m m--3"><img src="${img('prod-3.webp')}" alt="${esc(t.about.imgAlt[2])}" loading="lazy" width="422" height="274"></figure>
      <p class="about__cap">${ic('factory')}${t.about.photoNote}</p>
    </div>
    <div class="about__copy">
      ${sh(t.about)}
      ${t.about.text.map((p) => `<p class="about__p" data-reveal>${p}</p>`).join('')}
      <ul class="about__points" data-reveal>${t.about.points.map((p) => `<li>${ic('check')}<span>${p}</span></li>`).join('')}</ul>
      <dl class="stats" data-reveal>${t.about.stats.map((s) => `<div><dt>${s.l}</dt><dd>${s.v}</dd></div>`).join('')}</dl>
    </div>
  </div>
</section>

<!-- REVIEWS -->
<section class="sec sec--white" id="reviews">
  <div class="wrap">
    ${sh(t.reviews)}
    <div class="revs">
      ${t.reviews.items
        .map(
          (r) => `<figure class="rev" data-reveal>
        <span class="stars">${ic('star')}${ic('star')}${ic('star')}${ic('star')}${ic('star')}</span>
        <blockquote>${r.t}</blockquote>
        <figcaption><b>${r.n}</b><span>${r.r}</span></figcaption>
      </figure>`
        )
        .join('')}
    </div>
    <div class="logos" data-reveal>
      <p>${t.reviews.logosTitle}</p>
      <ul>${Array.from({ length: 5 }, () => `<li>${t.reviews.logoPh}</li>`).join('')}</ul>
    </div>
  </div>
</section>

<!-- INSTAGRAM -->
<section class="sec" id="insta">
  <div class="wrap">
    <div class="insta__head" data-reveal>
      <div>
        <p class="sh__num"><span>IG</span>${C.igName}</p>
        <h2 class="sh__title">${t.insta.title}</h2>
        <p class="sh__lead">${t.insta.lead}</p>
      </div>
      <a class="btn btn--navy" href="${C.ig}" target="_blank" rel="noopener">${ic('ig')}<span>${t.insta.cta}</span></a>
    </div>
    <ul class="insta">
      <li data-reveal><a href="${C.ig}" target="_blank" rel="noopener"><img src="${img('post-pologi.webp')}" alt="${esc(t.insta.alts[0])}" loading="lazy" width="1000" height="1000"></a></li>
      <li data-reveal><a href="${C.ig}" target="_blank" rel="noopener"><img src="${img('post-poshiv.webp')}" alt="${esc(t.insta.alts[1])}" loading="lazy" width="1394" height="1726"></a></li>
      <li class="insta__ph" data-reveal><span>${ic('ig', 'i i--lg')}${t.insta.ph}</span></li>
      <li class="insta__ph" data-reveal><span>${ic('ig', 'i i--lg')}${t.insta.ph}</span></li>
    </ul>
  </div>
</section>

<!-- DELIVERY & PAYMENT -->
<section class="sec sec--white" id="delivery">
  <div class="wrap">
    ${sh(t.delivery)}
    <div class="dlv">
      ${t.delivery.items.map((x) => `<div class="dlv__item" data-reveal>${ic(x.i, 'i i--lg')}<h3>${x.t}</h3><p>${x.d}</p></div>`).join('')}
    </div>
  </div>
</section>

<!-- FAQ -->
<section class="sec" id="faq">
  <div class="wrap faq">
    ${sh(t.faq)}
    <div class="faq__list" data-reveal>
      ${t.faq.items.map((f, i) => `<details ${i === 0 ? 'open' : ''}><summary><span>${f.q}</span>${ic('plus')}</summary><div class="faq__a"><p>${f.a}</p></div></details>`).join('')}
    </div>
  </div>
</section>

<!-- FINAL CTA -->
<section class="cta">
  <div class="wrap cta__in" data-reveal>
    <div>
      <h2>${t.cta.title}</h2>
      <p>${t.cta.lead}</p>
    </div>
    <div class="cta__btns">
      ${waBtn(t.wa.general, t.cta.b1, 'btn btn--gold btn--lg')}
      <a class="btn btn--outline-light btn--lg" href="tel:${C.phoneTel}">${ic('phone')}<span>${t.cta.b2}</span></a>
    </div>
  </div>
</section>

<!-- CONTACTS -->
<section class="sec" id="contacts">
  <div class="wrap">
    ${sh(t.contacts)}
    <div class="contacts">
      <ul class="contacts__list" data-reveal>
        <li>${ic('phone', 'i i--lg')}<div><span>${t.contacts.phone}</span><a href="tel:${C.phoneTel}">${C.phone}</a></div></li>
        <li>${ic('wa', 'i i--lg')}<div><span>WhatsApp</span><a href="${waUrl(t.wa.general)}" target="_blank" rel="noopener">${C.phone}</a></div></li>
        <li>${ic('ig', 'i i--lg')}<div><span>Instagram</span><a href="${C.ig}" target="_blank" rel="noopener">${C.igName}</a></div></li>
        <li>${ic('pin', 'i i--lg')}<div><span>${t.contacts.addr}</span><p>${t.contacts.addrV}</p></div></li>
        <li>${ic('clock', 'i i--lg')}<div><span>${t.contacts.hours}</span><p>${t.contacts.hoursV}</p></div></li>
      </ul>
      <div class="map" data-reveal>${ic('pin', 'i i--xl')}<p class="map__addr">${t.contacts.addrV}</p>
        <div class="map__btns">
          <a class="btn btn--navy" href="https://2gis.kz/aktobe/search/${encodeURIComponent('Чекалина 2Б')}" target="_blank" rel="noopener">${ic('pin')}<span>${t.contacts.map2gis}</span></a>
          <a class="btn btn--ghost" href="https://yandex.kz/maps/?text=${encodeURIComponent('Актобе, улица Чекалина, 2Б')}" target="_blank" rel="noopener">${ic('pin')}<span>${t.contacts.mapYandex}</span></a>
        </div>
      </div>
    </div>
  </div>
</section>

</main>

<footer class="ftr">
  <div class="wrap ftr__grid">
    <div class="ftr__brand">
      <a class="brand brand--light" href="${self}"><img src="${img('logo.webp')}" width="52" height="52" alt=""><span class="brand__txt"><b>FIBC PACK</b><small>Big bag solutions</small></span></a>
      <p>${t.footer.about}</p>
    </div>
    <div>
      <h3>${t.footer.nav}</h3>
      <ul>${t.nav.map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join('')}</ul>
    </div>
    <div>
      <h3>${t.footer.contacts}</h3>
      <ul>
        <li><a href="tel:${C.phoneTel}">${C.phone}</a></li>
        <li><a href="${waUrl(t.wa.general)}" target="_blank" rel="noopener">WhatsApp</a></li>
        <li><a href="${C.ig}" target="_blank" rel="noopener">Instagram ${C.igName}</a></li>
        <li>${t.contacts.cityV}</li>
      </ul>
    </div>
  </div>
  <div class="wrap ftr__bottom">
    <p>© <span data-year>2026</span> FIBC PACK. ${t.footer.rights}</p>
    <p>${t.footer.legal}</p>
    <p>${t.footer.privacy}</p>
  </div>
</footer>

<a class="fab" href="${waUrl(t.wa.general)}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('wa')}</a>
<div class="mbar">
  <a href="tel:${C.phoneTel}">${ic('phone')}<span>${t.ui.callShort}</span></a>
  <a class="mbar__wa" href="${waUrl(t.wa.general)}" target="_blank" rel="noopener">${ic('wa')}<span>${t.ui.whatsappShort}</span></a>
</div>

<script>window.FP=${JSON.stringify(jsT)}</script>
<script src="${base}assets/js/app.js" defer></script>
</body>
</html>
`;
  return slots(html);
}

// ---- write product illustrations ----
mkdirSync(join(ROOT, 'assets/img/products'), { recursive: true });
for (const [name, fn] of Object.entries(productImages)) {
  writeFileSync(join(ROOT, `assets/img/products/${name}.svg`), fn());
}

// ---- write pages ----
const out = (p, s) => {
  mkdirSync(dirname(join(ROOT, p)), { recursive: true });
  writeFileSync(join(ROOT, p), s);
};
out('index.html', page(ru, { base: '', self: 'index.html', alt: 'kz/index.html', path: '' }));
out('kz/index.html', page(kk, { base: '../', self: 'index.html', alt: '../index.html', path: 'kz/' }));
console.log('Built: index.html (RU), kz/index.html (KZ),', Object.keys(productImages).length, 'illustrations');
