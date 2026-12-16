'use client'

import { useTransition } from 'react'
import { LogOut } from 'iconoir-react'
import { signOut } from '@/app/actions/auth'
import { Button } from '@/components/wara/Button'

export function LogoutButton() {
  const [isPending, startTransition] = useTransition()

  return (
    <Button
      variant="outlined"
      color="neutral"
      size="l"
      height={44}
      busy={isPending}
      icon={<LogOut width={20} height={20} />}
      onClick={() => startTransition(() => signOut())}
    >
      {isPending ? 'Cerrando sesión…' : 'Cerrar sesión'}
    </Button>
  )
}
