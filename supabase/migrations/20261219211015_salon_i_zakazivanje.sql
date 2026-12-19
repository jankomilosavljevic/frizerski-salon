-- Usluge, radno vreme i termini.
-- Katalog je javan za čitanje. Termini sadrže lične podatke, pa im se spolja
-- pristupa samo kroz funkcije ispod.

create table public.service_categories (
	id text primary key,
	name text not null,
	description text not null default '',
	sort_order int not null default 0
);

create table public.services (
	id text primary key,
	category_id text not null references public.service_categories (id),
	name text not null,
	duration_min int not null check (duration_min between 5 and 600),
	price int not null check (price >= 0),
	price_from boolean not null default false,
	active boolean not null default true,
	sort_order int not null default 0
);
create index services_category_id_idx on public.services (category_id);

-- 0 = ponedeljak; oba vremena null znače da salon ne radi
create table public.opening_hours (
	weekday int primary key check (weekday between 0 and 6),
	opens_at time,
	closes_at time,
	check ((opens_at is null) = (closes_at is null)),
	check (opens_at < closes_at)
);

-- Praznici i drugi neradni datumi
create table public.closed_days (
	day date primary key,
	reason text not null default ''
);

create table public.appointments (
	id uuid primary key default gen_random_uuid(),
	service_id text not null references public.services (id),
	starts_at timestamptz not null,
	ends_at timestamptz not null,
	customer_name text not null check (char_length(customer_name) between 2 and 80),
	customer_phone text not null check (customer_phone ~ '^\+?[0-9]{8,15}$'),
	status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
	created_at timestamptz not null default now(),
	check (starts_at < ends_at),
	-- Baza garantuje da se dva termina ne preklapaju, i kad stignu istovremeno
	constraint appointments_no_overlap
		exclude using gist (tstzrange(starts_at, ends_at) with &&) where (status = 'confirmed')
);
create index appointments_service_id_idx on public.appointments (service_id);
create index appointments_customer_phone_idx on public.appointments (customer_phone);

alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.opening_hours enable row level security;
alter table public.closed_days enable row level security;
alter table public.appointments enable row level security;

revoke all on public.service_categories, public.services, public.opening_hours,
	public.closed_days, public.appointments from anon, authenticated;
grant select on public.service_categories, public.services, public.opening_hours,
	public.closed_days to anon, authenticated;

create policy "Javno čitanje" on public.service_categories for select to anon, authenticated using (true);
create policy "Javno čitanje" on public.services for select to anon, authenticated using (active);
create policy "Javno čitanje" on public.opening_hours for select to anon, authenticated using (true);
create policy "Javno čitanje" on public.closed_days for select to anon, authenticated using (true);

-- Slobodni počeci na svakih 15 minuta, od sat vremena unapred do 60 dana
create function public.available_slots(p_service text, p_from date, p_to date)
returns table (day date, starts_at timestamptz)
language sql stable security definer set search_path = ''
as $$
	select d::date, t at time zone 'Europe/Belgrade'
	from public.services s
	cross join (select (now() at time zone 'Europe/Belgrade')::date as today) n
	cross join generate_series(
		greatest(p_from, n.today)::timestamp,
		least(p_to, n.today + 60)::timestamp,
		interval '1 day'
	) d
	join public.opening_hours h on h.weekday = extract(isodow from d)::int - 1
	cross join generate_series(
		d::date + h.opens_at,
		d::date + h.closes_at - make_interval(mins => s.duration_min),
		interval '15 minutes'
	) t
	where s.id = p_service
		and s.active
		and t at time zone 'Europe/Belgrade' >= now() + interval '1 hour'
		and not exists (select 1 from public.closed_days c where c.day = d::date)
		and not exists (
			select 1 from public.appointments a
			where a.status = 'confirmed'
				and tstzrange(a.starts_at, a.ends_at) && tstzrange(
					t at time zone 'Europe/Belgrade',
					(t at time zone 'Europe/Belgrade') + make_interval(mins => s.duration_min)
				)
		)
	order by 2
$$;

create function public.available_days(p_service text, p_from date, p_to date)
returns setof date
language sql stable security definer set search_path = ''
as $$
	select distinct s.day from public.available_slots(p_service, p_from, p_to) s order by 1
$$;

