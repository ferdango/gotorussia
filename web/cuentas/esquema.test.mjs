// Prueba los permisos del esquema en una base Postgres en memoria, con los mismos roles que Supabase.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b';
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated; alter default privileges in schema public grant all on tables to anon, authenticated;
  insert into auth.users values ('${A}'), ('${B}');`);
await db.exec(fs.readFileSync(new URL('./esquema.sql', import.meta.url), 'utf8'));
const como = (id, sql, rol = 'authenticated') => db.transaction(async t => { await t.exec(`set local role ${rol}; set local request.jwt.claim.sub = '${id}';`); return (await t.query(sql)).rows; });
const guardar = (id, n) => como(id, `insert into viajes (codigo, datos) values ('GTR-${n}', '{}') on conflict do nothing`);

test('cada persona guarda y ve solo lo suyo', async () => {
  const subir = x => `insert into cuentas (perfil, viajeros, favoritos) values ('{"nombre":"${x}"}', '[]', '{}') on conflict (usuario) do update set perfil = excluded.perfil, viajeros = excluded.viajeros, favoritos = excluded.favoritos`;
  await como(A, subir('Ana')); await como(A, subir('Ana 2')); await como(B, subir('Beto'));
  assert.deepEqual((await como(A, 'select perfil from cuentas')).map(r => r.perfil.nombre), ['Ana 2']);
  await guardar(A, 'AAAAAA'); await guardar(B, 'BBBBBB');
  assert.deepEqual((await como(B, 'select codigo from viajes')).map(r => r.codigo), ['GTR-BBBBBB']);
});
test('sin sesión no se ve ni se guarda nada', async () => {
  for (const q of ['select * from cuentas', 'select * from viajes', "insert into viajes (codigo, datos) values ('GTR-CCCCCC', '{}')", 'select borrar_mi_cuenta()']) await assert.rejects(como('', q, 'anon'), /permission denied/);
});
test('nadie cambia el estado, ni escribe a nombre de otra persona', async () => {
  await assert.rejects(como(A, "update viajes set estado = 'pagada'"), /permission denied/);
  await assert.rejects(como(A, "insert into viajes (codigo, datos, estado) values ('GTR-DDDDDD', '{}', 'pagada')"), /permission denied/);
  await assert.rejects(como(A, `insert into viajes (codigo, datos, usuario) values ('GTR-DDDDDD', '{}', '${B}')`), /permission denied/);
  await assert.rejects(como(A, 'delete from viajes'), /permission denied/);
  await como(A, `update cuentas set perfil = '{}' where usuario = '${B}'`);
  assert.equal((await como(B, 'select perfil from cuentas'))[0].perfil.nombre, 'Beto');
});
test('hay límites de tamaño y de cantidad', async () => {
  await assert.rejects(como(A, `insert into viajes (codigo, datos) values ('GTR-EEEEEE', jsonb_build_object('x', repeat('y', 30000)))`), /check/);
  await assert.rejects(como(B, `insert into viajes (codigo, datos) select 'GTR-' || lpad(i::text, 6, '0'), '{}' from generate_series(1, 101) i`), /demasiados/);
});
test('borrar la cuenta no toca a los demás y conserva viajes en curso', async () => {
  await guardar(A, 'FFFFFF'); await db.exec("update viajes set estado = 'confirmada' where codigo = 'GTR-FFFFFF'");
  await como(A, 'select borrar_mi_cuenta()');
  assert.deepEqual((await db.query('select codigo, usuario from viajes order by 1')).rows, [{ codigo: 'GTR-BBBBBB', usuario: B }, { codigo: 'GTR-FFFFFF', usuario: null }]);
  assert.equal((await db.query('select count(*)::int n from cuentas')).rows[0].n, 1);
});
