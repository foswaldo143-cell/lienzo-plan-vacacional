-- ============================================================
--  LIENZO · Plan Vacacional de Arte (24 - 28 de agosto)
--  Esquema completo de base de datos para Supabase
--  Ejecuta TODO este archivo en:  Supabase > SQL Editor > New query
-- ============================================================

-- Limpieza (seguro de ejecutar varias veces)
drop table if exists public.children cascade;
drop table if exists public.registrations cascade;
drop table if exists public.packages cascade;
drop table if exists public.days cascade;

-- ------------------------------------------------------------
-- 1. DÍAS / TALLERES
-- ------------------------------------------------------------
create table public.days (
  id                 uuid primary key default gen_random_uuid(),
  slug               text unique not null,
  event_date         date not null,
  weekday_label      text not null,
  title              text not null,
  tagline            text not null,
  description        text not null,
  includes           text[] not null default '{}',
  teacher            text,
  price_usd          numeric(10,2) not null,
  morning_start      text,
  morning_end        text,
  afternoon_start    text,
  afternoon_end      text,
  capacity_morning   integer not null default 12,
  capacity_afternoon integer not null default 12,
  accent             text not null default 'terracota',
  sort_order         integer not null default 0,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. PAQUETES / COMBOS (editables desde el panel)
--    Si los días elegidos por un niño contienen TODOS los días
--    del paquete, se aplica el precio del paquete automáticamente.
-- ------------------------------------------------------------
create table public.packages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  badge       text,
  price_usd   numeric(10,2) not null,
  day_slugs   text[] not null default '{}',
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 3. INSCRIPCIONES (posibles clientes)
-- ------------------------------------------------------------
create table public.registrations (
  id            uuid primary key default gen_random_uuid(),
  code          text unique not null,
  guardian_name text not null,
  dropoff_name  text not null,
  pickup_name   text not null,
  phone_1       text not null,
  phone_2       text not null,
  notes         text,
  base_usd      numeric(10,2) not null default 0,
  discount_usd  numeric(10,2) not null default 0,
  total_usd     numeric(10,2) not null,
  status        text not null default 'pendiente'
                  check (status in ('pendiente','pagado','cancelado')),
  paid_at       timestamptz,
  admin_notes   text,
  created_at    timestamptz not null default now()
);

create index registrations_status_idx on public.registrations (status);
create index registrations_created_idx on public.registrations (created_at desc);

-- ------------------------------------------------------------
-- 4. NIÑOS INSCRITOS
-- ------------------------------------------------------------
create table public.children (
  id              uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  full_name       text not null,
  age             integer not null,
  shift           text not null check (shift in ('manana','tarde')),
  allergies       text,
  day_slugs        text[] not null default '{}',
  package_name     text,
  base_usd         numeric(10,2) not null default 0,
  discount_usd     numeric(10,2) not null default 0,
  discount_percent numeric(5,2) not null default 0,
  subtotal_usd     numeric(10,2) not null
);

create index children_registration_idx on public.children (registration_id);

-- ------------------------------------------------------------
-- 5. SEGURIDAD
--    RLS activo y SIN políticas públicas: nadie puede leer ni
--    escribir con la llave anónima. Toda la app usa la
--    service_role key desde el servidor (Next.js API routes).
-- ------------------------------------------------------------
alter table public.days          enable row level security;
alter table public.packages      enable row level security;
alter table public.registrations enable row level security;
alter table public.children      enable row level security;

-- ============================================================
--  DATOS INICIALES · los 5 días del plan vacacional
-- ============================================================
insert into public.days
(slug, event_date, weekday_label, title, tagline, description, includes, teacher,
 price_usd, morning_start, morning_end, afternoon_start, afternoon_end,
 capacity_morning, capacity_afternoon, accent, sort_order)
values
('lunes-grafito', '2026-08-24', 'Lunes 24',
 'Trazos que cobran vida',
 'Dibujo con grafito',
 'Un taller donde tu hijo descubre el poder del lápiz: sombras, profundidad, texturas y proporción. Aprenderá técnicas reales de dibujo artístico paso a paso, guiado por la profe Andy, y se irá a casa con su primer dibujo hecho como un verdadero artista.',
 array['Todos los materiales incluidos','Guía de una artista profesional','Dinámicas y juegos creativos','Merienda para el niño'],
 'Profe Andy', 16.00, '8:30 am', '11:00 am', '2:30 pm', '5:00 pm', 12, 12, 'graphite', 1),

('martes-ceramica', '2026-08-25', 'Martes 25',
 'Color sobre cerámica',
 'Pintura sobre cerámica',
 'Cada niño recibe su propio bizcocho de cerámica para transformarlo en una pieza única. Mezcla de colores, pincel fino y mucha imaginación, con la guía de la profe Andy. Se lleva a casa una pieza de verdad, hecha por sus manos.',
 array['Bizcocho de cerámica y pinturas incluidas','Guía de una artista profesional','Dinámicas y juegos creativos','Merienda para el niño'],
 'Profe Andy', 16.00, '8:30 am', '11:00 am', '2:30 pm', '5:00 pm', 12, 12, 'terracota', 2),

('miercoles-acuarela', '2026-08-26', 'Miércoles 26',
 'La magia del agua y el color',
 'Pintura con acuarelas',
 'El día más mágico de la semana: aguadas, degradados, transparencias y esa sorpresa de ver el color moverse solo sobre el papel. Técnicas de acuarela explicadas de forma sencilla y divertida por la profe Andy.',
 array['Acuarelas, papel y pinceles incluidos','Guía de una artista profesional','Dinámicas y juegos creativos','Merienda para el niño'],
 'Profe Andy', 16.00, '9:00 am', '11:00 am', '2:30 pm', '4:30 pm', 12, 12, 'sage', 3),

('jueves-lienzo', '2026-08-27', 'Jueves 27',
 'Su primera obra maestra',
 'Pintura en lienzo',
 'El gran final artístico: todo lo aprendido durante la semana se une en un lienzo de verdad. Composición, color y técnica para crear una obra que ustedes van a querer colgar en la sala. Guiado por la profe Andy.',
 array['Lienzo, pinturas y pinceles incluidos','Guía de una artista profesional','Dinámicas y juegos creativos','Merienda para el niño'],
 'Profe Andy', 16.00, '8:30 am', '11:00 am', '2:30 pm', '5:00 pm', 12, 12, 'indigo', 4),

('viernes-torta', '2026-08-28', 'Viernes 28',
 'Arte que se come',
 'Decora tu torta y llénala de arte',
 'Cerramos la semana con el taller más dulce: cada niño recibe su propia torta pequeña para decorarla a su gusto, con la guía de un repostero profesional. Boquillas, colores, chispas y una obra comestible que se lleva a casa.',
 array['Torta individual y toda la decoración incluidas','Guía de un repostero profesional','Dinámicas y juegos creativos','Merienda para el niño'],
 'Profe Jorger', 19.99, '8:30 am', '11:00 am', '2:30 pm', '5:00 pm', 12, 12, 'gold', 5);

-- Ejemplo de paquete (inactivo). Actívalo o edítalo desde tu panel.
insert into public.packages (name, description, badge, price_usd, day_slugs, is_active, sort_order)
values ('Semana completa', 'Los 5 talleres de la semana con precio especial', 'Ahorra',
        75.00,
        array['lunes-grafito','martes-ceramica','miercoles-acuarela','jueves-lienzo','viernes-torta'],
        false, 1);
