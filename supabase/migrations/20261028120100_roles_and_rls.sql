-- Shamsak roles, guard triggers and Row Level Security.
--
-- Rules enforced here:
-- * New accounts are always customers; nobody can raise their own role.
-- * Only admins change roles, approve/reject/suspend merchants and approve/reject products.
-- * Reps see and edit only merchants assigned to them (and those merchants' products).
-- * The public catalog lists only approved, non-demo products of approved, non-demo merchants.
-- Additive only: no data is dropped or rewritten.

-- ---------------------------------------------------------------------------
-- Helper functions. SECURITY DEFINER so policies can read profiles and
-- assignments without recursive RLS; each one only answers about auth.uid().
-- ---------------------------------------------------------------------------
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.role = 'admin' from public.profiles p where p.id = auth.uid()), false);
$$;

create function public.is_rep()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.role = 'rep' from public.profiles p where p.id = auth.uid()), false);
$$;

-- True when the caller is a rep (still holding the rep role) assigned to the merchant.
create function public.is_rep_for(p_merchant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.rep_merchant_assignments a
    join public.profiles p on p.id = a.rep_id
    where a.rep_id = auth.uid() and a.merchant_id = p_merchant_id and p.role = 'rep'
  );
$$;

create function public.owns_merchant(p_merchant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.merchants m where m.id = p_merchant_id and m.owner_id = auth.uid());
$$;

create function public.can_manage_merchant(p_merchant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or public.owns_merchant(p_merchant_id) or public.is_rep_for(p_merchant_id);
$$;

-- Merchants that are pending or approved may hold products; rejected or suspended ones may not add more.
create function public.merchant_accepts_products(p_merchant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.merchants m where m.id = p_merchant_id and m.status in ('pending', 'approved'));
$$;

create function public.can_manage_product(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.products pr where pr.id = p_product_id and public.can_manage_merchant(pr.merchant_id)
  );
$$;

-- True when the current statement comes from an app user (the anon or authenticated
-- API roles). Dashboard SQL, migrations and internal SECURITY DEFINER functions
-- run as other roles. SECURITY INVOKER on purpose.
create function public.is_api_caller()
returns boolean
language sql
stable
set search_path = ''
as $$
  select current_user in ('anon', 'authenticated');
$$;

create function public.write_audit(p_action text, p_entity_type text, p_entity_id uuid, p_details jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.audit_log (actor_id, action, entity_type, entity_id, details)
  values (auth.uid(), p_action, p_entity_type, p_entity_id, coalesce(p_details, '{}'::jsonb));
$$;

-- ---------------------------------------------------------------------------
-- New users get a customer profile. Only the display name is read from sign-up
-- metadata; a "role" in metadata is ignored.
-- ---------------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 120));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Profiles: only admins change roles, and the last admin cannot be demoted.
-- ---------------------------------------------------------------------------
create function public.guard_profile_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'Profile id cannot change' using errcode = '42501';
  end if;

  if new.role is distinct from old.role then
    if public.is_api_caller() and not public.is_admin() then
      raise exception 'Only admins can change roles' using errcode = '42501';
    end if;
    if old.role = 'admin'
      and (select count(*) from public.profiles p where p.role = 'admin') <= 1 then
      raise exception 'The last admin cannot be demoted' using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

create trigger profiles_guard_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

create function public.audit_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    perform public.write_audit('profile.role_changed', 'profile', new.id,
      jsonb_build_object('from', old.role, 'to', new.role));
  end if;
  return null;
end;
$$;

create trigger profiles_audit_role
  after update on public.profiles
  for each row execute function public.audit_profile_role();

-- ---------------------------------------------------------------------------
-- Merchants
-- ---------------------------------------------------------------------------

-- App users always register merchants as pending and never as demo. A rep's
-- registration has no owner yet; a self-registration is owned by the caller.
create function public.prepare_merchant_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_api_caller() then
    new.registered_by := auth.uid();
    if not public.is_admin() then
      new.status := 'pending';
      new.review_note := null;
      new.reviewed_by := null;
      new.reviewed_at := null;
      new.is_demo := false;
      new.dataset_id := null;
      if public.is_rep() then
        new.registration_channel := 'rep';
        new.owner_id := null;
      else
        new.registration_channel := 'self';
        new.owner_id := auth.uid();
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger merchants_prepare_insert
  before insert on public.merchants
  for each row execute function public.prepare_merchant_insert();

-- Only admins change status, ownership, review fields or demo markers.
-- Owners and assigned reps may resubmit a rejected merchant for review.
create function public.guard_merchant_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_api_caller() and not public.is_admin() then
    if new.owner_id is distinct from old.owner_id
      or new.registered_by is distinct from old.registered_by
      or new.registration_channel is distinct from old.registration_channel
      or new.review_note is distinct from old.review_note
      or new.reviewed_by is distinct from old.reviewed_by
      or new.reviewed_at is distinct from old.reviewed_at
      or new.is_demo is distinct from old.is_demo
      or new.dataset_id is distinct from old.dataset_id then
      raise exception 'Only admins can change these merchant fields' using errcode = '42501';
    end if;
    if new.status is distinct from old.status and not (old.status = 'rejected' and new.status = 'pending') then
      raise exception 'Only admins can change merchant status' using errcode = '42501';
    end if;
  end if;

  if new.status is distinct from old.status and new.status in ('approved', 'rejected', 'suspended') then
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
  end if;

  return new;
