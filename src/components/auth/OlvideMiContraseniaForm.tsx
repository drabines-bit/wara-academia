'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'iconoir-react'
import { requestPasswordReset } from '@/app/actions/auth'
import { TextField } from '@/components/wara/TextField'
import { Button, buttonLook } from '@/components/wara/Button'
import { Alert } from '@/components/wara/Alert'

function BackToLogin() {
  const look = buttonLook({ variant: 'link', color: 'primary', size: 'm' })
  return (
    <Link href="/login" className={look.className} style={{ ...look.style, alignSelf: 'center' }}>
      <span className="icon-glyph" aria-hidden="true">
        <ArrowLeft width={16} height={16} />
      </span>
      <span>Volver a iniciar sesión</span>
    </Link>
  )
}

export function OlvideMiContraseniaForm() {
  const [state, action, isPending] = useActionState(requestPasswordReset, undefined)

  if (state?.success) {
    return (
      <div className="flex flex-col gap-5">
        <Alert tone="success" title="Revisá tu email">
          Si el email está registrado, en unos minutos te llega un link para elegir una
          contraseña nueva. Si no lo ves, revisá la carpeta de spam.
        </Alert>
        <BackToLogin />
      </div>
    )
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        placeholder="nombre@empresa.com"
      />

      {state?.error && (
        <Alert tone="danger" role="alert" title="No pudimos enviar el link">
          {state.error}
        </Alert>
      )}

      <Button type="submit" variant="fill" size="l" height={48} fullWidth busy={isPending}>
        {isPending ? 'Enviando link…' : 'Enviar link'}
      </Button>

      <BackToLogin />
    </form>
  )
}
