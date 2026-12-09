import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => (/^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : '');
const EASE = { smooth: 'cubic-bezier(.2,.7,.2,1)', spring: 'cubic-bezier(.34,1.56,.64,1)', linear: 'linear' };
const FONTS = { Inter: "'Inter',system-ui,sans-serif", Manrope: "'Manrope',system-ui,sans-serif", Fraunces: "'Fraunces',Georgia,serif" };
const I18N = {
  en: { n_services: 'Services', n_products: 'Products', n_process: 'Our process', n_projects: 'Projects', n_contact: 'Contact', n_cta: 'Free consultation', n_trust: 'Certifications', n_reviews: 'Reviews', n_news: 'News',
    eyebrow: 'Water dispensers · Installation · Service', h1: 'Reliable drinking water solutions for every space.', lead: 'We supply, install and maintain water dispensers for homes, offices, institutions and industry, backed by genuine parts and responsive after-sales service.', cta1: 'View products', cta2: 'Talk to our team',
    fc_t: 'Request a free consultation', fc_p: 'Tell us what you need. Our team will call you back within one working day.', f_name: 'Name', f_contact: 'Phone or email', f_type: 'I am interested in', f_msg: 'Message', f_send: 'Request call back', f_send2: 'Send enquiry',
    t1: 'Supply', t1p: 'Genuine units from trusted makers', t2: 'Installation', t2p: 'Fitted neatly by trained technicians', t3: 'Servicing', t3p: 'Scheduled maintenance and repairs', t4: 'Spare parts', t4p: 'Filters, membranes and accessories',
    svc_h: 'Solutions for homes, business and industry.', s_home: 'Home solutions', s_homep: 'Compact and countertop dispensers with filtration for families.', s_com: 'Commercial solutions', s_comp: 'High-capacity units for offices, shops, schools and restaurants.', s_ind: 'Industrial solutions', s_indp: 'Plumbed-in systems for factories, hospitals and large facilities.',
    cat_h: 'Product categories.', prod_h: 'Featured dispensers.', proc_h: 'A simple three-step process.', p1: 'Assess', p1p: 'We understand your space, water source and daily usage.', p2: 'Install', p2p: 'We fit the right system and test it before handover.', p3: 'Support', p3p: 'We keep it running with scheduled servicing and genuine parts.',
    proj_h: 'Selected projects.', trust_h: 'Certifications and recognition.', rev_h: 'What our clients say.', news_h: 'News and guides.', contact_h: 'Let us help you choose.', contact_p: 'Send us your requirements and we will reply within one working day.',
    foot_p: 'Water dispensers, installation and servicing for homes, businesses and industry.', f_links: 'Quick links', f_sol: 'Solutions', f_get: 'Get in touch', c_phone: 'Phone', c_mail: 'Email', c_addr: 'Address', c_hours: 'Working hours',
    sent: 'Thank you. We will contact you within one working day.', err: 'Something went wrong. Please try again.', need: 'Please enter your name and a phone number or email.' },
  bn: { n_services: 'সেবা', n_products: 'পণ্য', n_process: 'কাজের ধাপ', n_projects: 'প্রকল্প', n_contact: 'যোগাযোগ', n_cta: 'বিনামূল্যে পরামর্শ', n_trust: 'সনদ', n_reviews: 'মতামত', n_news: 'সংবাদ',
    eyebrow: 'ওয়াটার ডিসপেনসার · ইনস্টলেশন · সার্ভিস', h1: 'প্রতিটি স্থানের জন্য নির্ভরযোগ্য পানীয় জলের সমাধান।', lead: 'বাসা, অফিস, প্রতিষ্ঠান ও শিল্পের জন্য আমরা ওয়াটার ডিসপেনসার সরবরাহ, ইনস্টল ও রক্ষণাবেক্ষণ করি। আসল যন্ত্রাংশ ও দ্রুত বিক্রয়োত্তর সেবা আমাদের অঙ্গীকার।', cta1: 'পণ্য দেখুন', cta2: 'আমাদের সাথে কথা বলুন',
    fc_t: 'বিনামূল্যে পরামর্শের অনুরোধ', fc_p: 'আপনার প্রয়োজন জানান। আমাদের দল এক কর্মদিবসের মধ্যে ফোন করবে।', f_name: 'নাম', f_contact: 'ফোন বা ইমেইল', f_type: 'আমি আগ্রহী', f_msg: 'বার্তা', f_send: 'কল ব্যাকের অনুরোধ', f_send2: 'অনুসন্ধান পাঠান',
    t1: 'সরবরাহ', t1p: 'নির্ভরযোগ্য প্রস্তুতকারকের আসল পণ্য', t2: 'ইনস্টলেশন', t2p: 'প্রশিক্ষিত টেকনিশিয়ানের নিখুঁত স্থাপন', t3: 'সার্ভিসিং', t3p: 'নিয়মিত রক্ষণাবেক্ষণ ও মেরামত', t4: 'যন্ত্রাংশ', t4p: 'ফিল্টার, মেমব্রেন ও আনুষঙ্গিক',
    svc_h: 'বাসা, ব্যবসা ও শিল্পের জন্য সমাধান।', s_home: 'গৃহস্থালি সমাধান', s_homep: 'পরিবারের জন্য ফিল্টারযুক্ত কমপ্যাক্ট ও কাউন্টারটপ ডিসপেনসার।', s_com: 'বাণিজ্যিক সমাধান', s_comp: 'অফিস, দোকান, স্কুল ও রেস্তোরাঁর জন্য বেশি ধারণক্ষমতার ইউনিট।', s_ind: 'শিল্প সমাধান', s_indp: 'কারখানা, হাসপাতাল ও বড় স্থাপনার জন্য প্লাম্বড-ইন সিস্টেম।',
    cat_h: 'পণ্যের ধরন।', prod_h: 'নির্বাচিত ডিসপেনসার।', proc_h: 'সহজ তিন ধাপের প্রক্রিয়া।', p1: 'মূল্যায়ন', p1p: 'আপনার স্থান, পানির উৎস ও দৈনিক ব্যবহার বুঝে নিই।', p2: 'ইনস্টল', p2p: 'সঠিক সিস্টেম বসিয়ে হস্তান্তরের আগে পরীক্ষা করি।', p3: 'সহায়তা', p3p: 'নিয়মিত সার্ভিস ও আসল যন্ত্রাংশে সিস্টেম সচল রাখি।',
    proj_h: 'নির্বাচিত প্রকল্প।', trust_h: 'সনদ ও স্বীকৃতি।', rev_h: 'আমাদের ক্লায়েন্টরা যা বলেন।', news_h: 'সংবাদ ও গাইড।', contact_h: 'সঠিক পণ্য বেছে নিতে আমরা সাহায্য করব।', contact_p: 'আপনার প্রয়োজন জানান, এক কর্মদিবসের মধ্যে উত্তর দেব।',
    foot_p: 'বাসা, ব্যবসা ও শিল্পের জন্য ওয়াটার ডিসপেনসার, ইনস্টলেশন ও সার্ভিস।', f_links: 'দ্রুত লিংক', f_sol: 'সমাধান', f_get: 'যোগাযোগ', c_phone: 'ফোন', c_mail: 'ইমেইল', c_addr: 'ঠিকানা', c_hours: 'কাজের সময়',
    sent: 'ধন্যবাদ। আমরা এক কর্মদিবসের মধ্যে যোগাযোগ করব।', err: 'কিছু ভুল হয়েছে। আবার চেষ্টা করুন।', need: 'নাম এবং ফোন বা ইমেইল দিন।' }
};
let lang = localStorage.getItem('lang') === 'bn' ? 'bn' : 'en', stagger = .08, contact = {};
const T = k => I18N[lang][k] ?? I18N.en[k] ?? k, L = o => (o && (o[lang] || o.en)) || '';
let D = { products: [], categories: [], projects: [], awards: [], testimonials: [], news: [], stats: [] };
const PH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c-3.6 5-6 8.1-6 11.2a6 6 0 0012 0c0-3.1-2.4-6.2-6-11.2z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const img = (u, t) => { u = safeUrl(u); return u ? `<img loading="lazy" src="${esc(u)}" alt="${esc(t)}">` : PH; };