end;
$$;

create trigger merchants_guard_update
  before update on public.merchants
  for each row execute function public.guard_merchant_update();

-- After insert: a rep who registers a merchant is assigned to it.
create function public.after_merchant_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.registration_channel = 'rep' and new.registered_by is not null then
    insert into public.rep_merchant_assignments (rep_id, merchant_id, assigned_by)
    values (new.registered_by, new.id, new.registered_by)
    on conflict do nothing;
  end if;
  perform public.write_audit('merchant.registered', 'merchant', new.id,
    jsonb_build_object('channel', new.registration_channel));
  return null;
end;
$$;

create trigger merchants_after_insert
  after insert on public.merchants
  for each row execute function public.after_merchant_insert();

-- After update: audit status changes and give an approved merchant's owner the merchant role.
create function public.after_merchant_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    perform public.write_audit('merchant.status_changed', 'merchant', new.id,
      jsonb_build_object('from', old.status, 'to', new.status, 'note', new.review_note));
  end if;

  if new.status = 'approved' and new.owner_id is not null
    and (old.status is distinct from 'approved' or old.owner_id is distinct from new.owner_id) then
    update public.profiles set role = 'merchant' where id = new.owner_id and role = 'customer';
  end if;

  return null;
end;
$$;

create trigger merchants_after_update
  after update on public.merchants
  for each row execute function public.after_merchant_update();

-- ---------------------------------------------------------------------------
-- Rep assignments: the assignee must hold the rep role.
-- ---------------------------------------------------------------------------
create function public.guard_rep_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = new.rep_id and p.role = 'rep') then
    raise exception 'Merchants can only be assigned to users with the rep role' using errcode = '42501';
  end if;
  new.assigned_by := coalesce(new.assigned_by, auth.uid());
  return new;
end;
$$;

create trigger rep_assignments_guard_insert
  before insert on public.rep_merchant_assignments
  for each row execute function public.guard_rep_assignment();

create function public.audit_rep_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform public.write_audit('rep.assigned', 'merchant', new.merchant_id, jsonb_build_object('rep_id', new.rep_id));
  else
    perform public.write_audit('rep.unassigned', 'merchant', old.merchant_id, jsonb_build_object('rep_id', old.rep_id));
  end if;
  return null;
end;
$$;

create trigger rep_assignments_audit
  after insert or delete on public.rep_merchant_assignments
  for each row execute function public.audit_rep_assignment();

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
create function public.prepare_product_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_api_caller() then
    new.created_by := auth.uid();
    if not public.is_admin() then
      if new.status not in ('draft', 'pending') then
        new.status := 'draft';
      end if;
      new.review_note := null;
      new.reviewed_by := null;
      new.reviewed_at := null;
      new.is_demo := false;
      new.dataset_id := null;
    end if;
  end if;
  if new.status = 'pending' then
    new.submitted_at := now();
  end if;
  return new;
end;
$$;

create trigger products_prepare_insert
  before insert on public.products
  for each row execute function public.prepare_product_insert();

-- Non-admins may save drafts, submit for review or archive; never approve or reject.
-- Editing an approved product sends it back for review, so nothing unreviewed is public.
create function public.guard_product_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_api_caller() and not public.is_admin() then
    if new.merchant_id is distinct from old.merchant_id
      or new.created_by is distinct from old.created_by
      or new.review_note is distinct from old.review_note
      or new.reviewed_by is distinct from old.reviewed_by
      or new.reviewed_at is distinct from old.reviewed_at
      or new.is_demo is distinct from old.is_demo
      or new.dataset_id is distinct from old.dataset_id then
      raise exception 'Only admins can change these product fields' using errcode = '42501';
    end if;
    if new.status is distinct from old.status and new.status not in ('draft', 'pending', 'archived') then
      raise exception 'Only admins can approve or reject products' using errcode = '42501';
    end if;
    if old.status = 'approved' and new.status = 'approved'
      and (new.category_id, new.name_ar, new.name_en, new.description_ar, new.specs, new.price_sdg, new.price_type)
        is distinct from
          (old.category_id, old.name_ar, old.name_en, old.description_ar, old.specs, old.price_sdg, old.price_type) then
      new.status := 'pending';
    end if;
  end if;

  if new.status = 'pending' and old.status is distinct from 'pending' then
    new.submitted_at := now();
  end if;
  if new.status is distinct from old.status and new.status in ('approved', 'rejected') then
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
  end if;

  return new;
end;
$$;

create trigger products_guard_update
  before update on public.products
  for each row execute function public.guard_product_update();

