-- Neutral starter data. Add real products, projects and certifications from the admin panel.
insert into public.categories(slug,title,summary,visibility,sort) values
('household','{"en":"Household dispensers","bn":"গৃহস্থালি ডিসপেনসার"}','{"en":"Countertop and wall-mounted units for homes."}','public',1),
('commercial','{"en":"Commercial dispensers"}','{"en":"Floor-standing, high-capacity units for offices and shops."}','public',2),
('industrial','{"en":"Industrial systems"}','{"en":"Plumbed-in systems for factories and large facilities."}','public',3),
('accessories','{"en":"Filters and accessories"}','{"en":"Genuine filters, membranes and spare parts."}','public',4);
insert into public.site_settings(key,value) values
('design','{"animations":true,"duration":0.7,"easing":"smooth","accent":"#0a5c8f","headingFont":"Inter","stagger":0.08}'),
('sections','[{"id":"services","visible":true,"anim":"rise"},{"id":"categories","visible":true,"anim":"rise"},{"id":"products","visible":true,"anim":"rise"},{"id":"process","visible":true,"anim":"rise"},{"id":"projects","visible":true,"anim":"rise"},{"id":"trust","visible":true,"anim":"rise"},{"id":"reviews","visible":true,"anim":"rise"},{"id":"news","visible":true,"anim":"rise"},{"id":"contact","visible":true,"anim":"rise"}]'),
('stats','[]'),('contact','{"phone":"","email":"","address":"Dhaka, Bangladesh","hours":""}');
