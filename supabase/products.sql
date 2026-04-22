create table if not exists public.products (
  id text primary key,
  name text not null,
  price numeric not null,
  category text not null,
  image text not null,
  description text not null,
  stock integer not null default 0
);

alter table public.products enable row level security;

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
on public.products
for select
to anon, authenticated
using (true);
