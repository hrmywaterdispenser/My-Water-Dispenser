-- Already applied to the project. Drafts are never public.
drop policy if exists "public read" on public.site_settings;
create policy "public read" on public.site_settings for select to anon, authenticated using (key <> 'draft');
create policy "staff read draft" on public.site_settings for select to authenticated using (key = 'draft' and private.can_edit('settings'));

create table public.pages(
  id uuid primary key default gen_random_uuid(), slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  title jsonb not null default '{}', summary jsonb not null default '{}', blocks jsonb not null default '[]',
  menu_group text check (menu_group in ('company','solutions','support','discover')), image_url text,
  seo_title jsonb not null default '{}', seo_description jsonb not null default '{}',
  visibility text not null default 'hidden' check (visibility in ('public','hidden','private')),
  sort int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.pages enable row level security;
create policy "public read" on public.pages for select to anon, authenticated using (visibility='public');
create policy "staff read" on public.pages for select to authenticated using (private.can_edit('pages'));
create policy "staff insert" on public.pages for insert to authenticated with check (private.can_edit('pages'));
create policy "staff update" on public.pages for update to authenticated using (private.can_edit('pages')) with check (private.can_edit('pages'));
create policy "staff delete" on public.pages for delete to authenticated using (private.can_delete('pages'));
create trigger log_pages after insert or update or delete on public.pages for each row execute function private.log_change();
insert into public.pages(slug,title,menu_group,sort) values
('our-history','{"en":"Our History"}','company',1),('mission-vision','{"en":"Mission & Vision"}','company',2),('manufacturing','{"en":"Manufacturing"}','company',3),
('technical-support','{"en":"Technical Support"}','support',1),('faqs','{"en":"FAQs"}','support',2),('warranty','{"en":"Warranty Information"}','support',3),
('global-presence','{"en":"Global Presence"}','discover',1),('gallery','{"en":"Gallery"}','discover',2),('download-centre','{"en":"Download Centre"}','discover',3);

alter table public.news add column if not exists publish_at timestamptz;
drop policy if exists "public read" on public.news;
create policy "public read" on public.news for select to anon, authenticated using (visibility='public' and (publish_at is null or publish_at <= now()));

alter table public.enquiries add column if not exists user_id uuid references auth.users on delete set null;
create function private.set_enquiry_user() returns trigger language plpgsql security definer set search_path='' as $$ begin new.user_id := (select auth.uid()); return new; end $$;
create trigger enquiry_user before insert on public.enquiries for each row execute function private.set_enquiry_user();
create policy "customers read own" on public.enquiries for select to authenticated using (user_id = (select auth.uid()));

create function private.is_partner() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.org_members m join public.organizations g on g.id=m.org_id
    where m.user_id=(select auth.uid()) and m.active and g.status='active' and g.type in ('dealer','distributor')) $$;
revoke execute on function private.is_partner() from public; grant execute on function private.is_partner() to authenticated;

create table public.partner_resources(
  id uuid primary key default gen_random_uuid(), title jsonb not null default '{}', file_url text, kind text,
  visibility text not null default 'hidden' check (visibility in ('public','hidden','private')), created_at timestamptz not null default now());
alter table public.partner_resources enable row level security;
create policy "partners read" on public.partner_resources for select to authenticated using (visibility='public' and private.is_partner());
create policy "staff read" on public.partner_resources for select to authenticated using (private.can_edit('dealers'));
create policy "staff insert" on public.partner_resources for insert to authenticated with check (private.can_edit('dealers'));
create policy "staff update" on public.partner_resources for update to authenticated using (private.can_edit('dealers')) with check (private.can_edit('dealers'));
create policy "staff delete" on public.partner_resources for delete to authenticated using (private.can_delete('dealers'));

create function public.apply_partner(p_name text, p_type text, p_phone text) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); oid uuid;
begin
  if uid is null then raise exception 'Sign in first'; end if;
  if p_type not in ('dealer','distributor') then raise exception 'Bad type'; end if;
  if length(trim(coalesce(p_name,''))) not between 2 and 160 then raise exception 'Company name required'; end if;
  if exists(select 1 from public.org_members m join public.organizations g on g.id=m.org_id where m.user_id=uid and g.type=p_type and g.status in ('pending','active')) then raise exception 'You already have an application'; end if;
  insert into public.organizations(name,type) values (trim(p_name), p_type) returning id into oid;
  insert into public.org_members(org_id,user_id,role) values (oid, uid, 'owner');
  insert into public.enquiries(kind,name,contact,phone,company,consent,message,reference_no,enquiry_type)
    values (p_type, trim(p_name), coalesce(nullif(trim(p_phone),''),'portal'), nullif(trim(p_phone),''), trim(p_name), true, 'Portal application', 'MW-'||to_char(now(),'YYMM')||'-'||lpad(nextval('public.enquiry_seq')::text,5,'0'), p_type||' partnership');
  return oid;
end $$;
revoke execute on function public.apply_partner(text,text,text) from public, anon; grant execute on function public.apply_partner(text,text,text) to authenticated;
create function public.my_orgs() returns table(id uuid, name text, type text, status text) language sql stable security definer set search_path='' as $$
  select g.id,g.name,g.type,g.status from public.organizations g join public.org_members m on m.org_id=g.id where m.user_id=(select auth.uid()) and m.active $$;
revoke execute on function public.my_orgs() from public, anon; grant execute on function public.my_orgs() to authenticated;
