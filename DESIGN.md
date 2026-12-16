# Diseño — Academia WARA GPS

La Academia usa el **Wara Design System** (`@waragps/design-system`, v1.0.0), el mismo de
los demás productos Wara. Este archivo ya no define colores ni tipografía propios.

- Guía normativa (tokens, componentes, layouts, tono): `node_modules/@waragps/design-system/docs/agentes/WARA.md`
- Guías por componente: `node_modules/@waragps/design-system/docs/componentes/`
- Referencia pública: https://wara.dev/design/

## Decisiones propias de la Academia

- **Producto en el header:** "Academia", junto al logotipo Wara (110×30).
- **Temas:** claro (default) y oscuro. Se reemplazaron los 4 temas anteriores.
- **AppShell también para alumnos.** En mobile (< 768px), el menú lateral se reemplaza por una
  barra inferior fija de 64px. Es una composición propia: el sistema no define el AppShell en mobile.
- **Pantallas de acceso** (login, registro, recuperación, revisión): card de 440px centrada
  sobre `bg-sunken`, con borde y sin sombra. Es una composición propia: el sistema no trae plantilla de login.
- **Inicio del alumno:** encabezado de página + "Continuar donde dejaste" (la única acción Fill
  de la vista), buscador, cursos y novedades. Si hay un curso obligatorio pendiente, se muestra la
  bienvenida configurable, el curso obligatorio con "Empezar curso" y el resto bloqueado.
- **Barra de progreso de curso:** composición propia, con pista `--tb-skel` y relleno
  `color-primary` (o `color-success` al completar), `role="progressbar"`.

Ver `PRODUCT.md` para usuarios, propósito y principios.
