-- Nalozi koji smeju u admin panel. Sama registracija ne daje nikakva prava:
-- red u ovoj tabeli dodaje se ručno, iz Supabase-a.
create table public.admins (
	user_id uuid primary key references auth.users (id) on delete cascade,
	created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;
create policy "Svako vidi samo svoj red" on public.admins for select to authenticated
	using (user_id = (select auth.uid()));

create function public.is_admin()
returns boolean
language sql stable security invoker set search_path = ''
as $$
	select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;

-- Termini: admin čita i menja samo status
grant select, update (status) on public.appointments to authenticated;
create policy "Admin čita" on public.appointments for select to authenticated
	using ((select public.is_admin()));
create policy "Admin menja" on public.appointments for update to authenticated
	using ((select public.is_admin())) with check ((select public.is_admin()));

-- Usluge se ne brišu nego isključuju, jer su termini vezani za njih
grant insert, update on public.services to authenticated;
drop policy "Javno čitanje" on public.services;
create policy "Javno čitanje" on public.services for select to anon using (active);
create policy "Čitanje za prijavljene" on public.services for select to authenticated
	using (active or (select public.is_admin()));
create policy "Admin dodaje" on public.services for insert to authenticated
	with check ((select public.is_admin()));
create policy "Admin menja" on public.services for update to authenticated
	using ((select public.is_admin())) with check ((select public.is_admin()));
alter table public.services add constraint services_name_length
	check (char_length(name) between 2 and 80);

grant update on public.opening_hours to authenticated;
create policy "Admin menja" on public.opening_hours for update to authenticated
	using ((select public.is_admin())) with check ((select public.is_admin()));

grant insert, delete on public.closed_days to authenticated;
create policy "Admin dodaje" on public.closed_days for insert to authenticated
	with check ((select public.is_admin()));
create policy "Admin briše" on public.closed_days for delete to authenticated
	using ((select public.is_admin()));
