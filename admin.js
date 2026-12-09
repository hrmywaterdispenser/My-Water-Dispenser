import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
const db = createClient(SUPABASE_URL, SUPABASE_KEY);
const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = (m, bad) => { const e = $('#msg'); if (e) { e.textContent = m; e.className = 'msg' + (bad ? ' err' : ''); } };
const CONTENT = [['products', 'products', 'Products'], ['categories', 'products', 'Categories'], ['projects', 'projects', 'Projects and case studies'], ['awards', 'awards', 'Awards, certifications, licences'], ['partners', 'partners', 'Clients and partners'], ['testimonials', 'testimonials', 'Reviews and testimonials'], ['news', 'news', 'News and announcements']];
const FONTS = ['Poiret One', 'Inter', 'Manrope', 'Fraunces'];
const SECTIONS = ['products', 'projects', 'awards', 'partners', 'testimonials', 'news', 'enquiries', 'leadership', 'dealers', 'settings', 'media'];
const PRESETS = { administrator: { all: 'd' }, editor: { products: 'e', projects: 'e', awards: 'e', partners: 'e', testimonials: 'e', news: 'e', media: 'e', leadership: 'e' }, sales: { enquiries: 'e', dealers: 'e' }, support: { enquiries: 'e' }, moderator: {}, owner: {} };

/* ---------- auth + MFA ---------- */
async function boot() {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return loginView();
  const { data: a } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (a.currentLevel !== 'aal2') return mfaView(a);
  dash(session.user);
}
function loginView() {
  app.innerHTML = `<div class="center"><h1>Admin sign in</h1><p class="msg" id="msg"></p><form id="f"><label>Email<input name="e" type="email" required autocomplete="username"></label><label>Password<input name="p" type="password" required autocomplete="current-password"></label><button class="b">Continue</button></form></div>`;
  $('#f').onsubmit = async ev => { ev.preventDefault(); const f = new FormData(ev.target); const { error } = await db.auth.signInWithPassword({ email: f.get('e'), password: f.get('p') }); error ? say(error.message, 1) : boot(); };
}
async function mfaView(a) {
  let factorId, qr = '', secret = '';
  if (a.nextLevel === 'aal2') { const { data } = await db.auth.mfa.listFactors(); factorId = data.totp[0]?.id; }
  else {
    const { data: all } = await db.auth.mfa.listFactors();
    for (const x of all.all.filter(x => x.status === 'unverified')) await db.auth.mfa.unenroll({ factorId: x.id });
    const { data, error } = await db.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator' });
    if (error) { app.innerHTML = `<div class="center"><p class="err">${esc(error.message)}</p></div>`; return; }
    factorId = data.id; qr = data.totp.qr_code; secret = data.totp.secret;
  }
  app.innerHTML = `<div class="center"><h1>Two-step verification</h1>${qr ? `<p>Scan this code with an authenticator app (Google Authenticator, Authy, Microsoft Authenticator), then enter the 6-digit code.</p><img class="qr" alt="QR code" src="${esc(qr)}"><p>Or enter this key: <code>${esc(secret)}</code></p>` : '<p>Enter the 6-digit code from your authenticator app.</p>'}<p class="msg" id="msg"></p><form id="f"><label>Code<input name="c" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code"></label><button class="b">Verify</button> <button type="button" class="b s" id="out">Sign out</button></form></div>`;
  $('#out').onclick = async () => { await db.auth.signOut(); boot(); };
  $('#f').onsubmit = async ev => { ev.preventDefault(); const { error } = await db.auth.mfa.challengeAndVerify({ factorId, code: new FormData(ev.target).get('c') }); error ? say(error.message, 1) : boot(); };
}

