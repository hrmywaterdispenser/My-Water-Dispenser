import { FONT_LIST, EN, DICT } from './texts.js';
let C; export const init = c => { C = c; };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LANGS = { en: 'English', bn: 'Bangla', zh: 'Chinese', ar: 'Arabic' };
const BASE = '/storage/v1/object/public/media/';

/* media: resize, upload, delete */
async function prep(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try { const b = await createImageBitmap(file), s = Math.min(1, 1920 / Math.max(b.width, b.height)), cv = document.createElement('canvas'); cv.width = Math.round(b.width * s); cv.height = Math.round(b.height * s); cv.getContext('2d').drawImage(b, 0, 0, cv.width, cv.height);
    const blob = await new Promise(r => cv.toBlob(r, 'image/webp', .86)); return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' }) : file; } catch { return file; }
}
export async function upload(file) {
  if (!file || !file.size) return null; const f = await prep(file); if (f.size > 40e6) { C.say('File must be under 40 MB.', 1); return null; }
  const path = `${Date.now()}-${f.name.replace(/[^\w.-]/g, '_')}`, { error } = await C.db.storage.from('media').upload(path, f, { contentType: f.type, cacheControl: '31536000' });
  if (error) { C.say(error.message, 1); return null; } return C.db.storage.from('media').getPublicUrl(path).data.publicUrl;
}
export async function removeByUrl(u) { const i = String(u || '').indexOf(BASE); if (i < 0) return; await C.db.storage.from('media').remove([decodeURIComponent(u.slice(i + BASE.length))]); }
export const mlv = (f, k) => Object.fromEntries(Object.keys(LANGS).map(l => [l, f.get(k + '_' + l) || '']).filter(([, v]) => v));
export const ML = (k, label, o, rows = 1) => Object.keys(LANGS).map(l => { const v = esc((o || {})[l]); return `<label class="lg lg-${l}" ${l === 'en' ? '' : 'hidden'}><span>${label} (${LANGS[l]})</span>${rows > 1 ? `<textarea name="${k}_${l}" rows="${rows}" ${l === 'ar' ? 'dir="rtl"' : ''}>${v}</textarea>` : `<input name="${k}_${l}" ${l === 'ar' ? 'dir="rtl"' : ''} value="${v}">`}</label>`; }).join('');
export const LS = `<label>Editing language<select class="lsw">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>`;
export const wireLS = root => { const s = $('.lsw', root); if (s) s.onchange = () => $$('.lg', root).forEach(e => { e.hidden = !e.classList.contains('lg-' + s.value); }); };

/* design, brand, drafts */
const SEC = ['about', 'stats', 'solutions', 'categories', 'products', 'finder', 'process', 'projects', 'trust', 'reviews', 'blog', 'cta', 'contact'];
export async function designTab(m) {
  const { data } = await C.db.from('site_settings').select('*'), S = Object.fromEntries((data || []).map(r => [r.key, r.value])), src = S.draft || S;
  const D = { animations: true, duration: .9, easing: 'smooth', accent: '#0a5c8f', headingFont: 'Poiret One', bodyFont: 'Jost', baseSize: 20, textColor: '#0e1319', mutedColor: '#58636e', darkColor: '#060a0f', heroAlign: 'left', stagger: .08, heroImage: '', heroVideo: '', ...(src.design || {}) };
  const B = { name: 'My Water Dispenser & Co.', logo: '', favicon: '', ...(src.brand || {}) }, K = { phone: '', email: '', address: '', hours: '', whatsapp: '', facebook: '', linkedin: '', youtube: '', instagram: '', ...(src.contact || {}) }, A = { ga: '', ...(src.analytics || {}) };
  let secs = (src.sections || []).filter(s => SEC.includes(s.id)); SEC.forEach(id => { if (!secs.find(s => s.id === id)) secs.push({ id, visible: true, anim: 'rise', align: '' }); });
  const fonts = id => `<select id="${id}">${FONT_LIST.map(f => `<option ${D[id === 'hf' ? 'headingFont' : 'bodyFont'] === f[0] ? 'selected' : ''}>${f[0]}</option>`).join('')}</select>`;
  const media = (id, label, url, acc) => `<label>${label}<input id="${id}" type="file" accept="${acc}"></label><div class="bar" style="margin:0 0 8px"><input id="${id}u" value="${esc(url)}" placeholder="URL" style="flex:1"><button type="button" class="b s" data-rm="${id}">Remove</button></div>`;
  m.innerHTML = `<h2>Brand and design</h2><p class="msg" id="msg">${S.draft ? 'You are editing a saved draft. Publish to make it live.' : ''}</p><div class="design"><div>
  <h3>Brand</h3><label>Company name<input id="bn" value="${esc(B.name)}"></label>${media('bl', 'Logo (PNG, SVG or WebP)', B.logo, 'image/*')}${media('bf', 'Favicon', B.favicon, 'image/*')}
  <h3>Hero media</h3>${media('hi', 'Hero image', D.heroImage, 'image/*')}${media('hv', 'Hero video (MP4)', D.heroVideo, 'video/mp4')}<label>Hero text position<select id="ha"><option ${D.heroAlign === 'left' ? 'selected' : ''}>left</option><option ${D.heroAlign === 'center' ? 'selected' : ''}>center</option></select></label>
  <h3>Typography and colour</h3><label>Heading font${fonts('hf')}</label><label>Body font${fonts('bf2')}</label><label>Base text size (px, minimum 20)<input id="bs" type="number" min="20" max="28" value="${D.baseSize}"></label>
  <label>Text colour<input id="tc" type="color" value="${D.textColor}"></label><label>Secondary text colour<input id="mc" type="color" value="${D.mutedColor}"></label><label>Accent colour<input id="ac" type="color" value="${D.accent}"></label><label>Dark section colour<input id="dc" type="color" value="${D.darkColor}"></label>
  <h3>Animation</h3><label class="chk"><input type="checkbox" id="an" ${D.animations ? 'checked' : ''}> Animations on</label><label>Duration (seconds)<input id="du" type="number" min=".2" max="2" step=".1" value="${D.duration}"></label><label>Stagger (seconds)<input id="st" type="number" min="0" max=".4" step=".02" value="${D.stagger}"></label><label>Easing<select id="ea">${['smooth', 'spring', 'linear'].map(x => `<option ${D.easing === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label><button type="button" class="b s" id="rp">Replay animations</button>
  <h3>Sections</h3><div id="sl"></div>
  <h3>Contact and social</h3>${Object.keys(K).map(k => `<label>${k}<input data-k="${k}" value="${esc(K[k])}"></label>`).join('')}
  <h3>Analytics</h3><label>Google Analytics ID (G-XXXXXXX, optional)<input id="ga" value="${esc(A.ga)}"></label><h3>Key figures (JSON)</h3><textarea id="stx" rows="5">${esc(JSON.stringify(src.stats || [], null, 1))}</textarea>
  <div class="bar"><button class="b" id="pub">Publish</button><button class="b s" id="dr">Save draft</button></div></div>
  <div class="prev"><div class="bar"><button class="b s" data-w="100%">Desktop</button><button class="b s" data-w="820px">Tablet</button><button class="b s" data-w="390px">Mobile</button></div><iframe id="fr" src="./index.html" title="Preview"></iframe></div></div>`;
  const fr = $('#fr'), send = (type, value) => fr.contentWindow?.postMessage({ type, value }, location.origin), all = () => { send('design', D); send('brand', B); send('sections', secs); send('contact', K); };
  fr.onload = all;
  const sync = () => { Object.assign(D, { animations: $('#an').checked, duration: +$('#du').value, stagger: +$('#st').value, easing: $('#ea').value, accent: $('#ac').value, headingFont: $('#hf').value, bodyFont: $('#bf2').value, baseSize: Math.max(20, +$('#bs').value || 20), textColor: $('#tc').value, mutedColor: $('#mc').value, darkColor: $('#dc').value, heroAlign: $('#ha').value }); B.name = $('#bn').value; $$('[data-k]').forEach(e => { K[e.dataset.k] = e.value.trim(); }); send('design', D); send('brand', B); send('contact', K); };
  ['an', 'du', 'st', 'ea', 'ac', 'hf', 'bf2', 'bs', 'tc', 'mc', 'dc', 'ha', 'bn'].forEach(i => $('#' + i).oninput = sync); $$('[data-k]').forEach(e => e.oninput = sync);
  const target = { bl: [B, 'logo', 'brand', B], bf: [B, 'favicon', 'brand', B], hi: [D, 'heroImage', 'design', D], hv: [D, 'heroVideo', 'design', D] };
  Object.entries(target).forEach(([id, [o, k, ev]]) => { $('#' + id).onchange = async e => { const u = await upload(e.target.files[0]); if (u) { o[k] = u; $('#' + id + 'u').value = u; send(ev, o); C.say('Uploaded. Publish to make it live.'); } }; $('#' + id + 'u').oninput = e => { o[k] = e.target.value.trim(); send(ev, o); }; });
  $$('[data-rm]').forEach(b => b.onclick = async () => { const [o, k, ev] = target[b.dataset.rm]; await removeByUrl(o[k]); o[k] = ''; $('#' + b.dataset.rm + 'u').value = ''; send(ev, o); C.say('Removed. Publish to make it live.'); });
  $$('[data-w]').forEach(b => b.onclick = () => { fr.style.width = b.dataset.w; }); $('#rp').onclick = () => send('replay');
  const list = () => { $('#sl').innerHTML = secs.map((s, i) => `<div class="bar" style="margin:4px 0"><label class="chk"><input type="checkbox" data-v="${i}" ${s.visible !== false ? 'checked' : ''}> ${esc(s.id)}</label><select data-al="${i}" aria-label="Text position">${['', 'center', 'right'].map(x => `<option value="${x}" ${(s.align || '') === x ? 'selected' : ''}>${x || 'left'}</option>`).join('')}</select><button type="button" class="b s" data-u="${i}">↑</button><button type="button" class="b s" data-d="${i}">↓</button></div>`).join('');
    $$('[data-v]').forEach(e => e.onchange = () => { secs[+e.dataset.v].visible = e.checked; send('sections', secs); }); $$('[data-al]').forEach(e => e.onchange = () => { secs[+e.dataset.al].align = e.value; send('sections', secs); }); $$('[data-u]').forEach(e => e.onclick = () => mv(+e.dataset.u, -1)); $$('[data-d]').forEach(e => e.onclick = () => mv(+e.dataset.d, 1)); };
  const mv = (i, k) => { const j = i + k; if (j < 0 || j >= secs.length) return; [secs[i], secs[j]] = [secs[j], secs[i]]; list(); send('sections', secs); }; list();
  const pack = () => { sync(); let stats; try { stats = JSON.parse($('#stx').value || '[]'); } catch { C.say('Key figures JSON is not valid.', 1); return null; } return { design: D, sections: secs, brand: B, contact: K, stats, analytics: { ga: $('#ga').value.trim() } }; };
  $('#dr').onclick = async () => { const p = pack(); if (!p) return; const { error } = await C.db.from('site_settings').upsert({ key: 'draft', value: p, updated_at: new Date().toISOString() }); C.say(error ? error.message : 'Draft saved. It is not live yet.', !!error); };
  $('#pub').onclick = async () => { const p = pack(); if (!p) return; const { error } = await C.db.from('site_settings').upsert(Object.entries(p).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }))); if (!error) await C.db.from('site_settings').delete().eq('key', 'draft'); C.say(error ? error.message : 'Published. The live site now uses these settings.', !!error); };
}

/* every public text */
export async function textsTab(m) {
  const { data } = await C.db.from('site_settings').select('value').eq('key', 'texts').maybeSingle(); const all = data?.value || {}; let lg = 'en';
  const draw = () => { const cur = all[lg] || {};
    m.innerHTML = `<h2>Site text</h2><p class="msg" id="msg"></p><p class="note">Edit any heading, description or button text. Leave a box empty to use the default. Chinese and Arabic defaults are drafts: please review them.</p><div class="bar"><select id="tl" style="width:auto">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lg ? 'selected' : ''}>${v}</option>`).join('')}</select><input id="tq" placeholder="Filter" style="max-width:260px"><button class="b" id="ts">Save all</button></div>
    <table><tr><th style="width:18%">Key</th><th>Text</th></tr>${Object.keys(EN).map(k => `<tr data-k="${k}"><td><small>${k}</small></td><td><textarea data-t="${k}" rows="${String(EN[k]).length > 90 ? 3 : 1}" placeholder="${esc((DICT[lg] || {})[k] || EN[k])}" ${lg === 'ar' ? 'dir="rtl"' : ''}>${esc(cur[k] || '')}</textarea></td></tr>`).join('')}</table>`;
    $('#tl').onchange = e => { grab(); lg = e.target.value; draw(); }; $('#tq').oninput = e => { const q = e.target.value.toLowerCase(); $$('tr[data-k]').forEach(r => { r.hidden = !(r.dataset.k + ' ' + r.textContent + ' ' + $('textarea', r).placeholder).toLowerCase().includes(q); }); };
    $('#ts').onclick = async () => { grab(); const { error } = await C.db.from('site_settings').upsert({ key: 'texts', value: all, updated_at: new Date().toISOString() }); C.say(error ? error.message : 'Saved. The live site now uses these texts.', !!error); }; };
  const grab = () => { const o = {}; $$('[data-t]').forEach(e => { if (e.value.trim()) o[e.dataset.t] = e.value.trim(); }); all[lg] = o; }; draw();
}

