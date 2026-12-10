import { db, $, $$, esc, safeUrl, T, L, boot, setEmpty, arm, applyText, submitEnquiry, waterCanvas, setMeta, lang } from './common.js';
const PH = '<svg viewBox="0 0 24 24"><path d="M12 2.5c-3.6 5-6 8.1-6 11.2a6 6 0 0012 0c0-3.1-2.4-6.2-6-11.2z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
const img = (u, t) => { u = safeUrl(u); return u ? `<img loading="lazy" decoding="async" src="${esc(u)}" alt="${esc(t)}">` : PH; };
const fmt = d => new Date(d).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const D = {};
function heroMedia(d) {
  const b = $('#heroBg'), v = safeUrl(d.heroVideo), i = safeUrl(d.heroImage); if (d.heroVideo === undefined && d.heroImage === undefined) return;
  if (v) b.innerHTML = `<video autoplay muted loop playsinline preload="metadata" ${i ? `poster="${esc(i)}"` : ''} src="${esc(v)}"></video>`; else if (i) b.innerHTML = `<img src="${esc(i)}" alt="" fetchpriority="high">`; else if (!$('canvas', b)) { b.innerHTML = '<canvas id="cv"></canvas>'; waterCanvas($('#cv')); }
}
addEventListener('design', e => heroMedia(e.detail || {}));
function mq() { const t = T('mq'); $('#mq').innerHTML = (`<span>${esc(t)}</span>`).repeat(8); }
function finder() {
  const A1 = [['home', 'fd_home'], ['office', 'fd_office'], ['industry', 'fd_industry']], A2 = [['drink', 'fd_drink', 'water-dispensers'], ['cool', 'fd_cool', 'water-coolers'], ['heat', 'fd_heat', 'water-heaters'], ['pure', 'fd_pure', 'water-purifiers'], ['treat', 'fd_treat', 'water-treatment-systems'], ['parts', 'fd_parts', 'accessories-spare-parts']]; let a1 = '', a2 = '';
  const draw = () => { const el = $('#fdq'); if (a1 && a2) { let slug = A2.find(x => x[0] === a2)[2]; if (a1 === 'industry' && ['pure', 'treat'].includes(a2)) slug = 'water-treatment-systems'; if (a1 === 'home' && a2 === 'treat') slug = 'water-purifiers'; const c = D.categories.find(x => x.slug === slug); el.innerHTML = `<p class="eyebrow">${esc(T('fd_result'))}</p><h3 style="font-size:clamp(36px,4vw,60px);margin-bottom:28px">${esc(c ? L(c.title) : slug)}</h3><div class="actions"><a class="btn" href="/products?c=${esc(slug)}">${esc(T('products'))}</a><button class="btn ghost" id="fdr">${esc(T('fd_restart'))}</button></div>`; $('#fdr').onclick = () => { a1 = a2 = ''; draw(); }; return; }
    el.innerHTML = `<p>${esc(T(a1 ? 'fd_q2' : 'fd_q1'))}</p><div class="chips">${(a1 ? A2 : A1).map(x => `<button class="chip" data-a="${x[0]}">${esc(T(x[1]))}</button>`).join('')}</div>`; $$('[data-a]', el).forEach(b => b.onclick = () => { a1 ? a2 = b.dataset.a : a1 = b.dataset.a; draw(); }); };
  draw();
}
function render(S) {
  $('#figs').innerHTML = (S.stats || []).map(s => `<div class="fig" data-r><b data-n="${+s.n || 0}">0</b><span>${esc(L(s.l))}</span></div>`).join('');
  $('#catRail').innerHTML = D.categories.map(c => `<a class="card" href="/products?c=${esc(c.slug)}"><div class="ph" data-img>${img(c.image_url, L(c.title))}</div><div class="bd"><h3>${esc(L(c.title))}</h3><p class="meta">${esc(L(c.summary))}</p></div></a>`).join('');
  $('#productGrid').innerHTML = D.products.map(p => `<a class="card item" href="/products?p=${esc(p.slug)}" data-r><div class="ph sq contain" data-img>${img(p.image_url, L(p.title))}</div><div class="bd"><span class="tag">${esc(L((D.categories.find(c => c.slug === p.category) || {}).title) || '')}</span><h3>${esc(L(p.title))}</h3><span class="meta">${esc([p.model, p.sku].filter(Boolean).join(' · '))}</span></div></a>`).join('');
  $('#projectList').innerHTML = D.projects.map(p => `<div class="row" data-r><span class="tag">${esc(p.category || '')}</span><h3>${esc(L(p.title))}</h3><p>${esc(L(p.summary))}</p></div>`).join('');
  $('#trustGrid').innerHTML = D.awards.map(a => { const x = a.extra || {}, d = [x.issued && 'Issued ' + x.issued, x.expires && 'Expires ' + x.expires].filter(Boolean).join(' · '); return `<div class="pad" data-r><span class="tag">${esc(a.kind || '')}</span><h3>${esc(L(a.title))}</h3><p>${esc(L(a.summary))}</p>${x.issuer ? `<p>${esc(x.issuer)}</p>` : ''}${d ? `<p>${esc(d)}</p>` : ''}${x.verify ? `<p>${esc(x.verify)}</p>` : ''}</div>`; }).join('');
  $('#revGrid').innerHTML = D.testimonials.map(r => { const n = Math.max(0, Math.min(5, +(r.extra || {}).rating || 0)); return `<figure class="quote" data-r>${n ? `<div class="stars" aria-label="${n} of 5">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</div>` : ''}<p>“${esc(L(r.summary))}”</p><b>${esc(L(r.title))}</b><br><span>${esc(r.category || '')} · ${fmt(r.created_at)}</span></figure>`; }).join('');
  $('#blogGrid').innerHTML = D.news.map(n => `<a class="card" href="/blog?p=${esc(n.slug)}" data-r><div class="ph land" data-img>${img(n.image_url, L(n.title))}</div><div class="bd"><span class="tag">${fmt(n.publish_at || n.created_at)}</span><h3>${esc(L(n.title))}</h3><p class="meta">${esc(L(n.summary))}</p></div></a>`).join('');
  [['stats', (S.stats || []).length], ['categories', D.categories.length], ['products', D.products.length], ['projects', D.projects.length], ['trust', D.awards.length], ['reviews', D.testimonials.length], ['blog', D.news.length]].forEach(([id, n]) => setEmpty(id, !n));
  mq(); finder(); arm();
}
async function load() {
  $('#catRail').innerHTML = '<div class="sk" style="flex:0 0 340px"></div>'.repeat(3);
  waterCanvas($('#cv')); const S = await boot('home', { sections: true }); heroMedia(S.design || {});
  setMeta({ title: 'Water dispensers, coolers, purifiers and treatment systems', description: T('h_lead') });
  const q = t => db.from(t).select('*').eq('visibility', 'public').order('sort'), names = ['categories', 'projects', 'awards', 'testimonials'];
  const res = await Promise.all([...names.map(q), db.from('products').select('*').eq('visibility', 'public').order('featured', { ascending: false }).order('sort').limit(6), db.from('news').select('*').eq('visibility', 'public').order('publish_at', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }).limit(3)]);
  names.forEach((n, i) => { D[n] = res[i].data || []; }); D.products = res[4].data || []; D.news = res[5].data || []; render(S); if (S.sections) (await import('./common.js')).applySections(S.sections);
}
let last = 0; const f = $('#f2');
f.onsubmit = async e => {
  e.preventDefault(); const note = $('.note', f), v = Object.fromEntries(new FormData(f)); if (v.website) return;
  if (!v.name.trim() || !(v.phone || '').trim() || !f.consent.checked) { note.textContent = T('need'); return; }
  if (Date.now() - last < 15000) return; last = Date.now(); const b = $('button', f); b.disabled = true;
  const { ref, error } = await submitEnquiry({ kind: 'enquiry', name: v.name.trim(), phone: v.phone.trim(), email: (v.email || '').trim(), message: (v.message || '').trim(), consent: true, source: document.referrer ? 'referral' : 'direct' });
  note.textContent = error ? T('err') : T('sent') + ' Ref: ' + ref; b.disabled = !!error; if (!error) f.reset();
};
load();
