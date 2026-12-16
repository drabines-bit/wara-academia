/**
 * Contenedor temporal para pantallas del alumno que todavía no se migraron al
 * Wara Design System (sprints 2 y 3). Reemplaza al <main> de los layouts
 * viejos dentro del AppShell. Eliminar cuando no quede ningún uso.
 */
export function LegacyContainer({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-10 md:py-8">{children}</div>
}
