import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
const db = createClient(SUPABASE_URL, SUPABASE_KEY);
const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = (m, bad) => { const e = $('#msg'); if (e) { e.textContent = m; e.className = 'msg' + (bad ? ' err' : ''); } };
const CONTENT = [['products', 'products', 'Products'], ['categories', 'products', 'Categories'], ['projects', 'projects', 'Projects and case studies'], ['awards', 'awards', 'Awards, certifications, licences'], ['partners', 'partners', 'Clients and partners'], ['testimonials', 'testimonials', 'Reviews and testimonials'], ['news', 'news', 'News and announcements']];
const SECTIONS = ['products', 'projects', 'awards', 'partners', 'testimonials', 'news', 'enquiries', 'settings', 'media'];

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
  if (perms.enquiries) tabs.push(['enquiries', 'Enquiries and bookings']);
  if (me.role === 'owner') tabs.push(['team', 'Team and permissions'], ['log', 'Activity']);
  if (!tabs.find(t => t[0] === tab)) tab = tabs[0]?.[0];
  app.innerHTML = `<div class="layout"><aside><b>My Water Dispenser &amp; Co.</b>${tabs.map(t => `<button data-t="${esc(t[0])}" aria-current="${t[0] === tab}">${esc(t[1])}</button>`).join('')}<hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><button id="out">Sign out</button></aside><main id="main"></main></div>`;
  $$('aside [data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; dash(user); });
  $('#out').onclick = async () => { await db.auth.signOut(); boot(); };
  const m = $('#main'); if (tab === 'design') design(m); else if (tab?.startsWith('c:')) content(m, tab.slice(2)); else if (tab === 'enquiries') enquiries(m); else if (tab === 'team') team(m); else if (tab === 'log') log(m);
}

