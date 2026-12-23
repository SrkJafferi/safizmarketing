-- SAFIZ MARKETING Full-Stack Database Schema
-- Project: nzbqylhouvbmgmibjioy
-- Run this in Supabase SQL Editor or via migration pipeline.

-- 1. Extensions
create extension if not exists "pgcrypto";

-- 2. Helper: updated_at trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  phone text,
  role text not null default 'buyer' check (role in ('buyer', 'seller', 'admin')),
  company_name text,
  bio text,
  avatar_url text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Helper: check if current user is admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Prevent non-admins from elevating their own role or verification status
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role then
      -- Allow buyer -> seller self-upgrade only, never to admin
      if not (old.role = 'buyer' and new.role = 'seller') then
        new.role = old.role;
      end if;
    end if;
    new.is_verified = old.is_verified;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- 4. Packages (Free Basic, Pro Rs 1,000/mo, Business Rs 1,500/mo)
create table if not exists public.packages (
  id text primary key,
  name text not null,
  tagline text not null default '',
  price_pkr integer not null default 0,
  billing_cycle text not null default 'monthly' check (billing_cycle in ('free', 'monthly', 'yearly')),
  max_listings integer not null default 3,
  featured_listings integer not null default 0,
  allow_video boolean not null default false,
  allow_floor_plans boolean not null default false,
  allow_projects boolean not null default false,
  priority_support boolean not null default false,
  features jsonb not null default '[]'::jsonb,
  is_popular boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Subscriptions
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  package_id text not null references public.packages(id),
  status text not null default 'active' check (status in ('active', 'pending_payment', 'cancelled', 'expired')),
  price_pkr integer not null default 0,
  payment_method text not null default 'free' check (payment_method in ('free', 'bank_transfer', 'jazzcash', 'easypaisa', 'manual')),
  payment_reference text,
  payment_notes text,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists subscriptions_user_id_idx on public.subscriptions(user_id);
create index if not exists subscriptions_status_idx on public.subscriptions(status);

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.handle_updated_at();

-- Auto-create profile + free basic subscription when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  user_full_name text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'buyer');
  if requested_role not in ('buyer', 'seller') then
    requested_role := 'buyer';
  end if;
  user_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(new.email, '@', 1)
  );

  insert into public.profiles (id, email, full_name, phone, role, company_name)
  values (
    new.id,
    new.email,
    user_full_name,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'phone', '')), ''),
    requested_role,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'company_name', '')), '')
  )
  on conflict (id) do nothing;

  insert into public.subscriptions (user_id, package_id, status, price_pkr, payment_method)
  values (new.id, 'basic', 'active', 0, 'free');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Developers
