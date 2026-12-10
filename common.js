import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { DICT, FONT_LIST, FALLBACK } from './texts.js';
export const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, storageKey: 'mwd-public-auth' } });
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const safeUrl = u => (/^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : '');
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const EASE = { smooth: 'cubic-bezier(.2,.7,.2,1)', spring: 'cubic-bezier(.34,1.56,.64,1)', linear: 'linear' };
export const LANGS = { en: 'English', bn: 'বাংলা', zh: '中文', ar: 'العربية' };
export let lang = localStorage.getItem('lang'); if (!LANGS[lang]) lang = 'en';
let over = {}; export const setOverrides = o => { over = o || {}; };
export const T = k => over[lang]?.[k] ?? DICT[lang]?.[k] ?? over.en?.[k] ?? DICT.en[k] ?? k;
export const L = o => (o && (o[lang] || o.en)) || '';
export const setLang = l => { localStorage.setItem('lang', l); location.reload(); };
document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
export const applyText = () => $$('[data-i]').forEach(e => { e.textContent = T(e.dataset.i); });
export const DROP = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 2.5c-3.6 5-6 8.1-6 11.2a6 6 0 0012 0c0-3.1-2.4-6.2-6-11.2z" fill="currentColor"/></svg>';

/* fonts, design, brand */
export function useFont(name, varName) {
  const f = FONT_LIST.find(x => x[0] === name) || FONT_LIST[0], id = 'font-' + f[0].replace(/\W/g, '');
  if (!document.getElementById(id)) { const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${f[0].replace(/ /g, '+')}${f[1]}&display=swap`; document.head.appendChild(l); }
  document.documentElement.style.setProperty(varName, `'${f[0]}'${FALLBACK}`);
}
let stagger = .08;
export function applyDesign(d = {}) {
  const r = document.documentElement.style, hex = v => /^#[0-9a-f]{6}$/i.test(v || '');
  if (hex(d.accent)) r.setProperty('--accent', d.accent); if (hex(d.textColor)) r.setProperty('--ink', d.textColor); if (hex(d.mutedColor)) r.setProperty('--mut', d.mutedColor); if (hex(d.darkColor)) r.setProperty('--dark', d.darkColor);
  if (d.duration) r.setProperty('--dur', clamp(+d.duration, .2, 2) + 's'); if (d.easing) r.setProperty('--ease', EASE[d.easing] || EASE.smooth);
  if (d.headingFont) useFont(d.headingFont, '--hf'); if (d.bodyFont) useFont(d.bodyFont, '--bf');
  if (d.baseSize) r.setProperty('--fs', clamp(+d.baseSize || 20, 20, 28) + 'px');
  if (typeof d.animations === 'boolean') document.body.dataset.anim = d.animations ? 'on' : 'off';
  if (d.heroAlign) document.body.dataset.hero = d.heroAlign; if (typeof d.stagger === 'number') { stagger = d.stagger; arm(); }
  window.dispatchEvent(new CustomEvent('design', { detail: d }));
}
export function applySections(list = []) {
  list.forEach((s, i) => { const e = document.getElementById(s.id); if (!e || e.id === 'hero') return; e.dataset.off = s.visible === false ? '1' : ''; e.hidden = e.dataset.off === '1' || e.dataset.empty === '1'; e.style.order = i; if (s.align) e.dataset.align = s.align; else delete e.dataset.align; });
  arm();
}
export const setEmpty = (id, empty) => { const e = document.getElementById(id); if (e) { e.dataset.empty = empty ? '1' : ''; e.hidden = e.dataset.off === '1' || !!empty; } };
let brand = { name: 'My Water Dispenser & Co.', logo: '', favicon: '' };
export function applyBrand(b = {}) {
  brand = { ...brand, ...b }; const logo = safeUrl(brand.logo);
  $$('.bmark').forEach(e => { e.innerHTML = logo ? `<img src="${esc(logo)}" alt="">` : DROP; }); $$('.bname').forEach(e => { e.textContent = brand.name; });
  const fv = safeUrl(brand.favicon); if (fv) { let l = $('link[rel=icon]') || Object.assign(document.head.appendChild(document.createElement('link')), { rel: 'icon' }); l.href = fv; }
}
export function setMeta({ title, description, image } = {}) {
  const set = (sel, attr, v, mk) => { if (!v) return; let e = $(sel); if (!e) { e = document.createElement(mk[0]); e.setAttribute(mk[1], mk[2]); document.head.appendChild(e); } e.setAttribute(attr, v); };
  if (title) document.title = title + ' | ' + brand.name;
  set('meta[name=description]', 'content', description, ['meta', 'name', 'description']); set('meta[property="og:title"]', 'content', title, ['meta', 'property', 'og:title']); set('meta[property="og:description"]', 'content', description, ['meta', 'property', 'og:description']); set('meta[property="og:image"]', 'content', safeUrl(image), ['meta', 'property', 'og:image']);
  set('link[rel=canonical]', 'href', location.origin + location.pathname + (location.search.match(/[?&](p|c)=[^&]+/) ? '?' + location.search.match(/[?&]((p|c)=[^&]+)/)[1] : ''), ['link', 'rel', 'canonical']);
}

/* motion engine */
const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; en.target.classList.add('in'); const c = $('[data-n]', en.target); if (c && !c.done) { c.done = 1; count(c); } io.unobserve(en.target); }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
function count(e) {
  const n = +e.dataset.n, t0 = performance.now(), still = document.body.dataset.anim !== 'on' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (still) { e.textContent = n.toLocaleString(); return; }
  const f = x => { const p = Math.min(1, (x - t0) / 1800); e.textContent = Math.round(n * (1 - Math.pow(1 - p, 4))).toLocaleString(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function words(el, cls) { const t = el.textContent.trim(); if (el.dataset.src === t) return; el.dataset.src = t; el.innerHTML = t.split(/\s+/).map((w, i) => `<span class="${cls}"><span style="--i:${i}">${esc(w)}</span></span>`).join(' '); }
export function arm() {
  $$('[data-split]').forEach(e => words(e, 'w')); $$('[data-scrub]').forEach(e => words(e, 'sw'));
  $$('[data-r],[data-split],[data-img]').forEach((e, k) => { if (e.dataset.r !== undefined) e.style.transitionDelay = ((k % 6) * stagger) + 's'; e.classList.remove('in'); const c = $('[data-n]', e); if (c) { c.done = 0; c.textContent = '0'; } io.observe(e); });
  scrollFx();
}
let tick = false;
function scrollFx() {
  tick = false; const H = innerHeight, y = scrollY, hero = $('#hero');
  if (hero) { hero.style.setProperty('--p', clamp(y / H).toFixed(3)); const b = $('.brand'); if (b) b.classList.toggle('inv', hero.getBoundingClientRect().bottom > 90); }
  $$('[data-px]').forEach(e => { const r = e.getBoundingClientRect(); if (r.bottom < -200 || r.top > H + 200) return; e.style.setProperty('--py', (((r.top + r.height / 2 - H / 2) / H) * -(+e.dataset.px || 40)).toFixed(1) + 'px'); });
  $$('[data-scrub]').forEach(e => { const r = e.getBoundingClientRect(); const p = clamp((H * .9 - r.top) / (H * .45 + r.height * .6)), ws = $$('.sw>span', e); ws.forEach((w, i) => { w.style.opacity = (.18 + .82 * clamp(p * ws.length * 1.1 - i, 0, 1)).toFixed(2); }); });
}
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(scrollFx); } }, { passive: true }); addEventListener('resize', scrollFx);
document.addEventListener('pointermove', e => { const b = e.target.closest && e.target.closest('.btn,.mag'); if (!b || document.body.dataset.anim !== 'on' || matchMedia('(pointer:coarse)').matches) return; const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 8}px,${((e.clientY - r.top) / r.height - .5) * 8}px)`; });
document.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('.btn,.mag'); if (b) b.style.transform = ''; });

