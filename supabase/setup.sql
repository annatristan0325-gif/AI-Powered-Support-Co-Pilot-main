create extension if not exists "uuid-ossp";

create table if not exists tickets (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamp with time zone default now(),
  description text not null,
  category text,
  sentiment text,
  processed boolean default false
);

alter table tickets enable row level security;

-- Public read (for dashboard)
create policy "Public read access"
on tickets
for select
using (true);

-- Allow inserts (simulating incoming tickets)
create policy "Public insert"
on tickets
for insert
with check (true);

-- Allow updates from backend (use service role in n8n)
create policy "Service update"
on tickets
for update
using (true);
