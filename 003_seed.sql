insert into public.site_settings(key,value) values
('design','{"animations":true,"duration":0.8,"easing":"smooth","accent":"#0b6fa4","headingFont":"Fraunces"}'),
('sections','[{"id":"about","visible":true,"anim":"rise"},{"id":"products","visible":true,"anim":"rise"},{"id":"projects","visible":true,"anim":"rise"},{"id":"trust","visible":true,"anim":"rise"},{"id":"contact","visible":true,"anim":"rise"}]'),
('stats','[{"n":12400,"l":{"en":"Dispensers installed"}},{"n":860,"l":{"en":"Business clients"}},{"n":14,"l":{"en":"Years of service"}}]');
-- Sample content is placeholder. Replace it from the admin panel.
insert into public.products(slug,category,title,summary,visibility,sort,extra) values
('countertop-compact','Home','{"en":"Countertop Compact"}','{"en":"Hot and cold filtered water for kitchens and small offices."}','public',1,'{"specs":{"Water":"Hot and cold","Filtration":"5-stage"}}'),
('floor-standing-pro','Office','{"en":"Floor-Standing Pro"}','{"en":"High-volume dispenser for teams of 50 or more."}','public',2,'{"specs":{"Filtration":"UV and carbon"}}'),
('plumbed-in-series','Industrial','{"en":"Plumbed-In Series"}','{"en":"Mains-fed units for factories, hotels and campuses."}','public',3,'{"specs":{"Supply":"Mains-fed","Service":"Quarterly plan"}}');
insert into public.projects(slug,category,title,summary,visibility,sort) values
('hotel-group','Hospitality','{"en":"Hotel group, 6 sites"}','{"en":"Lobby and kitchen dispensers with monthly servicing."}','public',1),
('university-campus','Education','{"en":"University campus"}','{"en":"140 refill points across 9 buildings."}','public',2);
insert into public.awards(slug,kind,title,summary,visibility,sort) values
('iso-9001','Certification','{"en":"ISO 9001"}','{"en":"Quality management system."}','public',1),
('service-award','Award','{"en":"Service Excellence Award"}','{"en":"Regional winner for customer care."}','public',2);
