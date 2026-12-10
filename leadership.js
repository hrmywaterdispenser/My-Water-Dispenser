import { db, $, esc, safeUrl, L, boot, arm, setMeta } from './common.js';
await boot('leadership');
const { data } = await db.from('leadership').select('*').eq('id', 1).maybeSingle(), d = data && data.data, main = $('#lp');
if (!d || !L(d.title) && !d.name) { main.innerHTML = '<div class="wrap"><p class="lead" style="padding-top:160px">This page is being prepared.</p></div>'; }
else {
  const photo = safeUrl(d.photo), video = safeUrl(d.video), links = (d.links || []).filter(l => safeUrl(l.url));
  const blk = (h, t) => L(t) ? `<section class="${h[1] ? 'alt' : ''}"><div class="wrap split"><h2 data-r>${esc(h[0])}</h2><p class="lead" style="margin-top:0;white-space:pre-line">${esc(L(t))}</p></div></section>` : '';
  setMeta({ title: (d.name || 'Leadership'), description: L(d.title) });
  main.innerHTML = `<div class="wrap lead-prof"><div class="portrait">${photo ? `<img src="${esc(photo)}" alt="${esc(d.name || '')}">` : ''}</div><div><p class="eyebrow">Leadership</p><h1 style="font-size:clamp(40px,5vw,72px)">${esc(d.name || '')}</h1><p class="lead">${esc(L(d.title))}</p></div></div>
  ${blk(['Biography', 0], d.bio)}${blk(['A message from the owner', 1], d.message)}${blk(['Vision', 0], d.vision)}${blk(['Mission', 1], d.mission)}${blk(['Leadership philosophy', 0], d.philosophy)}
  ${(d.timeline || []).length ? `<section class="alt"><div class="wrap"><div class="head"><h2>Company journey</h2></div><div class="tl">${d.timeline.map(x => `<div><b>${esc(x.year)}</b><p>${esc(L(x.text))}</p></div>`).join('')}</div></div></section>` : ''}
  ${video ? `<section><div class="wrap"><video controls preload="none" style="width:100%;border-radius:8px" src="${esc(video)}"></video></div></section>` : ''}
  ${links.length ? `<section><div class="wrap actions">${links.map(l => `<a class="btn ghost" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || l.url)}</a>`).join('')}</div></section>` : ''}`;
}

arm();
