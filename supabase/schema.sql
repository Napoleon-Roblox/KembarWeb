-- Jalankan query ini sekali di Supabase Dashboard -> SQL Editor
create table if not exists public.site_configs (
  id text primary key,
  config jsonb not null,
  updated_at timestamptz not null default now()
);

-- Aktifkan RLS agar tabel hanya bisa diakses melalui server Vercel (service_role key)
alter table public.site_configs enable row level security;
