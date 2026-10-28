-- Shamsak RLS and role checks.
--
-- Paste into the Supabase SQL Editor (or run with psql) AFTER the migrations.
-- Everything runs in one transaction and ends with a deliberate error, so
-- NOTHING is kept: no test users, merchants or products remain afterwards.
--
-- Expected result: an error that says "ALL n RLS CHECKS PASSED (rolled back on purpose)".
-- Any other error starting with "FAIL:" names the rule that is broken.

begin;

-- ---------------------------------------------------------------------------
-- Helpers (temporary, disappear with the transaction)
-- ---------------------------------------------------------------------------
create temporary table results (check_name text) on commit drop;
grant insert, select on results to anon, authenticated;

create function pg_temp.as_user(p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;

create function pg_temp.as_anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('role', 'anon', true);
end;
$$;

create function pg_temp.pass(p_name text) returns void language sql as $$
  insert into results values (p_name);
$$;

create function pg_temp.expect(p_ok boolean, p_name text) returns void language plpgsql as $$
begin
  if not coalesce(p_ok, false) then
    raise exception 'FAIL: %', p_name;
  end if;
  perform pg_temp.pass(p_name);
end;
$$;

-- ---------------------------------------------------------------------------
-- Test accounts (rolled back at the end)
-- ---------------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values
  ('a0000000-0000-4000-8000-000000000001', 'rls-admin@example.test', '{}'),
  ('a0000000-0000-4000-8000-000000000002', 'rls-customer@example.test', '{"full_name":"زبون"}'),
  ('a0000000-0000-4000-8000-000000000003', 'rls-owner@example.test', '{}'),
  ('a0000000-0000-4000-8000-000000000004', 'rls-rep1@example.test', '{}'),
  ('a0000000-0000-4000-8000-000000000005', 'rls-rep2@example.test', '{}'),
  ('a0000000-0000-4000-8000-000000000006', 'rls-sneaky@example.test', '{"role":"admin"}');

-- Bootstrap roles the way the dashboard would (as the database owner).
update public.profiles set role = 'admin' where id = 'a0000000-0000-4000-8000-000000000001';
update public.profiles set role = 'rep' where id in ('a0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000005');

select pg_temp.expect(
  (select role = 'customer' from public.profiles where id = 'a0000000-0000-4000-8000-000000000006'),
  'sign-up metadata cannot grant a role');

-- ---------------------------------------------------------------------------
-- Customers
-- ---------------------------------------------------------------------------
select pg_temp.as_user('a0000000-0000-4000-8000-000000000002');

do $$
begin
  begin
    update public.profiles set role = 'admin' where id = auth.uid();
    raise exception 'FAIL: customer promoted themselves to admin';
  exception when insufficient_privilege then
    perform pg_temp.pass('customer cannot promote themselves');
  end;
end $$;

select pg_temp.expect(
  (select count(*) = 1 from public.profiles),
  'customer sees only their own profile');

select pg_temp.expect(
  (select count(*) = 0 from public.audit_log),
  'customer cannot read the audit log');

reset role;

-- ---------------------------------------------------------------------------
-- Merchant self-registration
-- ---------------------------------------------------------------------------
select pg_temp.as_user('a0000000-0000-4000-8000-000000000003');

-- Tries to register as already approved demo data: must be forced to pending, real, owned.
insert into public.merchants (id, business_name, status, is_demo, dataset_id)
values ('b0000000-0000-4000-8000-000000000001', 'متجر اختبار', 'approved', true, 'shamsak_demo_v1');

select pg_temp.expect(
  (select status = 'pending' and not is_demo and dataset_id is null
          and owner_id = auth.uid() and registration_channel = 'self'
   from public.merchants where id = 'b0000000-0000-4000-8000-000000000001'),
  'self-registration is forced to pending, non-demo and owned by the caller');

do $$
begin
  begin
    update public.merchants set status = 'approved' where id = 'b0000000-0000-4000-8000-000000000001';
    raise exception 'FAIL: merchant approved itself';
  exception when insufficient_privilege then
    perform pg_temp.pass('merchant cannot approve itself');
  end;
end $$;

-- Product created as "approved" must start as a draft.
insert into public.products (id, merchant_id, category_id, name_ar, price_sdg, status)
values ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'panels', 'لوح اختبار', 1000000, 'approved');

select pg_temp.expect(
  (select status = 'draft' from public.products where id = 'c0000000-0000-4000-8000-000000000001'),
  'new product cannot start as approved');

update public.products set status = 'pending' where id = 'c0000000-0000-4000-8000-000000000001';