/* hero water canvas */
export function waterCanvas(cv) {
  if (!cv) return; const x = cv.getContext('2d'); let w, h, t = 0, vis = true; const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const size = () => { const dpr = Math.min(devicePixelRatio || 1, 1.5); w = cv.width = cv.clientWidth * dpr; h = cv.height = cv.clientHeight * dpr; }; size(); addEventListener('resize', size);
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cv);
  const ac = () => (getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0a5c8f');
  (function draw() {
    if (vis && document.body.dataset.anim !== 'off') {
      x.clearRect(0, 0, w, h); const c = ac(), n = 7;
      for (let i = 0; i < n; i++) { const k = i / (n - 1), y0 = h * (.52 + k * .42), amp = h * (.03 + k * .035), f = 1.2 + k * .9, sp = (.25 + k * .35) * (i % 2 ? 1 : -1);
        x.beginPath(); x.moveTo(0, h); for (let px = 0; px <= w; px += 14) x.lineTo(px, y0 + Math.sin(px / w * Math.PI * 2 * f + t * sp) * amp + Math.sin(px / w * Math.PI * 5 + t * sp * .7 + i) * amp * .35); x.lineTo(w, h); x.closePath();
        const g = x.createLinearGradient(0, y0 - amp, 0, h); g.addColorStop(0, `color-mix(in srgb, ${c} ${30 + k * 40}%, transparent)`); g.addColorStop(1, 'rgba(5,8,12,0)'); x.fillStyle = g; x.globalAlpha = .55; x.fill(); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; x.stroke(); }
      t += .012;
    }
    if (!still) requestAnimationFrame(draw);
  })();
}

