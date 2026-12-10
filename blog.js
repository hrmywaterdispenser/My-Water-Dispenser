import { db, $, esc, safeUrl, T, L, lang, boot, arm, setMeta } from './common.js';
const fmt = d => new Date(d).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const img = (u, t) => safeUrl(u) ? `<img loading="lazy" decoding="async" src="${esc(u)}" alt="${esc(t)}">` : '';
await boot('blog'); const slug = new URLSearchParams(location.search).get('p'), el = $('#bl');
const sel = db.from('news').select('*').eq('visibility', 'public');
if (slug) {
  const { data: p } = await sel.eq('slug', slug).maybeSingle();
  if (!p) el.innerHTML = `<h1>404</h1><p class="lead"><a href="/blog">${esc(T('bl_back'))}</a></p>`;
  else { const x = p.extra || {}; setMeta({ title: L(p.seo_title) || L(p.title), description: L(p.seo_description) || L(p.summary), image: p.image_url });
    $('#crumb').innerHTML = `<a href="/">${esc(T('home'))}</a> / <a href="/blog">${esc(T('news'))}</a>`;
    el.innerHTML = `<article><p class="tag">${esc(fmt(p.publish_at || p.created_at))}${x.author ? ' · ' + esc(x.author) : ''}${x.category ? ' · ' + esc(x.category) : ''}</p><h1 style="font-size:clamp(44px,6vw,96px);max-width:16ch;margin:14px 0 40px">${esc(L(p.title))}</h1>${safeUrl(p.image_url) ? `<div class="ph land" style="margin-bottom:56px" data-img>${img(p.image_url, L(p.title))}</div>` : ''}<div class="prose">${esc(L(p.body) || L(p.summary)).split(/\n{2,}/).map(t => `<p>${t}</p>`).join('')}</div><p style="margin:60px 0 120px"><a class="btn ghost" href="/blog">${esc(T('bl_back'))}</a></p></article>`; }
} else {
  setMeta({ title: T('news'), description: T('bl_title') });
  $('#crumb').innerHTML = `<a href="/">${esc(T('home'))}</a> / ${esc(T('news'))}`;
  const { data } = await sel.order('publish_at', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false });
  el.innerHTML = `<h1>${esc(T('news'))}</h1><div class="grid" style="margin:70px 0 140px">${(data || []).map(n => `<a class="card" href="/blog?p=${esc(n.slug)}" data-r><div class="ph land" data-img>${img(n.image_url, L(n.title)) || ''}</div><div class="bd"><span class="tag">${esc(fmt(n.publish_at || n.created_at))}</span><h3>${esc(L(n.title))}</h3><p class="meta">${esc(L(n.summary))}</p><span>${esc(T('bl_read'))} →</span></div></a>`).join('') || '<p class="lead">—</p>'}</div>`;
}
arm();
