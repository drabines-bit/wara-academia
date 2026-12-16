import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/shell/AppShell'
import { adminNavGroups } from '@/components/shell/nav'
import { CommandPalette } from '@/components/admin/CommandPalette'
import { Toaster } from '@/components/admin/Toaster'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') redirect('/')

  return (
    <>
      <AppShell
        homeHref="/admin"
        navGroups={adminNavGroups()}
        tools={<CommandPalette />}
        user={{
          name: profile.full_name?.trim() ?? '',
          email: user.email ?? '',
          roleLabel: 'Administrador',
          isAdmin: true,
        }}
      >
        {children}
      </AppShell>
      <Toaster />
    </>
  )
}
