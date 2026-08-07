-- ============================================================
--  ¿YA HABÍAS EJECUTADO schema.sql ANTES?
--  Entonces NO vuelvas a ejecutarlo (borraría tus inscripciones).
--  Ejecuta SOLO este archivo en Supabase > SQL Editor > New query.
--
--  Si es la primera vez que montas la base de datos, ignora este
--  archivo y ejecuta únicamente schema.sql.
-- ============================================================

alter table public.registrations
  add column if not exists base_usd     numeric(10,2) not null default 0,
  add column if not exists discount_usd numeric(10,2) not null default 0;

alter table public.children
  add column if not exists base_usd         numeric(10,2) not null default 0,
  add column if not exists discount_usd     numeric(10,2) not null default 0,
  add column if not exists discount_percent numeric(5,2)  not null default 0;

-- Rellena las inscripciones viejas (no tenían descuentos)
update public.registrations set base_usd = total_usd where base_usd = 0;
update public.children      set base_usd = subtotal_usd where base_usd = 0;
