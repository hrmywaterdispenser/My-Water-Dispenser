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

## What is included
Public site: cinematic hero (animated water, or your own image/video), scroll-driven text and image reveals, product catalogue with search, filters, comparison and enquiry list, product finder, blog, CMS pages (manufacturing, FAQ, global presence, downloads and any new page), quote and business forms with reference numbers and tracking, customer and partner portal (/portal), separate /leadership page, English, Bangla, Chinese and Arabic (RTL).
Admin: dashboard (live counts), brand (name, logo, favicon), hero media, 20 fonts, colours, text size (minimum 20px), every public text editable, sections order/visibility/position, draft and publish, page builder with blocks, media library with delete and replace, products, certifications, reviews with approval, blog with scheduling, leads pipeline with CSV export, dealer and distributor approvals, partner documents, team roles and per-section permissions, activity log.
Images are resized to 1920 px and saved as WebP on upload.

## Needs you
- Real content: products, specifications, photos, certificates, FAQ, manufacturing text. Nothing was invented.
- Chinese and Arabic UI texts are machine-written drafts. Review them in Admin > Site text.
- sitemap.xml contains YOUR-DOMAIN. Replace it with your real domain.
- Email notifications need an email provider account and key (for example Resend). Not set up.
- Supabase dashboard: turn on leaked password protection; set the site URL under Authentication > URL Configuration.

## Not built yet
Email and WhatsApp automation, online payments, visitor analytics beyond an optional Google Analytics ID, Smart Product Finder rules beyond the six categories, backup automation.

## Design references
Section structure (info bar, services, product categories, three-step process, clients, reviews, news, footer) follows common patterns on water-treatment company sites such as srwatertechbd.com. No text, images or brand assets were copied. Motion ideas (staggered reveals, subtle hover lifts, count-up figures) are general techniques; MotionSites.ai templates are paid prompts and none were used.
