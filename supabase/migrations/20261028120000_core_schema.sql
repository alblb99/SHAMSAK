-- Shamsak core schema: profiles, merchants, rep assignments, products, images, audit log.
-- Additive only: creates new objects and never drops or rewrites existing data.
-- Row Level Security and role rules are in the next migration.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.app_role as enum ('customer', 'merchant', 'rep', 'admin');
create type public.merchant_status as enum ('pending', 'approved', 'rejected', 'suspended');
create type public.product_status as enum ('draft', 'pending', 'approved', 'rejected', 'archived');
create type public.price_type as enum ('fixed', 'estimate');

-- ---------------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles: one per auth user. Role defaults to customer and is never taken
-- from sign-up metadata.
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'customer',
  full_name text check (char_length(full_name) <= 120),
  phone text check (char_length(phone) <= 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Merchants. A self-registered merchant has an owner; a rep-assisted one may
-- have no owner until an admin links the merchant's account.
-- ---------------------------------------------------------------------------
create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  business_name text not null check (char_length(business_name) between 2 and 120),
  city text check (char_length(city) <= 80),
  contact_phone text check (char_length(contact_phone) <= 30),
  description text check (char_length(description) <= 1000),
  status public.merchant_status not null default 'pending',
  registration_channel text not null default 'self' check (registration_channel in ('self', 'rep', 'admin')),
  registered_by uuid references public.profiles (id) on delete set null,
  review_note text check (char_length(review_note) <= 500),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  -- Demo records are kept apart from real ones and never listed publicly.
  is_demo boolean not null default false,
  dataset_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint merchants_demo_marker check ((is_demo and dataset_id is not null) or (not is_demo and dataset_id is null))
);

-- One merchant per owner account.
create unique index merchants_one_per_owner on public.merchants (owner_id) where owner_id is not null;
create index merchants_status_idx on public.merchants (status);

create trigger merchants_set_updated_at
  before update on public.merchants
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Which reps may manage which merchants. Only admins assign (plus the automatic
-- assignment when a rep registers a merchant).
-- ---------------------------------------------------------------------------
create table public.rep_merchant_assignments (
  rep_id uuid not null references public.profiles (id) on delete cascade,
  merchant_id uuid not null references public.merchants (id) on delete cascade,
  assigned_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (rep_id, merchant_id)
);

create index rep_merchant_assignments_merchant_idx on public.rep_merchant_assignments (merchant_id);

-- ---------------------------------------------------------------------------
-- Products. Only approved products of approved, non-demo merchants are public.
-- ---------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants (id) on delete cascade,
  category_id text not null check (
    category_id in ('panels', 'batteries', 'inverters', 'systems', 'installation', 'accessories', 'controllers', 'pumps')
  ),
  name_ar text not null check (char_length(name_ar) between 2 and 150),
  name_en text check (char_length(name_en) <= 150),
  description_ar text check (char_length(description_ar) <= 2000),
  specs jsonb not null default '[]'::jsonb check (jsonb_typeof(specs) = 'array'),
  price_sdg numeric(14, 0) check (price_sdg > 0),
  price_type public.price_type not null default 'fixed',
  status public.product_status not null default 'draft',
  submitted_at timestamptz,
  review_note text check (char_length(review_note) <= 500),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  is_demo boolean not null default false,
  dataset_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_demo_marker check ((is_demo and dataset_id is not null) or (not is_demo and dataset_id is null))
);

create index products_merchant_idx on public.products (merchant_id);
create index products_public_idx on public.products (status, category_id);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Product images (files live in Storage; this table orders and links them).
-- ---------------------------------------------------------------------------
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null unique check (char_length(storage_path) <= 300),
  sort_order smallint not null default 0,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id, sort_order);

-- ---------------------------------------------------------------------------
-- Audit log of approvals and role changes. Written only by triggers.
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_log_entity_idx on public.audit_log (entity_type, entity_id);
