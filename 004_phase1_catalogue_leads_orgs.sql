-- Phase 1: roles, product catalogue fields, lead pipeline, leadership page, organisations. Already applied to the project.
alter table public.staff drop constraint if exists staff_role_check;
alter table public.staff add constraint staff_role_check check (role in ('owner','administrator','moderator','editor','sales','support'));

-- Status mapping for content: public = Published, hidden = Draft, private = Archived.
alter table public.products
  add column if not exists sku text unique, add column if not exists model text,
  add column if not exists features jsonb not null default '[]', add column if not exists specifications jsonb not null default '{}',
  add column if not exists warranty jsonb not null default '{}', add column if not exists brochure_url text,
  add column if not exists gallery jsonb not null default '[]', add column if not exists featured boolean not null default false,
  add column if not exists related jsonb not null default '[]';
create index if not exists products_category_idx on public.products(category);

update public.enquiries set status='under_review' where status='in_progress';
update public.enquiries set status='converted' where status='done';
update public.enquiries set status='lost' where status='spam';
alter table public.enquiries drop constraint if exists enquiries_status_check, drop constraint if exists enquiries_kind_check;
alter table public.enquiries
  add constraint enquiries_status_check check (status in ('new','under_review','contacted','quotation_prepared','negotiation','converted','lost')),
  add constraint enquiries_kind_check check (kind in ('enquiry','booking','service','quote','dealer','distributor','export','consultation','bulk','custom','aftersales','catalogue')),
  add column if not exists reference_no text unique, add column if not exists company text, add column if not exists email text,
  add column if not exists phone text, add column if not exists country text, add column if not exists city text,
  add column if not exists product text, add column if not exists model text, add column if not exists quantity int,
  add column if not exists enquiry_type text, add column if not exists contact_method text,
  add column if not exists consent boolean not null default false, add column if not exists priority text not null default 'normal' check (priority in ('low','normal','high')),
  add column if not exists assigned_to uuid references auth.users on delete set null, add column if not exists source text,
  add column if not exists items jsonb not null default '[]', add column if not exists followup_at timestamptz,
  add column if not exists duplicate_of uuid, add column if not exists updated_at timestamptz not null default now();
create index if not exists enquiries_status_idx on public.enquiries(status, created_at desc);
create sequence if not exists public.enquiry_seq;
drop policy if exists "visitors submit" on public.enquiries;

create table public.lead_notes(
  id uuid primary key default gen_random_uuid(), enquiry_id uuid not null references public.enquiries on delete cascade,
  author uuid, kind text not null default 'note' check (kind in ('note','activity')), body text not null check (length(body)<=4000),
  created_at timestamptz not null default now());
create index on public.lead_notes(enquiry_id);
alter table public.lead_notes enable row level security;
create policy "staff read" on public.lead_notes for select to authenticated using (private.can_edit('enquiries'));
create policy "staff insert" on public.lead_notes for insert to authenticated with check (private.can_edit('enquiries'));
create policy "staff delete" on public.lead_notes for delete to authenticated using (private.can_delete('enquiries'));

create function public.submit_enquiry(p jsonb) returns text language plpgsql security definer set search_path='' as $$
declare ref text; dup uuid; em text := nullif(lower(trim(p->>'email')),''); ph text := nullif(trim(p->>'phone'),''); nm text := trim(coalesce(p->>'name',''));
        k text := coalesce(p->>'kind','quote');
begin
  if length(nm) not between 1 and 120 then raise exception 'Name is required'; end if;
  if em is null and ph is null then raise exception 'Email or phone is required'; end if;
  if coalesce((p->>'consent')::boolean,false) is not true then raise exception 'Privacy consent is required'; end if;
  if k not in ('enquiry','booking','service','quote','dealer','distributor','export','consultation','bulk','custom','aftersales','catalogue') then raise exception 'Bad kind'; end if;
  if (select count(*) from public.enquiries e where e.created_at>now()-interval '1 hour' and ((em is not null and e.email=em) or (ph is not null and e.phone=ph)))>=5 then raise exception 'Too many requests. Please try again later.'; end if;
  select id into dup from public.enquiries e where e.created_at>now()-interval '30 days' and e.kind=k and coalesce(e.product,'')=coalesce(p->>'product','') and ((em is not null and e.email=em) or (ph is not null and e.phone=ph)) order by created_at desc limit 1;
  ref := 'MW-'||to_char(now(),'YYMM')||'-'||lpad(nextval('public.enquiry_seq')::text,5,'0');
  insert into public.enquiries(kind,name,contact,company,email,phone,country,city,product,model,quantity,enquiry_type,contact_method,message,preferred_time,consent,source,items,reference_no,duplicate_of,interest)
  values (k, nm, coalesce(em,ph), left(p->>'company',160), em, ph, left(p->>'country',80), left(p->>'city',80), left(p->>'product',200), left(p->>'model',120),
    nullif(p->>'quantity','')::int, left(p->>'enquiry_type',80), left(p->>'contact_method',30), left(p->>'message',2000), nullif(p->>'preferred_time','')::timestamptz,
    true, left(p->>'source',60), case when jsonb_typeof(p->'items')='array' then p->'items' else '[]'::jsonb end, ref, dup, left(p->>'enquiry_type',80));
  return ref;
