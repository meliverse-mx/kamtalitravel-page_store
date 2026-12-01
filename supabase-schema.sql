-- KAMTALI TRAVEL · Esquema inicial Supabase
-- Ejecutar en Supabase SQL Editor. Crear usuarios desde Authentication y asignarles role='admin' en profiles.
create extension if not exists pgcrypto;
create table if not exists public.profiles (id uuid primary key references auth.users(id) on delete cascade, full_name text, role text not null default 'customer' check (role in ('admin','customer')), created_at timestamptz default now());
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin'); $$;
create table if not exists public.trips (id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, category text not null check(category in ('nacional','internacional','tematico','crucero')), summary text, image_url text, date_label text, date_status text not null default 'por confirmar' check(date_status in ('confirmada','probable','por confirmar')), departure_date timestamptz, price numeric(12,2) not null default 0, currency text not null default 'MXN', total_spots integer, available_spots integer, published boolean not null default false, created_at timestamptz default now(), updated_at timestamptz default now(), check(date_status <> 'confirmada' or departure_date is not null));
create table if not exists public.products (id uuid primary key default gen_random_uuid(), name text not null, slug text unique, description text, price numeric(12,2) not null, image_url text, stock integer default 0, active boolean not null default true, created_at timestamptz default now(), updated_at timestamptz default now());
create table if not exists public.orders (id uuid primary key default gen_random_uuid(), customer_name text not null, customer_email text not null, customer_phone text, total numeric(12,2) not null, currency text not null default 'MXN', status text not null default 'pending' check(status in ('pending','paid','failed','cancelled','refunded')), payment_provider text default 'mercadopago', payment_reference text, created_at timestamptz default now());
create table if not exists public.order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade, product_id uuid references public.products(id), product_name text not null, unit_price numeric(12,2) not null, quantity integer not null check(quantity>0));
alter table public.profiles enable row level security; alter table public.trips enable row level security; alter table public.products enable row level security; alter table public.orders enable row level security; alter table public.order_items enable row level security;
drop policy if exists "profiles read own or admin" on public.profiles; create policy "profiles read own or admin" on public.profiles for select using (id=auth.uid() or public.is_admin());
drop policy if exists "admins manage profiles" on public.profiles; create policy "admins manage profiles" on public.profiles for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "public read published trips" on public.trips; create policy "public read published trips" on public.trips for select using(published=true or public.is_admin());
drop policy if exists "admins manage trips" on public.trips; create policy "admins manage trips" on public.trips for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "public read active products" on public.products; create policy "public read active products" on public.products for select using(active=true or public.is_admin());
drop policy if exists "admins manage products" on public.products; create policy "admins manage products" on public.products for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "admins read orders" on public.orders; create policy "admins read orders" on public.orders for select using(public.is_admin());
drop policy if exists "admins update orders" on public.orders; create policy "admins update orders" on public.orders for update using(public.is_admin()) with check(public.is_admin());
drop policy if exists "admins read order items" on public.order_items; create policy "admins read order items" on public.order_items for select using(public.is_admin());
-- Los pedidos deben crearse desde la Edge Function de checkout con service role; nunca exponer service role en navegador.


-- Metadatos opcionales para clasificar productos en Travel Shop.
alter table public.products add column if not exists product_category text;
alter table public.products add column if not exists trip_types text[] not null default array['universal']::text[];
