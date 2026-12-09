create function public.set_staff_by_email(p_email text, p_role text, p_active boolean, p_expires timestamptz, p_perms jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid; r jsonb;
begin
  if not private.is_owner() then raise exception 'owner only'; end if;
  if p_role not in ('owner','moderator') then raise exception 'bad role'; end if;
  select id into uid from auth.users where lower(email)=lower(p_email);
  if uid is null then raise exception 'No account with that email. Invite the person from Supabase Auth first.'; end if;
  insert into public.staff(user_id, role, active, expires_at) values (uid, p_role, p_active, p_expires)
    on conflict (user_id) do update set role=excluded.role, active=excluded.active, expires_at=excluded.expires_at;
  delete from public.staff_permissions where user_id=uid;
  for r in select * from jsonb_array_elements(coalesce(p_perms,'[]')) loop
    insert into public.staff_permissions(user_id, section, can_edit, can_delete)
    values (uid, r->>'section', coalesce((r->>'can_edit')::boolean,false), coalesce((r->>'can_delete')::boolean,false));
  end loop;
end $$;
create function public.list_staff() returns table(user_id uuid, email text, role text, active boolean, expires_at timestamptz, perms jsonb)
language sql stable security definer set search_path='' as $$
  select s.user_id, u.email::text, s.role, s.active, s.expires_at,
    coalesce((select jsonb_agg(jsonb_build_object('section',p.section,'can_edit',p.can_edit,'can_delete',p.can_delete)) from public.staff_permissions p where p.user_id=s.user_id),'[]')
  from public.staff s join auth.users u on u.id=s.user_id where private.is_owner() $$;
revoke execute on function public.set_staff_by_email(text,text,boolean,timestamptz,jsonb) from public, anon;
revoke execute on function public.list_staff() from public, anon;
grant execute on function public.set_staff_by_email(text,text,boolean,timestamptz,jsonb) to authenticated;
grant execute on function public.list_staff() to authenticated;