const vis = e => { e.hidden = e.dataset.off === '1' || e.dataset.empty === '1'; };
const setEmpty = (id, empty) => { const e = document.getElementById(id); if (e) { e.dataset.empty = empty ? '1' : ''; vis(e); } };
function applyText() {
  document.documentElement.lang = lang; $('#lang').textContent = lang === 'bn' ? 'English' : 'বাংলা';
  $$('[data-i]').forEach(e => { e.textContent = T(e.dataset.i); }); renderContact();
}
function applyDesign(d = {}) {
  const r = document.documentElement.style;
  if (d.accent && /^#[0-9a-f]{6}$/i.test(d.accent)) r.setProperty('--accent', d.accent);
  if (d.duration) r.setProperty('--dur', Math.min(2, Math.max(.2, +d.duration)) + 's');
  if (d.easing) r.setProperty('--ease', EASE[d.easing] || EASE.smooth);
  if (d.headingFont) r.setProperty('--hf', FONTS[d.headingFont] || FONTS.Inter);
  if (typeof d.animations === 'boolean') document.body.dataset.anim = d.animations ? 'on' : 'off';
  if (typeof d.stagger === 'number') { stagger = d.stagger; arm(); }
  if (d.heroImage !== undefined) { const h = $('#heroImg'), u = safeUrl(d.heroImage); h.hidden = !u; h.innerHTML = u ? `<img src="${esc(u)}" alt="">` : ''; }
}
function applySections(list = []) {
  list.forEach((s, i) => { const e = document.getElementById(s.id); if (!e || e.id === 'hero') return; e.dataset.off = s.visible === false ? '1' : ''; vis(e); e.style.order = i; e.dataset.a = s.anim || 'rise'; });
  arm();
}
function renderContact() {
  const c = contact, a = (h, t) => `<a href="${esc(h)}">${esc(t)}</a>`, ph = c.phone ? a('tel:' + c.phone.replace(/[^\d+]/g, ''), c.phone) : '', ml = c.email ? a('mailto:' + c.email, c.email) : '';
  $('#tbL').innerHTML = ph + ml; $('#tbR').textContent = c.hours || '';
  const rows = [[T('c_phone'), ph], [T('c_mail'), ml], [T('c_addr'), esc(c.address || '')], [T('c_hours'), esc(c.hours || '')]].filter(r => r[1]);
  $('#cinfo').innerHTML = rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${r[1]}</dd></div>`).join('');
  $('#fcontact').innerHTML = (ph ? ph : '') + (ml ? ml : '') + (c.address ? `<p>${esc(c.address)}</p>` : '');
}
const io = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return; en.target.classList.add('in'); const c = $('[data-n]', en.target);
  if (c && !c.done) { c.done = 1; count(c); } io.unobserve(en.target);
}), { threshold: .1 });
function count(e) {
  const n = +e.dataset.n, t = performance.now(), still = document.body.dataset.anim !== 'on' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (still) { e.textContent = n.toLocaleString(); return; }
  const f = x => { const p = Math.min(1, (x - t) / 1500); e.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))).toLocaleString(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function arm() {
  $$('section').forEach(s => $$('[data-r]', s).forEach((e, k) => { e.style.transitionDelay = (k * stagger) + 's'; e.classList.remove('in'); io.observe(e); }));
  $$('[data-n]').forEach(c => { c.done = 0; c.textContent = '0'; const t = c.closest('.facts>div'); if (t) { io.unobserve(t); t.classList.remove('in'); } });
  $$('.facts>div').forEach(e => { e.dataset.r = ''; io.observe(e); });
}
function render() {
  $('#facts').innerHTML = D.stats.map(s => `<div><b data-n="${+s.n || 0}">0</b><span>${esc(L(s.l))}</span></div>`).join('');
  $('#catGrid').innerHTML = D.categories.map(c => `<article class="card item" data-r><div class="ph">${img(c.image_url, L(c.title))}</div><div class="bd"><h3>${esc(L(c.title))}</h3><p>${esc(L(c.summary))}</p></div></article>`).join('');
  $('#productGrid').innerHTML = D.products.map(p => {
    const sp = Object.entries((p.extra && p.extra.specs) || {}).map(([k, v]) => `<li><span>${esc(k)}</span><span>${esc(v)}</span></li>`).join('');
    return `<article class="card item" data-r><div class="ph">${img(p.image_url, L(p.title))}</div><div class="bd"><span class="tag">${esc(p.category)}</span><h3>${esc(L(p.title))}</h3><p>${esc(L(p.summary))}</p>${sp ? `<ul>${sp}</ul>` : ''}</div></article>`;
  }).join('');
  $('#projectList').innerHTML = D.projects.map(p => `<div class="row" data-r><span class="tag">${esc(p.category)}</span><h3>${esc(L(p.title))}</h3><p>${esc(L(p.summary))}</p></div>`).join('');
  $('#trustGrid').innerHTML = D.awards.map(a => `<div class="card pad" data-r><span class="tag">${esc(a.kind || '')}</span><h3>${esc(L(a.title))}</h3><p>${esc(L(a.summary))}</p></div>`).join('');
  $('#revGrid').innerHTML = D.testimonials.map(r => `<figure class="card quote" data-r style="margin:0"><p>“${esc(L(r.summary))}”</p><b>${esc(L(r.title))}</b><span>${esc(r.category || '')}</span></figure>`).join('');
  $('#newsGrid').innerHTML = D.news.map(n => `<article class="card item" data-r><div class="ph">${img(n.image_url, L(n.title))}</div><div class="bd"><span class="tag">${esc(new Date(n.created_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))}</span><h3>${esc(L(n.title))}</h3><p>${esc(L(n.summary))}</p></div></article>`).join('');
  [['categories', 'categories'], ['products', 'products'], ['projects', 'projects'], ['trust', 'awards'], ['reviews', 'testimonials'], ['news', 'news']].forEach(([id, k]) => setEmpty(id, !D[k].length));
  arm();
}
async function load() {
  ['#catGrid', '#productGrid'].forEach(s => { $(s).innerHTML = '<div class="sk"></div>'.repeat(3); });
  const q = t => db.from(t).select('*').eq('visibility', 'public').order('sort');
  const names = ['products', 'categories', 'projects', 'awards', 'testimonials', 'news'];
  const res = await Promise.all([...names.map(q), db.from('site_settings').select('key,value')]);
  names.forEach((n, i) => { D[n] = res[i].data || []; });
  const S = Object.fromEntries((res[6].data || []).map(r => [r.key, r.value]));
  D.stats = S.stats || []; contact = S.contact || {}; renderContact(); render();
  if (S.design) applyDesign(S.design); if (S.sections) applySections(S.sections);
}
$('#lang').onclick = () => { lang = lang === 'en' ? 'bn' : 'en'; localStorage.setItem('lang', lang); applyText(); render(); };
let last = 0;
$$('.lead-form').forEach(f => f.onsubmit = async e => {
  e.preventDefault(); const note = $('.note', f), v = Object.fromEntries(new FormData(f));
  if (v.website) return;
  if (!v.name.trim() || v.contact.trim().length < 3) { note.textContent = T('need'); return; }
  if (Date.now() - last < 15000) return; last = Date.now(); const b = $('button', f); b.disabled = true;
  const { error } = await db.from('enquiries').insert({ kind: f.dataset.kind, name: v.name.trim(), contact: v.contact.trim(), interest: v.interest, message: (v.message || '').trim() || null });
  note.textContent = error ? T('err') : T('sent'); b.disabled = !!error; if (!error) f.reset();
});
addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data) return;
  if (e.data.type === 'design') applyDesign(e.data.value); if (e.data.type === 'sections') applySections(e.data.value);
  if (e.data.type === 'contact') { contact = e.data.value || {}; renderContact(); } if (e.data.type === 'replay') arm();
});
applyText(); load();
