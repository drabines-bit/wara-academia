@AGENTS.md

# Academia WARA GPS — Contexto para Claude

## Stack
- Next.js 16 (App Router, TypeScript) + Tailwind CSS
- Supabase (Postgres + Auth + RLS)
- Resend (emails transaccionales)
- Hosting: Vercel (`wara-academia.vercel.app`)

## Convenciones críticas

**Proxy (middleware):** En Next.js 16 el archivo se llama `src/proxy.ts` (no `middleware.ts`).
La función exportada se llama `proxy`, no `middleware`.

**Auth siempre server-side:** Nunca gatear acceso solo en `proxy.ts` por CVE-2025-29927.
Verificar sesión con `supabase.auth.getUser()` en cada Server Component / Route Handler / Server Action.
Nunca usar `getSession()` en proxy (no valida el JWT contra el servidor).

**service_role key:** Solo en servidor. Jamás en cliente. Usar `createServiceClient()` de `@/lib/supabase/service`.

**Clientes Supabase:**
- Browser: `@/lib/supabase/client` → `createClient()`
- Server: `@/lib/supabase/server` → `createClient()` (async, usa cookies)
- Service: `@/lib/supabase/service` → `createServiceClient()` (solo server)

## Estructura de rutas
```
src/app/
  (auth)/          → login, registro, pendiente (layout centrado)
  (protected)/     → layout verifica sesión + status=approved
    admin/         → layout verifica role=admin
  auth/callback/   → route handler del callback de Supabase
  page.tsx         → redirect según sesión/perfil
```

## Design system (Wara)
La UI usa `@waragps/design-system` (HTML + clases, sin componentes React). Guía normativa:
@node_modules/@waragps/design-system/docs/agentes/WARA.md

- CSS del paquete importado en `src/app/layout.tsx` **antes** de `globals.css`. Inter por `next/font`.
- `postcss-strip-remote-fonts.cjs` quita los `@import` de Google Fonts del CSS del paquete (v1.0.0 rompe el build de Turbopack sin esto).
- Las clases Wara no están en ningún `@layer`: le ganan a las utilidades de Tailwind en el mismo elemento. Layout con wrappers o `style`.
- Fugas conocidas: no usar el elemento `<footer>` (el paquete le aplica estilos globales); la utilidad `overline` de Tailwind choca con `.overline` (neutralizada en `globals.css`).
- Componentes propios sobre el sistema: `src/components/wara/` (Button, TextField, Alert, Chip, Toast, Breadcrumb, PageHead/DetailHead, ProgressBar, ThemeToggle, List (ListHead, FilterBar, filtros, St, TableFoot, TableState, usePagination), RowMenu, Overlay (ConfirmDialog, Drawer), FormField, SaveBar, Steps) y `src/components/shell/` (AppShell, menú, nav mobile).
- Admin: los formularios usan `AdminForm` (`src/components/admin/`): detecta cambios sin guardar, barra de guardado, error y eliminar con confirmación. Envía desde `onSubmit` para que React no vacíe los campos si el servidor devuelve error. Las acciones `delete*` devuelven `{ error }` (no tiran: Next oculta el mensaje en producción).
- No quedan alias heredados ni `src/components/ui/`: todo estilo propio usa tokens Wara.

## Temas
Claro (default) y oscuro: `data-theme="light|dark"` en `<html>`. Lógica en `src/lib/theme.ts`.
`profiles.preferred_theme` sigue siendo entero: 4 = claro, cualquier otro = oscuro (se guarda 1).
localStorage key: `wara-theme`.

## Idioma
Toda la UI en español (Argentina). `lang="es-AR"` en el html root.

## Roles y estados
- Roles: `admin` | `alumno`
- Estados: `pending` | `approved` | `rejected`
- Admins se siembran a mano (ver SETUP.md). No hay UI de alta de admin.

## Sprints del rediseño (Wara Design System)
- Sprint 1 ✅ Base del sistema, AppShell, pantallas de acceso y bienvenida (`/contenido`)
- Sprint 2 ✅ Navegación de cursos: producto → nivel → contenido, visor, felicitación, certificado (sin `framer-motion`)
- Sprint 3 ✅ Resto del alumno: novedades, Mi perfil (formulario con barra de guardado), botones flotantes, Spotify, error/404
- Sprint 4 ✅ Panel de administración (AppShell admin, listados, formularios con barra de guardado) y borrar alias heredados