/* data helpers */
export const basket = { get: () => { try { return JSON.parse(localStorage.getItem('basket') || '[]'); } catch { return []; } }, set: v => localStorage.setItem('basket', JSON.stringify(v.slice(0, 20))), add(i) { const b = this.get(); if (!b.find(x => x.slug === i.slug)) b.push(i); this.set(b); }, remove(slug) { this.set(this.get().filter(x => x.slug !== slug)); } };
export async function getSettings() { const { data } = await db.from('site_settings').select('key,value'); return Object.fromEntries((data || []).map(r => [r.key, r.value])); }
export async function submitEnquiry(payload) { const { data, error } = await db.rpc('submit_enquiry', { p: payload }); return { ref: data, error }; }
let contact = {};
export function renderContact(c = contact) {
  contact = c; const a = (h, t) => `<a href="${esc(h)}">${esc(t)}</a>`, ph = c.phone ? a('tel:' + c.phone.replace(/[^\d+]/g, ''), c.phone) : '', ml = c.email ? a('mailto:' + c.email, c.email) : '';
  const ci = $('#cinfo'); if (ci) ci.innerHTML = [[T('c_phone'), ph], [T('c_mail'), ml], [T('c_addr'), esc(c.address || '')], [T('c_hours'), esc(c.hours || '')]].filter(r => r[1]).map(r => `<div><dt>${esc(r[0])}</dt><dd>${r[1]}</dd></div>`).join('');
  const soc = ['facebook', 'linkedin', 'youtube', 'instagram'].filter(k => safeUrl(c[k])).map(k => `<a href="${esc(c[k])}" target="_blank" rel="noopener">${k[0].toUpperCase() + k.slice(1)}</a>`).join('');
  const fc = $('#fcontact'); if (fc) fc.innerHTML = ph + ml + (c.address ? `<p>${esc(c.address)}</p>` : '') + soc;
  const w = String(c.whatsapp || '').replace(/\D/g, ''); let wa = $('#wa'); if (w) { if (!wa) { document.body.insertAdjacentHTML('beforeend', '<a class="wa" id="wa" target="_blank" rel="noopener">WhatsApp</a>'); wa = $('#wa'); } wa.href = 'https://wa.me/' + w + '?text=' + encodeURIComponent('Hello, I would like to know more about your products.'); } else if (wa) wa.remove();
}
export const waLink = text => { const w = String(contact.whatsapp || '').replace(/\D/g, ''); return w ? 'https://wa.me/' + w + '?text=' + encodeURIComponent(text) : ''; };