do $$
begin
  begin
    update public.products set status = 'approved' where id = 'c0000000-0000-4000-8000-000000000001';
    raise exception 'FAIL: merchant approved its own product';
  exception when insufficient_privilege then
    perform pg_temp.pass('merchant cannot approve its own product');
  end;
end $$;

reset role;

select pg_temp.as_user('a0000000-0000-4000-8000-000000000002');
select pg_temp.expect(
  (select count(*) = 0 from public.merchants where id = 'b0000000-0000-4000-8000-000000000001'),
  'another customer cannot see a pending merchant');
reset role;

select pg_temp.as_anon();
select pg_temp.expect(
  (select count(*) = 0 from public.get_public_products()),
  'pending merchant and product are not public');

do $$
begin
  begin
    perform 1 from public.products;
    raise exception 'FAIL: anon read the products table directly';
  exception when insufficient_privilege then
    perform pg_temp.pass('anon cannot read the products table directly');
  end;
end $$;
reset role;

-- ---------------------------------------------------------------------------
-- Rep-assisted registration and rep scope
-- ---------------------------------------------------------------------------
select pg_temp.as_user('a0000000-0000-4000-8000-000000000004');

insert into public.merchants (id, business_name, owner_id)
values ('b0000000-0000-4000-8000-000000000002', 'متجر عبر مندوب', 'a0000000-0000-4000-8000-000000000002');

select pg_temp.expect(
  (select owner_id is null and registration_channel = 'rep' and status = 'pending'
   from public.merchants where id = 'b0000000-0000-4000-8000-000000000002'),
  'rep registration is pending, unowned and visible to the registering rep');

select pg_temp.expect(
  (select count(*) = 0 from public.merchants where id = 'b0000000-0000-4000-8000-000000000001'),
  'rep cannot see a merchant they are not assigned to');

do $$
declare
  v_rows int;
begin
  update public.merchants set business_name = 'تعديل غير مسموح' where id = 'b0000000-0000-4000-8000-000000000001';
  get diagnostics v_rows = row_count;
  if v_rows <> 0 then
    raise exception 'FAIL: rep edited an unassigned merchant';
  end if;
  perform pg_temp.pass('rep cannot edit an unassigned merchant');
end $$;

do $$
begin
  begin
    insert into public.rep_merchant_assignments (rep_id, merchant_id)
    values (auth.uid(), 'b0000000-0000-4000-8000-000000000001');
    raise exception 'FAIL: rep assigned themselves to a merchant';
  exception when insufficient_privilege then
    perform pg_temp.pass('rep cannot assign themselves to merchants');
  end;
end $$;

insert into public.products (id, merchant_id, category_id, name_ar, price_sdg, status)
values ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002', 'batteries', 'بطارية اختبار', 2000000, 'pending');
select pg_temp.expect(
  (select status = 'pending' from public.products where id = 'c0000000-0000-4000-8000-000000000002'),
  'rep can submit a product for an assigned merchant');

reset role;

select pg_temp.as_user('a0000000-0000-4000-8000-000000000005');
select pg_temp.expect(
  (select count(*) = 0 from public.merchants)
    and (select count(*) = 0 from public.products),
  'a second rep sees no merchants or products they are not assigned to');
reset role;

-- ---------------------------------------------------------------------------
-- Admin approval and publication
-- ---------------------------------------------------------------------------
select pg_temp.as_user('a0000000-0000-4000-8000-000000000001');
update public.merchants set status = 'approved', review_note = 'ok' where id = 'b0000000-0000-4000-8000-000000000001';
update public.products set status = 'approved' where id = 'c0000000-0000-4000-8000-000000000001';
reset role;

select pg_temp.expect(
  (select role = 'merchant' from public.profiles where id = 'a0000000-0000-4000-8000-000000000003'),
  'approved merchant owner gets the merchant role');

select pg_temp.as_anon();
select pg_temp.expect(
  (select count(*) = 1 from public.get_public_products()),
  'approved product of an approved merchant is public');
select pg_temp.expect(
  (select count(*) = 0 from public.get_public_products() where id = 'c0000000-0000-4000-8000-000000000002'),
  'product of a pending merchant stays hidden');
reset role;

-- Editing an approved product sends it back for review.
select pg_temp.as_user('a0000000-0000-4000-8000-000000000003');
update public.products set price_sdg = 900000 where id = 'c0000000-0000-4000-8000-000000000001';
select pg_temp.expect(
  (select status = 'pending' from public.products where id = 'c0000000-0000-4000-8000-000000000001'),
  'editing an approved product returns it to review');
reset role;

select pg_temp.as_anon();
select pg_temp.expect(
  (select count(*) = 0 from public.get_public_products()),
  'edited product is hidden until re-approved');
reset role;

