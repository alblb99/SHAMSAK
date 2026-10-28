-- Explicit API grants. New Supabase projects no longer grant table privileges to
-- the API roles automatically, so each table gets only the operations the app
-- needs. Row Level Security (previous migration) still decides which rows.
-- Signed-out visitors (anon) get no table access; they read the catalog through
-- get_public_products() only.

grant usage on schema public to anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.merchants to authenticated;
grant select, insert, delete on public.rep_merchant_assignments to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, delete on public.product_images to authenticated;
grant select on public.audit_log to authenticated;
