# My Water Dispenser & Co. website

Public site and a separate admin panel at `/admin`. No build step. Plain HTML, CSS and JavaScript modules.

```
All files are in one flat folder (no subfolders), so they upload to GitHub correctly from any device.
index.html, site.css, site.js   public website
admin.html, admin.css, admin.js admin panel (open /admin)
config.js                       Supabase URL and publishable key
_headers, wrangler.jsonc, .assetsignore
*.sql                           database schema (already applied)
```

## Backend (already applied to your Supabase project)
Project `cgyghocvwysiyjyckrdg`. The SQL in the `.sql` files was applied there; run it again only on a fresh project.
Security is enforced by the database: every admin write requires an MFA session (aal2) and the right permission.

## Make yourself the owner (one time)
1. Supabase Dashboard > Authentication > Users > Add user. Use your email and a strong password.
2. Supabase Dashboard > Authentication > Sign In / Providers: turn **off** "Allow new users to sign up".
3. SQL Editor, run (replace the email):
```sql
insert into public.staff(user_id, role)
select id, 'owner' from auth.users where email = 'YOUR_EMAIL';
```
4. Open `/admin`, sign in, scan the QR code with an authenticator app, enter the code.

Moderators: invite them in Supabase Auth, then use **Team and permissions** in the admin to set role, per-section edit or edit-plus-delete, suspension and an expiry date.

## Deploy on Cloudflare
Workers & Pages > Create > Import a repository (GitHub). Build command: none. Deploy command: `npx wrangler deploy`. `index.html` must be at the top level of the repo (not inside another folder).
After the first deploy, add your site URL under Supabase > Authentication > URL Configuration.

## Not built yet
Consultation booking calendar, a catalogue PDF manager, visitor analytics, a security-key or recovery-code flow, and edits to news or partner pages on the public site (the admin can manage that content; only products, projects, certifications and stats are shown publicly so far).

## Design references
Inspired by general patterns seen on MotionSites.ai (editorial serif headings, word-by-word hero reveal, scroll reveals, hover image zoom, generous whitespace). No MotionSites template code or assets are used. MotionSites sells templates as paid prompts; check its Terms before reusing any.