-- Greške koje sajt prepoznaje: invalid_name, invalid_phone, slot_taken, too_many
create function public.book_appointment(
	p_service text, p_starts_at timestamptz, p_name text, p_phone text
)
returns uuid
language plpgsql volatile security definer set search_path = ''
as $$
declare
	v_name text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
	v_phone text := regexp_replace(coalesce(p_phone, ''), '[\s()/.-]', '', 'g');
	v_day date := (p_starts_at at time zone 'Europe/Belgrade')::date;
	v_id uuid;
begin
	-- Isti broj uvek u istom obliku: 064..., 00381 64..., +381 64...
	v_phone := regexp_replace(v_phone, '^00', '+');
	v_phone := regexp_replace(v_phone, '^0', '+381');

	if char_length(v_name) not between 2 and 80 then
		raise exception 'invalid_name';
	end if;
	if v_phone !~ '^\+?[0-9]{8,15}$' then
		raise exception 'invalid_phone';
	end if;
	if (
		select count(*) from public.appointments a
		where a.customer_phone = v_phone and a.status = 'confirmed' and a.starts_at > now()
	) >= 3 then
		raise exception 'too_many';
	end if;
	if not exists (
		select 1 from public.available_slots(p_service, v_day, v_day) s
		where s.starts_at = p_starts_at
	) then
		raise exception 'slot_taken';
	end if;

	insert into public.appointments (service_id, starts_at, ends_at, customer_name, customer_phone)
	select s.id, p_starts_at, p_starts_at + make_interval(mins => s.duration_min), v_name, v_phone
	from public.services s
	where s.id = p_service
	returning id into v_id;
	return v_id;
exception
	when exclusion_violation then
		raise exception 'slot_taken';
end
$$;

revoke all on function public.available_slots(text, date, date) from public, anon, authenticated;
revoke all on function public.available_days(text, date, date) from public, anon, authenticated;
revoke all on function public.book_appointment(text, timestamptz, text, text) from public, anon, authenticated;
grant execute on function public.available_slots(text, date, date) to anon, authenticated;
grant execute on function public.available_days(text, date, date) to anon, authenticated;
grant execute on function public.book_appointment(text, timestamptz, text, text) to anon, authenticated;

-- Početni podaci (primer sa dosadašnjeg sajta)
insert into public.opening_hours (weekday, opens_at, closes_at) values
	(0, '09:00', '20:00'), (1, '09:00', '20:00'), (2, '09:00', '20:00'), (3, '09:00', '20:00'),
	(4, '09:00', '20:00'), (5, '09:00', '16:00'), (6, null, null);

insert into public.service_categories (id, name, description, sort_order) values
	('sisanje', 'Šišanje i feniranje', 'Uz svako šišanje idu pranje i kratak razgovor o obliku koji vam odgovara.', 1),
	('boja', 'Boja', 'Nijansu biramo zajedno, prema tenu i stanju kose.', 2),
	('nega', 'Nega', 'Za kosu oštećenu bojom, suncem ili peglom.', 3),
	('svecane', 'Svečane frizure', 'Za venčanja, mature i proslave, uz probu po dogovoru.', 4);

insert into public.services (id, category_id, name, duration_min, price, price_from, sort_order) values
	('zensko-sisanje', 'sisanje', 'Žensko šišanje', 45, 2200, false, 1),
	('sisanje-feniranje', 'sisanje', 'Šišanje i feniranje', 75, 3200, false, 2),
	('feniranje', 'sisanje', 'Feniranje', 40, 1500, true, 3),
	('izrastak', 'boja', 'Farbanje izrastka', 90, 3500, false, 1),
	('cela-kosa', 'boja', 'Farbanje cele kose', 120, 4800, true, 2),
	('balayage', 'boja', 'Balayage', 210, 12000, true, 3),
	('dubinska-nega', 'nega', 'Dubinska nega', 30, 1800, false, 1),
	('keratin', 'nega', 'Keratinski tretman', 150, 9000, true, 2),
	('krajevi', 'nega', 'Osvežavanje krajeva', 30, 1200, false, 3),
	('svecana', 'svecane', 'Svečana frizura', 75, 4000, true, 1),
	('mlada', 'svecane', 'Frizura za mladu', 120, 9500, false, 2),
	('lokne', 'svecane', 'Lokne i talasi', 50, 2400, false, 3);
