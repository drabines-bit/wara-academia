'use client'

import { useActionState } from 'react'
import { updatePassword } from '@/app/actions/auth'
import { TextField } from '@/components/wara/TextField'
import { Button } from '@/components/wara/Button'
import { Alert } from '@/components/wara/Alert'

export function ResetPasswordForm() {
  const [state, action, isPending] = useActionState(updatePassword, undefined)

  return (
    <form action={action} className="flex flex-col gap-5">
      <TextField
        label="Contraseña nueva"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        revealable
        minLength={8}
        help="Mínimo 8 caracteres."
      />
      <TextField
        label="Repetí la contraseña nueva"
        name="confirm_password"
        type="password"
        autoComplete="new-password"
        required
        revealable
      />

      {state?.error && (
        <Alert tone="danger" role="alert" title="No pudimos actualizar la contraseña">
          {state.error}
        </Alert>
      )}

      <Button type="submit" variant="fill" size="l" height={48} fullWidth busy={isPending}>
        {isPending ? 'Guardando…' : 'Guardar contraseña'}
      </Button>
    </form>
  )
}