create function public.audit_product_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    perform public.write_audit('product.status_changed', 'product', new.id,
      jsonb_build_object('from', old.status, 'to', new.status, 'note', new.review_note));
  end if;
  return null;
end;
$$;

create trigger products_audit_status
  after update on public.products
  for each row execute function public.audit_product_status();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.merchants enable row level security;
alter table public.rep_merchant_assignments enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.audit_log enable row level security;

-- Signed-out visitors read the catalog only through get_public_products().
revoke all on public.profiles, public.merchants, public.rep_merchant_assignments,
  public.products, public.product_images, public.audit_log from anon;
revoke insert, update, delete, truncate on public.audit_log from authenticated;

-- Profiles
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles: update own or admin" on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- Merchants
create policy "merchants: read managed" on public.merchants
  for select to authenticated
  using (public.can_manage_merchant(id));

create policy "merchants: register" on public.merchants
  for insert to authenticated
  with check (
    public.is_admin()
    or (registration_channel = 'self' and owner_id = auth.uid())
    or (registration_channel = 'rep' and registered_by = auth.uid() and public.is_rep())
  );

create policy "merchants: update managed" on public.merchants
  for update to authenticated
  using (public.can_manage_merchant(id))
  with check (public.can_manage_merchant(id));

create policy "merchants: admin delete" on public.merchants
  for delete to authenticated
  using (public.is_admin());

-- Rep assignments
create policy "assignments: rep reads own, admin reads all" on public.rep_merchant_assignments
  for select to authenticated
  using (rep_id = auth.uid() or public.is_admin());

create policy "assignments: admin insert" on public.rep_merchant_assignments
  for insert to authenticated
  with check (public.is_admin());

create policy "assignments: admin delete" on public.rep_merchant_assignments
  for delete to authenticated
  using (public.is_admin());

-- Products
create policy "products: read managed" on public.products
  for select to authenticated
  using (public.can_manage_merchant(merchant_id));

create policy "products: create for managed merchant" on public.products
  for insert to authenticated
  with check (
    public.can_manage_merchant(merchant_id)
    and (public.is_admin() or public.merchant_accepts_products(merchant_id))
  );

create policy "products: update managed" on public.products
  for update to authenticated
  using (public.can_manage_merchant(merchant_id))
  with check (public.can_manage_merchant(merchant_id));

create policy "products: delete drafts or admin" on public.products
  for delete to authenticated
  using (public.is_admin() or (public.can_manage_merchant(merchant_id) and status in ('draft', 'rejected')));

-- Product images
create policy "product images: read managed" on public.product_images
  for select to authenticated
  using (public.can_manage_product(product_id));

create policy "product images: add to managed" on public.product_images
  for insert to authenticated
  with check (public.can_manage_product(product_id));

create policy "product images: remove from managed" on public.product_images
  for delete to authenticated
  using (public.can_manage_product(product_id));

-- Audit log
create policy "audit: admin read" on public.audit_log
  for select to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Public catalog. Returns only approved, non-demo products of approved,
-- non-demo merchants, and only fields safe to show to anyone.
-- ---------------------------------------------------------------------------
create function public.get_public_products(p_category text default null, p_product_id uuid default null)
returns table (
  id uuid,
  merchant_id uuid,
  merchant_name text,
  merchant_city text,
  category_id text,
  name_ar text,
  name_en text,
  description_ar text,
  specs jsonb,
  price_sdg numeric,
  price_type public.price_type,
  image_paths text[],
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    m.id,
    m.business_name,
    m.city,
    p.category_id,
    p.name_ar,
    p.name_en,
    p.description_ar,
    p.specs,
    p.price_sdg,
    p.price_type,
    coalesce(
      (select array_agg(i.storage_path order by i.sort_order) from public.product_images i where i.product_id = p.id),
      '{}'
    ),
    p.updated_at
  from public.products p
  join public.merchants m on m.id = p.merchant_id
  where p.status = 'approved'
    and m.status = 'approved'
    and not p.is_demo
    and not m.is_demo
    and (p_category is null or p.category_id = p_category)
    and (p_product_id is null or p.id = p_product_id)
  order by p.updated_at desc
  limit 500;
$$;

-- Function access: the catalog is public; helpers are for signed-in users and policies.
revoke execute on function public.get_public_products(text, uuid) from public;
grant execute on function public.get_public_products(text, uuid) to anon, authenticated;

revoke execute on function public.write_audit(text, text, uuid, jsonb) from public, anon, authenticated;

revoke execute on function public.is_admin(), public.is_rep(), public.is_rep_for(uuid), public.owns_merchant(uuid),
  public.can_manage_merchant(uuid), public.merchant_accepts_products(uuid), public.can_manage_product(uuid),
  public.is_api_caller() from public, anon;
grant execute on function public.is_admin(), public.is_rep(), public.is_rep_for(uuid), public.owns_merchant(uuid),
  public.can_manage_merchant(uuid), public.merchant_accepts_products(uuid), public.can_manage_product(uuid),
  public.is_api_caller() to authenticated;
