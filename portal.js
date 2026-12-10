import { db, $, $$, esc, safeUrl, T, L, boot } from './common.js';
await boot('portal'); const root = $('#pt');
const STATUS = { new: 'Received', under_review: 'Under review', contacted: 'Contacted', quotation_prepared: 'Quotation prepared', negotiation: 'In discussion', converted: 'Completed', lost: 'Closed' };
const say = (m, bad) => { const n = $('#pm'); if (n) { n.textContent = m; n.className = 'note' + (bad ? ' err' : ''); } };
async function start() { const { data: { session } } = await db.auth.getSession(); session ? home(session.user) : login(); }
function login() {
  root.innerHTML = `<div class="formcard" style="max-width:520px"><div class="chips lt"><button class="chip" id="t1" aria-pressed="true">Sign in</button><button class="chip" id="t2" aria-pressed="false">Create account</button></div><form id="f"><label><span>Email</span><input name="e" type="email" required autocomplete="username"></label><label><span>Password</span><input name="p" type="password" required minlength="8" autocomplete="current-password"></label><button class="btn block" id="go">Sign in</button><p class="note" id="pm" role="status"></p></form></div>`;
  let up = false; const tab = u => { up = u; $('#t1').setAttribute('aria-pressed', !u); $('#t2').setAttribute('aria-pressed', u); $('#go').textContent = u ? 'Create account' : 'Sign in'; };
  $('#t1').onclick = () => tab(false); $('#t2').onclick = () => tab(true);
  $('#f').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target), c = { email: f.get('e'), password: f.get('p') };
    if (up) { const { data, error } = await db.auth.signUp(c); if (error) return say(error.message, 1); if (!data.session) return say('Account created. Please check your email to confirm it, then sign in.'); } else { const { error } = await db.auth.signInWithPassword(c); if (error) return say(error.message, 1); } start(); };
}
async function home(user) {
  root.innerHTML = `<div class="bar" style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><p class="meta">${esc(user.email)}</p><button class="btn ghost sm" id="out">Sign out</button></div><div class="chips lt" style="margin-top:30px"><button class="chip" data-v="e" aria-pressed="true">My enquiries</button><button class="chip" data-v="p" aria-pressed="false">Business partner</button></div><div id="pv"></div>`;
  $('#out').onclick = async () => { await db.auth.signOut(); start(); };
  const show = v => { $$('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); v === 'e' ? enq() : partner(); }; $$('[data-v]').forEach(b => b.onclick = () => show(b.dataset.v)); show('e');
}
async function enq() {
  const { data, error } = await db.from('enquiries').select('reference_no,kind,status,product,created_at,updated_at').order('created_at', { ascending: false });
  $('#pv').innerHTML = error ? `<p class="err">${esc(error.message)}</p>` : (data || []).length ? `<table class="spec"><tr><th>Reference</th><th>Type</th><th>Product</th><th>Status</th><th>Date</th></tr>${data.map(r => `<tr><td>${esc(r.reference_no)}</td><td>${esc(r.kind)}</td><td>${esc(r.product || '')}</td><td>${esc(STATUS[r.status] || r.status)}</td><td>${esc(new Date(r.created_at).toLocaleDateString('en-GB'))}</td></tr>`).join('')}</table>` : `<p class="lead">No enquiries linked to this account yet. Requests you send while signed in appear here. <a href="/business?t=quote"><u>Request a quote</u></a></p>`;
}
async function partner() {
  const { data: orgs } = await db.rpc('my_orgs'), o = (orgs || [])[0], pv = $('#pv');
  if (!o) { pv.innerHTML = `<div class="formcard" style="max-width:620px;margin-top:30px"><h2>Apply as a business partner</h2><form id="pf"><label><span>Company name</span><input name="n" required maxlength="160"></label><label><span>Partnership type</span><select name="t"><option value="dealer">Dealer</option><option value="distributor">Distributor</option></select></label><label><span>Phone</span><input name="ph" maxlength="40"></label><button class="btn block">Submit application</button><p class="note" id="pm" role="status"></p></form></div>`;
    $('#pf').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target), { error } = await db.rpc('apply_partner', { p_name: f.get('n'), p_type: f.get('t'), p_phone: f.get('ph') }); error ? say(error.message, 1) : partner(); }; return; }
  if (o.status !== 'active') { pv.innerHTML = `<p class="lead">${esc(o.name)}: application ${esc(o.status)}. ${o.status === 'pending' ? 'Our team will review it and contact you.' : ''}</p>`; return; }
  const { data: r } = await db.from('partner_resources').select('*').order('created_at', { ascending: false });
  pv.innerHTML = `<h2 style="font-size:44px;margin:40px 0 20px">${esc(o.name)}</h2><p class="meta">${esc(o.type)} · active</p><div class="rows" style="margin-top:30px">${(r || []).filter(x => safeUrl(x.file_url)).map(x => `<div class="row"><span class="tag">${esc(x.kind || 'File')}</span><h3>${esc(L(x.title))}</h3><p><a class="btn ghost sm" href="${esc(x.file_url)}" target="_blank" rel="noopener">Download</a></p></div>`).join('') || '<p class="lead">No partner documents have been published yet.</p>'}</div>`;
}
start();
