-- Admin user management: list users (with their email) and change roles.
-- Both functions refuse anyone who is not an admin. Additive only.

-- Users for the admin screen. Emails live in auth.users, which the app cannot read
-- directly, so this SECURITY DEFINER function exposes them to admins only.
create function public.admin_list_users(p_search text default null)
returns table (
  id uuid,
  email text,
  full_name text,
  phone text,
  role public.app_role,
  created_at timestamptz,
  email_confirmed boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can list users' using errcode = '42501';
  end if;

  return query
    select p.id, u.email::text, p.full_name, p.phone, p.role, p.created_at, u.email_confirmed_at is not null
    from public.profiles p
    join auth.users u on u.id = p.id
    where coalesce(trim(p_search), '') = ''
       or u.email ilike '%' || trim(p_search) || '%'
       or p.full_name ilike '%' || trim(p_search) || '%'
    order by p.created_at desc
    limit 200;
end;
$$;

-- Admins set customer, rep or admin. The merchant role is never set by hand: it
-- comes from approving a merchant. The profile guard still protects the last admin.
create function public.admin_set_role(p_user_id uuid, p_role public.app_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can change roles' using errcode = '42501';
  end if;
  if p_role = 'merchant' then
    raise exception 'The merchant role is granted by approving a merchant' using errcode = '22023';
  end if;

  update public.profiles set role = p_role where id = p_user_id;
  if not found then
    raise exception 'User not found' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.admin_list_users(text), public.admin_set_role(uuid, public.app_role) from public, anon;
grant execute on function public.admin_list_users(text), public.admin_set_role(uuid, public.app_role) to authenticated;

-- The create-rep Edge Function runs with the secret key (service_role). It only
-- needs to read and update profiles and to write an audit entry.
grant usage on schema public to service_role;
grant select, update on public.profiles to service_role;
grant insert on public.audit_log to service_role;