/* ---------- design and animation ---------- */
async function design(m) {
  const { data } = await db.from('site_settings').select('*'); const S = Object.fromEntries((data || []).map(r => [r.key, r.value]));
  const D = { animations: true, duration: .8, easing: 'smooth', accent: '#0a5c8f', headingFont: 'Inter', stagger: .08, heroImage: '', ...(S.design || {}) };
  let secs = S.sections || ['services', 'categories', 'products', 'process', 'projects', 'trust', 'reviews', 'news', 'contact'].map(id => ({ id, visible: true, anim: 'rise' })), stats = S.stats || [], contactInfo = S.contact || {};
  m.innerHTML = `<h2>Design and animation</h2><p class="msg" id="msg"></p><div class="design"><div>
  <label class="chk"><input type="checkbox" id="an" ${D.animations ? 'checked' : ''}> Animations on</label>
  <label>Duration (seconds)<input id="du" type="number" min=".2" max="2" step=".1" value="${D.duration}"></label>
  <label>Stagger between items (seconds)<input id="st" type="number" min="0" max=".4" step=".02" value="${D.stagger}"></label>
  <label>Easing<select id="ea">${['smooth', 'spring', 'linear'].map(x => `<option ${D.easing === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
  <label>Accent colour<input id="ac" type="color" value="${D.accent}"></label>
  <label>Heading font<select id="hf">${['Inter', 'Manrope', 'Fraunces'].map(x => `<option ${D.headingFont === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
  <label>Hero banner image (optional)<input id="hi" type="file" accept="image/*"></label>
  <h3>Sections</h3><div id="sl"></div>
  <h3>Contact details</h3><label>Phone<input id="cp" value="${esc(contactInfo.phone)}"></label><label>Email<input id="ce" value="${esc(contactInfo.email)}"></label><label>Address<input id="ca" value="${esc(contactInfo.address)}"></label><label>Working hours<input id="ch" value="${esc(contactInfo.hours)}"></label><h3>Key figures (JSON, optional)</h3><textarea id="stx" rows="5">${esc(JSON.stringify(stats, null, 1))}</textarea>
  <div class="bar"><button class="b" id="pub">Publish changes</button><button class="b s" id="rp">Replay animations</button></div></div>
  <div class="prev"><div class="bar"><button class="b s" data-w="100%">Desktop</button><button class="b s" data-w="820px">Tablet</button><button class="b s" data-w="390px">Mobile</button></div><iframe id="fr" src="./index.html" title="Preview"></iframe></div></div>`;
  const fr = $('#fr'), send = (type, value) => fr.contentWindow?.postMessage({ type, value }, location.origin);
  const cinfo = () => ({ phone: $('#cp').value.trim(), email: $('#ce').value.trim(), address: $('#ca').value.trim(), hours: $('#ch').value.trim() });
  fr.onload = () => { send('design', D); send('sections', secs); send('contact', cinfo()); };
  ['cp', 'ce', 'ca', 'ch'].forEach(i => $('#' + i).oninput = () => send('contact', cinfo()));
  const sync = () => { D.animations = $('#an').checked; D.duration = +$('#du').value; D.stagger = +$('#st').value; D.easing = $('#ea').value; D.accent = $('#ac').value; D.headingFont = $('#hf').value; send('design', D); };
  ['an', 'du', 'st', 'ea', 'ac', 'hf'].forEach(i => $('#' + i).oninput = sync);
  $$('[data-w]').forEach(b => b.onclick = () => fr.style.width = b.dataset.w);
  $('#rp').onclick = () => send('replay');
  $('#hi').onchange = async e => { const url = await upload(e.target.files[0]); if (url) { D.heroImage = url; send('design', D); say('Hero image uploaded. Publish to save.'); } };
  const list = () => { $('#sl').innerHTML = secs.map((s, i) => `<div class="bar" style="margin:4px 0"><label class="chk"><input type="checkbox" data-v="${i}" ${s.visible !== false ? 'checked' : ''}> ${esc(s.id)}</label><select data-a="${i}" aria-label="Animation for ${esc(s.id)}">${['rise', 'zoom', 'slide', 'fade'].map(x => `<option ${s.anim === x ? 'selected' : ''}>${x}</option>`).join('')}</select><button class="b s" data-u="${i}" aria-label="Move up">↑</button><button class="b s" data-d="${i}" aria-label="Move down">↓</button></div>`).join('');
    $$('[data-v]').forEach(e => e.onchange = () => { secs[+e.dataset.v].visible = e.checked; send('sections', secs); });
    $$('[data-a]').forEach(e => e.onchange = () => { secs[+e.dataset.a].anim = e.value; send('sections', secs); });
    $$('[data-u]').forEach(e => e.onclick = () => mv(+e.dataset.u, -1)); $$('[data-d]').forEach(e => e.onclick = () => mv(+e.dataset.d, 1)); };
  const mv = (i, k) => { const j = i + k; if (j < 0 || j >= secs.length) return; [secs[i], secs[j]] = [secs[j], secs[i]]; list(); send('sections', secs); }; list();
  $('#pub').onclick = async () => {
    try { stats = JSON.parse($('#stx').value); } catch { say('Statistics JSON is not valid.', 1); return; }
    const { error } = await db.from('site_settings').upsert([{ key: 'design', value: D }, { key: 'sections', value: secs }, { key: 'stats', value: stats }, { key: 'contact', value: cinfo() }].map(r => ({ ...r, updated_at: new Date().toISOString() })));
    say(error ? error.message : 'Published. The live site now uses these settings.', !!error);
  };
}
async function upload(file) {
  if (!file) return null; if (file.size > 5e6) { say('Image must be under 5 MB.', 1); return null; }
  const path = `${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`;
  const { error } = await db.storage.from('media').upload(path, file, { contentType: file.type });
  if (error) { say(error.message, 1); return null; } return db.storage.from('media').getPublicUrl(path).data.publicUrl;
}

/* ---------- content modules ---------- */
async function content(m, table) {
  const sec = CONTENT.find(c => c[0] === table)[1], label = CONTENT.find(c => c[0] === table)[2], can = perms[sec];
  const { data, error } = await db.from(table).select('*').order('sort');
  m.innerHTML = `<h2>${esc(label)}</h2><p class="msg" id="msg">${error ? esc(error.message) : ''}</p><div class="bar"><button class="b" id="new">Add new</button></div>
  <table><tr><th>Title</th><th>Category</th><th>Visibility</th><th>Order</th><th></th></tr>${(data || []).map(r => `<tr><td>${esc(r.title?.en)}</td><td>${esc(r.category || r.kind)}</td><td>${esc(r.visibility)}</td><td>${r.sort}</td><td><button class="b s" data-e="${esc(r.id)}">Edit</button> ${can.d ? `<button class="b s" data-x="${esc(r.id)}">Delete</button>` : ''}</td></tr>`).join('')}</table><div id="ed"></div>`;
  const edit = r => {
    r = r || { title: {}, summary: {}, body: {}, seo_title: {}, seo_description: {}, extra: {}, visibility: 'hidden', sort: 0 };
    $('#ed').innerHTML = `<div class="card"><h3 style="margin-top:0">${r.id ? 'Edit' : 'New'} item</h3><form id="f">
    <div class="two"><label>Title (English)<input name="t_en" required value="${esc(r.title.en)}"></label><label>Title (Bangla)<input name="t_bn" value="${esc(r.title.bn)}"></label>
    <label>Summary (English)<textarea name="s_en" rows="2">${esc(r.summary.en)}</textarea></label><label>Summary (Bangla)<textarea name="s_bn" rows="2">${esc(r.summary.bn)}</textarea></label>
    <label>Details (English)<textarea name="b_en" rows="4">${esc(r.body.en)}</textarea></label><label>Details (Bangla)<textarea name="b_bn" rows="4">${esc(r.body.bn)}</textarea></label>
    <label>Slug<input name="slug" value="${esc(r.slug)}"></label><label>Category or kind<input name="cat" value="${esc(r.category || r.kind)}"></label>
    <label>Visibility<select name="vis">${['public', 'hidden', 'private'].map(v => `<option ${r.visibility === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label>Order<input name="sort" type="number" value="${r.sort}"></label>
    <label>SEO title<input name="seo_t" value="${esc(r.seo_title?.en)}"></label><label>SEO description<input name="seo_d" value="${esc(r.seo_description?.en)}"></label>
    <label>Image<input name="img" type="file" accept="image/*"></label><label>Current image URL<input name="url" value="${esc(r.image_url)}"></label></div>
    <label>Extra data (JSON, for example specs)<textarea name="extra" rows="3">${esc(JSON.stringify(r.extra || {}))}</textarea></label>
    <div class="bar"><button class="b">Save</button><button type="button" class="b s" id="cx">Cancel</button></div></form></div>`;
    $('#cx').onclick = () => $('#ed').innerHTML = '';
    $('#f').onsubmit = async ev => { ev.preventDefault(); const f = new FormData(ev.target); let extra; try { extra = JSON.parse(f.get('extra') || '{}'); } catch { say('Extra data is not valid JSON.', 1); return; }
      let url = f.get('url') || null; const file = f.get('img'); if (file && file.size) { url = await upload(file); if (!url) return; }
      const row = { slug: f.get('slug') || null, category: f.get('cat') || null, title: { en: f.get('t_en'), bn: f.get('t_bn') }, summary: { en: f.get('s_en'), bn: f.get('s_bn') }, body: { en: f.get('b_en'), bn: f.get('b_bn') }, seo_title: { en: f.get('seo_t') }, seo_description: { en: f.get('seo_d') }, image_url: url, visibility: f.get('vis'), sort: +f.get('sort') || 0, extra, updated_at: new Date().toISOString() };
      const { error } = r.id ? await db.from(table).update(row).eq('id', r.id) : await db.from(table).insert(row); error ? say(error.message, 1) : content(m, table); };
  };
  $('#new').onclick = () => edit(); $$('[data-e]').forEach(b => b.onclick = () => edit(data.find(r => r.id === b.dataset.e)));
  $$('[data-x]').forEach(b => b.onclick = async () => { if (!confirm('Delete this item permanently?')) return; const { error } = await db.from(table).delete().eq('id', b.dataset.x); error ? say(error.message, 1) : content(m, table); });
}

/* ---------- enquiries ---------- */
async function enquiries(m) {
  const { data, error } = await db.from('enquiries').select('*').order('created_at', { ascending: false }).limit(200);
  m.innerHTML = `<h2>Enquiries and bookings</h2><p class="msg" id="msg">${error ? esc(error.message) : ''}</p><table><tr><th>Date</th><th>Name</th><th>Contact</th><th>Interest</th><th>Message</th><th>Status</th><th></th></tr>${(data || []).map(r => `<tr><td>${esc(new Date(r.created_at).toLocaleString())}</td><td>${esc(r.name)}</td><td>${esc(r.contact)}</td><td>${esc(r.interest)}</td><td>${esc(r.message)}</td><td><select data-s="${esc(r.id)}">${['new', 'in_progress', 'done', 'spam'].map(x => `<option ${r.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select></td><td>${perms.enquiries.d ? `<button class="b s" data-x="${esc(r.id)}">Delete</button>` : ''}</td></tr>`).join('')}</table>`;
  $$('[data-s]').forEach(s => s.onchange = async () => { const { error } = await db.from('enquiries').update({ status: s.value }).eq('id', s.dataset.s); say(error ? error.message : 'Updated.', !!error); });
  $$('[data-x]').forEach(b => b.onclick = async () => { if (!confirm('Delete this enquiry?')) return; const { error } = await db.from('enquiries').delete().eq('id', b.dataset.x); error ? say(error.message, 1) : enquiries(m); });
}

/* ---------- team (owner only) ---------- */
async function team(m) {
  const { data, error } = await db.rpc('list_staff');
  m.innerHTML = `<h2>Team and permissions</h2><p class="msg" id="msg">${error ? esc(error.message) : ''}</p><p>Invite a person from Supabase Auth, then set their role and permissions here. Every permission is also enforced by the database.</p>
  <table><tr><th>Email</th><th>Role</th><th>Status</th><th>Expires</th><th>Permissions</th><th></th></tr>${(data || []).map(s => `<tr><td>${esc(s.email)}</td><td>${esc(s.role)}</td><td>${s.active ? 'Active' : 'Suspended'}</td><td>${s.expires_at ? esc(new Date(s.expires_at).toLocaleDateString()) : 'Never'}</td><td>${esc(s.perms.map(p => p.section + (p.can_delete ? ' (edit+delete)' : ' (edit)')).join(', '))}</td><td><button class="b s" data-e="${esc(s.user_id)}">Edit</button></td></tr>`).join('')}</table>
  <div class="card"><h3 style="margin-top:0">Add or update a team member</h3><form id="f"><div class="two"><label>Email<input name="email" type="email" required></label><label>Role<select name="role"><option>moderator</option><option>owner</option></select></label>
  <label>Access expires (optional)<input name="exp" type="date"></label><label class="chk"><input type="checkbox" name="active" checked> Active (untick to suspend)</label></div>
  <h3>Permissions per section</h3><table>${SECTIONS.map(s => `<tr><td>${s}</td><td><label class="chk"><input type="radio" name="p_${s}" value="" checked> None</label></td><td><label class="chk"><input type="radio" name="p_${s}" value="e"> Edit</label></td><td><label class="chk"><input type="radio" name="p_${s}" value="d"> Edit and delete</label></td></tr>`).join('')}</table>
  <div class="bar"><button class="b">Save member</button></div></form></div>`;
  $$('[data-e]').forEach(b => b.onclick = () => { const s = data.find(x => x.user_id === b.dataset.e), f = $('#f'); f.email.value = s.email; f.role.value = s.role; f.active.checked = s.active; f.exp.value = s.expires_at ? s.expires_at.slice(0, 10) : ''; SECTIONS.forEach(x => { const p = s.perms.find(q => q.section === x); f['p_' + x].value = p ? (p.can_delete ? 'd' : 'e') : ''; }); f.scrollIntoView({ behavior: 'smooth' }); });
  $('#f').onsubmit = async ev => { ev.preventDefault(); const f = ev.target, perms2 = SECTIONS.filter(s => f['p_' + s].value).map(s => ({ section: s, can_edit: true, can_delete: f['p_' + s].value === 'd' }));
    const { error } = await db.rpc('set_staff_by_email', { p_email: f.email.value, p_role: f.role.value, p_active: f.active.checked, p_expires: f.exp.value ? new Date(f.exp.value + 'T23:59:59').toISOString() : null, p_perms: perms2 }); error ? say(error.message, 1) : team(m); };
}
async function log(m) {
  const { data, error } = await db.from('activity_log').select('*').order('at', { ascending: false }).limit(100);
  m.innerHTML = `<h2>Activity</h2><p class="msg">${error ? esc(error.message) : ''}</p><table><tr><th>When</th><th>User</th><th>Action</th><th>Table</th></tr>${(data || []).map(r => `<tr><td>${esc(new Date(r.at).toLocaleString())}</td><td>${esc((r.user_id || 'visitor').slice(0, 8))}</td><td>${esc(r.action)}</td><td>${esc(r.table_name)}</td></tr>`).join('')}</table>`;
}
db.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') boot(); });
boot();
