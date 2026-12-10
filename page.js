import { db, $, esc, safeUrl, T, L, boot, arm, setMeta, submitEnquiry } from './common.js';
await boot('page'); const slug = new URLSearchParams(location.search).get('p'), el = $('#pg');
const { data: p } = await db.from('pages').select('*').eq('slug', slug || '').eq('visibility', 'public').maybeSingle();
if (!p) el.innerHTML = `<div class="wrap pagehead"><p class="crumb"></p><h1>404</h1><p class="lead"><a href="/">${esc(T('home'))}</a></p></div>`;
else {
  setMeta({ title: L(p.seo_title) || L(p.title), description: L(p.seo_description) || L(p.summary), image: p.image_url });
  const t = o => esc(L(o)), im = (u, c = '') => safeUrl(u) ? `<div class="ph ${c}" data-img><img loading="lazy" decoding="async" src="${esc(u)}" alt=""></div>` : '';
  const B = {
    text: b => `<section><div class="wrap"><div class="split"><h2 data-split>${t(b.heading)}</h2><div class="prose">${t(b.body).split(/\n{2,}/).map(x => `<p>${x}</p>`).join('')}</div></div></div></section>`,
    split: b => `<section class="${b.dark ? 'dk' : ''}"><div class="wrap split" ${b.flip ? 'style="direction:rtl"' : ''}><div style="direction:ltr">${im(b.image, 'land')}</div><div style="direction:ltr"><h2 data-split style="font-size:clamp(36px,4.4vw,70px)">${t(b.heading)}</h2><div class="prose" style="margin-top:28px"><p data-r>${t(b.body)}</p></div>${L(b.button) && b.link ? `<p style="margin-top:30px"><a class="btn" href="${esc(b.link)}">${t(b.button)}</a></p>` : ''}</div></div></section>`,
    gallery: b => `<section class="alt"><div class="wrap">${L(b.heading) ? `<div class="head"><h2 data-split>${t(b.heading)}</h2></div>` : ''}<div class="gal">${(b.images || []).map(u => im(u)).join('')}</div></div></section>`,
    faq: b => `<section><div class="wrap"><div class="head"><h2 data-split>${t(b.heading)}</h2></div><div class="faq" style="max-width:900px">${(b.items || []).map(i => `<details data-r><summary>${esc(L(i.q))}</summary><p>${esc(L(i.a))}</p></details>`).join('')}</div></div></section>`,
    stats: b => `<section class="dk"><div class="wrap"><div class="figs">${(b.items || []).map(i => `<div class="fig" data-r><b data-n="${+i.n || 0}">0</b><span>${esc(L(i.l))}</span></div>`).join('')}</div></div></section>`,
    cards: b => `<section class="alt"><div class="wrap">${L(b.heading) ? `<div class="head"><h2 data-split>${t(b.heading)}</h2></div>` : ''}<div class="grid3">${(b.items || []).map(i => `<div class="pad" data-r><h3>${esc(L(i.t))}</h3><p>${esc(L(i.p))}</p></div>`).join('')}</div></div></section>`,
    downloads: b => `<section><div class="wrap"><div class="head"><h2 data-split>${t(b.heading)}</h2></div><div class="rows">${(b.items || []).filter(i => safeUrl(i.url)).map(i => `<div class="row" data-r><span class="tag">${esc(i.type || 'File')}</span><h3>${esc(L(i.label))}</h3><p><a class="btn ghost sm" href="${esc(i.url)}" target="_blank" rel="noopener">Download</a></p></div>`).join('')}</div></div></section>`,
    video: b => safeUrl(b.url) ? `<section><div class="wrap"><video controls preload="none" style="width:100%;border-radius:4px;aspect-ratio:16/9;background:#000" src="${esc(b.url)}"></video></div></section>` : '',
    cta: b => `<section class="dk cta"><div class="wrap"><h2 data-split>${t(b.heading)}</h2><p class="lead" data-r>${t(b.body)}</p><div class="actions" data-r><a class="btn" href="${esc(b.link || '/business?t=quote')}">${t(b.button) || esc(T('quote'))}</a></div></div></section>`
  };
  el.innerHTML = `<div class="wrap pagehead" style="padding-bottom:clamp(60px,8vw,120px)"><p class="crumb"><a href="/">${esc(T('home'))}</a> / ${t(p.title)}</p><h1 data-split>${t(p.title)}</h1>${L(p.summary) ? `<p class="lead">${t(p.summary)}</p>` : ''}</div>${safeUrl(p.image_url) ? `<div class="wrap" style="margin-bottom:60px">${im(p.image_url, 'land')}</div>` : ''}${(p.blocks || []).map(b => (B[b.type] || (() => ''))(b)).join('')}`;
}
arm();
