import { db, $, $$, esc, safeUrl, T, L, lang, addI18N, boot, applyText, setEmpty, arm, submitEnquiry } from './common.js';
addI18N({ eyebrow: 'Water dispensers · Installation · Service', h1: 'Reliable drinking water solutions for every space.', lead: 'We supply, install and maintain water dispensers for homes, offices, institutions and industry.', cta1: 'View products',
  fc_t: 'Request a free consultation', fc_p: 'Tell us what you need. Our team will call you back within one working day.', f_name: 'Name', f_contact: 'Phone', f_msg: 'Message', f_send: 'Request call back', f_send2: 'Send enquiry', f_consent: 'I agree that My Water Dispenser & Co. may contact me about this request.',
  t1: 'Supply', t1p: 'Genuine units', t2: 'Installation', t2p: 'Trained technicians', t3: 'Servicing', t3p: 'Scheduled maintenance', t4: 'Spare parts', t4p: 'Filters and accessories',
  about_h: 'Established in 2006.', about_p: 'My Water Dispenser & Co. is a water solutions company focused on dependable products, careful installation and long-term service support.', about_btn: 'About My Water',
  svc_h: 'Solutions for every kind of space.', s_homep: 'Dispensers and purifiers for families.', s_comp: 'Units for offices, shops, schools and restaurants.', s_indp: 'Treatment and cooling systems for large facilities.',
  cat_h: 'Product categories.', prod_h: 'Featured products.', all_prod: 'View all products', proc: 'Our process', proc_h: 'A simple three-step process.', p1: 'Assess', p1p: 'We understand your space, water source and usage.', p2: 'Install', p2p: 'We fit the right system and test it before handover.', p3: 'Support', p3p: 'We keep it running with servicing and genuine parts.',
  proj: 'Projects', proj_h: 'Selected projects.', trust_h: 'Certifications and recognition.', rev: 'Reviews', rev_h: 'Trusted by our customers.', news_h: 'Latest from My Water.', contact_h: 'Let us build a better water experience.', contact_p: 'Send us your requirements and we will reply within one working day.' },
  { eyebrow: 'ওয়াটার ডিসপেনসার · ইনস্টলেশন · সার্ভিস', h1: 'প্রতিটি স্থানের জন্য নির্ভরযোগ্য পানীয় জলের সমাধান।', lead: 'বাসা, অফিস, প্রতিষ্ঠান ও শিল্পের জন্য আমরা ওয়াটার ডিসপেনসার সরবরাহ, ইনস্টল ও রক্ষণাবেক্ষণ করি।', cta1: 'পণ্য দেখুন', fc_t: 'বিনামূল্যে পরামর্শের অনুরোধ', f_name: 'নাম', f_contact: 'ফোন', f_msg: 'বার্তা', f_send: 'কল ব্যাকের অনুরোধ', f_send2: 'অনুসন্ধান পাঠান', about_h: '২০০৬ সাল থেকে।', about_btn: 'আমাদের সম্পর্কে', cat_h: 'পণ্যের ধরন।', prod_h: 'নির্বাচিত পণ্য।', all_prod: 'সব পণ্য দেখুন' });
