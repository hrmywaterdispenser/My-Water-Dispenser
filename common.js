import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
export const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const safeUrl = u => (/^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : '');
const EASE = { smooth: 'cubic-bezier(.2,.7,.2,1)', spring: 'cubic-bezier(.34,1.56,.64,1)', linear: 'linear' };
const FONTS = { 'Poiret One': "'Poiret One','Noto Sans Bengali',system-ui,sans-serif", Inter: "'Inter','Noto Sans Bengali',system-ui,sans-serif", Manrope: "'Manrope','Noto Sans Bengali',system-ui,sans-serif", Fraunces: "'Fraunces',Georgia,serif" };
export const LANGS = { en: 'English', bn: 'বাংলা', zh: '中文', ar: 'العربية' };
const I18N = {
  en: { home: 'Home', about: 'About', products: 'Products', contact: 'Contact', menu: 'Menu', close: 'Close', search: 'Search products', go: 'Search', quote: 'Request a Quote',
    g_company: 'Company', g_products: 'Products', g_solutions: 'Solutions', g_business: 'Business', g_support: 'Support', g_discover: 'Discover',
    about_us: 'About Us', history: 'Our History', leadership: 'Leadership / Owner', mission: 'Mission & Vision', manufacturing: 'Manufacturing', quality: 'Quality & Certifications',
    residential: 'Residential', commercial: 'Commercial', industrial: 'Industrial', institutional: 'Institutional',
    dealer: 'Become a Dealer', distributor: 'Become a Distributor', export: 'Export Enquiry', consult: 'Book a Consultation', track: 'Track an enquiry',
    aftersales: 'After-Sales Service', techsupport: 'Technical Support', faqs: 'FAQs', warranty: 'Warranty Information', global: 'Global Presence', news: 'News & Updates', gallery: 'Gallery', downloads: 'Download Centre',
    foot_p: 'Water dispensers, installation and servicing.', links: 'Quick links', getin: 'Get in touch', rights: 'All rights reserved.', fallback: 'Some content is shown in English because a translation is not available yet.',
    c_phone: 'Phone', c_mail: 'Email', c_addr: 'Address', c_hours: 'Working hours', sent: 'Thank you. We will contact you within one working day.', err: 'Something went wrong. Please try again.', need: 'Please complete the required fields.' },
  bn: { home: 'হোম', about: 'আমাদের সম্পর্কে', products: 'পণ্য', contact: 'যোগাযোগ', menu: 'মেনু', close: 'বন্ধ', search: 'পণ্য খুঁজুন', go: 'খুঁজুন', quote: 'কোটেশনের অনুরোধ',
    g_company: 'কোম্পানি', g_products: 'পণ্য', g_solutions: 'সমাধান', g_business: 'ব্যবসা', g_support: 'সহায়তা', g_discover: 'আরও জানুন',
    about_us: 'আমাদের সম্পর্কে', leadership: 'নেতৃত্ব / মালিক', residential: 'আবাসিক', commercial: 'বাণিজ্যিক', industrial: 'শিল্প', institutional: 'প্রাতিষ্ঠানিক',
    dealer: 'ডিলার হোন', distributor: 'ডিস্ট্রিবিউটর হোন', export: 'রপ্তানি অনুসন্ধান', consult: 'পরামর্শের সময় নিন', track: 'অনুসন্ধানের অবস্থা দেখুন', news: 'সংবাদ',
    c_phone: 'ফোন', c_mail: 'ইমেইল', c_addr: 'ঠিকানা', c_hours: 'কাজের সময়', sent: 'ধন্যবাদ। এক কর্মদিবসের মধ্যে যোগাযোগ করব।', err: 'কিছু ভুল হয়েছে। আবার চেষ্টা করুন।', need: 'প্রয়োজনীয় ঘরগুলো পূরণ করুন।', rights: 'সর্বস্বত্ব সংরক্ষিত।' }
};
export let lang = localStorage.getItem('lang'); if (!LANGS[lang]) lang = 'en';
export const T = k => I18N[lang]?.[k] ?? I18N.en[k] ?? k;
export const addI18N = (en, bn) => { Object.assign(I18N.en, en); Object.assign(I18N.bn, bn || {}); };
export const L = o => (o && (o[lang] || o.en)) || '';
export const setLang = l => { localStorage.setItem('lang', l); location.reload(); };
document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
export const applyText = () => $$('[data-i]').forEach(e => { e.textContent = T(e.dataset.i); });

