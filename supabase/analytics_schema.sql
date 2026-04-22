create table if not exists public.categories (
  id text primary key,
  name text not null unique,
  description text not null
);

create table if not exists public.orders (
  id text primary key,
  customer text not null,
  email text not null,
  date date not null,
  amount numeric not null,
  status text not null check (status in ('Processing', 'Shipped', 'Delivered')),
  items integer not null default 1
);

create table if not exists public.order_items (
  order_id text not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  quantity integer not null default 1,
  unit_price numeric not null,
  primary key (order_id, product_id)
);

alter table public.categories enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
on public.categories
for select
to anon, authenticated
using (true);

drop policy if exists "Public can write categories" on public.categories;
create policy "Public can write categories"
on public.categories
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Public can read orders" on public.orders;
create policy "Public can read orders"
on public.orders
for select
to anon, authenticated
using (true);

drop policy if exists "Public can write orders" on public.orders;
create policy "Public can write orders"
on public.orders
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Public can read order items" on public.order_items;
create policy "Public can read order items"
on public.order_items
for select
to anon, authenticated
using (true);

drop policy if exists "Public can write order items" on public.order_items;
create policy "Public can write order items"
on public.order_items
for all
to anon, authenticated
using (true)
with check (true);
