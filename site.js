import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => (/^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : '');
const EASE = { smooth: 'cubic-bezier(.2,.7,.2,1)', spring: 'cubic-bezier(.34,1.56,.64,1)', linear: 'linear' };
const FONTS = { Fraunces: "'Fraunces',Georgia,serif", Inter: "'Inter',system-ui,sans-serif", Manrope: "'Manrope',system-ui,sans-serif" };
const I18N = {
  en: { nav_products: 'Products', nav_projects: 'Projects', nav_trust: 'Certifications', nav_contact: 'Contact', eyebrow: 'Water dispensers · Installation · Service', h1: 'Clean water, installed and looked after.', lead: 'We supply and service water dispensers for homes, offices, hotels, campuses and factories.', cta: 'Book a consultation', cta2: 'See products', about_h: 'One team for supply, installation and servicing.', about_p: 'Every unit we install is checked, filtered and registered for scheduled servicing, so your water stays clean long after the first day.', products_h: 'Dispensers for every space.', projects_h: 'Recent installations.', trust_h: 'Certified and recognised.', contact_h: 'Book a consultation.', contact_p: 'Tell us about your space. We reply within one working day.', f_name: 'Name', f_contact: 'Phone or email', f_type: 'I am interested in', f_msg: 'Message', f_send: 'Send request', sent: 'Thank you. We will contact you within one working day.', err: 'Something went wrong. Please try again or call us.', need: 'Please enter your name and a phone number or email.' },
  bn: { nav_products: 'পণ্য', nav_projects: 'প্রকল্প', nav_trust: 'সনদ', nav_contact: 'যোগাযোগ', eyebrow: 'ওয়াটার ডিসপেনসার · ইনস্টলেশন · সার্ভিস', h1: 'পরিষ্কার পানি, স্থাপন ও যত্নসহ।', lead: 'বাসা, অফিস, হোটেল, ক্যাম্পাস ও কারখানার জন্য আমরা ওয়াটার ডিসপেনসার সরবরাহ ও সার্ভিস করি।', cta: 'পরামর্শের সময় নিন', cta2: 'পণ্য দেখুন', about_h: 'সরবরাহ, ইনস্টলেশন ও সার্ভিসের জন্য একটি দল।', about_p: 'আমরা প্রতিটি ইউনিট যাচাই, ফিল্টার ও নিয়মিত সার্ভিসের জন্য নিবন্ধন করি, যাতে আপনার পানি দীর্ঘদিন পরিষ্কার থাকে।', products_h: 'প্রতিটি স্থানের জন্য ডিসপেনসার।', projects_h: 'সাম্প্রতিক ইনস্টলেশন।', trust_h: 'সনদপ্রাপ্ত ও স্বীকৃত।', contact_h: 'পরামর্শের সময় নিন।', contact_p: 'আপনার স্থান সম্পর্কে জানান। আমরা এক কর্মদিবসের মধ্যে উত্তর দিই।', f_name: 'নাম', f_contact: 'ফোন বা ইমেইল', f_type: 'আমি আগ্রহী', f_msg: 'বার্তা', f_send: 'অনুরোধ পাঠান', sent: 'ধন্যবাদ। আমরা এক কর্মদিবসের মধ্যে যোগাযোগ করব।', err: 'কিছু ভুল হয়েছে। আবার চেষ্টা করুন।', need: 'নাম এবং ফোন বা ইমেইল দিন।' }
};
let lang = localStorage.getItem('lang') === 'bn' ? 'bn' : 'en';
const T = k => (I18N[lang][k] ?? I18N.en[k] ?? k);
const L = o => (o && (o[lang] || o.en)) || '';
let data = { products: [], projects: [], awards: [], stats: [] }, stagger = .1;
const PH = '<svg viewBox="0 0 70 90" aria-hidden="true"><rect x="8" y="4" width="54" height="82" rx="10" fill="none" stroke="#0b6fa4" stroke-width="2.5"/><circle cx="35" cy="30" r="9" fill="#0b6fa4"/></svg>';

