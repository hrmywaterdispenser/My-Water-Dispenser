import { db, $, $$, esc, safeUrl, T, L, addI18N, boot, basket } from './common.js';
addI18N({ p_search: 'Search by name, model or SKU', p_type: 'Product type', p_feat: 'Feature', p_sort: 'Sort', p_more: 'Load more', p_clear: 'Clear', p_compare: 'Compare', p_none: 'No products match your filters.', p_quick: 'Quick view', p_details: 'View details', p_add: 'Add to enquiry', p_in: 'Added', p_cmp: 'Compare', p_model: 'Model', p_cat: 'Category', p_warranty: 'Warranty', p_feats: 'Features', p_specs: 'Specifications', p_bro: 'Download brochure', p_rel: 'Related products', p_basket: 'Enquiry list', p_count: 'products' },
  { p_search: 'নাম, মডেল বা SKU দিয়ে খুঁজুন', p_more: 'আরও দেখুন', p_compare: 'তুলনা করুন', p_quick: 'দ্রুত দেখুন', p_details: 'বিস্তারিত', p_add: 'অনুসন্ধানে যোগ করুন', p_warranty: 'ওয়ারেন্টি', p_feats: 'বৈশিষ্ট্য', p_specs: 'স্পেসিফিকেশন', p_bro: 'ব্রোশিওর ডাউনলোড' });