const PH = '<svg viewBox="0 0 24 24"><path d="M12 2.5c-3.6 5-6 8.1-6 11.2a6 6 0 0012 0c0-3.1-2.4-6.2-6-11.2z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const img = (u, t) => { u = safeUrl(u); return u ? `<img loading="lazy" src="${esc(u)}" alt="${esc(t)}">` : PH; };
const D = {};
function render(S) {
  $('#figs').innerHTML = (S.stats || []).map(s => `<div class="fig" data-r><b data-n="${+s.n || 0}">0</b><span>${esc(L(s.l))}</span></div>`).join('');
  $('#catGrid').innerHTML = D.categories.map(c => `<a class="card item" href="/products?c=${esc(c.slug)}" data-r style="text-decoration:none"><div class="ph">${img(c.image_url, L(c.title))}</div><div class="bd"><h3>${esc(L(c.title))}</h3><p class="meta">${esc(L(c.summary))}</p></div></a>`).join('');
  $('#productGrid').innerHTML = D.products.map(p => `<a class="card item" href="/products?p=${esc(p.slug)}" data-r style="text-decoration:none"><div class="ph">${img(p.image_url, L(p.title))}</div><div class="bd"><span class="tag">${esc(L((D.categories.find(c => c.slug === p.category) || {}).title) || p.category || '')}</span><h3>${esc(L(p.title))}</h3><span class="meta">${esc([p.model, p.sku].filter(Boolean).join(' · '))}</span><p class="meta">${esc(L(p.summary))}</p></div></a>`).join('');
  $('#projectList').innerHTML = D.projects.map(p => `<div class="row" data-r><span class="tag">${esc(p.category || '')}</span><h3>${esc(L(p.title))}</h3><p>${esc(L(p.summary))}</p></div>`).join('');
  $('#trustGrid').innerHTML = D.awards.map(a => { const x = a.extra || {}, d = [x.issued && 'Issued ' + x.issued, x.expires && 'Expires ' + x.expires].filter(Boolean).join(' · '); return `<div class="card pad" data-r><span class="tag">${esc(a.kind || '')}</span><h3>${esc(L(a.title))}</h3><p>${esc(L(a.summary))}</p>${x.issuer ? `<p>${esc(x.issuer)}</p>` : ''}${d ? `<p>${esc(d)}</p>` : ''}${x.verify ? `<p>${esc(x.verify)}</p>` : ''}</div>`; }).join('');
  $('#revGrid').innerHTML = D.testimonials.map(r => { const n = Math.max(0, Math.min(5, +(r.extra || {}).rating || 0)); return `<figure class="card quote" data-r>${n ? `<div class="stars" aria-label="${n} of 5">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</div>` : ''}<p>“${esc(L(r.summary))}”</p><b>${esc(L(r.title))}</b><br><span>${esc(r.category || '')} · ${esc(new Date(r.created_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }))}</span></figure>`; }).join('');
  $('#newsGrid').innerHTML = D.news.map(n => `<article class="card item" data-r><div class="ph">${img(n.image_url, L(n.title))}</div><div class="bd"><span class="tag">${esc(new Date(n.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))}</span><h3>${esc(L(n.title))}</h3><p class="meta">${esc(L(n.summary))}</p></div></article>`).join('');
  [['about', 0], ['categories', 'categories'], ['products', 'products'], ['projects', 'projects'], ['trust', 'awards'], ['reviews', 'testimonials'], ['news', 'news']].forEach(([id, k]) => { if (k) setEmpty(id, !D[k].length); }); setEmpty('about', false); arm();
}
async function load() {
  ['#catGrid', '#productGrid'].forEach(s => { $(s).innerHTML = '<div class="sk"></div>'.repeat(3); });
  const S = await boot('home', { sections: true });
  const q = t => db.from(t).select('*').eq('visibility', 'public').order('sort');
  const names = ['categories', 'projects', 'awards', 'testimonials', 'news'], res = await Promise.all([...names.map(q), db.from('products').select('*').eq('visibility', 'public').order('featured', { ascending: false }).order('sort').limit(6)]);
  names.forEach((n, i) => { D[n] = res[i].data || []; }); D.products = res[5].data || []; render(S); if (S.sections) { const m = S.sections; import('./common.js').then(c => c.applySections(m)); }
}
let last = 0;
$$('.lead-form').forEach(f => f.onsubmit = async e => {
  e.preventDefault(); const note = $('.note', f), v = Object.fromEntries(new FormData(f)); if (v.website) return;
  if (!v.name.trim() || !(v.phone || '').trim() || !f.consent.checked) { note.textContent = T('need'); return; }
  if (Date.now() - last < 15000) return; last = Date.now(); const b = $('button', f); b.disabled = true;
  const { ref, error } = await submitEnquiry({ kind: f.dataset.kind, name: v.name.trim(), phone: v.phone.trim(), email: (v.email || '').trim(), message: (v.message || '').trim(), consent: true, source: document.referrer ? 'referral' : 'direct' });
  note.textContent = error ? T('err') : T('sent') + ' Ref: ' + ref; b.disabled = !!error; if (!error) f.reset();
});
load();
