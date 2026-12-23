-- Cuentas de clientes de Go to Russia. Ejecutar una vez en un proyecto de Supabase propio de esta web.
-- Cada persona solo ve y cambia lo suyo. El estado de un viaje solo lo cambia el equipo, desde el panel de Supabase.

create table public.cuentas (
  usuario uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  perfil jsonb not null default '{}' check (jsonb_typeof(perfil) = 'object' and octet_length(perfil::text) < 4000),
  viajeros jsonb not null default '[]' check (jsonb_typeof(viajeros) = 'array' and octet_length(viajeros::text) < 8000),
  favoritos text[] not null default '{}' check (cardinality(favoritos) <= 50 and octet_length(array_to_string(favoritos, ',')) < 3000),
  creado timestamptz not null default now()
);
create table public.viajes (
  codigo text primary key check (codigo ~ '^(GTR|DEMO)-[A-Z0-9]{6}$'),
  usuario uuid default auth.uid() references auth.users (id) on delete set null,
  datos jsonb not null check (jsonb_typeof(datos) = 'object' and octet_length(datos::text) < 20000),
  estado text not null default 'guardada' check (estado in ('guardada', 'revision', 'confirmada', 'pagada', 'cancelada')),
  creado timestamptz not null default now()
);
create index viajes_usuario on public.viajes (usuario);

alter table public.cuentas enable row level security;
alter table public.viajes enable row level security;
revoke all on public.cuentas, public.viajes from anon, authenticated;
grant select on public.cuentas, public.viajes to authenticated;
grant insert (perfil, viajeros, favoritos), update (perfil, viajeros, favoritos) on public.cuentas to authenticated;
grant insert (codigo, datos) on public.viajes to authenticated;

create policy "ver mi cuenta" on public.cuentas for select to authenticated using (usuario = (select auth.uid()));
create policy "crear mi cuenta" on public.cuentas for insert to authenticated with check (usuario = (select auth.uid()));
create policy "cambiar mi cuenta" on public.cuentas for update to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));
create policy "ver mis viajes" on public.viajes for select to authenticated using (usuario = (select auth.uid()));
create policy "guardar mis viajes" on public.viajes for insert to authenticated with check (usuario = (select auth.uid()));

-- Tope por persona, para que nadie llene la base.
create function public.limite_viajes() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.viajes where usuario = new.usuario) >= 100 then raise exception 'demasiados viajes'; end if;
  return new;
end $$;
revoke execute on function public.limite_viajes() from public, anon, authenticated;
create trigger limite_viajes before insert on public.viajes for each row execute function public.limite_viajes();

-- Borra la cuenta y lo que no llegó a ser un contrato. Los viajes en curso quedan sin dueño, para que el equipo los atienda.
create function public.borrar_mi_cuenta() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesion'; end if;
  delete from public.viajes where usuario = auth.uid() and estado in ('guardada', 'cancelada');
  delete from auth.users where id = auth.uid();
end $$;
revoke execute on function public.borrar_mi_cuenta() from public, anon;
grant execute on function public.borrar_mi_cuenta() to authenticated;