create table if not exists public.developers (
  id text primary key,
  slug text not null unique,
  owner_id uuid references public.profiles(id) on delete set null,
  name text not null,
  logo jsonb,
  location text not null default 'Islamabad, Pakistan',
  overview text not null default '',
  description jsonb not null default '[]'::jsonb,
  website text,
  phone text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger developers_updated_at
  before update on public.developers
  for each row execute function public.handle_updated_at();

-- 7. Projects
create table if not exists public.projects (
  id text primary key,
  slug text not null unique,
  developer_id text references public.developers(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null,
  name text not null,
  city text not null default 'Islamabad',
  area text not null default '',
  address text not null default '',
  project_type text not null default 'Mixed-use',
  categories jsonb not null default '[]'::jsonb,
  overview text not null default '',
  description jsonb not null default '[]'::jsonb,
  cover jsonb,
  gallery jsonb not null default '[]'::jsonb,
  floor_plans jsonb not null default '[]'::jsonb,
  location_map jsonb,
  amenities jsonb not null default '[]'::jsonb,
  payment_plan jsonb,
  brochure text,
  featured boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'pending', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_developer_id_idx on public.projects(developer_id);
create index if not exists projects_owner_id_idx on public.projects(owner_id);
create index if not exists projects_status_idx on public.projects(status);

create trigger projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

-- 8. Properties (supports project units AND standalone seller listings across all categories)
create table if not exists public.properties (
  id text primary key,
  slug text not null unique,
  owner_id uuid references public.profiles(id) on delete set null,
  project_id text references public.projects(id) on delete set null,
  unit_number text not null default '',
  title text not null default '',
  category text not null default '',
  property_category text not null default 'apartment' check (
    property_category in (
      'house', 'apartment', 'airbnb', 'villa', 'penthouse',
      'shop', 'office', 'shop-office', 'plot', 'commercial',
      'farmhouse', 'portion'
    )
  ),
  type text not null default 'apartment',
  floor text not null default '',
  bedrooms integer,
  bathrooms integer,
  size_sq_ft numeric,
  size_value numeric,
  size_unit text not null default 'sqft' check (size_unit in ('sqft', 'marla', 'kanal', 'sqyd')),
  price numeric not null default 0,
  purpose text not null default 'sale' check (purpose in ('sale', 'rent', 'short_term_rent')),
  purposes jsonb not null default '["sale"]'::jsonb,
  asking_price numeric,
  rent_amount numeric,
  nightly_rate numeric,
  price_label text,
  city text not null default 'Islamabad',
  area text not null default '',
  address text not null default '',
  occupancy_status text check (occupancy_status in ('vacant', 'rented-out') or occupancy_status is null),
  furnished boolean not null default false,
  actual_unit_media boolean not null default true,
  inventory_source text default 'owner' check (inventory_source in ('developer', 'resale', 'owner') or inventory_source is null),
  images jsonb not null default '[]'::jsonb,
  video text,
  video_poster text,
  amenities jsonb not null default '[]'::jsonb,
  category_details jsonb not null default '{}'::jsonb,
  description text,
  notes text,
  source_status text,
  down_payment numeric,
  installment_amount numeric,
  installment_count integer,
  payment_frequency text,
  availability text not null default 'listed' check (availability in ('unconfirmed', 'listed', 'sold', 'rented')),
  status text not null default 'published' check (status in ('draft', 'pending', 'published', 'rejected', 'archived')),
  source text,
  source_page integer not null default 1,
  featured boolean not null default false,
  views_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists properties_project_id_idx on public.properties(project_id);
create index if not exists properties_owner_id_idx on public.properties(owner_id);
create index if not exists properties_status_idx on public.properties(status);
create index if not exists properties_category_idx on public.properties(property_category);
create index if not exists properties_city_idx on public.properties(city);

create trigger properties_updated_at
  before update on public.properties
  for each row execute function public.handle_updated_at();

-- 9. Favorites (Buyer saved properties & projects)
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  property_id text references public.properties(id) on delete cascade,
  project_id text references public.projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (
    (property_id is not null and project_id is null)
    or (property_id is null and project_id is not null)
  )
);

create unique index if not exists favorites_user_property_idx
  on public.favorites(user_id, property_id) where property_id is not null;
create unique index if not exists favorites_user_project_idx
  on public.favorites(user_id, project_id) where project_id is not null;

-- 10. Conversations (Buyer <-> Seller messaging, visible to Admin)
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  property_id text references public.properties(id) on delete set null,
  project_id text references public.projects(id) on delete set null,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid references public.profiles(id) on delete set null,
  subject text not null default 'Property Enquiry',
  status text not null default 'open' check (status in ('open', 'closed', 'archived')),
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists conversations_buyer_id_idx on public.conversations(buyer_id);
create index if not exists conversations_seller_id_idx on public.conversations(seller_id);
create index if not exists conversations_last_msg_idx on public.conversations(last_message_at desc);

create trigger conversations_updated_at
  before update on public.conversations
  for each row execute function public.handle_updated_at();

-- 11. Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists messages_conversation_id_idx on public.messages(conversation_id, created_at asc);

create or replace function public.bump_conversation_timestamp()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists on_message_created on public.messages;
create trigger on_message_created
  after insert on public.messages
  for each row execute function public.bump_conversation_timestamp();

-- 12. Public Enquiries & Newsletter
create table if not exists public.property_inquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'contact' check (type in ('contact', 'listing_enquiry', 'newsletter', 'property_enquiry')),
  name text,
  email text,
  phone text,
  property_type text,
  city text,
  message text,
  metadata jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

-- ==========================================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================================

alter table public.profiles enable row level security;
alter table public.packages enable row level security;
alter table public.subscriptions enable row level security;
alter table public.developers enable row level security;
alter table public.projects enable row level security;
alter table public.properties enable row level security;
alter table public.favorites enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.property_inquiries enable row level security;

-- Profiles policies
create policy "Profiles: users read own or admin reads all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Profiles: authenticated can read public seller info"
  on public.profiles for select
  using (role in ('seller', 'admin') and auth.role() = 'authenticated');

create policy "Profiles: users update own"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

create policy "Profiles: admin full delete"
  on public.profiles for delete
  using (public.is_admin());

-- Packages policies (public readable)
create policy "Packages: public read"
  on public.packages for select
  using (true);

create policy "Packages: admin manage"
  on public.packages for all
  using (public.is_admin())
  with check (public.is_admin());

-- Subscriptions policies
create policy "Subscriptions: owner or admin read"
  on public.subscriptions for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Subscriptions: owner can create pending request"
  on public.subscriptions for insert
  with check (
    (auth.uid() = user_id and status in ('pending_payment', 'active') and (package_id = 'basic' or status = 'pending_payment'))
    or public.is_admin()
  );

create policy "Subscriptions: admin manage"
  on public.subscriptions for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Subscriptions: admin delete"
  on public.subscriptions for delete
  using (public.is_admin());

-- Developers policies
create policy "Developers: public read"
  on public.developers for select
  using (true);

create policy "Developers: owner or admin update"
  on public.developers for update
  using (auth.uid() = owner_id or public.is_admin())
  with check (auth.uid() = owner_id or public.is_admin());

create policy "Developers: admin insert delete"
  on public.developers for insert
  with check (public.is_admin());

create policy "Developers: admin delete"
  on public.developers for delete
  using (public.is_admin());

-- Projects policies
create policy "Projects: public read published"
  on public.projects for select
  using (status = 'published' or auth.uid() = owner_id or public.is_admin());

create policy "Projects: seller or admin insert"
  on public.projects for insert
  with check (auth.uid() = owner_id or public.is_admin());

create policy "Projects: owner or admin update"
  on public.projects for update
  using (auth.uid() = owner_id or public.is_admin())
  with check (auth.uid() = owner_id or public.is_admin());

create policy "Projects: owner or admin delete"
  on public.projects for delete
  using (auth.uid() = owner_id or public.is_admin());

-- Properties policies
create policy "Properties: public read published"
  on public.properties for select
  using (status = 'published' or auth.uid() = owner_id or public.is_admin());

create policy "Properties: authenticated seller or admin insert"
  on public.properties for insert
  with check (auth.uid() = owner_id or public.is_admin());

create policy "Properties: owner or admin update"
  on public.properties for update
  using (auth.uid() = owner_id or public.is_admin())
  with check (auth.uid() = owner_id or public.is_admin());

create policy "Properties: owner or admin delete"
  on public.properties for delete
  using (auth.uid() = owner_id or public.is_admin());

-- Favorites policies
create policy "Favorites: user read own"
  on public.favorites for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Favorites: user insert own"
  on public.favorites for insert
  with check (auth.uid() = user_id);

create policy "Favorites: user delete own"
  on public.favorites for delete
  using (auth.uid() = user_id or public.is_admin());

-- Conversations policies (Buyer, Seller, Admin ONLY)
create policy "Conversations: participant or admin read"
  on public.conversations for select
  using (auth.uid() = buyer_id or auth.uid() = seller_id or public.is_admin());

create policy "Conversations: buyer or admin insert"
  on public.conversations for insert
  with check (auth.uid() = buyer_id or public.is_admin());

create policy "Conversations: participant or admin update"
  on public.conversations for update
  using (auth.uid() = buyer_id or auth.uid() = seller_id or public.is_admin())
  with check (auth.uid() = buyer_id or auth.uid() = seller_id or public.is_admin());

-- Messages policies (Buyer, Seller, Admin ONLY)
create policy "Messages: conversation participant or admin read"
  on public.messages for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    )
  );

create policy "Messages: conversation participant or admin insert"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and (
      public.is_admin()
      or exists (
        select 1 from public.conversations c
        where c.id = conversation_id
          and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
      )
    )
  );