-- Suspending a merchant hides its approved products.
select pg_temp.as_user('a0000000-0000-4000-8000-000000000001');
update public.products set status = 'approved' where id = 'c0000000-0000-4000-8000-000000000001';
update public.merchants set status = 'suspended' where id = 'b0000000-0000-4000-8000-000000000001';
reset role;

select pg_temp.as_anon();
select pg_temp.expect(
  (select count(*) = 0 from public.get_public_products()),
  'suspended merchant products are hidden');
reset role;

-- Demo rows are never listed publicly, even when approved.
insert into public.merchants (id, business_name, status, is_demo, dataset_id)
values ('b0000000-0000-4000-8000-000000000003', 'متجر تجريبي اختبار', 'approved', true, 'shamsak_demo_v1');
insert into public.products (id, merchant_id, category_id, name_ar, status, is_demo, dataset_id)
values ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000003', 'panels', 'منتج تجريبي', 'approved', true, 'shamsak_demo_v1');

select pg_temp.as_anon();
select pg_temp.expect(
  (select count(*) = 0 from public.get_public_products() where id = 'c0000000-0000-4000-8000-000000000003'),
  'demo products are never public listings');
reset role;

-- ---------------------------------------------------------------------------
-- Role safety
-- ---------------------------------------------------------------------------
select pg_temp.as_user('a0000000-0000-4000-8000-000000000001');
do $$
begin
  -- On a live project with real admins the test admin is not the last one, so the
  -- demotion would rightly succeed; the rule is then covered by the local test run.
  if (select count(*) from public.profiles where role = 'admin') > 1 then
    perform pg_temp.pass('the last admin cannot be demoted (skipped: other admins exist)');
    return;
  end if;
  begin
    update public.profiles set role = 'customer' where id = auth.uid();
    raise exception 'FAIL: the last admin was demoted';
  exception when insufficient_privilege then
    perform pg_temp.pass('the last admin cannot be demoted');
  end;
end $$;
reset role;

-- A rep who loses the rep role loses access to assigned merchants.
update public.profiles set role = 'customer' where id = 'a0000000-0000-4000-8000-000000000004';
select pg_temp.as_user('a0000000-0000-4000-8000-000000000004');
select pg_temp.expect(
  (select count(*) = 0 from public.merchants where id = 'b0000000-0000-4000-8000-000000000002'),
  'a demoted rep loses access to assigned merchants');
reset role;

-- ---------------------------------------------------------------------------
-- Admin user management
-- ---------------------------------------------------------------------------
select pg_temp.as_user('a0000000-0000-4000-8000-000000000002');
do $$
begin
  begin
    perform 1 from public.admin_list_users();
    raise exception 'FAIL: a customer listed all users';
  exception when insufficient_privilege then
    perform pg_temp.pass('only admins can list users');
  end;
  begin
    perform public.admin_set_role(auth.uid(), 'admin');
    raise exception 'FAIL: a customer used admin_set_role';
  exception when insufficient_privilege then
    perform pg_temp.pass('only admins can call admin_set_role');
  end;
end $$;
reset role;

select pg_temp.as_user('a0000000-0000-4000-8000-000000000001');
select pg_temp.expect(
  (select count(*) >= 6 from public.admin_list_users())
    and (select count(*) = 1 from public.admin_list_users('rls-sneaky')),
  'admin lists and searches users with their email');

do $$
begin
  begin
    perform public.admin_set_role('a0000000-0000-4000-8000-000000000006', 'merchant');
    raise exception 'FAIL: merchant role was set by hand';
  exception when invalid_parameter_value then
    perform pg_temp.pass('the merchant role cannot be set by hand');
  end;
end $$;

select public.admin_set_role('a0000000-0000-4000-8000-000000000006', 'rep');
reset role;
select pg_temp.expect(
  (select role = 'rep' from public.profiles where id = 'a0000000-0000-4000-8000-000000000006'),
  'admin can make a user a rep');

-- The create-rep Edge Function (service_role) can set a role and write the audit log.
set local role service_role;
update public.profiles set role = 'rep' where id = 'a0000000-0000-4000-8000-000000000002';
insert into public.audit_log (action, entity_type, entity_id) values ('rep.created', 'profile', 'a0000000-0000-4000-8000-000000000002');
reset role;
select pg_temp.expect(
  (select role = 'rep' from public.profiles where id = 'a0000000-0000-4000-8000-000000000002'),
  'the server function can create reps');

-- ---------------------------------------------------------------------------
-- Finish: report and roll everything back by raising an error on purpose.
-- ---------------------------------------------------------------------------
do $$
declare
  v_count int;
begin
  select count(*) into v_count from results;
  raise exception 'ALL % RLS CHECKS PASSED (rolled back on purpose)', v_count;
end $$;

rollback;