const PAGE = 12, PH = '<svg viewBox="0 0 24 24" width="46"><path d="M12 2.5c-3.6 5-6 8.1-6 11.2a6 6 0 0012 0c0-3.1-2.4-6.2-6-11.2z" fill="none" stroke="#b4c3ce" stroke-width="1.4"/></svg>';
let all = [], cats = [], cmp = [], shown = PAGE; const P = new URLSearchParams(location.search); let cat = P.get('c') || '';
const catName = s => L((cats.find(c => c.slug === s) || {}).title) || s;
const specs = p => (p.specifications && Object.keys(p.specifications).length ? p.specifications : (p.extra && p.extra.specs) || {});
const img = (u, t) => { u = safeUrl(u); return u ? `<img loading="lazy" src="${esc(u)}" alt="${esc(t)}">` : PH; };
function filtered() {
  const q = $('#q').value.trim().toLowerCase(), t = $('#ft').value, f = $('#ff').value;
  let r = all.filter(p => (!cat || p.category_slug === cat || p.category === cat) && (!t || p.kind === t) && (!f || (p.features || []).includes(f)) && (!q || [L(p.title), p.model, p.sku].join(' ').toLowerCase().includes(q)));
  const s = $('#so').value; r.sort(s === 'name' ? (a, b) => L(a.title).localeCompare(L(b.title)) : s === 'new' ? (a, b) => b.created_at.localeCompare(a.created_at) : (a, b) => (b.featured - a.featured) || (a.sort - b.sort)); return r;
}
function draw() {
  $('#chips').innerHTML = [`<button class="chip" data-c="" aria-pressed="${!cat}">All</button>`, ...cats.map(c => `<button class="chip" data-c="${esc(c.slug)}" aria-pressed="${cat === c.slug}">${esc(L(c.title))}</button>`)].join('');
  $('#crumb').innerHTML = `<a href="/">${esc(T('home'))}</a> / <a href="/products">${esc(T('products'))}</a>${cat ? ' / ' + esc(catName(cat)) : ''}`; $('#title').textContent = cat ? catName(cat) : T('products');
  const r = filtered(); $('#count').textContent = r.length + ' ' + T('p_count'); $('#more').hidden = r.length <= shown;
  $('#grid').innerHTML = r.length ? r.slice(0, shown).map(p => `<article class="card item"><div class="ph">${img(p.image_url, L(p.title))}</div><div class="bd"><span class="tag">${esc(catName(p.category_slug || p.category))}</span><h3>${esc(L(p.title))}</h3><span class="meta">${esc([p.model, p.sku].filter(Boolean).join(' · '))}</span><p class="meta">${esc(L(p.summary))}</p>
  <div class="row2"><button class="btn ghost sm" data-q="${esc(p.slug)}">${esc(T('p_quick'))}</button><button class="btn ghost sm" data-d="${esc(p.slug)}">${esc(T('p_details'))}</button><a class="btn sm" href="${qlink(p)}">${esc(T('quote'))}</a></div>
  <label class="chk" style="margin:10px 0 0"><input type="checkbox" data-cmp="${esc(p.slug)}" ${cmp.includes(p.slug) ? 'checked' : ''}><span>${esc(T('p_cmp'))}</span></label></div></article>`).join('') : `<p>${esc(T('p_none'))}</p>`;
  bar();
}
const qlink = p => '/business?t=quote&product=' + encodeURIComponent(L(p.title)) + '&model=' + encodeURIComponent(p.model || '') + '&slug=' + encodeURIComponent(p.slug);
function bar() { const n = basket.get().length; $('#cmpbar').hidden = !cmp.length && !n; $('#cmptxt').textContent = (cmp.length ? `${cmp.length}/4 ${T('p_cmp')}` : '') + (cmp.length && n ? ' · ' : '') + (n ? `${T('p_basket')}: ${n}` : ''); $('#bk').hidden = !n; $('#bk').textContent = T('quote'); $('#cmpgo').hidden = cmp.length < 2; }
function open(html) { $('#dbody').innerHTML = html; const d = $('#dlg'); if (!d.open) d.showModal(); }
const rows = o => Object.entries(o || {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
function view(p, full) {
  const g = [p.image_url, ...(p.gallery || [])].map(safeUrl).filter(Boolean), sp = specs(p), rel = (p.related || []).map(s => all.find(x => x.slug === s)).filter(Boolean);
  open(`<div class="pgal"><div><div class="main" id="mainimg">${g[0] ? `<img src="${esc(g[0])}" alt="${esc(L(p.title))}">` : PH}</div>${g.length > 1 ? `<div class="thumbs">${g.map(u => `<img src="${esc(u)}" alt="" data-t="${esc(u)}">`).join('')}</div>` : ''}</div>
  <div><span class="tag">${esc(catName(p.category_slug || p.category))}</span><h2 style="font-size:40px">${esc(L(p.title))}</h2><p class="meta">${esc([p.model && T('p_model') + ': ' + p.model, p.sku && 'SKU: ' + p.sku].filter(Boolean).join(' · '))}</p><p>${esc(L(full ? p.body : p.summary) || L(p.summary))}</p>
  ${full && (p.features || []).length ? `<h3>${esc(T('p_feats'))}</h3><ul class="feat">${p.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
  ${Object.keys(sp).length ? `<h3>${esc(T('p_specs'))}</h3><table class="spec">${rows(full ? sp : Object.fromEntries(Object.entries(sp).slice(0, 4)))}</table>` : ''}
  ${full && L(p.warranty) ? `<h3>${esc(T('p_warranty'))}</h3><p>${esc(L(p.warranty))}</p>` : ''}
  <div class="actions" style="margin-top:22px"><a class="btn" href="${qlink(p)}">${esc(T('quote'))}</a><button class="btn ghost" id="addb">${esc(T('p_add'))}</button>${full && safeUrl(p.brochure_url) ? `<a class="btn ghost" href="${esc(p.brochure_url)}" target="_blank" rel="noopener">${esc(T('p_bro'))}</a>` : ''}${!full ? `<button class="btn ghost" data-d="${esc(p.slug)}">${esc(T('p_details'))}</button>` : ''}</div></div></div>
  ${full && rel.length ? `<h3 style="margin-top:34px">${esc(T('p_rel'))}</h3><div class="actions" style="margin-top:10px">${rel.map(x => `<button class="btn ghost sm" data-d="${esc(x.slug)}">${esc(L(x.title))}</button>`).join('')}</div>` : ''}`);
  $('#addb').onclick = e => { basket.add({ slug: p.slug, name: L(p.title), model: p.model || '', sku: p.sku || '' }); e.target.textContent = T('p_in'); bar(); };
  if (full) history.replaceState(null, '', '?p=' + encodeURIComponent(p.slug));
}
function compare() {
  const ps = cmp.map(s => all.find(p => p.slug === s)).filter(Boolean), keys = [...new Set(ps.flatMap(p => Object.keys(specs(p))))];
  const R = [[T('p_cat'), p => catName(p.category_slug || p.category)], [T('p_model'), p => p.model], [T('p_warranty'), p => L(p.warranty)], [T('p_feats'), p => (p.features || []).join(', ')], ...keys.map(k => [k, p => specs(p)[k]])].filter(([, f]) => ps.some(p => f(p) !== '' && f(p) != null && f(p) !== undefined));
  open(`<h2 style="font-size:36px;margin-bottom:14px">${esc(T('p_compare'))}</h2><div class="scroll"><table class="spec"><tr><th></th>${ps.map(p => `<td><b>${esc(L(p.title))}</b></td>`).join('')}</tr>${R.map(([k, f]) => `<tr><th>${esc(k)}</th>${ps.map(p => { const v = f(p); return `<td>${v === '' || v == null ? '—' : esc(v)}</td>`; }).join('')}</tr>`).join('')}</table></div>`);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-c],[data-q],[data-d],[data-t]'); if (!t) return;
  if (t.dataset.c !== undefined) { cat = t.dataset.c; shown = PAGE; history.replaceState(null, '', cat ? '?c=' + cat : '/products'); draw(); }
  else if (t.dataset.q) view(all.find(p => p.slug === t.dataset.q), false); else if (t.dataset.d) view(all.find(p => p.slug === t.dataset.d), true);
  else if (t.dataset.t) $('#mainimg').innerHTML = `<img src="${esc(t.dataset.t)}" alt="">`;
});
document.addEventListener('change', e => { const s = e.target.dataset.cmp; if (!s) return; if (e.target.checked) { if (cmp.length >= 4) { e.target.checked = false; return; } cmp.push(s); } else cmp = cmp.filter(x => x !== s); bar(); });
['q', 'ft', 'ff', 'so'].forEach(i => $('#' + i).addEventListener('input', () => { shown = PAGE; draw(); }));
$('#more').onclick = () => { shown += PAGE; draw(); }; $('#dx').onclick = () => $('#dlg').close(); $('#cmpgo').onclick = compare; $('#cmpclear').onclick = () => { cmp = []; draw(); };
(async () => {
  $('#grid').innerHTML = '<div class="sk"></div>'.repeat(3); await boot('products');
  const [c, p] = await Promise.all([db.from('categories').select('*').eq('visibility', 'public').order('sort'), db.from('products').select('*').eq('visibility', 'public').order('sort')]);
  cats = c.data || []; all = (p.data || []).map(x => ({ ...x, category_slug: x.category_slug || (cats.find(k => k.slug === x.category) || {}).slug }));
  $('#ft').innerHTML = '<option value="">All</option>' + [...new Set(all.map(x => x.kind).filter(Boolean))].map(k => `<option>${esc(k)}</option>`).join('');
  $('#ff').innerHTML = '<option value="">All</option>' + [...new Set(all.flatMap(x => x.features || []))].map(k => `<option>${esc(k)}</option>`).join('');
  $('#q').value = P.get('q') || ''; draw(); const s = P.get('p'); if (s) { const x = all.find(y => y.slug === s); if (x) view(x, true); }
})();