-- Property inquiries policies (public can submit; only admin reads/updates)
create policy "Inquiries: public insert"
  on public.property_inquiries for insert
  with check (true);

create policy "Inquiries: admin read"
  on public.property_inquiries for select
  using (public.is_admin());

create policy "Inquiries: admin update"
  on public.property_inquiries for update
  using (public.is_admin())
  with check (public.is_admin());

-- ==========================================================
-- SEED PACKAGES
-- ==========================================================

insert into public.packages (id, name, tagline, price_pkr, billing_cycle, max_listings, featured_listings, allow_video, allow_floor_plans, allow_projects, priority_support, features, is_popular, sort_order)
values
  (
    'basic',
    'Free Basic',
    'A great starting point for individual property owners',
    0,
    'free',
    3,
    0,
    false,
    false,
    false,
    false,
    '["Up to 3 active property listings", "Up to 5 photos per property", "Buyer direct messaging", "Standard search visibility", "Seller dashboard access"]'::jsonb,
    false,
    1
  ),
  (
    'pro',
    'Pro',
    'Our most popular plan for active sellers & agents',
    1000,
    'monthly',
    15,
    3,
    true,
    true,
    false,
    true,
    '["Up to 15 active property listings", "3 featured listings on homepage & search", "Unlimited photos + video tour link", "Floor plan uploads", "Verified Pro seller badge", "Priority email & WhatsApp support", "Listing analytics & views count"]'::jsonb,
    true,
    2
  ),
  (
    'business',
    'Business',
    'Complete suite for developers, agencies & Airbnb portfolios',
    1500,
    'monthly',
    100,
    15,
    true,
    true,
    true,
    true,
    '["Up to 100 active property listings", "15 featured listings across marketplace", "Dedicated Project pages (like Rahat Heights)", "Developer profile page & brochure PDF", "Video tours, floor plans & galleries", "Verified Business badge", "Dedicated account support & lead alerts"]'::jsonb,
    false,
    3
  )