end $$;
revoke execute on function public.submit_enquiry(jsonb) from public;
grant execute on function public.submit_enquiry(jsonb) to anon, authenticated;

create function public.track_enquiry(p_ref text, p_contact text) returns table(status text, updated_at timestamptz, product text, kind text)
language sql stable security definer set search_path='' as $$
  select e.status, e.updated_at, e.product, e.kind from public.enquiries e
  where e.reference_no=upper(trim(p_ref)) and (lower(e.email)=lower(trim(p_contact)) or e.phone=trim(p_contact)) limit 1 $$;
revoke execute on function public.track_enquiry(text,text) from public;
grant execute on function public.track_enquiry(text,text) to anon, authenticated;

create table public.leadership(
  id int primary key default 1 check (id=1), data jsonb not null default '{}', visibility text not null default 'hidden' check (visibility in ('public','hidden','private')), updated_at timestamptz not null default now());
alter table public.leadership enable row level security;
create policy "public read" on public.leadership for select to anon, authenticated using (visibility='public');
create policy "staff read" on public.leadership for select to authenticated using (private.can_edit('leadership'));
create policy "staff insert" on public.leadership for insert to authenticated with check (private.can_edit('leadership'));
create policy "staff update" on public.leadership for update to authenticated using (private.can_edit('leadership')) with check (private.can_edit('leadership'));
create trigger log_leadership after insert or update or delete on public.leadership for each row execute function private.log_change();

create table public.organizations(
  id uuid primary key default gen_random_uuid(), name text not null, type text not null check (type in ('customer','dealer','distributor')),
  status text not null default 'pending' check (status in ('pending','active','suspended','rejected')), created_at timestamptz not null default now());
create table public.org_members(
  org_id uuid not null references public.organizations on delete cascade, user_id uuid not null references auth.users on delete cascade,
  role text not null default 'staff' check (role in ('owner','staff')), active boolean not null default true, primary key(org_id,user_id));
create function private.is_org_member(o uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.org_members m join public.organizations g on g.id=m.org_id where m.org_id=o and m.user_id=(select auth.uid()) and m.active and g.status='active') $$;
revoke execute on function private.is_org_member(uuid) from public; grant execute on function private.is_org_member(uuid) to authenticated;
alter table public.organizations enable row level security; alter table public.org_members enable row level security;
create policy "members read own org" on public.organizations for select to authenticated using (private.is_org_member(id) or private.can_edit('dealers'));
create policy "staff manage orgs" on public.organizations for all to authenticated using (private.can_edit('dealers')) with check (private.can_edit('dealers'));
create policy "members read own row" on public.org_members for select to authenticated using (user_id=(select auth.uid()) or private.can_edit('dealers'));
create policy "staff manage members" on public.org_members for all to authenticated using (private.can_edit('dealers')) with check (private.can_edit('dealers'));
create trigger log_orgs after insert or update or delete on public.organizations for each row execute function private.log_change();

update public.categories set visibility='hidden' where slug in ('household','commercial','industrial','accessories');
insert into public.categories(slug,title,summary,visibility,sort) values
('water-dispensers','{"en":"Water Dispensers"}','{"en":"Hot, cold and normal water dispensers; top-loading and bottom-loading variants."}','public',1),
('water-coolers','{"en":"Water Coolers"}','{"en":"Commercial and industrial cooling solutions."}','public',2),
('water-heaters','{"en":"Water Heaters"}','{"en":"Heating appliances and solutions."}','public',3),
('water-purifiers','{"en":"Water Purifiers"}','{"en":"Domestic and commercial purification products."}','public',4),
('water-treatment-systems','{"en":"Water Treatment Systems"}','{"en":"RO, filtration and other treatment systems."}','public',5),
('accessories-spare-parts','{"en":"Accessories & Spare Parts"}','{"en":"Replacement components and accessories."}','public',6)
on conflict (slug) do nothing;
