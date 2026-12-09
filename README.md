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

## Built so far
Public: floating pill navigation with full-screen sitemap menu, home page, product catalogue (categories, search, filters, quick view, details, comparison of up to 4, enquiry list), quote and business forms with reference numbers and a tracking page, separate /leadership page, English and Bangla (Chinese and Arabic switch language and direction, but their text falls back to English until translated).
Admin: design and typography controls (Poiret One, minimum 20px text), sections, products with SKU/specifications/gallery/brochure, certifications, reviews with approval, lead pipeline with notes, priority, follow-up and CSV export, leadership page editor, team roles and per-section permissions.
Database: RLS on every table, MFA required for all admin writes, audit log, organisation tables for future portals.

## Not built yet
Customer and dealer portals (tables only), page builder with draft/preview/publish, translation manager and Chinese/Arabic content, SEO manager (sitemap, schema, redirects), email and WhatsApp notifications, analytics dashboard, manufacturing, FAQ, global presence and downloads pages (shown as "soon" in the menu), recovery codes, backup procedures.

Also in the Supabase dashboard: Authentication > Policies, turn on leaked password protection.

## Design references
Section structure (info bar, services, product categories, three-step process, clients, reviews, news, footer) follows common patterns on water-treatment company sites such as srwatertechbd.com. No text, images or brand assets were copied. Motion ideas (staggered reveals, subtle hover lifts, count-up figures) are general techniques; MotionSites.ai templates are paid prompts and none were used.