on conflict (id) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  price_pkr = excluded.price_pkr,
  billing_cycle = excluded.billing_cycle,
  max_listings = excluded.max_listings,
  featured_listings = excluded.featured_listings,
  allow_video = excluded.allow_video,
  allow_floor_plans = excluded.allow_floor_plans,
  allow_projects = excluded.allow_projects,
  priority_support = excluded.priority_support,
  features = excluded.features,
  is_popular = excluded.is_popular,
  sort_order = excluded.sort_order;

-- ==========================================================
-- STORAGE BUCKET (property-media)
-- ==========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-media',
  'property-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read property media" on storage.objects;
create policy "Public read property media"
  on storage.objects for select
  using (bucket_id = 'property-media');

drop policy if exists "Authenticated upload property media" on storage.objects;
create policy "Authenticated upload property media"
  on storage.objects for insert
  with check (
    bucket_id = 'property-media'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Owner or admin delete property media" on storage.objects;
create policy "Owner or admin delete property media"
  on storage.objects for delete
  using (
    bucket_id = 'property-media'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

-- ==========================================================
-- GRANTS (Required for Supabase Data API & RLS)
-- ==========================================================
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant select on public.packages, public.developers, public.projects, public.properties to anon, authenticated;
grant insert on public.property_inquiries to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.subscriptions, public.developers, public.projects, public.properties, public.favorites, public.conversations, public.messages, public.property_inquiries to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
