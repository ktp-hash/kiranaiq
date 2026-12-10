-- KiranaIQ: Pure Area Trend Radar & Small-Shop AI Advisor Schema
-- Zero-invoice onboarding for independent small kirana shops

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  shop_name text not null,
  owner_name text not null default 'Shopkeeper',
  mobile_or_email text not null unique,
  pincode text not null default '585401',
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'kn')),
  created_at timestamptz not null default now()
);

create table if not exists public.area_trends (
  id uuid primary key default gen_random_uuid(),
  sku text not null,
  pincode text not null,
  time_window text not null check (time_window in ('today', 'week', 'festival')),
  category text not null check (category in ('Milk & Dairy', 'Biscuits & Snacks', 'Cold Drinks', 'Daily Essentials')),
  name_en text not null,
  name_hi text not null,
  name_kn text not null,
  source_platform text not null check (source_platform in ('Blinkit', 'Zepto', 'Swiggy Instamart')),
  app_signal_badge_en text not null,
  app_signal_badge_hi text not null,
  app_signal_badge_kn text not null,
  search_growth_pct int not null,
  demand_range_label text not null,
  why_trending_en text not null,
  why_trending_hi text not null,
  why_trending_kn text not null,
  data_sources text[] not null default '{}',
  carton_units int not null check (carton_units > 0),
  unit_label text not null,
  carton_cost_inr numeric(10, 2) not null check (carton_cost_inr > 0),
  selling_price_per_unit_inr numeric(10, 2) not null check (selling_price_per_unit_inr > 0),
  expected_revenue_inr numeric(10, 2) not null check (expected_revenue_inr > 0),
  expected_profit_inr numeric(10, 2) not null,
  margin_pct numeric(5, 2) not null,
  is_stockout_alert boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.shop_current_items (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.profiles(id) on delete cascade,
  name_en text not null,
  name_hi text not null,
  name_kn text not null,
  category text not null,
  selling_price_inr numeric(10, 2) not null default 20,
  added_at timestamptz not null default now()
);

create table if not exists public.buy_list_items (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.profiles(id) on delete cascade,
  trend_id uuid references public.area_trends(id) on delete set null,
  name_en text not null,
  name_hi text not null,
  name_kn text not null,
  category text not null,
  cartons_qty int not null default 1 check (cartons_qty > 0),
  carton_units int not null check (carton_units > 0),
  carton_cost_inr numeric(10, 2) not null,
  expected_revenue_inr numeric(10, 2) not null,
  expected_profit_inr numeric(10, 2) not null,
  added_at timestamptz not null default now()
);

create index if not exists idx_area_trends_pincode_window on public.area_trends(pincode, time_window);
create index if not exists idx_shop_current_items_shop on public.shop_current_items(shop_id);
create index if not exists idx_buy_list_items_shop on public.buy_list_items(shop_id);

alter table public.profiles enable row level security;
alter table public.area_trends enable row level security;
alter table public.shop_current_items enable row level security;
alter table public.buy_list_items enable row level security;

drop policy if exists profiles_own on public.profiles;
create policy profiles_own on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists area_trends_read on public.area_trends;
create policy area_trends_read on public.area_trends
  for select using (true);

drop policy if exists shop_items_own on public.shop_current_items;
create policy shop_items_own on public.shop_current_items
  for all using (shop_id = auth.uid()) with check (shop_id = auth.uid());

drop policy if exists buy_list_own on public.buy_list_items;
create policy buy_list_own on public.buy_list_items
  for all using (shop_id = auth.uid()) with check (shop_id = auth.uid());
