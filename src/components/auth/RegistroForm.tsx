'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { signUp } from '@/app/actions/auth'
import { TextField } from '@/components/wara/TextField'
import { Button } from '@/components/wara/Button'
import { Alert } from '@/components/wara/Alert'

export function RegistroForm() {
  const [state, action, isPending] = useActionState(signUp, undefined)

  return (
    <form action={action} className="flex flex-col gap-5">
      <TextField
        label="Nombre y apellido"
        name="full_name"
        type="text"
        autoComplete="name"
        required
        placeholder="Ej.: Carlos Spinelli"
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        placeholder="nombre@empresa.com"
      />
      <TextField
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        revealable
        minLength={8}
        help="Mínimo 8 caracteres."
      />
      <TextField
        label="Repetí la contraseña"
        name="confirm_password"
        type="password"
        autoComplete="new-password"
        required
        revealable
      />

      {state?.error && (
        <Alert tone="danger" role="alert" title="No pudimos crear tu cuenta">
          {state.error}
        </Alert>
      )}

      <Button type="submit" variant="fill" size="l" height={48} fullWidth busy={isPending}>
        {isPending ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>

      <p className="body-lg m-0 text-center text-[var(--text-secondary)]">
        ¿Ya tenés cuenta?{' '}
        <Link href="/login" className="aw-link">
          Ingresá
        </Link>
      </p>
    </form>
  )
}