/* design settings */
let stagger = .08;
export function applyDesign(d = {}) {
  const r = document.documentElement.style;
  if (/^#[0-9a-f]{6}$/i.test(d.accent || '')) r.setProperty('--accent', d.accent);
  if (/^#[0-9a-f]{6}$/i.test(d.textColor || '')) r.setProperty('--ink', d.textColor);
  if (/^#[0-9a-f]{6}$/i.test(d.mutedColor || '')) r.setProperty('--mut', d.mutedColor);
  if (d.duration) r.setProperty('--dur', Math.min(2, Math.max(.2, +d.duration)) + 's');
  if (d.easing) r.setProperty('--ease', EASE[d.easing] || EASE.smooth);
  if (d.headingFont) r.setProperty('--hf', FONTS[d.headingFont] || FONTS['Poiret One']);
  if (d.bodyFont) r.setProperty('--bf', FONTS[d.bodyFont] || FONTS['Poiret One']);
  if (d.baseSize) r.setProperty('--fs', Math.min(28, Math.max(20, +d.baseSize || 20)) + 'px');
  if (typeof d.animations === 'boolean') document.body.dataset.anim = d.animations ? 'on' : 'off';
  if (d.heroAlign) document.body.dataset.hero = d.heroAlign;
  if (typeof d.stagger === 'number') { stagger = d.stagger; arm(); }
  const h = $('#heroImg'); if (h && d.heroImage !== undefined) { const u = safeUrl(d.heroImage); h.hidden = !u; h.innerHTML = u ? `<img src="${esc(u)}" alt="">` : ''; }
}
export function applySections(list = []) {
  list.forEach((s, i) => { const e = document.getElementById(s.id); if (!e || e.id === 'hero') return; e.dataset.off = s.visible === false ? '1' : ''; e.hidden = e.dataset.off === '1' || e.dataset.empty === '1'; e.style.order = i; e.dataset.a = s.anim || 'rise'; if (s.align) e.dataset.align = s.align; else delete e.dataset.align; });
  arm();
}
export const setEmpty = (id, empty) => { const e = document.getElementById(id); if (e) { e.dataset.empty = empty ? '1' : ''; e.hidden = e.dataset.off === '1' || !!empty; } };

/* reveal and counters */
const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; en.target.classList.add('in'); const c = $('[data-n]', en.target); if (c && !c.done) { c.done = 1; count(c); } io.unobserve(en.target); }), { threshold: .1 });
function count(e) {
  const n = +e.dataset.n, t = performance.now(), still = document.body.dataset.anim !== 'on' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (still) { e.textContent = n.toLocaleString(); return; }
  const f = x => { const p = Math.min(1, (x - t) / 1500); e.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))).toLocaleString(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
export function arm() { $$('section [data-r]').forEach((e, k) => { e.style.transitionDelay = ((k % 6) * stagger) + 's'; e.classList.remove('in'); const c = $('[data-n]', e); if (c) { c.done = 0; c.textContent = '0'; } io.observe(e); }); }

/* basket (enquiry list) */
export const basket = { get: () => { try { return JSON.parse(localStorage.getItem('basket') || '[]'); } catch { return []; } }, set: v => localStorage.setItem('basket', JSON.stringify(v.slice(0, 20))),
  add(i) { const b = this.get(); if (!b.find(x => x.slug === i.slug)) b.push(i); this.set(b); }, remove(slug) { this.set(this.get().filter(x => x.slug !== slug)); } };

/* settings, chrome */
export async function getSettings() { const { data } = await db.from('site_settings').select('key,value'); return Object.fromEntries((data || []).map(r => [r.key, r.value])); }
export async function getCategories() { const { data } = await db.from('categories').select('slug,title,sort').eq('visibility', 'public').order('sort'); return data || []; }
let contact = {};
export function renderContact(c = contact) {
  contact = c; const a = (h, t) => `<a href="${esc(h)}">${esc(t)}</a>`, ph = c.phone ? a('tel:' + c.phone.replace(/[^\d+]/g, ''), c.phone) : '', ml = c.email ? a('mailto:' + c.email, c.email) : '';
  const ci = $('#cinfo'); if (ci) ci.innerHTML = [[T('c_phone'), ph], [T('c_mail'), ml], [T('c_addr'), esc(c.address || '')], [T('c_hours'), esc(c.hours || '')]].filter(r => r[1]).map(r => `<div><dt>${esc(r[0])}</dt><dd>${r[1]}</dd></div>`).join('');
  const fc = $('#fcontact'); if (fc) fc.innerHTML = ph + ml + (c.address ? `<p>${esc(c.address)}</p>` : '');
  const w = String(c.whatsapp || '').replace(/\D/g, ''); let wa = $('#wa'); if (w) { if (!wa) { document.body.insertAdjacentHTML('beforeend', '<a class="wa" id="wa" target="_blank" rel="noopener">WhatsApp</a>'); wa = $('#wa'); } wa.href = 'https://wa.me/' + w + '?text=' + encodeURIComponent('Hello, I would like to know more about your products.'); } else if (wa) wa.remove();
}
const DROP = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 2.5c-3.6 5-6 8.1-6 11.2a6 6 0 0012 0c0-3.1-2.4-6.2-6-11.2z" fill="currentColor"/></svg>';
export async function mountChrome(page) {
  const cats = await getCategories(), soon = k => `<span class="soon">${esc(T(k))}</span>`, lk = (h, k) => `<a href="${h}">${esc(T(k))}</a>`;
  const G = [['g_company', [lk('/#about', 'about_us'), soon('history'), lk('/leadership', 'leadership'), soon('mission'), soon('manufacturing'), lk('/#trust', 'quality')]],
    ['g_products', cats.map(c => `<a href="/products?c=${esc(c.slug)}">${esc(L(c.title))}</a>`).join('') || lk('/products', 'products')],
    ['g_solutions', [lk('/#services', 'residential'), lk('/#services', 'commercial'), lk('/#services', 'industrial'), lk('/#services', 'institutional')]],
    ['g_business', [lk('/business?t=quote', 'quote'), lk('/business?t=dealer', 'dealer'), lk('/business?t=distributor', 'distributor'), lk('/business?t=export', 'export'), lk('/business?t=consultation', 'consult'), lk('/business?t=track', 'track')]],
    ['g_support', [lk('/business?t=aftersales', 'aftersales'), soon('techsupport'), soon('faqs'), soon('warranty')]],
    ['g_discover', [soon('global'), lk('/#news', 'news'), soon('gallery'), soon('downloads')]]];
  document.body.insertAdjacentHTML('afterbegin', `<a class="brand" href="/">${DROP}<span>My Water Dispenser <em>&amp; Co.</em></span></a>
  <nav class="pill" id="pill" aria-label="Main"><a class="opt" href="/" ${page === 'home' ? 'aria-current="page"' : ''}>${esc(T('home'))}</a><a class="opt" href="/#about">${esc(T('about'))}</a><a href="/products" ${page === 'products' ? 'aria-current="page"' : ''}>${esc(T('products'))}</a><a class="opt" href="/#contact">${esc(T('contact'))}</a><button class="hb" id="hb" aria-label="${esc(T('menu'))}" aria-expanded="false" aria-controls="ov"><i></i><i></i></button></nav>
  <div class="ov" id="ov" role="dialog" aria-modal="true" aria-label="${esc(T('menu'))}" hidden><div class="ov-top"><form id="sf" role="search"><input type="search" name="q" placeholder="${esc(T('search'))}" aria-label="${esc(T('search'))}"><button class="btn">${esc(T('go'))}</button></form>
  <select id="lg" aria-label="Language" style="width:auto">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${v}</option>`).join('')}</select><a class="btn" href="/business?t=quote">${esc(T('quote'))}</a><button class="ov-x" id="ovx" aria-label="${esc(T('close'))}">✕</button></div>
  <div class="ov-grid">${G.map(([k, items]) => `<details ${innerWidth > 900 ? 'open' : ''}><summary>${esc(T(k))}</summary>${Array.isArray(items) ? items.join('') : items}</details>`).join('')}</div></div>`);
  document.body.insertAdjacentHTML('beforeend', `<footer><div class="wrap fgrid"><div><div class="brand" style="position:static;color:#fff">${DROP}<span>My Water Dispenser <em>&amp; Co.</em></span></div><p>${esc(T('foot_p'))}</p></div><div><h4>${esc(T('links'))}</h4><a href="/">${esc(T('home'))}</a><a href="/products">${esc(T('products'))}</a><a href="/leadership">${esc(T('leadership'))}</a><a href="/business?t=quote">${esc(T('quote'))}</a></div><div><h4>${esc(T('g_business'))}</h4><a href="/business?t=dealer">${esc(T('dealer'))}</a><a href="/business?t=export">${esc(T('export'))}</a><a href="/business?t=consultation">${esc(T('consult'))}</a></div><div><h4>${esc(T('getin'))}</h4><div id="fcontact"></div></div></div><div class="wrap fbar">© 2026 My Water Dispenser &amp; Co. ${esc(T('rights'))}</div></footer>`);
  if (lang !== 'en' && !I18N[lang]) document.body.insertAdjacentHTML('afterbegin', `<p style="margin:0;padding:8px 24px;background:#fff8e6;text-align:center;position:relative;z-index:70">${esc(I18N.en.fallback)}</p>`);
  const ov = $('#ov'), hb = $('#hb'), pill = $('#pill'); let lastFocus;
  const open = () => { lastFocus = document.activeElement; ov.hidden = false; requestAnimationFrame(() => ov.classList.add('open')); hb.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('input', ov).focus(); };
  const close = () => { ov.classList.remove('open'); hb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; setTimeout(() => { ov.hidden = true; }, 380); lastFocus?.focus(); };
  hb.onclick = open; $('#ovx').onclick = close; addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) close(); }); $$('a', ov).forEach(a => a.addEventListener('click', close));
  $('#sf').onsubmit = e => { e.preventDefault(); location.href = '/products?q=' + encodeURIComponent(new FormData(e.target).get('q')); }; $('#lg').onchange = e => setLang(e.target.value);
  let ly = scrollY; addEventListener('scroll', () => { const y = scrollY; pill.classList.toggle('compact', y > 40); if (Math.abs(y - ly) > 8) { pill.classList.toggle('hide', y > ly && y > 160 && ov.hidden); ly = y; } }, { passive: true });
}
export async function boot(page, opts = {}) {
  await mountChrome(page); applyText();
  const S = await getSettings(); renderContact(S.contact || {}); if (S.design) applyDesign(S.design); if (opts.sections && S.sections) applySections(S.sections); return S;
}
addEventListener('message', e => { if (e.origin !== location.origin || !e.data) return; const { type, value } = e.data; if (type === 'design') applyDesign(value); if (type === 'sections') applySections(value); if (type === 'contact') renderContact(value || {}); if (type === 'replay') arm(); });
export async function submitEnquiry(payload) { const { data, error } = await db.rpc('submit_enquiry', { p: payload }); return { ref: data, error }; }
