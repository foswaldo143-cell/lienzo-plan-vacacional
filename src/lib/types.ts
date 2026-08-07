export type Shift = "manana" | "tarde";

export type Day = {
  id: string;
  slug: string;
  event_date: string;
  weekday_label: string;
  title: string;
  tagline: string;
  description: string;
  includes: string[];
  teacher: string | null;
  price_usd: number;
  morning_start: string | null;
  morning_end: string | null;
  afternoon_start: string | null;
  afternoon_end: string | null;
  capacity_morning: number;
  capacity_afternoon: number;
  accent: string;
  sort_order: number;
  is_active: boolean;
};

export type Pkg = {
  id: string;
  name: string;
  description: string | null;
  badge: string | null;
  price_usd: number;
  day_slugs: string[];
  is_active: boolean;
  sort_order: number;
};

export type Availability = Record<string, { manana: number; tarde: number }>;

export type DayWithAvailability = Day & {
  taken_manana: number;
  taken_tarde: number;
  left_manana: number;
  left_tarde: number;
  soldout: boolean;
};

export type ChildRow = {
  id: string;
  registration_id: string;
  full_name: string;
  age: number;
  shift: Shift;
  allergies: string | null;
  day_slugs: string[];
  package_name: string | null;
  /** Precio de lista, antes de descuentos. */
  base_usd: number;
  /** Cuánto se le descontó a este niño. */
  discount_usd: number;
  /** Porcentaje total de descuento aplicado (0, 5 o 10). */
  discount_percent: number;
  /** Lo que se paga por este niño (ya con descuentos). */
  subtotal_usd: number;
};

export type Registration = {
  id: string;
  code: string;
  guardian_name: string;
  dropoff_name: string;
  pickup_name: string;
  phone_1: string;
  phone_2: string;
  notes: string | null;
  /** Suma de precios de lista, antes de descuentos. */
  base_usd: number;
  /** Descuento total de la inscripción. */
  discount_usd: number;
  /** Total final a pagar. */
  total_usd: number;
  status: "pendiente" | "pagado" | "cancelado";
  paid_at: string | null;
  admin_notes: string | null;
  created_at: string;
  children?: ChildRow[];
};
