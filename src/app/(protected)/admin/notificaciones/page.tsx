import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { NotificationSendForm } from '@/components/admin/NotificationSendForm'
import { PageHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Notificaciones' }

export default async function NotificacionesAdminPage() {
  const supabase = await createClient()
  const { data: products } = await supabase.from('products').select('id, name').order('sort_order').order('name')

  return (
    <>
      <PageHead title="Enviar notificación" subtitle="El aviso aparece en la campana de los alumnos que elijas." />
      <NotificationSendForm products={products ?? []} />
    </>
  )
}