function splitHeadline() {
  const h = $('#h1'); h.innerHTML = h.textContent.trim().split(/\s+/).map((t, i) => `<span class="w"><span style="--i:${i}">${esc(t)}</span></span>`).join(' ');
}
function applyText() {
  document.documentElement.lang = lang; $('#lang').textContent = lang === 'bn' ? 'English' : 'বাংলা';
  $$('[data-i]').forEach(e => { e.textContent = T(e.dataset.i); }); splitHeadline();
}
function applyDesign(d = {}) {
  const r = document.documentElement.style;
  if (d.accent && /^#[0-9a-f]{6}$/i.test(d.accent)) r.setProperty('--accent', d.accent);
  if (d.duration) r.setProperty('--dur', Math.min(2, Math.max(.2, +d.duration)) + 's');
  if (d.easing) r.setProperty('--ease', EASE[d.easing] || EASE.smooth);
  if (d.headingFont) r.setProperty('--hf', FONTS[d.headingFont] || FONTS.Fraunces);
  if (typeof d.animations === 'boolean') document.body.dataset.anim = d.animations ? 'on' : 'off';
  if (typeof d.stagger === 'number') { stagger = d.stagger; arm(); }
  const art = $('#heroArt'), u = safeUrl(d.heroImage);
  if (d.heroImage !== undefined) { if (u) art.innerHTML = `<img src="${esc(u)}" alt="">`; else if (!$('svg', art)) location.reload(); }
}
function applySections(list = []) {
  list.forEach((s, i) => { const e = document.getElementById(s.id); if (!e || e.id === 'hero') return; e.hidden = s.visible === false; e.style.order = i; e.dataset.a = s.anim || 'rise'; });
  arm();
}
const io = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return; en.target.classList.add('in'); const c = $('[data-n]', en.target);
  if (c && !c.done) { c.done = 1; count(c); } io.unobserve(en.target);
}), { threshold: .12 });
function count(e) {
  const n = +e.dataset.n, t = performance.now(), still = document.body.dataset.anim !== 'on' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (still) { e.textContent = n.toLocaleString(); return; }
  const f = x => { const p = Math.min(1, (x - t) / 1700); e.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))).toLocaleString(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function arm() {
  $$('section').forEach(s => $$('[data-r]', s).forEach((e, k) => { e.style.transitionDelay = (k * stagger) + 's'; e.classList.remove('in'); const c = $('[data-n]', e); if (c) { c.done = 0; c.textContent = '0'; } io.observe(e); }));
}
function render() {
  $('#stats').innerHTML = data.stats.map(s => `<div data-r><b data-n="${+s.n || 0}">0</b><span>${esc(L(s.l))}</span></div>`).join('');
  $('#productGrid').innerHTML = data.products.map(p => {
    const sp = Object.entries((p.extra && p.extra.specs) || {}).map(([k, v]) => `<li><span>${esc(k)}</span><span>${esc(v)}</span></li>`).join(''), u = safeUrl(p.image_url);
    return `<article class="card" data-r><div class="ph">${u ? `<img loading="lazy" src="${esc(u)}" alt="${esc(L(p.title))}">` : PH}</div><span class="tag">${esc(p.category)}</span><h3>${esc(L(p.title))}</h3><p>${esc(L(p.summary))}</p>${sp ? `<ul>${sp}</ul>` : ''}</article>`;
  }).join('');
  $('#projectList').innerHTML = data.projects.map(p => `<div class="row" data-r><span class="tag eyebrow" style="margin:0">${esc(p.category)}</span><h3>${esc(L(p.title))}</h3><p>${esc(L(p.summary))}</p></div>`).join('');
  $('#trustGrid').innerHTML = data.awards.map(a => `<div class="trust" data-r><span class="tag eyebrow" style="margin:0 0 10px">${esc(a.kind || '')}</span><h3>${esc(L(a.title))}</h3><p>${esc(L(a.summary))}</p></div>`).join('');
  arm();
}
async function load() {
  ['#productGrid', '#trustGrid'].forEach(s => { $(s).innerHTML = '<div class="sk"></div>'.repeat(3); });
  const q = t => db.from(t).select('*').eq('visibility', 'public').order('sort');
  const [pr, pj, aw, st] = await Promise.all([q('products'), q('projects'), q('awards'), db.from('site_settings').select('key,value')]);
  data.products = pr.data || []; data.projects = pj.data || []; data.awards = aw.data || [];
  const S = Object.fromEntries((st.data || []).map(r => [r.key, r.value]));
  data.stats = S.stats || []; render();
  if (S.design) applyDesign(S.design); if (S.sections) applySections(S.sections);
}
$('#lang').onclick = () => { lang = lang === 'en' ? 'bn' : 'en'; localStorage.setItem('lang', lang); applyText(); render(); };
let last = 0;
$('#form').onsubmit = async e => {
  e.preventDefault(); const f = e.target, note = $('#formNote'), v = Object.fromEntries(new FormData(f));
  if (v.website) return;
  if (!v.name.trim() || v.contact.trim().length < 3) { note.textContent = T('need'); return; }
  if (Date.now() - last < 15000) return; last = Date.now(); const b = $('button', f); b.disabled = true;
  const { error } = await db.from('enquiries').insert({ kind: 'enquiry', name: v.name.trim(), contact: v.contact.trim(), interest: v.interest, message: v.message.trim() || null });
  note.textContent = error ? T('err') : T('sent'); b.disabled = !!error; if (!error) f.reset();
};
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) addEventListener('scroll', () => { if (document.body.dataset.anim === 'on') $('#heroArt').style.setProperty('--py', Math.min(scrollY * .08, 40) + 'px'); }, { passive: true });
// Live preview from the admin panel (same origin only)
addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data) return;
  if (e.data.type === 'design') applyDesign(e.data.value); if (e.data.type === 'sections') applySections(e.data.value); if (e.data.type === 'replay') arm();
});
applyText(); load();
