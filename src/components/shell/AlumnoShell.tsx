import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { FloatingButtons } from '@/components/alumno/FloatingButtons'
import { AppShell } from './AppShell'
import { alumnoNavGroups } from './nav'

/** AppShell de la vista del alumno. La sesión ya la verificó (protected)/layout. */
export async function AlumnoShell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin'

  return (
    <>
      <AppShell
        homeHref="/contenido"
        navGroups={alumnoNavGroups(isAdmin)}
        user={{
          name: profile?.full_name?.trim() ?? '',
          email: user.email ?? '',
          roleLabel: isAdmin ? 'Administrador' : 'Alumno',
          isAdmin,
        }}
      >
        {children}
      </AppShell>
      <FloatingButtons />
    </>
  )
}
