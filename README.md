# Lienzo · Plan Vacacional de Arte

Catálogo móvil + panel de gestión para el plan vacacional del **24 al 28 de agosto**.

- **Catálogo público** (`/`) — el link que le pasas a los padres por Instagram y WhatsApp.
  Eligen días, ven el total, llenan un formulario corto y saltan a tu WhatsApp con
  el resumen escrito. **Sin registro, sin cuenta, sin login.**
- **Panel privado** (`/admin`) — protegido con contraseña. Ves cada posible cliente,
  lo marcas como pagado, editas precios, cupos y horarios, y creas paquetes.

Hecho con Next.js 14 + Supabase + Tailwind. Se despliega en Vercel gratis.

---

## PASO 1 · Base de datos en Supabase (5 min)

1. Entra a [supabase.com](https://supabase.com) → **New project**.
   - Name: `lienzo`
   - Database password: la que quieras (guárdala, no la necesitarás después).
   - Region: la más cercana (por ejemplo *East US*).
2. Espera 1–2 minutos a que termine de crearse.
3. En el menú izquierdo entra a **SQL Editor** → **New query**.
4. Abre el archivo `supabase/schema.sql` de este proyecto, **copia todo su contenido**,
   pégalo en el editor y presiona **Run**.
   - Debe decir *Success*. Eso crea las 4 tablas y carga los 5 días del plan.
5. Ve a **Project Settings** (el engranaje) → **API** y copia dos cosas:
   - **Project URL** → algo como `https://abcdefgh.supabase.co`
   - **service_role secret** (en *Project API keys*, hay que darle a "Reveal")
     → una cadena larga que empieza con `eyJ...`

> ⚠️ La `service_role` key es como la llave maestra. **Nunca** la publiques ni la
> pegues en Instagram, WhatsApp o GitHub. Solo va en las variables de Vercel.

---

## PASO 2 · Subir el código a GitHub (5 min)

1. Descomprime el ZIP. Vas a tener una carpeta `lienzo`.
2. Entra a [github.com/new](https://github.com/new):
   - Repository name: `lienzo-plan-vacacional`
   - Marca **Private**
   - **No** marques "Add a README file"
   - Click en **Create repository**
3. En la página que aparece, haz click en el enlace
   **"uploading an existing file"**.
4. Abre la carpeta `lienzo` en tu explorador de archivos, **selecciona todo lo que
   está dentro** (las carpetas `src` y `supabase`, y los archivos `package.json`,
   `next.config.mjs`, `tailwind.config.ts`, `tsconfig.json`, `postcss.config.mjs`,
   `package-lock.json`, `README.md`, `.gitignore`) y arrástralo a la ventana de GitHub.
   - Si no ves `.gitignore`, activa "mostrar archivos ocultos" en tu explorador.
   - **No subas** la carpeta `node_modules` ni `.next` si aparecen: no hacen falta.
5. Abajo escribe `primera version` y click en **Commit changes**.

---

## PASO 3 · Publicar en Vercel (5 min)

1. Entra a [vercel.com](https://vercel.com) y regístrate **con tu cuenta de GitHub**.
2. **Add New → Project** → busca `lienzo-plan-vacacional` → **Import**.
3. Antes de darle Deploy, abre **Environment Variables** y agrega estas cuatro
   (una por una, nombre exacto):

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | el Project URL del paso 1 |
   | `SUPABASE_SERVICE_ROLE_KEY` | la service_role key del paso 1 |
   | `ADMIN_PASSWORD` | la contraseña que quieras para tu panel |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | `584226392711` |

4. Click en **Deploy** y espera ~2 minutos.
5. Listo. Vercel te da una dirección tipo `https://lienzo-plan-vacacional.vercel.app`.
   - **Ese es el link que compartes con los padres.**
   - Tu panel está en `https://…vercel.app/admin`

### Opcional: un link más bonito
En Vercel: **Settings → Domains**. Puedes cambiar el subdominio gratis a algo como
`lienzo-arte.vercel.app`, o conectar tu propio dominio si tienes uno.

---

## Cómo funciona el flujo completo

```
El padre abre el link
        ↓
Elige los días que quiere          → catálogo con cupos en vivo
        ↓
"Ver mi resumen"                   → total en $, nota de pago en Bs a tasa BCV
        ↓
"Finalizar inscripción"            → formulario: niño(s), quién lo lleva/busca,
        ↓                            2 teléfonos de emergencia, alergias
Se guarda en Supabase como PENDIENTE  ← aquí ya aparece en tu panel
        ↓
Se abre WhatsApp automáticamente   → mensaje listo con días, datos y total
        ↓
Tú coordinas el pago y en tu panel le das "Marcar como pagado"
```

El turno se asigna **solo** según la edad que escriben: 7–9 años → mañana,
10 o más → tarde. Los cupos se descuentan en el momento de guardar, así que dos
padres no pueden tomar el último cupo al mismo tiempo.

---

## Tu panel de gestión (`/admin`)

**Pestaña Inscritos**
- Métricas arriba: inscripciones, niños, cuánto ya cobraste, cuánto falta por cobrar.
- Barras de ocupación por día y turno.
- Filtros por estado y buscador por nombre, código o teléfono.
- En cada inscripción: **Marcar como pagado**, **Escribirle** (abre WhatsApp con
  ese padre), **Cancelar** (libera los cupos), **Borrar**, y un campo de nota interna.
- **Ver detalle** muestra alergias resaltadas, quién lleva y busca al niño, y los
  dos teléfonos de emergencia — útil para imprimir o revisar el día del taller.
- **Exportar CSV** te descarga todo para abrirlo en Excel.

**Pestaña Días y precios**
- Cambia precio, cupos de cada turno, horarios y el nombre corto de cada taller.
- Botón para **ocultar** un día del catálogo sin borrarlo.
- Los cambios se ven en el catálogo de inmediato. Las inscripciones ya hechas
  conservan el precio con el que se registraron.

**Pestaña Paquetes**
- Crea combos (ej: "Semana completa" a 75$).
- Se aplican **automáticamente**: si un niño elige todos los días del paquete, se le
  cobra el precio del paquete en lugar de la suma. Si además elige un día extra, se
  suma aparte.
- Los paquetes activos salen destacados arriba del catálogo con el ahorro visible.
- Ya viene uno creado como ejemplo, **inactivo**. Edítale el precio y actívalo cuando
  quieras.

---

## Preguntas frecuentes

**¿Cómo cambio la contraseña del panel?**
En Vercel: **Settings → Environment Variables** → edita `ADMIN_PASSWORD` → luego
**Deployments → … → Redeploy**.

**¿Puedo cambiar los textos del catálogo?**
Los títulos y descripciones de cada día se editan desde el panel (nombre corto) o
directamente en la tabla `days` de Supabase (**Table Editor**). El texto del hero
está en `src/app/page.tsx`.

**¿Y si alguien se inscribe pero nunca paga?**
Se queda en *pendiente*. Puedes cancelarla para liberar los cupos.

**¿Cuánto cuesta todo esto?**
Nada. El plan gratis de Supabase y de Vercel es más que suficiente para esta semana.

**¿Es seguro?**
Sí. Las tablas tienen Row Level Security activo sin políticas públicas: nadie puede
leer los datos de los niños con la llave anónima. Todo pasa por el servidor con la
service_role key, que solo vive en Vercel. El panel exige contraseña y las páginas
de administración están marcadas como *noindex* para que Google no las liste.

---

## Para probar en tu computadora (opcional)

Necesitas [Node.js](https://nodejs.org) instalado.

```bash
npm install
cp .env.example .env.local   # y rellena los valores
npm run dev
```

Abre http://localhost:3000