/* ---------- dashboard ---------- */
let me, perms = {}, tab = 'design';
async function dash(user) {
  const { data: s } = await db.from('staff').select('*').eq('user_id', user.id).maybeSingle();
  const ok = s && s.active && (!s.expires_at || new Date(s.expires_at) > new Date());
  if (!ok) { app.innerHTML = `<div class="center"><h1>No access</h1><p>This account is not an active staff member. Ask the owner to add you.</p><button class="b s" id="out">Sign out</button></div>`; $('#out').onclick = async () => { await db.auth.signOut(); boot(); }; return; }
  me = s; perms = {};
  if (s.role === 'owner') SECTIONS.forEach(x => perms[x] = { e: true, d: true });
  else { const { data } = await db.from('staff_permissions').select('*').eq('user_id', user.id); (data || []).forEach(p => perms[p.section] = { e: p.can_edit || p.can_delete, d: p.can_delete }); }
  const tabs = [];
  if (perms.settings) tabs.push(['design', 'Design and animation']);
  CONTENT.filter(c => perms[c[1]]).forEach(c => tabs.push(['c:' + c[0], c[2]]));
  if (perms.enquiries) tabs.push(['enquiries', 'Leads and enquiries']);
  if (perms.leadership) tabs.push(['leadership', 'Owner / Leadership page']);
  if (me.role === 'owner') tabs.push(['team', 'Team and permissions'], ['log', 'Activity']);
  if (!tabs.find(t => t[0] === tab)) tab = tabs[0]?.[0];
  app.innerHTML = `<div class="layout"><aside><b>My Water Dispenser &amp; Co.</b>${tabs.map(t => `<button data-t="${esc(t[0])}" aria-current="${t[0] === tab}">${esc(t[1])}</button>`).join('')}<hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><button id="out">Sign out</button></aside><main id="main"></main></div>`;
  $$('aside [data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; dash(user); });
  $('#out').onclick = async () => { await db.auth.signOut(); boot(); };
  const m = $('#main'); if (tab === 'design') design(m); else if (tab?.startsWith('c:')) content(m, tab.slice(2)); else if (tab === 'enquiries') enquiries(m); else if (tab === 'leadership') leadership(m); else if (tab === 'team') team(m); else if (tab === 'log') log(m);
}

/* ---------- design and animation ---------- */
async function design(m) {
  const { data } = await db.from('site_settings').select('*'); const S = Object.fromEntries((data || []).map(r => [r.key, r.value]));
  const D = { animations: true, duration: .8, easing: 'smooth', accent: '#0a5c8f', headingFont: 'Poiret One', bodyFont: 'Poiret One', baseSize: 20, textColor: '#16212b', mutedColor: '#4a5865', heroAlign: 'left', stagger: .08, heroImage: '', ...(S.design || {}) };
  let secs = S.sections || ['about', 'services', 'categories', 'products', 'process', 'projects', 'trust', 'reviews', 'news', 'contact'].map(id => ({ id, visible: true, anim: 'rise', align: '' })), stats = S.stats || [], contactInfo = S.contact || {};
  m.innerHTML = `<h2>Design and animation</h2><p class="msg" id="msg"></p><div class="design"><div>
  <label class="chk"><input type="checkbox" id="an" ${D.animations ? 'checked' : ''}> Animations on</label>
  <label>Duration (seconds)<input id="du" type="number" min=".2" max="2" step=".1" value="${D.duration}"></label>
  <label>Stagger between items (seconds)<input id="st" type="number" min="0" max=".4" step=".02" value="${D.stagger}"></label>
  <label>Easing<select id="ea">${['smooth', 'spring', 'linear'].map(x => `<option ${D.easing === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
  <label>Accent colour<input id="ac" type="color" value="${D.accent}"></label>
  <label>Heading font<select id="hf">${FONTS.map(x => `<option ${D.headingFont === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
  <label>Body font<select id="bf">${FONTS.map(x => `<option ${D.bodyFont === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
  <label>Base text size (px, minimum 20)<input id="bs" type="number" min="20" max="28" value="${D.baseSize}"></label>
  <label>Text colour<input id="tc" type="color" value="${D.textColor}"></label><label>Secondary text colour<input id="mc" type="color" value="${D.mutedColor}"></label>
  <label>Hero text position<select id="ha"><option ${D.heroAlign === 'left' ? 'selected' : ''}>left</option><option ${D.heroAlign === 'center' ? 'selected' : ''}>center</option></select></label>
  <label>Hero banner image (optional)<input id="hi" type="file" accept="image/*"></label>
  <h3>Sections</h3><div id="sl"></div>
  <h3>Contact details</h3><label>Phone<input id="cp" value="${esc(contactInfo.phone)}"></label><label>Email<input id="ce" value="${esc(contactInfo.email)}"></label><label>WhatsApp number (with country code)<input id="cw" value="${esc(contactInfo.whatsapp)}"></label><label>Address<input id="ca" value="${esc(contactInfo.address)}"></label><label>Working hours<input id="ch" value="${esc(contactInfo.hours)}"></label><h3>Key figures (JSON, optional)</h3><textarea id="stx" rows="5">${esc(JSON.stringify(stats, null, 1))}</textarea>
  <div class="bar"><button class="b" id="pub">Publish changes</button><button class="b s" id="rp">Replay animations</button></div></div>
  <div class="prev"><div class="bar"><button class="b s" data-w="100%">Desktop</button><button class="b s" data-w="820px">Tablet</button><button class="b s" data-w="390px">Mobile</button></div><iframe id="fr" src="./index.html" title="Preview"></iframe></div></div>`;
  const fr = $('#fr'), send = (type, value) => fr.contentWindow?.postMessage({ type, value }, location.origin);
  const cinfo = () => ({ phone: $('#cp').value.trim(), email: $('#ce').value.trim(), address: $('#ca').value.trim(), hours: $('#ch').value.trim(), whatsapp: $('#cw').value.trim() });
  fr.onload = () => { send('design', D); send('sections', secs); send('contact', cinfo()); };
  ['cp', 'ce', 'ca', 'ch', 'cw'].forEach(i => $('#' + i).oninput = () => send('contact', cinfo()));
  const sync = () => { D.animations = $('#an').checked; D.duration = +$('#du').value; D.stagger = +$('#st').value; D.easing = $('#ea').value; D.accent = $('#ac').value; D.headingFont = $('#hf').value; D.bodyFont = $('#bf').value; D.baseSize = Math.max(20, +$('#bs').value || 20); D.textColor = $('#tc').value; D.mutedColor = $('#mc').value; D.heroAlign = $('#ha').value; send('design', D); };
  ['an', 'du', 'st', 'ea', 'ac', 'hf', 'bf', 'bs', 'tc', 'mc', 'ha'].forEach(i => $('#' + i).oninput = sync);
  $$('[data-w]').forEach(b => b.onclick = () => fr.style.width = b.dataset.w);
  $('#rp').onclick = () => send('replay');
  $('#hi').onchange = async e => { const url = await upload(e.target.files[0]); if (url) { D.heroImage = url; send('design', D); say('Hero image uploaded. Publish to save.'); } };
  const list = () => { $('#sl').innerHTML = secs.map((s, i) => `<div class="bar" style="margin:4px 0"><label class="chk"><input type="checkbox" data-v="${i}" ${s.visible !== false ? 'checked' : ''}> ${esc(s.id)}</label><select data-a="${i}" aria-label="Animation for ${esc(s.id)}">${['rise', 'zoom', 'slide', 'fade'].map(x => `<option ${s.anim === x ? 'selected' : ''}>${x}</option>`).join('')}</select><select data-al="${i}" aria-label="Text position for ${esc(s.id)}">${['', 'center', 'right'].map(x => `<option value="${x}" ${(s.align || '') === x ? 'selected' : ''}>${x || 'left'}</option>`).join('')}</select><button class="b s" data-u="${i}" aria-label="Move up">↑</button><button class="b s" data-d="${i}" aria-label="Move down">↓</button></div>`).join('');
    $$('[data-v]').forEach(e => e.onchange = () => { secs[+e.dataset.v].visible = e.checked; send('sections', secs); });
    $$('[data-a]').forEach(e => e.onchange = () => { secs[+e.dataset.a].anim = e.value; send('sections', secs); });
    $$('[data-al]').forEach(e => e.onchange = () => { secs[+e.dataset.al].align = e.value; send('sections', secs); });
    $$('[data-u]').forEach(e => e.onclick = () => mv(+e.dataset.u, -1)); $$('[data-d]').forEach(e => e.onclick = () => mv(+e.dataset.d, 1)); };
  const mv = (i, k) => { const j = i + k; if (j < 0 || j >= secs.length) return; [secs[i], secs[j]] = [secs[j], secs[i]]; list(); send('sections', secs); }; list();
  $('#pub').onclick = async () => {
    try { stats = JSON.parse($('#stx').value); } catch { say('Statistics JSON is not valid.', 1); return; }
    const { error } = await db.from('site_settings').upsert([{ key: 'design', value: D }, { key: 'sections', value: secs }, { key: 'stats', value: stats }, { key: 'contact', value: cinfo() }].map(r => ({ ...r, updated_at: new Date().toISOString() })));
    say(error ? error.message : 'Published. The live site now uses these settings.', !!error);
  };
}
async function upload(file) {
  if (!file) return null; if (file.size > 10e6) { say('File must be under 10 MB.', 1); return null; }
  const path = `${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`;
  const { error } = await db.storage.from('media').upload(path, file, { contentType: file.type });
  if (error) { say(error.message, 1); return null; } return db.storage.from('media').getPublicUrl(path).data.publicUrl;
}

/* ---------- content modules ---------- */
const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
const kv = t => Object.fromEntries(lines(t).map(l => { const i = l.indexOf(':'); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : null; }).filter(Boolean));
async function content(m, table) {
  const sec = CONTENT.find(c => c[0] === table)[1], label = CONTENT.find(c => c[0] === table)[2], can = perms[sec];
  const { data, error } = await db.from(table).select('*').order('sort');
  const cats = table === 'products' ? ((await db.from('categories').select('slug,title').order('sort')).data || []) : [];
  m.innerHTML = `<h2>${esc(label)}</h2><p class="msg" id="msg">${error ? esc(error.message) : ''}</p><p class="note">Visibility: public = published, hidden = draft, private = archived.</p><div class="bar"><button class="b" id="new">Add new</button></div>
  <table><tr><th>Title</th><th>${table === 'products' ? 'SKU / Model' : 'Category'}</th><th>Visibility</th><th>Order</th><th></th></tr>${(data || []).map(r => `<tr><td>${esc(r.title?.en)}</td><td>${esc(table === 'products' ? [r.sku, r.model].filter(Boolean).join(' / ') : r.category || r.kind)}</td><td>${esc(r.visibility)}</td><td>${r.sort}</td><td><button class="b s" data-e="${esc(r.id)}">Edit</button> ${can.d ? `<button class="b s" data-x="${esc(r.id)}">Delete</button>` : ''}</td></tr>`).join('')}</table><div id="ed"></div>`;
  const edit = r => {
    r = r || { title: {}, summary: {}, body: {}, seo_title: {}, seo_description: {}, extra: {}, warranty: {}, features: [], specifications: {}, gallery: [], related: [], visibility: 'hidden', sort: 0 };
    const x = r.extra || {}, P = table === 'products', A = table === 'awards', V = table === 'testimonials';
    $('#ed').innerHTML = `<div class="card"><h3 style="margin-top:0">${r.id ? 'Edit' : 'New'} item</h3><form id="f">
    <div class="two"><label>Title (English)<input name="t_en" required value="${esc(r.title.en)}"></label><label>Title (Bangla)<input name="t_bn" value="${esc(r.title.bn)}"></label>
    <label>Summary (English)<textarea name="s_en" rows="2">${esc(r.summary.en)}</textarea></label><label>Summary (Bangla)<textarea name="s_bn" rows="2">${esc(r.summary.bn)}</textarea></label>
    <label>Details (English)<textarea name="b_en" rows="4">${esc(r.body.en)}</textarea></label><label>Details (Bangla)<textarea name="b_bn" rows="4">${esc(r.body.bn)}</textarea></label>
    <label>Slug (web address part)<input name="slug" value="${esc(r.slug)}"></label>
    ${P ? `<label>Category<select name="cat"><option value="">None</option>${cats.map(c => `<option value="${esc(c.slug)}" ${r.category === c.slug ? 'selected' : ''}>${esc(c.title?.en)}</option>`).join('')}</select></label><label>SKU (unique)<input name="sku" value="${esc(r.sku)}"></label><label>Model<input name="model" value="${esc(r.model)}"></label><label>Product type (for filters)<input name="kind" value="${esc(r.kind)}"></label>
    <label class="chk"><input type="checkbox" name="featured" ${r.featured ? 'checked' : ''}> Featured on homepage</label><label>Related product slugs (comma separated)<input name="related" value="${esc((r.related || []).join(', '))}"></label>
    <label>Features (one per line)<textarea name="features" rows="4">${esc((r.features || []).join('\n'))}</textarea></label><label>Specifications (one per line, Label: value)<textarea name="specs" rows="4">${esc(Object.entries(r.specifications || {}).map(([k, v]) => k + ': ' + v).join('\n'))}</textarea></label>
    <label>Warranty (English)<input name="w_en" value="${esc(r.warranty?.en)}"></label><label>Warranty (Bangla)<input name="w_bn" value="${esc(r.warranty?.bn)}"></label>
    <label>Brochure PDF<input name="bro" type="file" accept="application/pdf"></label><label>Brochure URL<input name="bro_url" value="${esc(r.brochure_url)}"></label>
    <label>Add gallery images<input name="gal" type="file" accept="image/*" multiple></label><label>Gallery image URLs (one per line)<textarea name="gal_urls" rows="3">${esc((r.gallery || []).join('\n'))}</textarea></label>`
    : `<label>${A ? 'Type (Certification, Award, Licence)' : V ? 'Customer role or company' : 'Category'}<input name="cat" value="${esc(A ? r.kind : r.category)}"></label>`}
    ${A ? `<label>Issuing organisation<input name="issuer" value="${esc(x.issuer)}"></label><label>Issue date<input name="issued" type="date" value="${esc(x.issued)}"></label><label>Expiry date<input name="expires" type="date" value="${esc(x.expires)}"></label><label>Verification details<input name="verify" value="${esc(x.verify)}"></label>` : ''}
    ${V ? `<label>Rating (1 to 5)<input name="rating" type="number" min="1" max="5" value="${esc(x.rating)}"></label>` : ''}
    <label>Visibility${V ? ' (public = approved)' : ''}<select name="vis">${['public', 'hidden', 'private'].map(v => `<option ${r.visibility === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label>Order<input name="sort" type="number" value="${r.sort}"></label>
    <label>SEO title<input name="seo_t" value="${esc(r.seo_title?.en)}"></label><label>SEO description<input name="seo_d" value="${esc(r.seo_description?.en)}"></label>
    <label>Main image<input name="img" type="file" accept="image/*"></label><label>Current image URL<input name="url" value="${esc(r.image_url)}"></label></div>
    ${P || A || V ? '' : `<label>Extra data (JSON)<textarea name="extra" rows="3">${esc(JSON.stringify(r.extra || {}))}</textarea></label>`}
    <div class="bar"><button class="b">Save</button><button type="button" class="b s" id="cx">Cancel</button></div></form></div>`;
    $('#cx').onclick = () => $('#ed').innerHTML = '';
    $('#f').onsubmit = async ev => { ev.preventDefault(); const f = new FormData(ev.target), btn = $('button.b', ev.target); btn.disabled = true;
      let url = f.get('url') || null; const file = f.get('img'); if (file && file.size) { url = await upload(file); if (!url) { btn.disabled = false; return; } }
      const row = { slug: f.get('slug') || null, title: { en: f.get('t_en'), bn: f.get('t_bn') }, summary: { en: f.get('s_en'), bn: f.get('s_bn') }, body: { en: f.get('b_en'), bn: f.get('b_bn') }, seo_title: { en: f.get('seo_t') }, seo_description: { en: f.get('seo_d') }, image_url: url, visibility: f.get('vis'), sort: +f.get('sort') || 0, updated_at: new Date().toISOString() };
      if (P) {
        let bro = f.get('bro_url') || null; const bf = f.get('bro'); if (bf && bf.size) { bro = await upload(bf); if (!bro) { btn.disabled = false; return; } }
        const gal = lines(f.get('gal_urls')); for (const g of f.getAll('gal')) if (g && g.size) { const u = await upload(g); if (u) gal.push(u); }
        Object.assign(row, { category: f.get('cat') || null, sku: f.get('sku') || null, model: f.get('model') || null, kind: f.get('kind') || null, featured: !!f.get('featured'), related: String(f.get('related') || '').split(',').map(x => x.trim()).filter(Boolean), features: lines(f.get('features')), specifications: kv(f.get('specs')), warranty: { en: f.get('w_en'), bn: f.get('w_bn') }, brochure_url: bro, gallery: gal });
      } else if (A) Object.assign(row, { kind: f.get('cat') || null, extra: { issuer: f.get('issuer'), issued: f.get('issued'), expires: f.get('expires'), verify: f.get('verify') } });
      else if (V) Object.assign(row, { category: f.get('cat') || null, extra: { rating: +f.get('rating') || null } });
      else { let extra; try { extra = JSON.parse(f.get('extra') || '{}'); } catch { say('Extra data is not valid JSON.', 1); btn.disabled = false; return; } Object.assign(row, { category: f.get('cat') || null, extra }); }
      const { error } = r.id ? await db.from(table).update(row).eq('id', r.id) : await db.from(table).insert(row); if (error) { say(error.message, 1); btn.disabled = false; } else content(m, table); };
  };
  $('#new').onclick = () => edit(); $$('[data-e]').forEach(b => b.onclick = () => edit(data.find(r => r.id === b.dataset.e)));
  $$('[data-x]').forEach(b => b.onclick = async () => { if (!confirm('Delete this item permanently?')) return; const { error } = await db.from(table).delete().eq('id', b.dataset.x); error ? say(error.message, 1) : content(m, table); });
}

/* ---------- leads and enquiries ---------- */
const STATUSES = ['new', 'under_review', 'contacted', 'quotation_prepared', 'negotiation', 'converted', 'lost'], pretty = x => x.replace(/_/g, ' ');
const csvCell = v => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
async function enquiries(m, F = {}) {
  const { data, error } = await db.from('enquiries').select('*').order('created_at', { ascending: false }).limit(500);
  const q = (F.q || '').toLowerCase(), rows = (data || []).filter(r => (!F.s || r.status === F.s) && (!F.k || r.kind === F.k) && (!q || [r.reference_no, r.name, r.company, r.email, r.phone, r.product].join(' ').toLowerCase().includes(q)));
  m.innerHTML = `<h2>Leads and enquiries</h2><p class="msg" id="msg">${error ? esc(error.message) : ''}</p>
  <div class="bar"><input id="lq" placeholder="Search reference, name, phone, product" value="${esc(F.q || '')}" style="max-width:320px"><select id="ls" style="width:auto"><option value="">All statuses</option>${STATUSES.map(x => `<option value="${x}" ${F.s === x ? 'selected' : ''}>${pretty(x)}</option>`).join('')}</select>
  <select id="lk" style="width:auto"><option value="">All types</option>${['quote', 'bulk', 'custom', 'dealer', 'distributor', 'export', 'consultation', 'aftersales', 'catalogue', 'enquiry', 'booking', 'service'].map(x => `<option ${F.k === x ? 'selected' : ''}>${x}</option>`).join('')}</select><button class="b s" id="csv">Export CSV</button></div>
  <p class="note">${rows.length} shown</p><table><tr><th>Ref</th><th>Date</th><th>Name</th><th>Contact</th><th>Product</th><th>Type</th><th>Priority</th><th>Status</th><th></th></tr>${rows.map(r => `<tr><td>${esc(r.reference_no)}${r.duplicate_of ? ' <small>(possible duplicate)</small>' : ''}</td><td>${esc(new Date(r.created_at).toLocaleDateString())}</td><td>${esc(r.name)}<br><small>${esc(r.company)}</small></td><td>${esc(r.email || r.phone || r.contact)}</td><td>${esc(r.product)} ${esc(r.model)}</td><td>${esc(r.kind)}</td><td>${esc(r.priority)}</td><td>${esc(pretty(r.status))}</td><td><button class="b s" data-o="${esc(r.id)}">Open</button></td></tr>`).join('')}</table><div id="ld"></div>`;
  const re = () => enquiries(m, { q: $('#lq').value, s: $('#ls').value, k: $('#lk').value });
  $('#lq').onchange = re; $('#ls').onchange = re; $('#lk').onchange = re;
  $('#csv').onclick = () => { const cols = ['reference_no', 'created_at', 'kind', 'status', 'priority', 'name', 'company', 'email', 'phone', 'country', 'city', 'product', 'model', 'quantity', 'enquiry_type', 'contact_method', 'source', 'message']; const t = [cols.join(',')].concat(rows.map(r => cols.map(c => csvCell(r[c])).join(','))).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'leads-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click(); };
  $$('[data-o]').forEach(b => b.onclick = async () => {
    const r = data.find(x => x.id === b.dataset.o), notes = (await db.from('lead_notes').select('*').eq('enquiry_id', r.id).order('created_at')).data || [];
    const staff = me.role === 'owner' ? ((await db.rpc('list_staff')).data || []) : [];
    $('#ld').innerHTML = `<div class="card"><h3 style="margin-top:0">${esc(r.reference_no)} · ${esc(r.name)}</h3><p>${esc([r.company, r.email, r.phone, [r.city, r.country].filter(Boolean).join(', ')].filter(Boolean).join(' · '))}<br>${esc(r.product)} ${esc(r.model)} · Qty ${esc(r.quantity)} · ${esc(r.enquiry_type)} · prefers ${esc(r.contact_method)} · source ${esc(r.source)}</p>
    ${r.preferred_time ? `<p>Preferred time: ${esc(new Date(r.preferred_time).toLocaleString())}</p>` : ''}<p style="white-space:pre-line">${esc(r.message)}</p>${(r.items || []).length ? `<p>Enquiry list: ${esc(r.items.map(i => i.name + (i.model ? ' ' + i.model : '')).join('; '))}</p>` : ''}
    <div class="two"><label>Status<select id="ds">${STATUSES.map(x => `<option value="${x}" ${r.status === x ? 'selected' : ''}>${pretty(x)}</option>`).join('')}</select></label><label>Priority<select id="dp">${['low', 'normal', 'high'].map(x => `<option ${r.priority === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>Follow-up reminder<input id="df" type="datetime-local" value="${r.followup_at ? new Date(new Date(r.followup_at).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ''}"></label>
    ${staff.length ? `<label>Assigned to<select id="da"><option value="">Unassigned</option>${staff.map(s => `<option value="${esc(s.user_id)}" ${r.assigned_to === s.user_id ? 'selected' : ''}>${esc(s.email)}</option>`).join('')}</select></label>` : ''}</div>
    <div class="bar"><button class="b" id="dsave">Save changes</button></div><h3>Notes and history</h3>${notes.map(n => `<p><small>${esc(new Date(n.created_at).toLocaleString())} · ${esc(n.kind)}</small><br>${esc(n.body)}</p>`).join('') || '<p class="note">No notes yet.</p>'}
    <label>Add internal note<textarea id="dn" rows="2" maxlength="4000"></textarea></label><button class="b s" id="dnb">Add note</button></div>`;
    $('#dsave').onclick = async () => { const upd = { status: $('#ds').value, priority: $('#dp').value, followup_at: $('#df').value ? new Date($('#df').value).toISOString() : null, updated_at: new Date().toISOString() }; if ($('#da')) upd.assigned_to = $('#da').value || null;
      const { error } = await db.from('enquiries').update(upd).eq('id', r.id); if (error) return say(error.message, 1);
      if (upd.status !== r.status) await db.from('lead_notes').insert({ enquiry_id: r.id, kind: 'activity', body: `Status changed from ${pretty(r.status)} to ${pretty(upd.status)}` }); enquiries(m, F); };
    $('#dnb').onclick = async () => { const t = $('#dn').value.trim(); if (!t) return; const { error } = await db.from('lead_notes').insert({ enquiry_id: r.id, author: me.user_id, body: t }); error ? say(error.message, 1) : b.click(); };
    $('#ld').scrollIntoView({ behavior: 'smooth' }); });
}

/* ---------- owner / leadership page ---------- */
async function leadership(m) {
  const { data: row } = await db.from('leadership').select('*').eq('id', 1).maybeSingle(), d = (row && row.data) || {}, g = (k, l) => (d[k] || {})[l] || '';
  m.innerHTML = `<h2>Owner / Leadership page</h2><p class="msg" id="msg"></p><p class="note">Shown only on the separate /leadership page. It never appears in the homepage hero.</p><form id="f"><div class="two">
  <label>Name<input name="name" value="${esc(d.name)}"></label><label>Visibility<select name="vis">${['hidden', 'public', 'private'].map(v => `<option ${(row?.visibility || 'hidden') === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
  <label>Title (English)<input name="ti_en" value="${esc(g('title', 'en'))}"></label><label>Title (Bangla)<input name="ti_bn" value="${esc(g('title', 'bn'))}"></label>
  ${['bio:Biography', 'message:Message from the owner', 'vision:Vision', 'mission:Mission', 'philosophy:Leadership philosophy'].map(x => { const [k, l] = x.split(':'); return `<label>${l} (English)<textarea name="${k}_en" rows="4">${esc(g(k, 'en'))}</textarea></label><label>${l} (Bangla)<textarea name="${k}_bn" rows="4">${esc(g(k, 'bn'))}</textarea></label>`; }).join('')}
  <label>Portrait photo<input name="photo_f" type="file" accept="image/*"></label><label>Portrait URL<input name="photo" value="${esc(d.photo)}"></label><label>Video file (MP4)<input name="video_f" type="file" accept="video/mp4"></label><label>Video URL<input name="video" value="${esc(d.video)}"></label></div>
  <label>Official links (one per line: Label | https://...)<textarea name="links" rows="3">${esc((d.links || []).map(l => l.label + ' | ' + l.url).join('\n'))}</textarea></label>
  <label>Milestones (one per line: Year | English text | Bangla text)<textarea name="tl" rows="6">${esc((d.timeline || []).map(t => [t.year, t.text?.en, t.text?.bn].filter(x => x != null).join(' | ')).join('\n'))}</textarea></label>
  <div class="bar"><button class="b">Save</button></div></form>`;
  $('#f').onsubmit = async ev => { ev.preventDefault(); const f = new FormData(ev.target); let photo = f.get('photo') || '', video = f.get('video') || '';
    const pf = f.get('photo_f'); if (pf && pf.size) { photo = await upload(pf); if (!photo) return; } const vf = f.get('video_f'); if (vf && vf.size) { video = await upload(vf); if (!video) return; }
    const two = k => ({ en: f.get(k + '_en'), bn: f.get(k + '_bn') });
    const data2 = { name: f.get('name'), title: two('ti'), bio: two('bio'), message: two('message'), vision: two('vision'), mission: two('mission'), philosophy: two('philosophy'), photo, video,
      links: lines(f.get('links')).map(l => { const [a, ...b] = l.split('|'); return { label: a.trim(), url: b.join('|').trim() }; }), timeline: lines(f.get('tl')).map(l => { const [y, e, bn] = l.split('|').map(x => x.trim()); return { year: y, text: { en: e || '', bn: bn || '' } }; }) };
    const { error } = await db.from('leadership').upsert({ id: 1, data: data2, visibility: f.get('vis'), updated_at: new Date().toISOString() }); say(error ? error.message : 'Saved.', !!error); };
}

/* ---------- team (owner only) ---------- */
async function team(m) {
  const { data, error } = await db.rpc('list_staff');
  m.innerHTML = `<h2>Team and permissions</h2><p class="msg" id="msg">${error ? esc(error.message) : ''}</p><p>Invite a person from Supabase Auth, then set their role and permissions here. Every permission is also enforced by the database.</p>
  <table><tr><th>Email</th><th>Role</th><th>Status</th><th>Expires</th><th>Permissions</th><th></th></tr>${(data || []).map(s => `<tr><td>${esc(s.email)}</td><td>${esc(s.role)}</td><td>${s.active ? 'Active' : 'Suspended'}</td><td>${s.expires_at ? esc(new Date(s.expires_at).toLocaleDateString()) : 'Never'}</td><td>${esc(s.perms.map(p => p.section + (p.can_delete ? ' (edit+delete)' : ' (edit)')).join(', '))}</td><td><button class="b s" data-e="${esc(s.user_id)}">Edit</button></td></tr>`).join('')}</table>
  <div class="card"><h3 style="margin-top:0">Add or update a team member</h3><form id="f"><div class="two"><label>Email<input name="email" type="email" required></label><label>Role<select name="role">${Object.keys(PRESETS).map(r => `<option>${r}</option>`).join('')}</select></label><label>Permission preset<button type="button" class="b s" id="pre">Apply role preset</button></label>
  <label>Access expires (optional)<input name="exp" type="date"></label><label class="chk"><input type="checkbox" name="active" checked> Active (untick to suspend)</label></div>
  <h3>Permissions per section</h3><table>${SECTIONS.map(s => `<tr><td>${s}</td><td><label class="chk"><input type="radio" name="p_${s}" value="" checked> None</label></td><td><label class="chk"><input type="radio" name="p_${s}" value="e"> Edit</label></td><td><label class="chk"><input type="radio" name="p_${s}" value="d"> Edit and delete</label></td></tr>`).join('')}</table>
  <div class="bar"><button class="b">Save member</button></div></form></div>`;
  $$('[data-e]').forEach(b => b.onclick = () => { const s = data.find(x => x.user_id === b.dataset.e), f = $('#f'); f.email.value = s.email; f.role.value = s.role; f.active.checked = s.active; f.exp.value = s.expires_at ? s.expires_at.slice(0, 10) : ''; SECTIONS.forEach(x => { const p = s.perms.find(q => q.section === x); f['p_' + x].value = p ? (p.can_delete ? 'd' : 'e') : ''; }); f.scrollIntoView({ behavior: 'smooth' }); });
  $('#pre').onclick = () => { const f = $('#f'), p = PRESETS[f.role.value] || {}; SECTIONS.forEach(x => { f['p_' + x].value = p.all || p[x] || ''; }); };
  $('#f').onsubmit = async ev => { ev.preventDefault(); const f = ev.target, perms2 = SECTIONS.filter(s => f['p_' + s].value).map(s => ({ section: s, can_edit: true, can_delete: f['p_' + s].value === 'd' }));
    const { error } = await db.rpc('set_staff_by_email', { p_email: f.email.value, p_role: f.role.value, p_active: f.active.checked, p_expires: f.exp.value ? new Date(f.exp.value + 'T23:59:59').toISOString() : null, p_perms: perms2 }); error ? say(error.message, 1) : team(m); };
}
async function log(m) {
  const { data, error } = await db.from('activity_log').select('*').order('at', { ascending: false }).limit(100);
  m.innerHTML = `<h2>Activity</h2><p class="msg">${error ? esc(error.message) : ''}</p><table><tr><th>When</th><th>User</th><th>Action</th><th>Table</th></tr>${(data || []).map(r => `<tr><td>${esc(new Date(r.at).toLocaleString())}</td><td>${esc((r.user_id || 'visitor').slice(0, 8))}</td><td>${esc(r.action)}</td><td>${esc(r.table_name)}</td></tr>`).join('')}</table>`;
}
db.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') boot(); });
boot();
