-- Core schema, roles, MFA-gated RLS, storage. Already applied to the project; kept here for reproducibility.
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create table public.staff(
  user_id uuid primary key references auth.users on delete cascade,
  role text not null default 'moderator' check (role in ('owner','moderator')),
  active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now());
create table public.staff_permissions(
  user_id uuid not null references public.staff on delete cascade,
  section text not null,
  can_edit boolean not null default false,
  can_delete boolean not null default false,
  primary key(user_id, section));

create function private.is_owner() returns boolean language sql stable security definer set search_path='' as $$
  select coalesce((select auth.jwt()->>'aal')='aal2', false) and exists(
    select 1 from public.staff s where s.user_id=(select auth.uid()) and s.role='owner'
      and s.active and (s.expires_at is null or s.expires_at>now())) $$;
create function private.can_edit(sec text) returns boolean language sql stable security definer set search_path='' as $$
  select private.is_owner() or (coalesce((select auth.jwt()->>'aal')='aal2', false) and exists(
    select 1 from public.staff s join public.staff_permissions p on p.user_id=s.user_id
    where s.user_id=(select auth.uid()) and s.active and (s.expires_at is null or s.expires_at>now())
      and p.section=sec and (p.can_edit or p.can_delete))) $$;
create function private.can_delete(sec text) returns boolean language sql stable security definer set search_path='' as $$
  select private.is_owner() or (coalesce((select auth.jwt()->>'aal')='aal2', false) and exists(
    select 1 from public.staff s join public.staff_permissions p on p.user_id=s.user_id
    where s.user_id=(select auth.uid()) and s.active and (s.expires_at is null or s.expires_at>now())
      and p.section=sec and p.can_delete)) $$;
revoke execute on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated;

create table public.activity_log(
  id bigint generated always as identity primary key,
  user_id uuid, action text, table_name text, row_id text, at timestamptz not null default now());
create function private.log_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.activity_log(user_id, action, table_name, row_id)
  values ((select auth.uid()), tg_op, tg_table_name, coalesce((to_jsonb(new)->>'id'), (to_jsonb(old)->>'id')));
  return coalesce(new, old);
end $$;

do $$
declare t record;
begin
  for t in select * from (values
    ('categories','products'),('products','products'),('projects','projects'),('awards','awards'),
    ('partners','partners'),('testimonials','testimonials'),('news','news')) v(tbl,sec)
  loop
    execute format('create table public.%I(
      id uuid primary key default gen_random_uuid(),
      slug text unique, kind text, category text,
      title jsonb not null default ''{}'', summary jsonb not null default ''{}'', body jsonb not null default ''{}'',
      image_url text, extra jsonb not null default ''{}'',
      seo_title jsonb not null default ''{}'', seo_description jsonb not null default ''{}'',
      visibility text not null default ''hidden'' check (visibility in (''public'',''hidden'',''private'')),
      sort int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now())', t.tbl);
    execute format('alter table public.%I enable row level security', t.tbl);
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (visibility=''public'')', t.tbl);
    execute format('create policy "staff read" on public.%I for select to authenticated using (private.can_edit(%L))', t.tbl, t.sec);
    execute format('create policy "staff insert" on public.%I for insert to authenticated with check (private.can_edit(%L))', t.tbl, t.sec);
    execute format('create policy "staff update" on public.%I for update to authenticated using (private.can_edit(%L)) with check (private.can_edit(%L))', t.tbl, t.sec, t.sec);
    execute format('create policy "staff delete" on public.%I for delete to authenticated using (private.can_delete(%L))', t.tbl, t.sec);
    execute format('create trigger log_%1$s after insert or update or delete on public.%1$I for each row execute function private.log_change()', t.tbl);
  end loop;
end $$;

create table public.enquiries(
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'enquiry' check (kind in ('enquiry','booking','service')),
  name text not null check (length(name) between 1 and 120),
  contact text not null check (length(contact) between 3 and 160),
  interest text check (length(interest)<=80),
  message text check (length(message)<=2000),
  preferred_time timestamptz,
  status text not null default 'new' check (status in ('new','in_progress','done','spam')),
  created_at timestamptz not null default now());
alter table public.enquiries enable row level security;
create policy "visitors submit" on public.enquiries for insert to anon, authenticated with check (status='new');
create policy "staff read" on public.enquiries for select to authenticated using (private.can_edit('enquiries'));
create policy "staff update" on public.enquiries for update to authenticated using (private.can_edit('enquiries')) with check (private.can_edit('enquiries'));
create policy "staff delete" on public.enquiries for delete to authenticated using (private.can_delete('enquiries'));
create trigger log_enquiries after update or delete on public.enquiries for each row execute function private.log_change();

create table public.site_settings(key text primary key, value jsonb not null default '{}', updated_at timestamptz not null default now());
alter table public.site_settings enable row level security;
create policy "public read" on public.site_settings for select to anon, authenticated using (true);
create policy "staff insert" on public.site_settings for insert to authenticated with check (private.can_edit('settings'));
create policy "staff update" on public.site_settings for update to authenticated using (private.can_edit('settings')) with check (private.can_edit('settings'));
create policy "staff delete" on public.site_settings for delete to authenticated using (private.can_delete('settings'));
create trigger log_settings after insert or update or delete on public.site_settings for each row execute function private.log_change();

alter table public.staff enable row level security;
alter table public.staff_permissions enable row level security;
alter table public.activity_log enable row level security;
create policy "own or owner read" on public.staff for select to authenticated using (user_id=(select auth.uid()) or private.is_owner());
create policy "owner insert" on public.staff for insert to authenticated with check (private.is_owner());
create policy "owner update" on public.staff for update to authenticated using (private.is_owner()) with check (private.is_owner());
create policy "owner delete" on public.staff for delete to authenticated using (private.is_owner());
create policy "own or owner read" on public.staff_permissions for select to authenticated using (user_id=(select auth.uid()) or private.is_owner());
create policy "owner insert" on public.staff_permissions for insert to authenticated with check (private.is_owner());
create policy "owner update" on public.staff_permissions for update to authenticated using (private.is_owner()) with check (private.is_owner());
create policy "owner delete" on public.staff_permissions for delete to authenticated using (private.is_owner());
create policy "owner read" on public.activity_log for select to authenticated using (private.is_owner());

insert into storage.buckets(id, name, public) values ('media','media',true) on conflict do nothing;
create policy "media staff read" on storage.objects for select to authenticated using (bucket_id='media' and private.can_edit('media'));
create policy "media staff insert" on storage.objects for insert to authenticated with check (bucket_id='media' and private.can_edit('media'));
create policy "media staff update" on storage.objects for update to authenticated using (bucket_id='media' and private.can_edit('media'));
create policy "media staff delete" on storage.objects for delete to authenticated using (bucket_id='media' and private.can_delete('media'));