/* header, menu, footer */
const PAGE_KEYS = { history: 'our-history', mission: 'mission-vision', manufacturing: 'manufacturing', techsupport: 'technical-support', faqs: 'faqs', warranty: 'warranty', global: 'global-presence', gallery: 'gallery', downloads: 'download-centre' };
export async function mountChrome(page) {
  const [{ data: cats }, { data: pgs }] = await Promise.all([db.from('categories').select('slug,title,sort').eq('visibility', 'public').order('sort'), db.from('pages').select('slug,title,menu_group,sort').eq('visibility', 'public').order('sort')]);
  const pub = new Set((pgs || []).map(p => p.slug)), fixed = new Set(Object.values(PAGE_KEYS));
  const pg = k => pub.has(PAGE_KEYS[k]) ? `<a href="/page?p=${PAGE_KEYS[k]}">${esc(T(k))}</a>` : `<span class="soon">${esc(T(k))}</span>`, lk = (h, k) => `<a href="${h}">${esc(T(k))}</a>`;
  const extra = g => (pgs || []).filter(p => p.menu_group === g && !fixed.has(p.slug)).map(p => `<a href="/page?p=${esc(p.slug)}">${esc(L(p.title))}</a>`).join('');
  const G = [['g_company', [lk('/#about', 'about_us'), pg('history'), lk('/leadership', 'leadership'), pg('mission'), pg('manufacturing'), lk('/#trust', 'quality'), extra('company')]],
    ['g_products', (cats || []).map(c => `<a href="/products?c=${esc(c.slug)}">${esc(L(c.title))}</a>`).join('') || lk('/products', 'products')],
    ['g_solutions', [lk('/#solutions', 'residential'), lk('/#solutions', 'commercial'), lk('/#solutions', 'industrial'), lk('/#solutions', 'institutional'), extra('solutions')]],
    ['g_business', [lk('/business?t=quote', 'quote'), lk('/business?t=dealer', 'dealer'), lk('/business?t=distributor', 'distributor'), lk('/business?t=export', 'export'), lk('/business?t=consultation', 'consult'), lk('/business?t=track', 'track')]],
    ['g_support', [lk('/business?t=aftersales', 'aftersales'), pg('techsupport'), pg('faqs'), pg('warranty'), extra('support')]],
    ['g_discover', [pg('global'), lk('/blog', 'news'), pg('gallery'), pg('downloads'), lk('/portal', 'portal'), extra('discover')]]];
  document.body.insertAdjacentHTML('afterbegin', `<a class="brand inv" href="/"><span class="bmark"></span><span class="bname"></span></a>
  <nav class="pill" id="pill" aria-label="Main"><a class="opt" href="/" ${page === 'home' ? 'aria-current="page"' : ''}>${esc(T('home'))}</a><a class="opt" href="/#about">${esc(T('about'))}</a><a href="/products" ${page === 'products' ? 'aria-current="page"' : ''}>${esc(T('products'))}</a><a class="opt" href="/#contact">${esc(T('contact'))}</a><button class="hb" id="hb" aria-label="${esc(T('menu'))}" aria-expanded="false" aria-controls="ov"><i></i><i></i></button></nav>
  <div class="ov" id="ov" role="dialog" aria-modal="true" aria-label="${esc(T('menu'))}" hidden><div class="ov-top"><form id="sf" role="search"><input type="search" name="q" placeholder="${esc(T('search'))}" aria-label="${esc(T('search'))}"><button class="btn">${esc(T('go'))}</button></form>
  <select id="lg" aria-label="Language" style="width:auto">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${v}</option>`).join('')}</select><a class="btn" href="/business?t=quote">${esc(T('quote'))}</a><button class="ov-x" id="ovx" aria-label="${esc(T('close'))}">✕</button></div>
  <div class="ov-grid">${G.map(([k, items], n) => `<details ${innerWidth > 900 ? 'open' : ''} style="--n:${n}"><summary>${esc(T(k))}</summary>${Array.isArray(items) ? items.join('') : items}</details>`).join('')}</div></div>`);
  document.body.insertAdjacentHTML('beforeend', `<footer class="dk"><div class="wrap fgrid"><div><div class="brand" style="position:static;color:#fff"><span class="bmark"></span><span class="bname"></span></div><p>${esc(T('foot_p'))}</p></div><div><h4>${esc(T('links'))}</h4><a href="/">${esc(T('home'))}</a><a href="/products">${esc(T('products'))}</a><a href="/blog">${esc(T('news'))}</a><a href="/leadership">${esc(T('leadership'))}</a><a href="/portal">${esc(T('portal'))}</a></div><div><h4>${esc(T('g_business'))}</h4><a href="/business?t=quote">${esc(T('quote'))}</a><a href="/business?t=dealer">${esc(T('dealer'))}</a><a href="/business?t=export">${esc(T('export'))}</a><a href="/business?t=consultation">${esc(T('consult'))}</a></div><div><h4>${esc(T('getin'))}</h4><div id="fcontact"></div></div></div><div class="wrap fbar">© 2026 <span class="bname"></span>. ${esc(T('rights'))}</div></footer>`);
  if (lang === 'zh' || lang === 'ar') document.body.insertAdjacentHTML('afterbegin', `<p class="fb">${esc(DICT.en.fallback)}</p>`);
  const ov = $('#ov'), hb = $('#hb'), pill = $('#pill'); let lastFocus;
  const open = () => { lastFocus = document.activeElement; ov.hidden = false; requestAnimationFrame(() => ov.classList.add('open')); hb.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('input', ov).focus(); };
  const close = () => { ov.classList.remove('open'); hb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; setTimeout(() => { ov.hidden = true; }, 420); lastFocus?.focus(); };
  hb.onclick = open; $('#ovx').onclick = close; addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) close(); }); $$('a', ov).forEach(a => a.addEventListener('click', close));
  $('#sf').onsubmit = e => { e.preventDefault(); location.href = '/products?q=' + encodeURIComponent(new FormData(e.target).get('q')); }; $('#lg').onchange = e => setLang(e.target.value);
  let ly = scrollY; addEventListener('scroll', () => { const y = scrollY; pill.classList.toggle('compact', y > 40); if (Math.abs(y - ly) > 8) { pill.classList.toggle('hide', y > ly && y > 160 && ov.hidden); ly = y; } }, { passive: true });
  applyBrand();
}
function analytics(a = {}) {
  if (!/^G-[A-Z0-9]+$/.test(a.ga || '')) return; const c = localStorage.getItem('consent');
  const load = () => { const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + a.ga; document.head.appendChild(s); window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', a.ga, { anonymize_ip: true }); };
  if (c === 'yes') return load(); if (c === 'no') return;
  document.body.insertAdjacentHTML('beforeend', `<div class="consent" id="cb"><span>We use analytics cookies to improve this site.</span><button class="btn sm" id="cy">Accept</button><button class="btn ghost sm" id="cn">Decline</button></div>`);
  $('#cy').onclick = () => { localStorage.setItem('consent', 'yes'); $('#cb').remove(); load(); }; $('#cn').onclick = () => { localStorage.setItem('consent', 'no'); $('#cb').remove(); };
}
export async function boot(page, opts = {}) {
  const S = await getSettings(); setOverrides(S.texts); if (S.design) applyDesign(S.design);
  await mountChrome(page); applyBrand(S.brand); applyText(); renderContact(S.contact || {}); analytics(S.analytics);
  if (S.brand) { const o = { '@context': 'https://schema.org', '@type': 'Organization', name: S.brand.name || brand.name, url: location.origin, logo: safeUrl(S.brand.logo) || undefined, telephone: (S.contact || {}).phone || undefined, email: (S.contact || {}).email || undefined, foundingDate: '2006' }; document.head.insertAdjacentHTML('beforeend', `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`); }
  if (opts.sections && S.sections) applySections(S.sections); return S;
}
addEventListener('message', e => { if (e.origin !== location.origin || !e.data) return; const { type, value } = e.data; if (type === 'design') applyDesign(value); if (type === 'sections') applySections(value); if (type === 'contact') renderContact(value || {}); if (type === 'brand') applyBrand(value || {}); if (type === 'texts') { setOverrides(value); applyText(); arm(); } if (type === 'replay') arm(); });