/* page builder */
const FIELDS = { text: [['heading', 'ml', 'Heading'], ['body', 'mla', 'Text']], split: [['heading', 'ml', 'Heading'], ['body', 'mla', 'Text'], ['image', 'img', 'Image'], ['flip', 'bool', 'Image on the right'], ['dark', 'bool', 'Dark background'], ['button', 'ml', 'Button label'], ['link', 'txt', 'Button link']], gallery: [['heading', 'ml', 'Heading'], ['images', 'imgs', 'Images']], faq: [['heading', 'ml', 'Heading'], ['items', 'faq', 'Questions (one per line: Question | Answer)']], stats: [['items', 'stats', 'Figures (one per line: number | label)']], cards: [['heading', 'ml', 'Heading'], ['items', 'cards', 'Cards (one per line: Title | Text)']], downloads: [['heading', 'ml', 'Heading'], ['items', 'dl', 'Files (one per line: Label | URL | Type)'], ['up', 'upfile', 'Upload a file']], video: [['url', 'txt', 'Video URL (MP4)'], ['up', 'upvideo', 'Upload video']], cta: [['heading', 'ml', 'Heading'], ['body', 'ml', 'Text'], ['button', 'ml', 'Button label'], ['link', 'txt', 'Button link']] };
export async function pagesTab(m, id) {
  if (id !== undefined) return pageEdit(m, id);
  const { data, error } = await C.db.from('pages').select('id,slug,title,visibility,menu_group,sort').order('sort');
  m.innerHTML = `<h2>Pages</h2><p class="msg" id="msg">${error ? esc(error.message) : ''}</p><p class="note">Pages are built from blocks and appear in the menu when published. Visibility: public = published, hidden = draft, private = archived.</p><div class="bar"><button class="b" id="np">New page</button></div><table><tr><th>Title</th><th>Address</th><th>Menu</th><th>Status</th><th></th></tr>${(data || []).map(p => `<tr><td>${esc(p.title?.en)}</td><td>/page?p=${esc(p.slug)}</td><td>${esc(p.menu_group || '')}</td><td>${esc(p.visibility)}</td><td><button class="b s" data-e="${p.id}">Edit</button> ${C.can('pages').d ? `<button class="b s" data-x="${p.id}">Delete</button>` : ''}</td></tr>`).join('')}</table>`;
  $('#np').onclick = () => pageEdit(m, null); $$('[data-e]').forEach(b => b.onclick = () => pageEdit(m, b.dataset.e));
  $$('[data-x]').forEach(b => b.onclick = async () => { if (!confirm('Delete this page?')) return; const { error } = await C.db.from('pages').delete().eq('id', b.dataset.x); error ? C.say(error.message, 1) : pagesTab(m); });
}
async function pageEdit(m, id) {
  let p = id ? (await C.db.from('pages').select('*').eq('id', id).single()).data : { slug: '', title: {}, summary: {}, blocks: [], seo_title: {}, seo_description: {}, visibility: 'hidden', sort: 0, menu_group: null }, lg = 'en';
  const get = (o, k) => (o && o[k] && o[k][lg]) || '', set = (o, k, v) => { o[k] = { ...(o[k] || {}), [lg]: v }; if (!v) delete o[k][lg]; };
  const lines = (b, k, f) => (b[k] || []).map(f).join('\n');
  const field = (b, i, [k, t, label]) => { const n = `data-b="${i}" data-f="${k}"`;
    if (t === 'ml') return `<label>${label}<input ${n} data-t="ml" value="${esc(get(b, k))}"></label>`; if (t === 'mla') return `<label>${label}<textarea ${n} data-t="ml" rows="5">${esc(get(b, k))}</textarea></label>`;
    if (t === 'txt') return `<label>${label}<input ${n} data-t="txt" value="${esc(b[k])}"></label>`; if (t === 'bool') return `<label class="chk"><input type="checkbox" ${n} data-t="bool" ${b[k] ? 'checked' : ''}> ${label}</label>`;
    if (t === 'img') return `<label>${label} URL<input ${n} data-t="txt" value="${esc(b[k])}"></label><label>Upload<input type="file" accept="image/*" data-up="${i}:${k}"></label>`;
    if (t === 'imgs') return `<label>${label} (one URL per line)<textarea ${n} data-t="urls" rows="4">${esc((b[k] || []).join('\n'))}</textarea></label><label>Add images<input type="file" accept="image/*" multiple data-upm="${i}:${k}"></label>`;
    if (t === 'upfile' || t === 'upvideo') return `<label>${label}<input type="file" accept="${t === 'upvideo' ? 'video/mp4' : '*/*'}" data-upf="${i}:${t}"></label>`;
    const fmt = { faq: x => `${(x.q || {})[lg] || ''} | ${(x.a || {})[lg] || ''}`, stats: x => `${x.n ?? ''} | ${(x.l || {})[lg] || ''}`, cards: x => `${(x.t || {})[lg] || ''} | ${(x.p || {})[lg] || ''}`, dl: x => `${(x.label || {})[lg] || ''} | ${x.url || ''} | ${x.type || ''}` }[t];
    return `<label>${label}<textarea ${n} data-t="${t}" rows="5">${esc(lines(b, k, fmt))}</textarea></label>`; };
  const parse = { faq: (b, k, v) => { const L = v.split('\n').filter(x => x.trim()); b[k] = L.map((l, i) => { const [q, ...a] = l.split('|'), o = (b[k] || [])[i] || { q: {}, a: {} }; return { q: { ...o.q, [lg]: q.trim() }, a: { ...o.a, [lg]: a.join('|').trim() } }; }); },
    stats: (b, k, v) => { b[k] = v.split('\n').filter(x => x.trim()).map((l, i) => { const [n, ...t] = l.split('|'), o = (b[k] || [])[i] || { l: {} }; return { n: +n || 0, l: { ...o.l, [lg]: t.join('|').trim() } }; }); },
    cards: (b, k, v) => { b[k] = v.split('\n').filter(x => x.trim()).map((l, i) => { const [t, ...p] = l.split('|'), o = (b[k] || [])[i] || { t: {}, p: {} }; return { t: { ...o.t, [lg]: t.trim() }, p: { ...o.p, [lg]: p.join('|').trim() } }; }); },
    dl: (b, k, v) => { b[k] = v.split('\n').filter(x => x.trim()).map((l, i) => { const [a, u, ty] = l.split('|').map(x => (x || '').trim()), o = (b[k] || [])[i] || { label: {} }; return { label: { ...o.label, [lg]: a }, url: u, type: ty }; }); } };
  const draw = () => {
    m.innerHTML = `<h2>${id ? 'Edit' : 'New'} page</h2><p class="msg" id="msg"></p><div class="bar"><button class="b s" id="back">Back to pages</button></div><div class="card" id="pf">
    <label>Editing language<select id="lsel">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lg ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <div class="two"><label>Title<input data-pt="title" value="${esc(get(p, 'title'))}"></label><label>Short description<input data-pt="summary" value="${esc(get(p, 'summary'))}"></label><label>SEO title<input data-pt="seo_title" value="${esc(get(p, 'seo_title'))}"></label><label>SEO description<input data-pt="seo_description" value="${esc(get(p, 'seo_description'))}"></label>
    <label>Web address (letters, numbers, hyphens)<input id="ps" value="${esc(p.slug)}"></label><label>Menu group<select id="pm"><option value="">None</option>${['company', 'solutions', 'support', 'discover'].map(x => `<option ${p.menu_group === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label>Status<select id="pv">${['public', 'hidden', 'private'].map(x => `<option ${p.visibility === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label>Order<input id="po" type="number" value="${p.sort}"></label>
    <label>Header image URL<input id="pi" value="${esc(p.image_url)}"></label><label>Upload header image<input id="pif" type="file" accept="image/*"></label></div>
    <h3>Blocks</h3>${p.blocks.map((b, i) => `<div class="card"><div class="bar" style="justify-content:space-between"><b>${i + 1}. ${b.type}</b><span><button type="button" class="b s" data-bu="${i}">↑</button> <button type="button" class="b s" data-bd="${i}">↓</button> <button type="button" class="b s" data-bx="${i}">Delete</button></span></div>${FIELDS[b.type].map(f => field(b, i, f)).join('')}</div>`).join('')}
    <div class="bar"><select id="bt" style="width:auto">${Object.keys(FIELDS).map(x => `<option>${x}</option>`).join('')}</select><button type="button" class="b s" id="ba">Add block</button></div>
    <div class="bar"><button class="b" id="psave">Save page</button><a class="b s" style="text-decoration:none" id="pview" target="_blank" href="/page?p=${esc(p.slug)}">View live</a></div></div>`;
    const root = $('#pf'); $('#back').onclick = () => pagesTab(m); $('#lsel').onchange = e => { lg = e.target.value; draw(); };
    root.oninput = e => { const t = e.target, pt = t.dataset.pt; if (pt) return set(p, pt, t.value); const i = t.dataset.b; if (i === undefined) return; const b = p.blocks[+i], k = t.dataset.f, ty = t.dataset.t;
      if (ty === 'ml') set(b, k, t.value); else if (ty === 'txt') b[k] = t.value; else if (ty === 'bool') b[k] = t.checked; else if (ty === 'urls') b[k] = t.value.split('\n').map(x => x.trim()).filter(Boolean); else parse[ty](b, k, t.value); };
    root.onchange = async e => { const t = e.target; if (t.dataset.up) { const [i, k] = t.dataset.up.split(':'), u = await upload(t.files[0]); if (u) { p.blocks[+i][k] = u; draw(); } }
      if (t.dataset.upm) { const [i, k] = t.dataset.upm.split(':'); const b = p.blocks[+i]; b[k] = b[k] || []; for (const f of t.files) { const u = await upload(f); if (u) b[k].push(u); } draw(); }
      if (t.dataset.upf) { const [i, ty] = t.dataset.upf.split(':'), u = await upload(t.files[0]); if (u) { const b = p.blocks[+i]; if (ty === 'upvideo') b.url = u; else (b.items = b.items || []).push({ label: { [lg]: t.files[0].name }, url: u, type: 'File' }); draw(); } }
      if (t.id === 'pif') { const u = await upload(t.files[0]); if (u) { p.image_url = u; draw(); } } };
    $('#ba').onclick = () => { p.blocks.push({ type: $('#bt').value }); draw(); }; const mvb = (i, k) => { const j = i + k; if (j < 0 || j >= p.blocks.length) return; [p.blocks[i], p.blocks[j]] = [p.blocks[j], p.blocks[i]]; draw(); };
    $$('[data-bu]').forEach(b => b.onclick = () => mvb(+b.dataset.bu, -1)); $$('[data-bd]').forEach(b => b.onclick = () => mvb(+b.dataset.bd, 1)); $$('[data-bx]').forEach(b => b.onclick = () => { if (confirm('Delete this block?')) { p.blocks.splice(+b.dataset.bx, 1); draw(); } });
    $('#psave').onclick = async () => { p.slug = $('#ps').value.trim(); if (!/^[a-z0-9-]+$/.test(p.slug)) return C.say('Web address may only use lowercase letters, numbers and hyphens.', 1); p.menu_group = $('#pm').value || null; p.visibility = $('#pv').value; p.sort = +$('#po').value || 0; p.image_url = $('#pi').value.trim() || null;
      const row = { slug: p.slug, title: p.title, summary: p.summary, blocks: p.blocks, seo_title: p.seo_title, seo_description: p.seo_description, menu_group: p.menu_group, visibility: p.visibility, sort: p.sort, image_url: p.image_url, updated_at: new Date().toISOString() };
      const { data: d2, error } = p.id ? await C.db.from('pages').update(row).eq('id', p.id).select().single() : await C.db.from('pages').insert(row).select().single(); if (error) return C.say(error.message, 1); p = d2; C.say('Saved.'); };
  }; draw();
}

/* media library */
export async function mediaTab(m) {
  const { data, error } = await C.db.storage.from('media').list('', { limit: 300, sortBy: { column: 'created_at', order: 'desc' } });
  const url = n => C.db.storage.from('media').getPublicUrl(n).data.publicUrl, files = (data || []).filter(f => f.name && f.id);
  m.innerHTML = `<h2>Media library</h2><p class="msg" id="msg">${error ? esc(error.message) : ''}</p><p class="note">Images are resized to 1920 px and saved as WebP automatically.</p><label>Upload files<input id="mu" type="file" multiple></label>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px">${files.map(f => `<div class="card" style="margin:0;padding:10px"><div style="aspect-ratio:4/3;background:#f4f6f8;display:grid;place-items:center;overflow:hidden;border-radius:6px">${/\.(webp|png|jpe?g|gif|svg)$/i.test(f.name) ? `<img src="${esc(url(f.name))}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:contain">` : `<small>${esc(f.name.split('.').pop())}</small>`}</div><p class="note" style="word-break:break-all;margin:8px 0">${esc(f.name)}<br>${Math.round((f.metadata?.size || 0) / 1024)} KB</p><div class="bar" style="margin:0"><button class="b s" data-c="${esc(f.name)}">Copy URL</button><label class="b s" style="margin:0;cursor:pointer">Replace<input type="file" data-r="${esc(f.name)}" hidden></label>${C.can('media').d ? `<button class="b s" data-x="${esc(f.name)}">Delete</button>` : ''}</div></div>`).join('') || '<p>No files yet.</p>'}</div>`;
  $('#mu').onchange = async e => { for (const f of e.target.files) await upload(f); mediaTab(m); };
  $$('[data-c]').forEach(b => b.onclick = async () => { await navigator.clipboard?.writeText(url(b.dataset.c)); C.say('URL copied.'); });
  $$('[data-x]').forEach(b => b.onclick = async () => { if (!confirm('Delete this file permanently? Pages that use it will show a blank image.')) return; const { error } = await C.db.storage.from('media').remove([b.dataset.x]); error ? C.say(error.message, 1) : mediaTab(m); });
  $$('[data-r]').forEach(i => i.onchange = async e => { const f = e.target.files[0]; if (!f) return; const { error } = await C.db.storage.from('media').update(i.dataset.r, f, { contentType: f.type, upsert: true }); error ? C.say(error.message, 1) : (C.say('Replaced. Clear your browser cache if the old image still shows.'), mediaTab(m)); });
}

/* dashboard (real data only) */
export async function dashboard(m) {
  const n = async (t, f) => { let q = C.db.from(t).select('id', { count: 'exact', head: true }); if (f) q = f(q); const { count } = await q; return count ?? '—'; };
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const [tot, nw, rev, conv, prod, pg, dl, ex, co, blog, recent, act] = await Promise.all([n('enquiries'), n('enquiries', q => q.eq('status', 'new')), n('enquiries', q => q.in('status', ['under_review', 'contacted', 'quotation_prepared', 'negotiation'])), n('enquiries', q => q.eq('status', 'converted')), n('products'), n('pages', q => q.eq('visibility', 'public')), n('enquiries', q => q.in('kind', ['dealer', 'distributor'])), n('enquiries', q => q.eq('kind', 'export')), n('enquiries', q => q.in('kind', ['consultation', 'booking'])), n('news'), C.db.from('enquiries').select('created_at').gte('created_at', since).limit(2000), C.db.from('activity_log').select('*').order('at', { ascending: false }).limit(8)]);
  const days = {}; for (let i = 29; i >= 0; i--) days[new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)] = 0; (recent.data || []).forEach(r => { const d = r.created_at.slice(0, 10); if (d in days) days[d]++; }); const mx = Math.max(1, ...Object.values(days));
  const K = [['Total enquiries', tot], ['New', nw], ['In progress', rev], ['Converted', conv], ['Products', prod], ['Published pages', pg], ['Dealer / distributor', dl], ['Export enquiries', ex], ['Consultations', co], ['Blog posts', blog]];
  m.innerHTML = `<h2>Dashboard</h2><p class="note">All figures are live counts from your database.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px;margin:18px 0">${K.map(([l, v]) => `<div class="card" style="margin:0"><div class="note" style="margin:0">${l}</div><div style="font-size:34px">${v}</div></div>`).join('')}</div>
  <h3>Leads in the last 30 days</h3><div style="display:flex;align-items:flex-end;gap:3px;height:120px;border-bottom:1px solid #e6ecef" role="img" aria-label="Leads per day">${Object.entries(days).map(([d, v]) => `<div title="${d}: ${v}" style="flex:1;background:#0a5c8f;height:${Math.round(v / mx * 100)}%;min-height:${v ? 3 : 0}px"></div>`).join('')}</div>
  <h3>Recent activity</h3><table>${(act.data || []).map(a => `<tr><td>${esc(new Date(a.at).toLocaleString())}</td><td>${esc(a.action)}</td><td>${esc(a.table_name)}</td></tr>`).join('') || '<tr><td>No activity yet.</td></tr>'}</table>`;
}

/* partners */
export async function dealersTab(m) {
  const [{ data: orgs, error }, { data: res }] = await Promise.all([C.db.from('organizations').select('*').order('created_at', { ascending: false }), C.db.from('partner_resources').select('*').order('created_at', { ascending: false })]);
  m.innerHTML = `<h2>Dealers and distributors</h2><p class="msg" id="msg">${error ? esc(error.message) : ''}</p><table><tr><th>Company</th><th>Type</th><th>Status</th><th>Applied</th><th></th></tr>${(orgs || []).map(o => `<tr><td>${esc(o.name)}</td><td>${esc(o.type)}</td><td>${esc(o.status)}</td><td>${esc(new Date(o.created_at).toLocaleDateString())}</td><td>${['active', 'suspended', 'rejected'].filter(s => s !== o.status).map(s => `<button class="b s" data-o="${o.id}:${s}">${s === 'active' ? 'Approve' : s === 'suspended' ? 'Suspend' : 'Reject'}</button>`).join(' ')}</td></tr>`).join('') || '<tr><td colspan="5">No applications yet.</td></tr>'}</table>
  <h3>Partner documents</h3><p class="note">Only approved dealers and distributors can see these in their portal.</p><form id="rf" class="card"><div class="two"><label>Title<input name="t" required></label><label>Type (price list, catalogue, ...)<input name="k"></label><label>File<input name="f" type="file" required></label><label>Visibility<select name="v"><option>public</option><option>hidden</option></select></label></div><button class="b">Add document</button></form>
  <table>${(res || []).map(r => `<tr><td>${esc(r.title?.en)}</td><td>${esc(r.kind)}</td><td>${esc(r.visibility)}</td><td>${C.can('dealers').d ? `<button class="b s" data-x="${r.id}">Delete</button>` : ''}</td></tr>`).join('')}</table>`;
  $$('[data-o]').forEach(b => b.onclick = async () => { const [id, s] = b.dataset.o.split(':'); const { error } = await C.db.from('organizations').update({ status: s }).eq('id', id); error ? C.say(error.message, 1) : dealersTab(m); });
  $('#rf').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target), u = await upload(f.get('f')); if (!u) return; const { error } = await C.db.from('partner_resources').insert({ title: { en: f.get('t') }, kind: f.get('k'), file_url: u, visibility: f.get('v') }); error ? C.say(error.message, 1) : dealersTab(m); };
  $$('[data-x]').forEach(b => b.onclick = async () => { if (!confirm('Delete this document?')) return; const { error } = await C.db.from('partner_resources').delete().eq('id', b.dataset.x); error ? C.say(error.message, 1) : dealersTab(m); });
}
